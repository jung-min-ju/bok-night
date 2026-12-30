"""도시 거리 모델을 만드는 공용 도구. 단위 m, x 동쪽, y 북쪽, z 위. 원점은 web/data.json의 지도 원점과 같다."""
import json, math, random, os, bpy
from mathutils.geometry import tessellate_polygon
from mathutils import Vector
HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
TEX = os.environ.get('TEX', os.path.join(HERE, 'out'))
MAP = json.load(open(os.path.join(REPO, 'web/data.json')))
R = random.Random(5)
pts = lambda q: [(q[i] / 5, q[i + 1] / 5) for i in range(0, len(q), 2)]
area = lambda p: sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1])) / 2
def hexc(h):
    s = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(c / 12.92 if c < .04045 else ((c + .055) / 1.055) ** 2.4 for c in s)
W = (1, 1, 1)
def shade(c, k): return tuple(min(1, x * k) for x in c)

ORDER = {'flat_base': -9.5, 'flat_walk': -6.9, 'flat_road': -6, 'flat_path': -4.9, 'line': -3.5}   # 바닥을 그리는 순서
def pack(a, t):
    """한 성분씩 앞 값과의 차이를 적고 바이트 자리끼리 모은다. gzip이 훨씬 작게 줄인다. 푸는 쪽: web/district.js의 take()"""
    import numpy as np
    a = np.ascontiguousarray(a).view(t).reshape(len(a), -1); s = {1: 'i1', 2: '<i2', 4: '<i4'}[a.dtype.itemsize]; o = b''
    for k in range(a.shape[1]):
        d = np.diff(a[:, k], prepend=a.dtype.type(0)).astype(s); bits = d.dtype.itemsize * 8; z = ((d << 1) ^ (d >> (bits - 1))).astype(s); b = np.ascontiguousarray(z).view('u1').reshape(-1, bits // 8)
        o += b.T.tobytes()
    return o
class City:
    # 건물 벽은 늘 near에 넣는다. far를 받지 않는 폰에서도 거리가 비지 않는다
    CORE = {'flat', 'office', 'glass', 'tower', 'old', 'tile', 'brick', 'stone', 'sand', 'spire', 'sky'}; core = False
    def __init__(s, cid, spawn):
        s.id, s.spawn, s.D = cid, spawn, MAP[cid]
        s.m = {}; s.hide = []; s.blocks = []; s.far_blocks = []   # far_blocks는 먼 구역이 화면에 들어온 뒤에만 막는다
        s.lights = []; s.glows = []; s.gz = None   # 밤빛을 구울 등, 번지는 불빛, 자세한 바닥의 네모(x, y, 한 변)
        s.roads = [(w, pts(q), k) for k, w, _, q in s.D['s'] if k == 0]
        s.cross = [pts(q) for k, w, _, q in s.D['s'] if k == 2]
    # --- 기본 도형 ---
    hang = False   # 켜 둔 동안 그린 것은 0시 앞뒤에 걷는 줄과 등이 된다
    def buf(s, mat, zone=0):
        if s.hang: mat, zone = mat + '~', 0
        return s.m.setdefault((mat, zone), dict(v=[], uv=[], c=[], n=[], f=[], sm=[]))
    def zone(s, x, y): return 0 if math.hypot(x - s.spawn[0], y - s.spawn[1]) < 110 else 1
    def face(s, mat, P, uv=None, c=W, smooth=False, z=None, n=None):
        x = sum(p[0] for p in P) / len(P); y = sum(p[1] for p in P) / len(P)
        b = s.buf(mat, 0 if s.core or mat in s.CORE else s.zone(x, y) if z is None else z); k = len(b['v'])
        b['v'] += P; b['n'] += n or [None] * len(P); b['uv'] += uv or [(0, 0)] * len(P)
        b['c'] += c if isinstance(c, list) else [c] * len(P)
        b['f'].append(tuple(range(k, k + len(P)))); b['sm'].append(smooth)
    def rect(s, mat, a, b, z0, z1, u=(0, 1), v=(0, 1), c=W, flip=False):
        l = math.dist(a, b); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if s.gz and z1 - z0 > 1 and (l > 4.5 or z1 - z0 > 5) and mat in s.CORE | {'paint'} and s.dist(*m) < 75 + l / 2 and z0 < 12:
            # 밤빛은 꼭짓점에 굽는다. 가까운 벽은 빛이 번지는 모양이 보이게 잘게 나눈다
            n = max(1, math.ceil(l / 3.6)); zs = [z0]
            while zs[-1] < min(z1, 13) - .1: zs.append(min(z1, zs[-1] + 3.2))
            if zs[-1] < z1: zs.append(z1)
            g = s.gz; s.gz = None; L = lambda p, q, t: p + (q - p) * t
            for i in range(n):
                t0, t1 = i / n, (i + 1) / n; A, B = [(L(a[0], b[0], t), L(a[1], b[1], t)) for t in (t0, t1)]
                for e0, e1 in zip(zs, zs[1:]): s.rect(mat, A, B, e0, e1, (L(*u, t0), L(*u, t1)), (L(*v, (e0 - z0) / (z1 - z0)), L(*v, (e1 - z0) / (z1 - z0))), c, flip)
            s.gz = g; return
        P = [(*a, z0), (*b, z0), (*b, z1), (*a, z1)]; U = [(u[0], v[0]), (u[1], v[0]), (u[1], v[1]), (u[0], v[1])]
        if flip: P.reverse(); U.reverse()
        s.face(mat, P, U, c)
    def box(s, mat, x, y, z, w, d, h, r=0, c=W, uv=None, top=None, bottom=False, taper=1, skip=()):
        """uv: 앞뒤(±y) 면에 넣을 그림 칸 (u0,v0,u1,v1). 옆면은 가장자리 색.
        skip: 안 보이는 면 (0 앞(-y), 1 오른쪽, 2 뒤, 3 왼쪽, 4 위)"""
        C, S = math.cos(r), math.sin(r)
        P = lambda a, b, e, k=1: (x + a * k * C - b * k * S, y + a * k * S + b * k * C, e)
        A = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2)]
        for i in range(4):
            if i in skip: continue
            a, b = A[i], A[(i + 1) % 4]
            U = None
            if uv: U = [(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])] if i % 2 == 0 else [(uv[0] + .003, uv[1] + .003)] * 4
            s.face(mat, [P(*a, z), P(*b, z), P(*b, z + h, taper), P(*a, z + h, taper)], U, c)
        e = [(uv[0] + .003, uv[1] + .003)] * 4 if uv else None
        if 4 not in skip: s.face(mat, [P(*a, z + h, taper) for a in A], e, top or c)
        if bottom: s.face(mat, [P(*a, z) for a in A[::-1]], e, c)
    def cyl(s, mat, x, y, z, r0, r1, h, n=10, c=W, cap=True, uv=None, u=1, v=1, smooth=True):
        ring = lambda r, e: [(x + math.cos(2 * math.pi * i / n) * r, y + math.sin(2 * math.pi * i / n) * r, e) for i in range(n)]
        a, b = ring(r0, z), ring(r1, z + h)
        for i in range(n):
            j = (i + 1) % n
            U = [(i / n * u, 0), ((i + 1) / n * u, 0), ((i + 1) / n * u, v), (i / n * u, v)] if uv is None else [uv] * 4
            s.face(mat, [a[i], a[j], b[j], b[i]], U, c, smooth)
        if cap and r1 > .001: s.face(mat, b, [uv or (0, 0)] * n, c)
    def lathe(s, mat, x, y, prof, n=16, c=W, uv=None, u=1, v=1):
        for k, ((r0, z0), (r1, z1)) in enumerate(zip(prof, prof[1:])):
            L = len(prof) - 1
            for i in range(n):
                A, B = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n
                P = [(x + math.cos(A) * r0, y + math.sin(A) * r0, z0), (x + math.cos(B) * r0, y + math.sin(B) * r0, z0), (x + math.cos(B) * r1, y + math.sin(B) * r1, z1), (x + math.cos(A) * r1, y + math.sin(A) * r1, z1)]
                U = [uv] * 4 if uv else [(i / n * u, k / L * v), ((i + 1) / n * u, k / L * v), ((i + 1) / n * u, (k + 1) / L * v), (i / n * u, (k + 1) / L * v)]
                if r1 < 1e-4: P, U = P[:3], U[:3]
                elif r0 < 1e-4: P, U = [P[0], P[2], P[3]], [U[0], U[2], U[3]]
                s.face(mat, P, U, c, True)
    def cap(s, mat, p, z, c=W, scale=0):
        P = [Vector((a, b, 0)) for a, b in p]
        for t in tessellate_polygon([P]):
            q = [p[i] for i in t]
            if area(q) < 0: q.reverse()
            s.face(mat, [(a, b, z(a, b) if callable(z) else z) for a, b in q], [(a * scale, b * scale) for a, b in q], c)
    def extrude(s, mat, p, z0, z1, c=W, top=True):
        for a, b in zip(p, p[1:] + p[:1]): s.rect(mat, a, b, z0, z1, c=c)
        if top: s.cap(mat, p, z1, c)
    # --- 도로와의 거리 ---
    def road(s, x, y, skip=None):
        """가장 가까운 차도 가장자리까지의 거리. 음수면 차도 위."""
        best = 1e9
        for w, p, _ in s.roads:
            if p is skip: continue
            for a, b in zip(p, p[1:]):
                dx, dy = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy or 1)))
                best = min(best, math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) - w / 2)
        return best
    def crossing(s, x, y):
        best = 1e9
        for p in s.cross:
            for a, b in zip(p, p[1:]):
                dx, dy = b[0] - a[0], b[1] - a[1]; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy or 1)))
                best = min(best, math.hypot(x - a[0] - dx * t, y - a[1] - dy * t))
        return best
    def walk_road(s, R0, step, off, f, cx=None, cy=None, minw=0):
        """차도 가장자리를 step 간격으로 걸으며 f(x, y, 방향, 쪽)를 부른다. 교차로와 횡단보도는 건너뛴다."""
        cx = s.spawn[0] if cx is None else cx; cy = s.spawn[1] if cy is None else cy
        for w, p, _ in s.roads:
            if w < minw: continue
            for a, b in zip(p, p[1:]):
                l = math.hypot(b[0] - a[0], b[1] - a[1])
                if l < step: continue
                dx, dy = (b[0] - a[0]) / l, (b[1] - a[1]) / l
                for side in (1, -1):
                    t = step / 2
                    while t < l:
                        x, y = a[0] + dx * t - dy * side * (w / 2 + off), a[1] + dy * t + dx * side * (w / 2 + off)
                        if math.hypot(x - cx, y - cy) < R0 and s.road(x, y, p) > .4 and s.road(x, y) > off - .3: f(x, y, math.atan2(dy, dx), side)
                        t += step
    @staticmethod
    def within(q):
        """다각형 안의 한 점(가장 큰 삼각형의 가운데)."""
        t = max(tessellate_polygon([[Vector((*a, 0)) for a in q]]), key=lambda t: abs(area([q[i] for i in t]))); return [round(sum(q[i][k] for i in t) / 3, 2) for k in (0, 1)]
    def inside(s, x, y, pad=0):
        for b in s.D['b']:
            if len(b) > 2 and b[2]: continue
            p = pts(b[1]); ins = False
            for a, q in zip(p, p[1:] + p[:1]):
                if (a[1] > y) != (q[1] > y) and x < (q[0] - a[0]) * (y - a[1]) / (q[1] - a[1]) + a[0]: ins = not ins
                if pad:
                    dx, dy = q[0] - a[0], q[1] - a[1]; t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy or 1)))
                    if math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < pad: return True
            if ins: return True
        return False
    def water(s, x, y):
        for r in s.D['w']:
            ins = False
            for h in r:
                p = pts(h)
                for a, q in zip(p, p[1:] + p[:1]):
                    if (a[1] > y) != (q[1] > y) and x < (q[0] - a[0]) * (y - a[1]) / (q[1] - a[1]) + a[0]: ins = not ins
            if ins: return True
        return False
    def dist(s, x, y): return math.hypot(x - s.spawn[0], y - s.spawn[1])
    def stripe(s, x, y, r, w, l, c):
        C, S = math.cos(r), math.sin(r); s.face('line', [(x + a * C - b * S, y + a * S + b * C, .005) for a, b in ((-l / 2, -w / 2), (l / 2, -w / 2), (l / 2, w / 2), (-l / 2, w / 2))], c=c, z=0)
    def sight(s, x, y, lm, deg=7):
        """시작점에서 명소를 보는 길목인가. 여기에는 나무와 등을 두지 않는다."""
        a, b = s.start[:2]; d = math.degrees(math.atan2(lm[0] - a, lm[1] - b) - math.atan2(x - a, y - b)); d = (d + 180) % 360 - 180
        return abs(d) < deg + 90 / max(6, math.hypot(x - a, y - b)) and math.hypot(x - a, y - b) < math.hypot(lm[0] - a, lm[1] - b)
    def block(s, x, y, w, d, r=0):
        C, S = math.cos(r), math.sin(r)
        (s.blocks if s.core or s.zone(x, y) == 0 else s.far_blocks).append([[round(x + a * C - b * S, 2), round(y + a * S + b * C, 2)] for a, b in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])
    # --- 그림 칸 ---
    @staticmethod
    def V(i): return (i % 16 / 16 + .001, .7510, (i % 16 + 1) / 16 - .001, .9990)
    @staticmethod
    def Hs(i): return (i % 4 / 4 + .001, 1 - (256 + (i // 4 + 1) * 64) / 1024 + .001, (i % 4 + 1) / 4 - .001, 1 - (256 + i // 4 * 64) / 1024 - .001)
    @staticmethod
    def Sh(i): return (i % 4 / 4 + .001, 1 - (512 + (i // 4 % 2 + 1) * 192) / 1024 + .001, (i % 4 + 1) / 4 - .001, 1 - (512 + i // 4 % 2 * 192) / 1024 - .001)
    @staticmethod
    def Lt(i): return ((i * 64 + 20) / 1024, 1 - 940 / 1024, (i * 64 + 44) / 1024, 1 - 916 / 1024)
    SLAT = (.501, .003, .749, .122); CLOCK = (.7505, .0005, .8745, .1245)
    def lit(s, x, y, z, w, d, h, i=0, r=0): s.box('sign', x, y, z, w, d, h, r, uv=s.Lt(i), bottom=True)
    # --- 건물 ---
    def walls(s, mat, p, z0, z1, bay=3.2, fl=3.4, n=8, c=W, off=None, open_=False):
        for a, b in [p] if open_ else zip(p, p[1:] + p[:1]):
            l = math.hypot(b[0] - a[0], b[1] - a[1])
            if l < .3: continue
            k = max(1, round(l / bay)); f = max(1, round((z1 - z0) / fl)); o = R.randrange(n) / n; v = R.randrange(n) / n if off is None else off
            if l < bay * .6: s.rect('paint', a, b, z0, z1, c=shade(c, .72)); continue
            s.rect(mat, a, b, z0, z1, (o, o + k / n), (v, v + f / n), c)
    def parapet(s, p, z, c, h=1.0):
        n = len(p); q = []
        for i in range(n):
            a, b, d = Vector(p[i - 1]), Vector(p[i]), Vector(p[(i + 1) % n]); e = (b - a).normalized() if (b - a).length else Vector((1, 0)); f = (d - b).normalized() if (d - b).length else e
            m = Vector((-(e.y + f.y), e.x + f.x)); m = m.normalized() * .35 if m.length > .1 else m; q.append((b.x + m.x, b.y + m.y))
        for i in range(n):
            j = (i + 1) % n; s.rect('paint', p[i], p[j], z, z + h, c=c); s.rect('paint', q[i], q[j], z, z + h, c=shade(c, .6), flip=True)
            s.face('paint', [(*p[i], z + h), (*p[j], z + h), (*q[j], z + h), (*q[i], z + h)], c=shade(c, 1.1))
    def flat(s, mat, P, sc=.25, c=W):
        """바닥 조각. 자세한 바닥(gz) 안쪽은 그 바닥이 대신하므로 잘라 낸다."""
        def cut(q, k, v, sg):
            r = []
            for a, b in zip(q, q[1:] + q[:1]):
                da, db = sg * (a[k] - v), sg * (b[k] - v)
                if da >= 0: r.append(a)
                if da * db < 0: f = da / (da - db); r.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
            return r
        if s.gz:
            x, y, S = s.gz; h = S / 2; mid = cut(cut(P, 0, x - h, 1), 0, x + h, -1); Q = [cut(P, 0, x - h, -1), cut(P, 0, x + h, 1), cut(mid, 1, y - h, -1) if mid else [], cut(mid, 1, y + h, 1) if mid else []]
        else: Q = [P]
        for q in Q:
            if len(q) > 2 and abs(area(q)) > 1e-4: ox, oy = (0, 0) if mat == 'flat_base' else (round(q[0][0] / 4) * 4, round(q[0][1] / 4) * 4); s.face(mat, [(a, b, 0) for a, b in q], [((a - ox) * sc, (b - oy) * sc) for a, b in q], c, z=0)
    def strip(s, p, w):
        """길 하나를 이루는 다각형들."""
        for i, (a, b) in enumerate(zip(p, p[1:])):
            if s.dist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) > 900 + math.dist(a, b) / 2: continue
            l = math.dist(a, b) or 1; ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = -uy * w / 2, ux * w / 2; e = w * .2; yield [(a[0] - nx - ux * e, a[1] - ny - uy * e), (b[0] - nx + ux * e, b[1] - ny + uy * e), (b[0] + nx + ux * e, b[1] + ny + uy * e), (a[0] + nx - ux * e, a[1] + ny - uy * e)]
        for i, (x, y) in enumerate(p):   # 가까운 모퉁이만 둥글게
            if w > 2 and s.dist(x, y) < 160: yield [(x + math.cos(i * math.pi / 4) * w / 2, y + math.sin(i * math.pi / 4) * w / 2) for i in range(8)]
    def paving(s, R0, sc=.25):
        """땅, 인도, 차도, 오솔길, 건널목. 자세한 구역에서는 화면의 단순한 바닥을 쓰지 않는다."""
        x, y = s.spawn; B = 6000; s.flat('flat_base', [(-B, -B), (B, -B), (B, B), (-B, B)], sc)
        near = lambda p, r: min(math.hypot(a - x, b - y) for a, b in p) < r
        for w, p, _ in s.roads:
            for q in s.strip(p, w + 5): s.flat('flat_walk', q, sc)
            for q in s.strip(p, w): s.flat('flat_road', q, sc)
            if w >= 8 and near(p, 320): s.along(p, 9, 2, lambda x, y, r: s.stripe(x + math.cos(r) * 1.5, y + math.sin(r) * 1.5, r, .16, 3, hexc('#d9d6cc')))
        for k, w, _, q in s.D['s']:
            p = pts(q)
            if k == 1 and near(p, 700):
                for q in s.strip(p, w): s.flat('flat_path', q, sc, (.93, .9, .86))
            elif k == 2: s.along(p, 1.1, .4, lambda x, y, r: s.stripe(x + math.cos(r) * .27, y + math.sin(r) * .27, r, 3.6, .55, hexc('#d9d6cc')))
    def along(s, p, gap, s0, f):
        t = s0
        for a, b in zip(p, p[1:]):
            l = math.dist(a, b); r = math.atan2(b[1] - a[1], b[0] - a[0])
            while t < l: f(a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l, r); t += gap
            t -= l
    # --- 빛 ---
    def light(s, x, y, z, e, c='#ffb469', size=.3, glow=0):
        """밤에 켜지는 등. e는 밝기(W), glow는 번지는 불빛의 지름(m)."""
        s.lights.append(('p', x, y, z, e, hexc(c), size))
        if glow: s.glow(x, y, z, glow, c)
    def panel(s, x, y, z, a, w, h, e, c='#ffc98a'):
        """불 켜진 가게 앞처럼 a 방향으로 빛을 내는 판."""
        s.lights.append(('a', x, y, z, e, hexc(c), (a, w, h)))
    def glow(s, x, y, z, d, c='#ffb469'):
        if s.dist(x, y) < 130: s.glows.append([round(v, 2) for v in (x, y, z, d)] + [int(c[1:], 16)] + ([1] if s.hang else []))
    def string(s, a, b, z0, z1, sag, n, f, c='#2a2622'):
        """두 점 사이에 늘어진 줄. f(x, y, z, i)가 매달린 것을 그린다."""
        s.hang = True; P = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z0 + (z1 - z0) * t - sag * 4 * t * (1 - t)) for t in [i / (n + 1) for i in range(n + 2)]]; r = math.atan2(b[1] - a[1], b[0] - a[0]); nx, ny = -math.sin(r) * .012, math.cos(r) * .012; k = hexc(c)
        for p, q in zip(P, P[1:]):
            s.face('paint', [(p[0] - nx, p[1] - ny, p[2]), (q[0] - nx, q[1] - ny, q[2]), (q[0] - nx, q[1] - ny, q[2] + .025), (p[0] - nx, p[1] - ny, p[2] + .025)], c=k); s.face('paint', [(q[0] + nx, q[1] + ny, q[2]), (p[0] + nx, p[1] + ny, p[2]), (p[0] + nx, p[1] + ny, p[2] + .025), (q[0] + nx, q[1] + ny, q[2] + .025)], c=k)
        for i, p in enumerate(P[1:-1]): f(*p, i)
        s.hang = False
    def ridge(s, r, a0, a1, h, seed=1, c='#5c7350', base=0):
        """멀리 겹쳐 보이는 산 능선. 각도는 북쪽 0도, 시계 방향. h(t)는 능선의 높이, 안개에 다 묻히지 않는 haze 재질을 쓴다."""
        n = max(8, round((a1 - a0) / 2.2)); g = random.Random(seed); ph = [g.random() * 6.28 for _ in range(4)]; x, y = s.spawn; k = hexc(c); rows = []
        for i in range(n + 1):
            t = i / n; a = math.radians(a0 + (a1 - a0) * t); H = h(t) * (1 + .13 * math.sin(t * 17 + ph[0]) + .08 * math.sin(t * 41 + ph[1]) + .04 * math.sin(t * 97 + ph[2])); w = 1 + .1 * math.sin(t * 23 + ph[3])
            rows.append([(x + math.sin(a) * R_, y + math.cos(a) * R_, z) for R_, z in ((r * .8, base), (r * (.9 + .03 * w * math.sin(t * 60)), H * .5), (r, H))])
        for p, q in zip(rows, rows[1:]):
            for j in range(2): s.face('haze', [q[j], p[j], p[j + 1], q[j + 1]], c=k, smooth=True, z=0)
    def stall(s, x, y, r, a='#c8342b', b='#f4ead6', goods=('#e8a13a', '#c9502e', '#f2d9a0'), w=2.6):
        """줄무늬 차양을 단 작은 노점: 나무 매대, 쌓은 물건, 매단 전구."""
        C, S = math.cos(r), math.sin(r); at = lambda u, v: (x + u * C - v * S, y + u * S + v * C); d = 1.3; A, B = hexc(a), hexc(b); w2 = w / 2
        s.box('paint', x, y, .12, w, d * .8, .78, r, hexc('#8a5f3a'), top=hexc('#b88a58')); s.block(x, y, w, d, r)
        for k in range(5): s.box('paint', *at(-w2 + (k + .5) * w / 5, -d * .41), .18, .03, .03, .66, r, hexc('#5f3f26'))
        for u in (-w2, w2):
            for v in (-d * .5, d * .5): s.box('paint', *at(u, v), 0, .06, .06, 2.35 if v > 0 else 2.1, r, hexc('#4a3a2c'))
        n = 8
        for k in range(n):
            u0, u1 = -w2 - .15 + (w + .3) * k / n, -w2 - .15 + (w + .3) * (k + 1) / n; c = A if k % 2 else B; P = [(*at(u0, -d * .95), 2.02), (*at(u1, -d * .95), 2.02), (*at(u1, d * .6), 2.5), (*at(u0, d * .6), 2.5)]
            s.face('paint', P, c=c); s.face('paint', P[::-1], c=shade(c, .7)); f = [(*at(u0, -d * .95), 1.8), (*at(u1, -d * .95), 1.8), P[1], P[0]]; s.face('paint', f, c=c); s.face('paint', f[::-1], c=shade(c, .7))
        for i in range(10): u, v = -w2 + .25 + (i % 5) * (w - .5) / 4, -.28 + (i // 5) * .42; s.lathe('paint', *at(u, v), [(.13, .9), (.17, 1.0), (.12, 1.14), (0, 1.2)], 6, hexc(goods[i % len(goods)]))
        for u in (-w * .3, 0, w * .3): X, Y = at(u, -.35); s.lathe('sign', X, Y, [(.02, 1.72), (.07, 1.78), (.06, 1.88), (0, 1.94)], 6, W, uv=s.Lt(4)[:2]); s.glow(X, Y, 1.8, .8, '#ffb35a')
        X, Y = at(0, -.6); s.light(X, Y, 1.7, 60, '#ffbe78', .15)
    # --- 잎: 잎 무더기 그림을 붙인 판. 법선을 나무 가운데에서 바깥으로 두어 둥글게 빛을 받는다 ---
    def card(s, x, y, z, w, h, d, up, uv, c0, c1, o):
        """d: 판이 보는 방향, up: 판의 위쪽, o: 나무 가운데"""
        D = Vector(d).normalized(); U = Vector(up); U = (U - D * U.dot(D)).normalized(); X = U.cross(D); C = Vector((x, y, z)); P = [C - X * w / 2 - U * h / 2, C + X * w / 2 - U * h / 2, C + X * w / 2 + U * h / 2, C - X * w / 2 + U * h / 2]
        N = [tuple((p - Vector(o)).normalized() * .8 + Vector((0, 0, .35))) for p in P]; s.face('foliage', [tuple(p) for p in P], [(uv[0], uv[1]), (uv[2], uv[1]), (uv[2], uv[3]), (uv[0], uv[3])], [c0, c0, c1, c1], n=N)
    LEAF = [(.004, .504, .496, .996), (.504, .504, .996, .996)]; FLOWER = (.004, .004, .496, .496); FROND = (.504, .004, .996, .496)
    def bush(s, x, y, z, rx, ry, rz, n, size, tint='#a5cf78', uv=None, flower=0):
        g = hexc(tint)
        for i in range(n):
            a = i * 2.399 + R.random() * .5; e = 1 - 2 * (i + .5) / n; e = e * .8 + .15; q = math.sqrt(max(0, 1 - e * e)) * (.55 + .4 * R.random()); X, Y, Z = x + math.cos(a) * q * rx, y + math.sin(a) * q * ry, z + e * rz * .75
            k = .55 + .5 * (e + 1) / 2; f = R.random() < flower; t = (1, 1, 1) if f else g; w = size * (.8 + .5 * R.random())
            s.card(X, Y, Z, w, w, (math.cos(a) + R.uniform(-.5, .5), math.sin(a) + R.uniform(-.5, .5), e * .6 + .15), (R.uniform(-.5, .5), R.uniform(-.5, .5), 1), uv or (s.FLOWER if f else s.LEAF[i % 2]), shade(t, k * .7), shade(t, k * 1.25), (x, y, z - rz * .4))
    # --- 거리 소품 ---
    def car(s, x, y, r, body, roof=None, bus=False, sign=None):
        C, S = math.cos(r), math.sin(r); at = lambda a, b: (x + a * C - b * S, y + a * S + b * C); dk = hexc('#1a2126'); roof = roof or body
        if bus:
            L, B, Hh = 11.4, 2.5, 4.3
            s.box('paint', x, y, .35, L, B, 1.0, r, body); s.box('paint', x, y, 1.35, L - .06, B - .06, .85, r, dk); s.box('paint', x, y, 2.2, L, B, .5, r, body); s.box('paint', x, y, 2.7, L - .06, B - .06, .85, r, dk); s.box('paint', x, y, 3.55, L, B, .55, r, body, top=roof)
            for z in (1.4, 2.75):
                for q in (-1, 1): s.face('sign', [(*at(q * a, q * (B / 2 + .01)), z + e) for a, e in ((5.3, .1), (-5.3, .1), (-5.3, .7), (5.3, .7))], [(s.Lt(0)[0], s.Lt(0)[1])] * 4, W)
            wh = (-3.9, 3.7); ww = 1.05; s.block(x, y, L, B, r)
        else:
            L, B = 4.6, 1.75
            s.box('paint', x, y, .28, L, B, .55, r, body, taper=.97); X, Y = at(-.15, 0); s.box('paint', X, Y, .83, 2.7, B * .94, .52, r, dk, top=roof, taper=.8); s.box('paint', X, Y, 1.35, 2.0, B * .74, .05, r, roof)
            wh = (-1.4, 1.42); ww = .82; s.block(x, y, L, B, r)
            if sign is not None: s.box('sign', *at(-.1, 0), 1.4, .28, .85, .22, r, uv=s.Lt(sign))
        for a in wh:
            for q in (-1, 1):
                X, Y = at(a, q * (B / 2 - .1)); n = 14 if s.dist(x, y) < 45 else 8; rr = .33 if not bus else .48
                P = [(X + math.cos(i * 2 * math.pi / n) * rr * C + q * -.12 * S, Y + math.cos(i * 2 * math.pi / n) * rr * S + q * .12 * C, rr + math.sin(i * 2 * math.pi / n) * rr) for i in range(n)]
                s.face('paint', P if q < 0 else P[::-1], c=hexc('#16181a'))
                if n > 8: H = [(X + math.cos(i * math.pi / 4) * rr * .55 * C + q * -.13 * S, Y + math.cos(i * math.pi / 4) * rr * .55 * S + q * .13 * C, rr + math.sin(i * math.pi / 4) * rr * .55) for i in range(8)]; s.face('paint', H if q < 0 else H[::-1], c=hexc('#a9afb2'))
        for q in (-1, 1):
            for e, i in ((L / 2 - .02, 1), (-L / 2 + .02, 2)): s.lit(*at(e, q * B * .36), .62 if not bus else .8, .08, .3, .15, i, r)
    def lamp(s, x, y, h=7, r=0, arm=1.6, c='#4a5054', i=0):
        c = hexc(c); s.cyl('paint', x, y, 0, .11, .07, h, 7, c); X, Y = x + math.cos(r) * arm / 2, y + math.sin(r) * arm / 2
        s.box('paint', X, Y, h - .1, arm, .09, .09, r, c); s.lit(x + math.cos(r) * arm, y + math.sin(r) * arm, h - .22, .7, .28, .1, i, r)
        if s.dist(x, y) < 95: s.light(x + math.cos(r) * arm, y + math.sin(r) * arm, h - .5, 260, ['#ffc887', '#e8f1ff'][min(i, 1)], .3, 2.6)
    def palm(s, x, y, h=7, fr=10, trunk='#8a6d4c', leaf='#a9c96a', wrap=False, dates=False):
        d = s.dist(x, y); n = 8 if d < 40 else 5; bx, by = (R.random() - .5) * .8, (R.random() - .5) * .8; k = 7 if d < 40 else 3; T = hexc(trunk); at = lambda t: (x + bx * t * t, y + by * t * t)
        for i in range(k):   # 잎자루 자국이 층층이 남은 줄기
            a, b = i / k, (i + 1) / k; r0, r1 = (.25 - .07 * a) * .92, (.25 - .07 * b) * 1.12
            for j in range(n):
                A, B = 2 * math.pi * j / n, 2 * math.pi * (j + 1) / n; P = lambda t, g, r: (at(t)[0] + math.cos(g) * r, at(t)[1] + math.sin(g) * r, h * t)
                s.face('paint', [P(a, A, r0), P(a, B, r0), P(b, B, r1), P(b, A, r1)], [(0, 0)] * 4, [shade(T, .72)] * 2 + [shade(T, 1.1)] * 2, True)
        X, Y = x + bx, y + by; g = hexc(leaf); fr = 22 if d < 40 else 15 if d < 80 else 10; sg = 5 if d < 40 else 3; U = s.FROND
        for i in range(fr):
            a = i * 2.399; e = 1 - i / fr; L = (2.9 + R.random() * .8) * (1 - .25 * e); C, S = math.cos(a), math.sin(a); pt = []; px = 0; pz = h; th = .15 + 1.15 * e; k0 = .62 + .55 * e
            for j in range(sg + 1): pt.append((px, pz)); px += math.cos(th) * L / sg; pz += math.sin(th) * L / sg; th -= (1.9 + .5 * R.random()) / sg
            w = 1.15 if d < 80 else 1.5
            for j in range(sg):
                q = [(X + C * pt[m][0] + S * w / 2 * o, Y + S * pt[m][0] - C * w / 2 * o, pt[m][1] + (.0 if o else 0)) for m, o in ((j, -1), (j, 1), (j + 1, 1), (j + 1, -1))]; u0, u1 = U[0] + (U[2] - U[0]) * j / sg, U[0] + (U[2] - U[0]) * (j + 1) / sg
                N = [(C * .45 + o * S * .3, S * .45 - o * C * .3, .8) for o in (-1, 1, 1, -1)]; s.face('foliage', q, [(u0, U[1]), (u0, U[3]), (u1, U[3]), (u1, U[1])], [shade(g, k0 * (.7 + .5 * j / sg))] * 2 + [shade(g, k0 * (.7 + .5 * (j + 1) / sg))] * 2, n=N)
        if dates and d < 60:
            for i in range(4): a = i * 1.57 + .4; s.lathe('paint', X + math.cos(a) * .42, Y + math.sin(a) * .42, [(0, h - 1.0), (.16, h - .8), (.17, h - .45), (0, h - .1)], 5, hexc('#9a5a1e'))
        if wrap and d < 90:   # 줄기를 감은 작은 전구
            for i in range(26 if d < 50 else 12): t = .1 + .8 * i / 26 * (1 if d < 50 else 2.1); a = i * 1.9; q = at(t); C, S = math.cos(a), math.sin(a); s.rect('sign', (q[0] + C * .25 + S * .035, q[1] + S * .25 - C * .035), (q[0] + C * .25 - S * .035, q[1] + S * .25 + C * .035), h * t, h * t + .07, *[(u, v) for u, v in ((s.Lt(0)[0], s.Lt(0)[2]), (s.Lt(0)[1], s.Lt(0)[3]))])
            s.light(x + .75, y - .4, h * .3, 14, '#ffb060', .4); s.glow(x, y, h * .45, 3.2, '#8a5a24')
    def tree(s, x, y, h=6, rad=2.2, leaf='#a8cf7e', trunk='#5c4836', flower=0):
        """휘어진 줄기와 가지, 잎 무더기 그림을 붙인 판으로 만든 나무."""
        d = s.dist(x, y); T = hexc(trunk); n = 7 if d < 50 else 4; hb = h * .42; lx, ly = R.uniform(-.3, .3), R.uniform(-.3, .3)
        def limb(p, q, r0, r1):
            D = (Vector(q) - Vector(p)).normalized(); X = D.orthogonal().normalized(); Y = D.cross(X); a, b = [[tuple(Vector(o) + (X * math.cos(2 * math.pi * i / n) + Y * math.sin(2 * math.pi * i / n)) * r) for i in range(n)] for o, r in ((p, r0), (q, r1))]
            for i in range(n): j = (i + 1) % n; s.face('paint', [a[i], a[j], b[j], b[i]], None, [shade(T, .7)] * 2 + [T] * 2, True)
        f = (x + lx, y + ly, hb); limb((x, y, 0), f, .23, .16); K = 4 if d < 50 else 2 if d < 90 else 0
        for i in range(K): a = i * 6.283 / K + R.random(); limb(f, (f[0] + math.cos(a) * rad * .6, f[1] + math.sin(a) * rad * .6, h * .72 + R.random() * .4), .12, .05)
        s.bush(f[0], f[1], h * .74, rad, rad, h * .3, 44 if d < 30 else 28 if d < 60 else 14 if d < 100 else 8, rad * (.72 if d < 30 else .85 if d < 60 else 1.15 if d < 100 else 1.5), leaf, flower=flower)
    def rail(s, p, h=1.1, gap=2.2, c='#aeb6ba', bars=(.35, .7, 1.05), t=.05):
        c = hexc(c)
        for a, b in zip(p, p[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1]); r = math.atan2(b[1] - a[1], b[0] - a[0]); n = max(1, round(l / gap))
            for i in range(n): s.box('paint', a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0, .09, .09, h, r, c, skip=(4,))
            for z in bars: s.box('paint', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, l, t, t, r, c, skip=(1, 3))
    # --- 내보내기 ---
    def export(s, tex, order, out, pave=None):
        """Blender 메시로 만들어 삼각형과 법선을 얻고, 낮의 그늘(AO)과 밤의 등불을 Cycles로 구워 web/district.js가 읽는 near와 far로 쓴다."""
        import numpy as np, gzip, struct, time
        from PIL import Image, ImageDraw, ImageFilter
        t0 = time.time(); FAST = int(os.environ.get('FAST', 0)); ns, na = (12, 6) if FAST else (200, 40)
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; objs = []
        for (name, z), b in s.m.items():
            cells = {}
            for f, sm in zip(b['f'], b['sm']):
                x = sum(b['v'][i][0] for i in f) / len(f) - s.spawn[0]; y = sum(b['v'][i][1] for i in f) / len(f) - s.spawn[1]
                cells.setdefault(0 if name.startswith('flat_') or name[-1] == '~' else (x > 0) + 2 * (y > 0), []).append((f, sm))
            for q, fs in cells.items():
                ix, F = {}, []; key = lambda i: (tuple(round(t, 3) for t in b['v'][i]), tuple(round(t, 4) for t in b['uv'][i]), tuple(round(t, 3) for t in b['c'][i]))
                V_, U_, C_, N_ = [], [], [], []
                for f, sm in fs:
                    g = []
                    for i in f:
                        k = key(i) if sm else (key(i), f[0])
                        if k not in ix: ix[k] = len(V_); V_.append(b['v'][i]); U_.append(b['uv'][i]); C_.append(b['c'][i]); N_.append(b['n'][i] or (9, 9, 9))
                        g.append(ix[k])
                    F.append(g)
                me = bpy.data.meshes.new(f'{name}_{z}_{q}'); me.from_pydata(V_, [], F); me.polygons.foreach_set('use_smooth', [t for _, t in fs]); me.update()
                o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o); objs.append((name, z, o, np.array(U_, 'f'), np.array(C_, 'f'), np.array(N_, 'f')))
        sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.device = 'CPU'; cy.use_denoising = False; cy.max_bounces = 2; cy.diffuse_bounces = 2; cy.sample_clamp_indirect = 3; bk = sc.render.bake; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
        w.light_settings.distance = 5; mat = bpy.data.materials.new('m'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear(); df = nt.nodes.new('ShaderNodeBsdfDiffuse'); df.inputs[0].default_value = (.55, .5, .45, 1); mo = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(df.outputs[0], mo.inputs[0])
        for name, z, o, *_ in objs:
            o.data.materials.append(mat)
            if name in ('jet', 'line', 'haze', 'sky') or name.startswith('flat_'): o.hide_render = True
            if name in ('sign', 'foliage') or name[-1] == '~': o.visible_shadow = False; o.visible_diffuse = False
        for i, (k, x, y, z, e, c, d) in enumerate(s.lights):   # 등을 놓는다
            L = bpy.data.lights.new(f'l{i}', 'POINT' if k == 'p' else 'AREA'); L.energy = e * 3; L.color = c; o = bpy.data.objects.new(L.name, L); o.location = (x, y, z); sc.collection.objects.link(o)
            if k == 'p': L.shadow_soft_size = d
            else: L.shape = 'RECTANGLE'; L.size, L.size_y = d[1:]; o.rotation_euler = (math.pi / 2, 0, d[0] + math.pi / 2); L.spread = 2.6
        def bake(o, kind, n):
            cy.samples = n; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type=kind, **({'pass_filter': {'DIRECT', 'INDIRECT'}} if kind == 'DIFFUSE' else {}))
        ao, li_ = {}, {}
        bk.target = 'VERTEX_COLORS'
        for name, z, o, *_ in objs:
            if o.hide_render: continue
            for kind, n, D in (('AO', na, ao), ('DIFFUSE', ns, li_)):
                if kind == 'AO' and name == 'foliage' or kind == 'DIFFUSE' and (z or not s.lights): continue
                a = o.data.color_attributes.new(kind, 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bake(o, kind, n)
                r = np.empty(len(o.data.vertices) * 4, 'f'); o.data.color_attributes[kind].data.foreach_get('color', r); r = r.reshape(-1, 4)[:, :3].copy()
                # 같은 자리, 같은 방향의 꼭짓점은 값을 고르게 해서 이음매가 보이지 않게 한다
                v = np.array([q.co[:] for q in o.data.vertices], 'f'); m = np.array([q.vector[:] for q in o.data.vertex_normals], 'f'); _, iv, ct = np.unique(np.round(np.hstack([v * 50, m * 8])), axis=0, return_inverse=True, return_counts=True); iv = iv.ravel(); D[o.name] = np.stack([np.bincount(iv, r[:, k]) / ct for k in range(3)], 1)[iv]
        print('꼭짓점 굽기', round(time.time() - t0), 's 등', len(s.lights))
        os.makedirs(out, exist_ok=True); used = {}; size = 0; g_ = None
        enc = lambda a: np.sqrt(np.clip(a * 1.0, 0, 4) / 4)   # 밝은 곳과 어두운 곳을 고루 담는다. 읽는 쪽은 제곱하고 4를 곱한다
        if s.gz:   # 바닥: 한 장의 네모에 길 모양, 그늘, 밤빛을 그림으로 입힌다
            x, y, S = s.gz; N = min(800, S * 4); h = S / 2; bk.target = 'IMAGE_TEXTURES'
            me = bpy.data.meshes.new('ground'); me.from_pydata([(x - h, y - h, 0), (x + h, y - h, 0), (x + h, y + h, 0), (x - h, y + h, 0)], [], [(0, 1, 2, 3)]); me.uv_layers.new(name='u').data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1]); o = bpy.data.objects.new('ground', me); sc.collection.objects.link(o); m2 = mat.copy(); me.materials.append(m2); im_ = {}
            for kind, n in (('AO', 64), ('DIFFUSE', ns // 2 + 20)):
                I = bpy.data.images.new(kind, N, N, float_buffer=True, alpha=False); I.colorspace_settings.name = 'Non-Color'; t = m2.node_tree.nodes.new('ShaderNodeTexImage'); t.image = I; m2.node_tree.nodes.active = t; bake(o, kind, n); r = np.empty(N * N * 4, 'f'); I.pixels.foreach_get(r); im_[kind] = r.reshape(N, N, 4)[::-1, :, :3]
            Q = 4; mk = [Image.new('L', (N * Q, N * Q)) for _ in range(2)]; px = lambda q: [((a - x + h) / S * N * Q, (h - b + y) / S * N * Q) for a, b in q]
            for wd, p, _ in s.roads:
                for q in s.strip(p, wd): ImageDraw.Draw(mk[0]).polygon(px(q), fill=255)
            for k, wd, _, q in s.D['s']:
                if k == 1:
                    for q in s.strip(pts(q), wd): ImageDraw.Draw(mk[1]).polygon(px(q), fill=255)
            for q in s.D['p']: ImageDraw.Draw(mk[1]).polygon(px(pts(q[0])), fill=128) if getattr(s, 'grass', False) else None
            mk = [m.resize((N, N), Image.LANCZOS) for m in mk]; A = Image.fromarray((np.clip(.3 + .75 * im_['AO'][..., 0], 0, 1) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.8))
            g2 = np.random.default_rng(3); nz = sum(np.asarray(Image.fromarray((g2.random((k, k)) * 255).astype('u1')).resize((N, N), Image.BICUBIC), 'f') / 255 * w_ for k, w_ in ((9, .5), (24, .3), (70, .2))); A = Image.fromarray(np.clip(np.asarray(A, 'f') * (.8 + .36 * nz), 0, 255).astype('u1'))   # 큰 얼룩: 무늬가 되풀이되어 보이지 않게
            Image.merge('RGB', (*mk, A)).save(f'{out}/ground_m.webp', quality=88, method=6); e = np.minimum(np.arange(N), np.arange(N)[::-1]) / (N * 9 / S); e = np.clip(e, 0, 1); im_['DIFFUSE'] *= (e[:, None] * e[None])[..., None]   # 가장자리에서 등불을 서서히 지워 바깥 바닥과 이어지게
            Image.fromarray((enc(im_['DIFFUSE']) * 255).astype('u1')).filter(ImageFilter.GaussianBlur(1)).save(f'{out}/ground_l.webp', quality=82, method=6)
            g_ = dict(x=round(x - h, 2), y=round(y - h, 2), s=S); s.m[('ground', 0)] = 1; objs.append(('ground', 0, o, np.zeros((4, 2), 'f'), np.ones((4, 3), 'f'), np.full((4, 3), 9, 'f'))); size += sum(os.path.getsize(f'{out}/ground_{k}.webp') for k in 'ml')
        for part, zz in (('near', 0), ('far', 1)):
            H, body, tot = dict(mats={}, meshes=[]), b'', 0
            for name, z, o, U_, C_, N_ in objs:
                if z != zz: continue
                up = name[-1] == '~'; name = name.rstrip('~')
                me = o.data; me.calc_loop_triangles(); nl, nt = len(me.loops), len(me.loop_triangles); li = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', li); no = np.empty(nl * 3, 'f'); me.corner_normals.foreach_get('vector', no); lt = np.empty(nt * 3, 'i'); me.loop_triangles.foreach_get('loops', lt); co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co)
                no = no.reshape(-1, 3); own = N_[li][:, 0] < 5; no[own] = N_[li][own] / np.linalg.norm(N_[li][own], axis=1)[:, None]
                P = co.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]; lo, hi = P.min(0), P.max(0); at = (lo + hi) / 2; sc_ = float(np.abs(P - at).max()) or 1; u = max(1.0, float(np.abs(U_).max()))
                C = C_ * (np.clip(.36 + .8 * ao[o.name][:, :1], 0, 1) if o.name in ao else 1); N = no[:, [0, 2, 1]] * [1, 1, -1]
                lit = o.name in li_; q = np.zeros((nl, 24), 'u1'); b2 = lambda a, t: np.ascontiguousarray(a.astype(t)).view('u1').reshape(nl, -1)
                q[:, 0:6] = b2(np.round((P - at) / sc_ * 32767)[li], '<i2'); q[:, 8:12] = b2(np.round(U_ / u * 32767)[li], '<i2'); q[:, 12:15] = np.clip(C * 255 + .5, 0, 255)[li].astype('u1'); q[:, 16:19] = b2(np.round(N * 127), 'i1')
                if lit: q[:, 20:23] = (np.round(enc(li_[o.name]) * 42) * 6)[li].astype('u1')
                un, inv = np.unique(q, axis=0, return_inverse=True); T = inv.ravel()[lt].reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
                fl = T.ravel(); _, first = np.unique(fl, return_index=True); od = fl[np.sort(first)]; mp = np.zeros(len(un), 'i'); mp[od] = np.arange(len(od)); un = un[od]; T = mp[T]; big = len(un) > 65535
                for part_ in (pack(un[:, 0:6], '<i2'), pack(un[:, 8:12], '<i2'), pack(un[:, 12:15], 'u1'), pack(un[:, 16:19], 'u1'), *([pack(un[:, 20:23], 'u1')] if lit else []), pack(T.reshape(-1, 1).astype('<u4' if big else '<u2'), '<u4' if big else '<u2')): body += part_
                t = tex.get(name) or ((pave, 0) if name == 'ground' else None); H['mats'][name] = dict(**({'map': t[0]} if t else {}), **({'e': t[1]} if t and t[1] else {}), **({'o': order[name]} if name in order else {}), **({'cut': 1} if name == 'foliage' else {}), **({'haze': 1} if name == 'haze' else {}), **({'sky': 1} if name == 'sky' else {}), **({'two': 1} if name == 'leaf' else {}), **({'add': .55} if name == 'jet' else {}), **({'g': g_, 'o': -8.5} if name == 'ground' else {}))
                H['meshes'].append(dict(**({'h': 1} if up else {}), m=name, v=len(un), t=len(T), big=big, l=int(lit), s=round(sc_, 5), at=[round(float(a), 4) for a in at], u=round(u, 5), bs=[0, 0, 0, round(float(np.linalg.norm((P - at), axis=1).max() / sc_), 4)])); tot += len(T); used[name] = used.get(name, 0) + len(T)
            h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); raw = struct.pack('<I', len(h)) + h + body; z_ = gzip.compress(raw, 9, mtime=0); open(f'{out}/{part}.bin.gz', 'wb').write(z_); print(s.id, part, 'tris', tot, 'meshes', len(H['meshes']), 'gz', len(z_) // 1024, 'KB')
        print(s.id, used)
        for a, e in {(a, bool(e)) for a, e in tex.values()} | ({(pave, False)} if pave else set()):
            for k in ([a, a + '_e'] if e else [a]):
                im = Image.open(f'{TEX}/{k}.png'); im = im if k.startswith('leaf') else im.convert('RGB')
                if k.endswith('_e') and 'sign' not in k: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
                im.save(f'{out}/{k}.webp', quality=72 if 'sign' in k else 58, method=6, **({'exact': True} if k.startswith('leaf') else {})); size += os.path.getsize(f'{out}/{k}.webp')
        json.dump(dict(own=True, district=s.id, start=getattr(s, 'start', None), keepLand=getattr(s, 'keep', False), **({'beams': s.beams} if getattr(s, 'beams', None) else {}), **({} if getattr(s, 'park', True) else {'noPark': 1}), put=[], drop=[s.within(pts(s.D['b'][i][1])) for i in sorted(set(s.hide))], blocks=s.blocks, farBlocks=s.far_blocks, cover=s.cover, glow=s.glows), open(f'{out}/street.json', 'w'), separators=(',', ':'))
        print(s.id, 'textures', size // 1024, 'KB  json', os.path.getsize(f'{out}/street.json') // 1024, 'KB  total', sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out)) // 1024, 'KB', 'hide', len(set(s.hide)), 'blocks', len(s.blocks), round(time.time() - t0), 's')
