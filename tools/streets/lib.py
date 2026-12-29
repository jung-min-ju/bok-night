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

class City:
    # 건물 벽은 늘 near에 넣는다. far를 받지 않는 폰에서도 거리가 비지 않는다
    CORE = {'flat', 'office', 'glass', 'tower', 'old', 'tile', 'brick', 'stone', 'sand', 'spire'}; core = False
    def __init__(s, cid, spawn):
        s.id, s.spawn, s.D = cid, spawn, MAP[cid]
        s.m = {}; s.hide = []; s.blocks = []
        s.roads = [(w, pts(q), k) for k, w, _, q in s.D['s'] if k == 0]
        s.cross = [pts(q) for k, w, _, q in s.D['s'] if k == 2]
    # --- 기본 도형 ---
    def buf(s, mat, zone=0): return s.m.setdefault((mat, zone), dict(v=[], uv=[], c=[], f=[], sm=[]))
    def zone(s, x, y): return 0 if math.hypot(x - s.spawn[0], y - s.spawn[1]) < 110 else 1
    def face(s, mat, P, uv=None, c=W, smooth=False, z=None):
        x = sum(p[0] for p in P) / len(P); y = sum(p[1] for p in P) / len(P)
        b = s.buf(mat, 0 if s.core or mat in s.CORE else s.zone(x, y) if z is None else z); k = len(b['v'])
        b['v'] += P; b['uv'] += uv or [(0, 0)] * len(P)
        b['c'] += c if isinstance(c, list) else [c] * len(P)
        b['f'].append(tuple(range(k, k + len(P)))); b['sm'].append(smooth)
    def rect(s, mat, a, b, z0, z1, u=(0, 1), v=(0, 1), c=W, flip=False):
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
        C, S = math.cos(r), math.sin(r); s.face('line', [(x + a * C - b * S, y + a * S + b * C, .005) for a, b in ((-l / 2, -w / 2), (l / 2, -w / 2), (l / 2, w / 2), (-l / 2, w / 2))], c=c)
    def sight(s, x, y, lm, deg=7):
        """시작점에서 명소를 보는 길목인가. 여기에는 나무와 등을 두지 않는다."""
        a, b = s.start[:2]; d = math.degrees(math.atan2(lm[0] - a, lm[1] - b) - math.atan2(x - a, y - b)); d = (d + 180) % 360 - 180
        return abs(d) < deg + 90 / max(6, math.hypot(x - a, y - b)) and math.hypot(x - a, y - b) < math.hypot(lm[0] - a, lm[1] - b)
    def block(s, x, y, w, d, r=0):
        C, S = math.cos(r), math.sin(r)
        s.blocks.append([[round(x + a * C - b * S, 2), round(y + a * S + b * C, 2)] for a, b in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])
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
    def walls(s, mat, p, z0, z1, bay=3.2, fl=3.4, n=8, c=W, off=None):
        for a, b in zip(p, p[1:] + p[:1]):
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
    def ribbon(s, mat, p, w, z=0, sc=.25, c=W):
        for a, b in zip(p, p[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1]) or 1; nx, ny = -(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2
            P = [(a[0] - nx, a[1] - ny), (b[0] - nx, b[1] - ny), (b[0] + nx, b[1] + ny), (a[0] + nx, a[1] + ny)]
            s.face(mat, [(x, y, z) for x, y in P], [(x * sc, y * sc) for x, y in P], c, z=0)
        if w > 2:
            for x, y in p: q = [(x + math.cos(i * math.pi / 4) * w / 2, y + math.sin(i * math.pi / 4) * w / 2) for i in range(8)]; s.face(mat, [(a, b, z) for a, b in q], [(a * sc, b * sc) for a, b in q], c, z=0)
    def paving(s, R0, sc=.25):
        x, y = s.spawn; P = [(x - R0, y - R0), (x + R0, y - R0), (x + R0, y + R0), (x - R0, y + R0)]
        s.face('flat_base', [(a, b, 0) for a, b in P], [(a * sc, b * sc) for a, b in P], z=0)
        for w, p, _ in s.roads:
            if min(math.hypot(a - x, b - y) for a, b in p) < R0: s.ribbon('flat_walk', p, w + 5, sc=sc)
        for k, w, _, q in s.D['s']:
            p = pts(q)
            if k == 1 and min(math.hypot(a - x, b - y) for a, b in p) < min(R0, 260): s.ribbon('flat_path', p, w, sc=sc, c=(.93, .9, .86))
    # --- 거리 소품 ---
    def car(s, x, y, r, body, roof=None, bus=False, sign=None):
        C, S = math.cos(r), math.sin(r); at = lambda a, b: (x + a * C - b * S, y + a * S + b * C); dk = hexc('#1a2126'); roof = roof or body
        if bus:
            L, B, Hh = 11.4, 2.5, 4.3
            s.box('paint', x, y, .35, L, B, 1.0, r, body); s.box('paint', x, y, 1.35, L - .06, B - .06, .85, r, dk); s.box('paint', x, y, 2.2, L, B, .5, r, body); s.box('paint', x, y, 2.7, L - .06, B - .06, .85, r, dk); s.box('paint', x, y, 3.55, L, B, .55, r, body, top=roof)
            for z in (1.4, 2.75):
                for q in (-1, 1): s.face('sign', [(*at(a, q * (B / 2 - .0)), z + e) for a, e in ((-5.3 * q, .1), (5.3 * q, .1), (5.3 * q, .7), (-5.3 * q, .7))][:: -1 if q > 0 else 1][:: -1 if q > 0 else 1], [(s.Lt(0)[0], s.Lt(0)[1])] * 4, W) if q < 0 else s.face('sign', [(*at(a, B / 2), z + e) for a, e in ((5.3, .1), (-5.3, .1), (-5.3, .7), (5.3, .7))], [(s.Lt(0)[0], s.Lt(0)[1])] * 4, W)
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
    def palm(s, x, y, h=7, fr=10, trunk='#8a6d4c', leaf='#4d6b35', wrap=False):
        n = 6; fr = fr if s.dist(x, y) < 70 else 7; bx, by = (R.random() - .5) * .8, (R.random() - .5) * .8; k = 4; T = hexc(trunk)
        for i in range(k):
            a, b = i / k, (i + 1) / k; r0, r1 = .24 - .08 * a, .24 - .08 * b
            for j in range(n):
                A, B = 2 * math.pi * j / n, 2 * math.pi * (j + 1) / n
                P = lambda t, ang, r: (x + bx * t * t + math.cos(ang) * r, y + by * t * t + math.sin(ang) * r, h * t)
                m = 'sign' if wrap and i < 3 and j % 2 == 0 else 'paint'; s.face(m, [P(a, A, r0), P(a, B, r0), P(b, B, r1), P(b, A, r1)], [s.Lt(0)[:2]] * 4, W if m == 'sign' else T, True)
        X, Y = x + bx, y + by; g = hexc(leaf)
        for i in range(fr):
            a = 2 * math.pi * i / fr + R.random() * .3; L = 2.6 + R.random() * .7; up = .9 if i % 2 else .3; C, S = math.cos(a), math.sin(a); pr = [(0, 0), (.35 * L, up * .9), (.75 * L, up * .55), (L, -.5 - (1 - up) * .7)]; wd = [.08, .42, .34, .03]
            for q in (-1, 1):
                for (d0, z0), (d1, z1), w0, w1 in zip(pr, pr[1:], wd, wd[1:]):
                    P = [(X + C * d0, Y + S * d0, h + z0), (X + C * d1, Y + S * d1, h + z1), (X + C * d1 - S * w1 * q, Y + S * d1 + C * w1 * q, h + z1 - w1 * .55), (X + C * d0 - S * w0 * q, Y + S * d0 + C * w0 * q, h + z0 - w0 * .55)]
                    s.face('leaf', P if q > 0 else P[::-1], c=shade(g, .75 + .5 * R.random()))
    def tree(s, x, y, h=6, rad=2.2, leaf='#3f5f34', trunk='#5c4836'):
        """잎 덩어리 여러 개로 만든 나무. 안쪽은 어둡고 위쪽은 밝다."""
        s.cyl('paint', x, y, 0, .2, .13, h * .55, 6, hexc(trunk), cap=False); g = hexc(leaf)
        for i in range(4 if s.dist(x, y) < 60 else 3):
            a = i * 2.4 + R.random(); d = 0 if i == 0 else rad * .55; X, Y, Z = x + math.cos(a) * d, y + math.sin(a) * d, h * (.62 + .1 * (i % 3)) + (rad * .5 if i == 0 else 0); r = rad * (.62 + R.random() * .2)
            pr = [(0, Z - r * .7), (r * .8, Z - r * .35), (r, Z + r * .1), (r * .62, Z + r * .62), (0, Z + r * .85)]; n = 11 if s.dist(x, y) < 30 else 7 if s.dist(x, y) < 60 else 5
            for k, ((r0, z0), (r1, z1)) in enumerate(zip(pr, pr[1:])):
                for j in range(n):
                    A, B = 2 * math.pi * j / n + i, 2 * math.pi * (j + 1) / n + i; c0, c1 = shade(g, .55 + .2 * k), shade(g, .75 + .2 * k)
                    P = [(X + math.cos(A) * r0, Y + math.sin(A) * r0, z0), (X + math.cos(B) * r0, Y + math.sin(B) * r0, z0), (X + math.cos(B) * r1, Y + math.sin(B) * r1, z1), (X + math.cos(A) * r1, Y + math.sin(A) * r1, z1)]; C = [c0, c0, c1, c1]
                    if r0 == 0: P, C = [P[0], P[2], P[3]], [C[0], C[2], C[3]]
                    elif r1 == 0: P, C = P[:3], C[:3]
                    s.face('leaf', P, None, C, True)
    def rail(s, p, h=1.1, gap=2.2, c='#aeb6ba', bars=(.35, .7, 1.05), t=.05):
        c = hexc(c)
        for a, b in zip(p, p[1:]):
            l = math.hypot(b[0] - a[0], b[1] - a[1]); r = math.atan2(b[1] - a[1], b[0] - a[0]); n = max(1, round(l / gap))
            for i in range(n): s.box('paint', a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0, .09, .09, h, r, c, skip=(4,))
            for z in bars: s.box('paint', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z, l, t, t, r, c, skip=(1, 3))
    # --- 내보내기 ---
    def export(s, tex, order, out):
        """Blender 메시로 만들어 삼각형과 법선, 그늘(AO)을 얻고 web/district.js가 읽는 near와 far로 쓴다."""
        import numpy as np, gzip, struct
        bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; objs = []
        for (name, z), b in s.m.items():
            cells = {}
            for f, sm in zip(b['f'], b['sm']):
                x = sum(b['v'][i][0] for i in f) / len(f) - s.spawn[0]; y = sum(b['v'][i][1] for i in f) / len(f) - s.spawn[1]
                cells.setdefault(0 if name.startswith('flat') else (x > 0) + 2 * (y > 0), []).append((f, sm))
            for q, fs in cells.items():
                ix, F = {}, []; key = lambda i: (tuple(round(t, 3) for t in b['v'][i]), tuple(round(t, 4) for t in b['uv'][i]), tuple(round(t, 3) for t in b['c'][i]))
                V_, U_, C_ = [], [], []
                for f, sm in fs:
                    g = []
                    for i in f:
                        k = key(i) if sm else (key(i), f[0])
                        if k not in ix: ix[k] = len(V_); V_.append(b['v'][i]); U_.append(b['uv'][i]); C_.append(b['c'][i])
                        g.append(ix[k])
                    F.append(g)
                me = bpy.data.meshes.new(f'{name}_{z}_{q}'); me.from_pydata(V_, [], F); me.polygons.foreach_set('use_smooth', [t for _, t in fs]); me.update()
                o = bpy.data.objects.new(me.name, me); sc.collection.objects.link(o); objs.append((name, z, o, np.array(U_, 'f'), np.array(C_, 'f')))
        # 그늘: 닿은 곳과 처마 밑이 어두워진다
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('AO', 24)); sc.cycles.use_denoising = False; sc.render.bake.target = 'VERTEX_COLORS'
        w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 5; ao = {}
        for name, z, o, U_, C_ in objs:
            if name.startswith('flat') or name in ('line', 'jet') or not int(os.environ.get('AO', 24)): continue
            m = bpy.data.materials.new(name); o.data.materials.append(m); a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
            bpy.ops.object.bake(type='AO'); r = np.empty(len(o.data.vertices) * 4, 'f'); o.data.color_attributes['ao'].data.foreach_get('color', r); ao[o.name] = np.clip(r.reshape(-1, 4)[:, 0], 0, 1)
        os.makedirs(out, exist_ok=True); used = {}
        for part, zz in (('near', 0), ('far', 1)):
            H, body, tot = dict(mats={}, meshes=[]), b'', 0
            for name, z, o, U_, C_ in objs:
                if z != zz: continue
                me = o.data; me.calc_loop_triangles(); nl, nt = len(me.loops), len(me.loop_triangles); li = np.empty(nl, 'i'); me.loops.foreach_get('vertex_index', li); no = np.empty(nl * 3, 'f'); me.corner_normals.foreach_get('vector', no); lt = np.empty(nt * 3, 'i'); me.loop_triangles.foreach_get('loops', lt); co = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', co)
                P = co.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]; lo, hi = P.min(0), P.max(0); at = (lo + hi) / 2; sc_ = float(np.abs(P - at).max()) or 1; u = max(1.0, float(np.abs(U_).max()))
                C = C_ * (np.clip(.42 + .72 * ao[o.name], 0, 1)[:, None] if o.name in ao else 1); N = no.reshape(-1, 3)[:, [0, 2, 1]] * [1, 1, -1]
                q = np.zeros((nl, 20), 'u1'); b2 = lambda a, t: np.ascontiguousarray(a.astype(t)).view('u1').reshape(nl, -1)
                q[:, 0:6] = b2(np.round((P - at) / sc_ * 32767)[li], '<i2'); q[:, 8:12] = b2(np.round(U_ / u * 32767)[li], '<i2'); q[:, 12:15] = np.clip(C * 255 + .5, 0, 255)[li].astype('u1'); q[:, 16:19] = b2(np.round(N * 127), 'i1')
                un, inv = np.unique(q, axis=0, return_inverse=True); T = inv.ravel()[lt].reshape(-1, 3); T = T[(T[:, 0] != T[:, 1]) & (T[:, 1] != T[:, 2]) & (T[:, 0] != T[:, 2])]
                fl = T.ravel(); _, first = np.unique(fl, return_index=True); od = fl[np.sort(first)]; mp = np.zeros(len(un), 'i'); mp[od] = np.arange(len(od)); un = un[od]; T = mp[T]; big = len(un) > 65535
                for part_ in (un[:, 0:8].tobytes(), un[:, 8:12].tobytes(), un[:, 12:16].tobytes(), un[:, 16:20].tobytes(), T.astype('<u4' if big else '<u2').tobytes()): body += part_ + b'\0' * (-len(part_) % 4)
                t = tex.get(name); H['mats'][name] = dict(**({'map': t[0]} if t else {}), **({'e': t[1]} if t and t[1] else {}), **({'o': order[name]} if name in order else {}), **({'two': 1} if name == 'leaf' else {}), **({'add': .55} if name == 'jet' else {}))
                H['meshes'].append(dict(m=name, v=len(un), t=len(T), big=big, s=round(sc_, 5), at=[round(float(a), 4) for a in at], u=round(u, 5), bs=[0, 0, 0, round(float(np.linalg.norm((P - at), axis=1).max() / sc_), 4)])); tot += len(T); used[name] = used.get(name, 0) + len(T)
            h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); raw = struct.pack('<I', len(h)) + h + body; z_ = gzip.compress(raw, 9, mtime=0); open(f'{out}/{part}.bin.gz', 'wb').write(z_); print(s.id, part, 'tris', tot, 'meshes', len(H['meshes']), 'gz', len(z_) // 1024, 'KB')
        print(s.id, used)
        from PIL import Image
        size = 0
        for a, e in {(a, bool(e)) for a, e in tex.values()}:
            for k in ([a, a + '_e'] if e else [a]):
                im = Image.open(f'{TEX}/{k}.png').convert('RGB')
                if k.endswith('_e') and 'sign' not in k: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
                im.save(f'{out}/{k}.webp', quality=72 if 'sign' in k else 58, method=6); size += os.path.getsize(f'{out}/{k}.webp')
        json.dump(dict(own=True, district=s.id, start=getattr(s, 'start', None), keepLand=getattr(s, 'keep', False), put=[], drop=[s.within(pts(s.D['b'][i][1])) for i in sorted(set(s.hide))], blocks=s.blocks), open(f'{out}/street.json', 'w'), separators=(',', ':'))
        print(s.id, 'textures', size // 1024, 'KB  json', os.path.getsize(f'{out}/street.json') // 1024, 'KB  total', sum(os.path.getsize(f'{out}/{f}') for f in os.listdir(out)) // 1024, 'KB', 'hide', len(set(s.hide)), 'blocks', len(s.blocks))
