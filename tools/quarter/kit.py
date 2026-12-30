"""거리 소품과 명소를 만드는 도구. Blender(bpy) 안에서 돈다. 단위 m, x 동쪽, y 북쪽, z 위."""
import bpy, bmesh, math, json, gzip, struct, random, os
import numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

def hexc(h):
    if isinstance(h, str): h = h.lstrip('#'); h = int(h if len(h) == 6 else ''.join(c*2 for c in h), 16)
    f = lambda v: (v/255/12.92) if v/255 <= .04045 else ((v/255+.055)/1.055)**2.4
    return (f(h >> 16 & 255), f(h >> 8 & 255), f(h & 255))

class Kit:
    def __init__(s, seed=1): s.f = []; s.r = random.Random(seed); s.m = Matrix.Identity(4)
    # 면 하나: 점들, 색, 빛(0~1), 점별 법선(없으면 평면)
    def face(s, pts, col, glow=0, nor=None):
        c = hexc(col) if not isinstance(col, tuple) else col
        P = [s.m @ Vector(p) for p in pts]; R = s.m.to_3x3()
        s.f.append((P, c, glow, [(R @ Vector(n)).normalized() for n in nor] if nor else None))
    def at(s, x=0, y=0, z=0, rz=0, rx=0, ry=0, sc=1):
        k = Kit(); k.f = s.f; k.r = s.r
        k.m = s.m @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rz, 4, 'Z') @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Scale(sc, 4)
        return k
    def put(s, o, **k):
        t = s.at(**k)
        for P, c, g, n in o.f: t.face(P, c, g, n)
    def box(s, x, y, z, w, d, h, col, glow=0, tw=1, td=1, skip=''):
        """가운데 x,y 바닥 z. tw, td: 윗면 크기 비율"""
        a, b, A, B = w/2, d/2, w/2*tw, d/2*td
        v = [(x-a, y-b, z), (x+a, y-b, z), (x+a, y+b, z), (x-a, y+b, z), (x-A, y-B, z+h), (x+A, y-B, z+h), (x+A, y+B, z+h), (x-A, y+B, z+h)]
        for n, q in (('d', (3, 2, 1, 0)), ('u', (4, 5, 6, 7)), ('s', (0, 1, 5, 4)), ('e', (1, 2, 6, 5)), ('n', (2, 3, 7, 6)), ('w', (3, 0, 4, 7))):
            if n not in skip: s.face([v[i] for i in q], col, glow)
    def text(s, x, y, z, t, size, col, glow=0):
        """-y 쪽에서 읽히는 납작한 글자. 가운데 x, 밑줄 z"""
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.align_x = 'CENTER'; c.resolution_u = 1; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.update()
        me = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); V = [(x+v.co.x, y, z+v.co.y) for v in me.vertices]
        for f in me.polygons: s.face([V[i] for i in f.vertices], col, glow)
        bpy.data.objects.remove(o)
    def lathe(s, prof, col, x=0, y=0, n=12, glow=0, smooth=True, ph=0):
        for (r0, z0), (r1, z1) in zip(prof, prof[1:]):
            l = math.hypot(z1-z0, r1-r0) or 1; nr, nz = (z1-z0)/l, (r0-r1)/l
            for i in range(n):
                a, b = ph+i*math.tau/n, ph+(i+1)*math.tau/n; A, B = (math.cos(a), math.sin(a)), (math.cos(b), math.sin(b))
                p = [(x+r0*A[0], y+r0*A[1], z0), (x+r0*B[0], y+r0*B[1], z0), (x+r1*B[0], y+r1*B[1], z1), (x+r1*A[0], y+r1*A[1], z1)]
                N = [(A[0]*nr, A[1]*nr, nz), (B[0]*nr, B[1]*nr, nz)]; N = [N[0], N[1], N[1], N[0]]
                if r0 < 1e-4: p, N = p[1:], N[1:]
                elif r1 < 1e-4: p, N = p[:3], N[:3]
                s.face(p, col, glow, N if smooth else None)
    def cyl(s, x, y, z, r, h, col, r1=None, n=10, glow=0, cap=True):
        r1 = r if r1 is None else r1; s.lathe([(r, z), (r1, z+h)], col, x, y, n, glow)
        if cap and r1 > .01: s.face([(x+r1*math.cos(i*math.tau/n), y+r1*math.sin(i*math.tau/n), z+h) for i in range(n)], col, glow)
    def ball(s, x, y, z, r, col, glow=0, n=10, m=6, sz=1):
        s.lathe([(r*math.sin(i*math.pi/m), z-r*sz*math.cos(i*math.pi/m)) for i in range(m+1)], col, x, y, n, glow)
    def tube(s, pts, r, col, n=6, glow=0):
        P = [Vector(p) for p in pts]; prev = None; ref = Vector((0, 0, 1)); R = []
        for i, p in enumerate(P):
            t = (P[min(i+1, len(P)-1)]-P[max(i-1, 0)]).normalized(); u = t.cross(ref)
            if u.length < .05: u = t.cross(Vector((1, 0, 0)))
            u.normalize(); w = u.cross(t); R.append([(p+(u*math.cos(a)+w*math.sin(a))*r, u*math.cos(a)+w*math.sin(a)) for a in (j*math.tau/n for j in range(n))])
        for A, B in zip(R, R[1:]):
            for j in range(n):
                q = [A[j], B[j], B[(j+1) % n], A[(j+1) % n]]; s.face([a for a, _ in q], col, glow, [b for _, b in q])
    def beam(s, a, b, w, h, col, glow=0):
        """두 점을 잇는 각재"""
        A, B = Vector(a), Vector(b); t = (B-A); l = t.length; t.normalize(); u = t.cross(Vector((0, 0, 1)))
        if u.length < .02: u = Vector((1, 0, 0))
        u.normalize(); v = u.cross(t); c = [A+u*x*w/2+v*y*h/2 for x, y in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; d = [p+t*l for p in c]
        for i in range(4): j = (i+1) % 4; s.face([c[j], c[i], d[i], d[j]][::-1], col, glow)
    def plate(s, outer, col, y0, y1, holes=(), glow=0):
        """x-z 평면 모양을 y0(앞)~y1(뒤)로 민다"""
        L = [outer, *holes]; flat = [p for l in L for p in l]
        for t in tessellate_polygon([[Vector((x, z, 0)) for x, z in l] for l in L]):
            a = [flat[i] for i in t]; ar = (a[1][0]-a[0][0])*(a[2][1]-a[0][1])-(a[2][0]-a[0][0])*(a[1][1]-a[0][1])
            if ar < 0: a = a[::-1]
            s.face([(x, y0, z) for x, z in a], col, glow); s.face([(x, y1, z) for x, z in a[::-1]], col, glow)
        for k, l in enumerate(L):
            ar = sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(l, l[1:]+l[:1])); q = l if (ar > 0) == (k == 0) else l[::-1]
            for a, b in zip(q, q[1:]+q[:1]): s.face([(a[0], y0, a[1]), (a[0], y1, a[1]), (b[0], y1, b[1]), (b[0], y0, b[1])], col, glow)

def arch(cx, z0, w, h, n=10, point=0):
    """문 모양 구멍. h는 전체 높이"""
    r = w/2; k = z0+h-r*(1+point); return [(cx-r, z0), (cx+r, z0)]+[(cx+r*math.cos(i*math.pi/n), k+r*math.sin(i*math.pi/n)*(1+point*math.sin(i*math.pi/n)**3)) for i in range(n+1)]

def ao(faces, rays=20, dist=6, ground=True):
    """점마다 주변에 가린 정도를 재서 색에 곱한다"""
    V, F = [], []
    for P, *_ in faces: F.append(list(range(len(V), len(V)+len(P)))); V += P
    if ground: F.append([len(V)+i for i in range(4)]); V += [Vector(p) for p in ((-400, -400, -.02), (400, -400, -.02), (400, 400, -.02), (-400, 400, -.02))]
    B = BVHTree.FromPolygons(V, F); g = math.pi*(3-math.sqrt(5)); D = [Vector((math.sqrt(1-((i+.5)/rays))*math.cos(i*g), math.sqrt(1-((i+.5)/rays))*math.sin(i*g), math.sqrt((i+.5)/rays))) for i in range(rays)]; memo = {}
    out = []
    for P, c, gl, N in faces:
        n0 = (P[1]-P[0]).cross(P[2]-P[0]); n0 = n0.normalized() if n0.length > 1e-9 else Vector((0, 0, 1)); mid = sum(P, Vector())/len(P); row = []
        for i, p in enumerate(P):
            n = N[i] if N else n0; k = (round(p.x, 2), round(p.y, 2), round(p.z, 2), round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if k not in memo:
                q = Vector((0, 0, 1)).rotation_difference(n); o = p.lerp(mid, .06)+n*.02; hit = 0
                for d in D:
                    h = B.ray_cast(o, q @ d, dist)
                    if h[0]: hit += 1-h[3]/dist
                memo[k] = 1-.75*hit/rays
            row.append(memo[k])
        out.append(row)
    return out

def split(faces, big):
    """큰 면을 나눈다. 점마다 빛을 구우므로 점이 있어야 빛이 번진다"""
    out = []; Q = list(faces)
    while Q:
        P, c, g, N = Q.pop(); n = len(P)
        if not .02 < (g if not isinstance(g, list) else 0) < .9 or n not in (3, 4): out.append((P, c, g, N)); continue
        L = [(P[i]-P[(i+1) % n]).length for i in range(n)]; i = max(range(n), key=lambda j: L[j])
        if L[i] <= big: out.append((P, c, g, N)); continue
        at = lambda A, a, b, t=.5: A[a % n].lerp(A[b % n], t)
        if n == 4: m, o = at(P, i, i+1), at(P, i+2, i+3); R = [([P[i], m, o, P[(i+3) % 4]], [i, None, None, i+3]), ([m, P[(i+1) % 4], P[(i+2) % 4], o], [None, i+1, i+2, None])]
        else: m = at(P, i, i+1); R = [([P[i], m, P[(i+2) % 3]], None), ([m, P[(i+1) % 3], P[(i+2) % 3]], None)]
        for q, _ in R: Q.append((q, c, g, None if N is None else [N[0]]*len(q)))
    return out

def uplight(faces, lamps, amb=.16):
    """아래에서 비추는 조명을 점마다 굽는다. lamps: (x, y, z, 세기, 닿는 거리). 빛은 0~1로 돌려준다"""
    V, F = [], []
    for P, *_ in faces: F.append(list(range(len(V), len(V)+len(P)))); V += P
    B = BVHTree.FromPolygons(V, F); memo = {}; out = []
    for P, c, g, N in faces:
        if not .02 < g < .9: out.append([g]*len(P)); continue
        n0 = (P[1]-P[0]).cross(P[2]-P[0]); n0 = n0.normalized() if n0.length > 1e-9 else Vector((0, 0, 1)); mid = sum(P, Vector())/len(P); row = []
        for i, p in enumerate(P):
            n = N[i] if N else n0; k = (round(p.x, 1), round(p.y, 1), round(p.z, 1), round(n.x, 1), round(n.y, 1), round(n.z, 1))
            if k not in memo:
                o = p.lerp(mid, .08)+n*.06; e = 0
                for x, y, z, w, far in lamps:
                    d = Vector((x, y, z))-o; l = d.length; d.normalize(); co = n.dot(d)
                    if co <= 0 or l > far*3: continue
                    if B.ray_cast(o, d, l-.4)[0] is None: e += w*(.25+.75*co)/(1+(l/far)**2)
                memo[k] = min(.89, amb+e)
            row.append(memo[k]*(g/.6 if g < .6 else 1))
        out.append(row)
    return out

def export(kits, path, blend=None):
    """kits: {이름: (Kit, ao 설정 또는 None)}"""
    H, blob = [], b''
    for name, (k, opt) in kits.items():
        opt = dict(opt) if opt is not None else None; up = opt.pop('up', None) if opt else None
        if up: k.f = split(k.f, opt.pop('big', 3))
        A = ao(k.f, **opt) if opt is not None else [[1]*len(f[0]) for f in k.f]; U = uplight(k.f, up) if up else [[f[2]]*len(f[0]) for f in k.f]
        s = max(max(abs(c) for p in f[0] for c in p) for f in k.f); idx, vs, ii = {}, [], []
        for (P, c, g, N), a, u in zip(k.f, A, U):
            n0 = (P[1]-P[0]).cross(P[2]-P[0])
            if n0.length < 1e-10 and len(P) > 3: n0 = (P[2]-P[0]).cross(P[3]-P[0])
            n0 = n0.normalized() if n0.length > 1e-12 else Vector((0, 0, 1)); q = []
            for i, p in enumerate(P):
                n = N[i] if N else n0; z = max(0, min(1, a[i] if g < .9 else 1)); srgb = lambda v: v
                key = tuple(round(v/s*32767) for v in (p.x, p.z, -p.y))+(0,)+tuple(round(v*127) for v in (n.x, n.z, -n.y))+(0,)+tuple(min(255, round(max(0, v*z)*255)) for v in c)+(round(min(1, u[i])*255),)
                if key not in idx: idx[key] = len(vs); vs.append(key)
                q.append(idx[key])
            for j in range(1, len(q)-1):
                if len({q[0], q[j], q[j+1]}) == 3: ii += [q[0], q[j], q[j+1]]
        v = b''.join(struct.pack('<4h4b4B', *k) for k in vs); w = 4 if len(vs) > 65535 else 2; i = np.array(ii, '<u4' if w > 2 else '<u2').tobytes(); i += b'\0'*(-len(i) % 4)
        H.append(dict(n=name, s=round(s, 5), nv=len(vs), ni=len(ii), v=len(blob), i=len(blob)+len(v), w=w)); blob += v+i; print(f'{name:12s} 점 {len(vs):6d} 삼각형 {len(ii)//3:6d}')
    h = json.dumps(H, separators=(',', ':')).encode(); d = struct.pack('<I', len(h))+h; d += b'\0'*(-len(d) % 4)+blob
    os.makedirs(os.path.dirname(path), exist_ok=True); open(path, 'wb').write(gzip.compress(d, 9, mtime=0)); print(path, os.path.getsize(path)//1024, 'KB')
    if blend: save(kits, blend)

def save(kits, path):
    """Blender에서 열어 볼 수 있는 파일"""
    bpy.ops.wm.read_factory_settings(use_empty=True); x = 0
    for name, (k, _) in kits.items():
        V, F, C = [], [], []
        for P, c, g, N in k.f: F.append(range(len(V), len(V)+len(P))); V += P; C += [(*c, 1)]*len(P)
        me = bpy.data.meshes.new(name); me.from_pydata(V, [], [list(f) for f in F]); a = me.color_attributes.new('Color', 'FLOAT_COLOR', 'CORNER'); a.data.foreach_set('color', np.array(C, 'f').ravel())
        m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Color'; m.node_tree.links.new(n.outputs[0], next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color']); me.materials.append(m)
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        w = max((v.x for v in V))-min((v.x for v in V)); o.location.x = x-min(v.x for v in V); x += w+3
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True)
