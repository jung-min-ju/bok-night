"""두바이: 분수 호수 산책로. 모래색 돌벽과 끝이 뾰족한 아치 회랑, 나무 격자창, 바람탑, 줄지은 대추야자, 등불. 탑은 가상의 건물이다."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
S0 = (-128, 14); c = City('dubai', S0); c.gz = (-128, 20, 160); c.zone = lambda x, y: 0 if math.hypot(x + 128, y - 40) < 150 else 1
SA, LT, DK, WD = hexc('#d8bd92'), hexc('#ead6b0'), hexc('#a98453'), hexc('#5f4229')
def ccw(p): return p[::-1] if area(p) < 0 else p
def archwall(a, b, h, step=4.6, dep=2.4):
    """뾰족한 아치 회랑: 기둥 사이를 오려 낸 돌벽과 안쪽의 불 켜진 가게."""
    l = math.dist(a, b); n = max(1, round(l / step)); w = l / n; ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux)
    P = lambda t, d, z: (a[0] + ux * t + nx * d, a[1] + uy * t + ny * d, z)
    lod = min(c.dist(*a), c.dist(*b)) > 110; m = w * .36; prof = [(-m, 0), (-m, h * .48), (-m * .93, h * .6), (-m * .6, h * .74), (0, h * .86), (m * .6, h * .74), (m * .93, h * .6), (m, h * .48), (m, 0)]
    for i in range(n + 1): c.block(*P(min(l - .3, max(.3, i * w)), dep - .25, 0)[:2], w * .26, .6, r)
    for i in range(n):
        x = (i + .5) * w; s = c.Sh(R.randrange(8))
        for s0 in (-1, 1): c.face('paint', [P(x + (-w / 2 if s0 < 0 else m), dep, 0), P(x + (-m if s0 < 0 else w / 2), dep, 0), P(x + (-m if s0 < 0 else w / 2), dep, h * .48), P(x + (-w / 2 if s0 < 0 else m), dep, h * .48)], c=[shade(SA, .8)] * 2 + [SA] * 2)
        for (t0, z0), (t1, z1) in zip(prof[1:-1], prof[2:-1]):
            if t0 < 0: q = [P(x - w / 2 if t0 == -m else x + t0, dep, z0), P(x + t0, dep, z0), P(x + t1, dep, z1), P(x + t1, dep, h)]
            c.face('paint', [P(x + t0, dep, z0), P(x + t1, dep, z1), P(x + t1, dep, h), P(x + t0, dep, h)], c=SA)
        for s0 in (-1, 1): c.face('paint', [P(x + (-w / 2 if s0 < 0 else m), dep, h * .48), P(x + (-m if s0 < 0 else w / 2), dep, h * .48), P(x + (-m if s0 < 0 else w / 2), dep, h), P(x + (-w / 2 if s0 < 0 else m), dep, h)], c=SA)
        for (t0, z0), (t1, z1) in zip(prof, prof[1:]) if not lod else ():   # 아치 안쪽 두께와 밝은 테두리
            c.face('paint', [P(x + t0, dep - .5, z0), P(x + t1, dep - .5, z1), P(x + t1, dep, z1), P(x + t0, dep, z0)], c=shade(SA, .55)); k = 1.13
            if z0 or z1: c.face('paint', [P(x + t0, dep + .06, z0), P(x + t1, dep + .06, z1), P(x + t1 * k, dep + .06, z1 + .18 * (z1 > 0)), P(x + t0 * k, dep + .06, z0 + .18 * (z0 > 0))], c=LT)
        c.rect('sign', P(x - w / 2, 0, 0)[:2], P(x + w / 2, 0, 0)[:2], 0, h - .5, (s[0], s[2]), (s[1], s[3]))
        if not lod: c.lathe('sign', *P(x, dep * .5, 0)[:2], [(0, h * .55), (.2, h * .6), (.24, h * .67), (.1, h * .75), (0, h * .76)], 6, W, uv=c.Lt(4)[:2])
        if c.dist(*a) < 95: c.panel(*P(x, .5, h * .42), math.atan2(ny, nx), w * .7, h * .6, 150, '#ffbf78'); c.glow(*P(x, dep * .5, h * .66), 1.5)
        if i % 2 == 0: g = c.Hs(R.randrange(7)); c.box('sign', *P(x, .15, 0)[:2], h * .62, 2.4, .1, .62, r, uv=g, bottom=True)
    c.face('paint', [P(0, 0, h), P(l, 0, h), P(l, dep, h), P(0, dep, h)][::-1], c=LT); c.face('paint', [P(0, 0, h - .5), P(l, 0, h - .5), P(l, dep, h - .5), P(0, dep, h - .5)], c=shade(DK, .8))
    c.box('paint', *P(l / 2, dep, 0)[:2], h, l, .3, .5, r, LT)
    for k in range(0 if lod else int(l / 1.5)): c.box('paint', *P(k * 1.5 + .7, dep + .25, 0)[:2], h - .32, .16, .5, .16, r, WD)
def crenel(p, z):
    for a, b in zip(p, p[1:] + p[:1]):
        l = math.dist(a, b); r = math.atan2(b[1] - a[1], b[0] - a[0])
        g = 1.7 if c.dist(*a) < 130 else 4
        for k in range(int(l / g)): t = (k + .5) * g / l; c.box('paint', a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, z, g * .53, .35, .75, r, SA, taper=.6, skip=(1, 3))
def windtower(x, y, z, h=9, w=3.6, r=0):
    """바람탑: 세로 홈 네 면, 튀어나온 나무 막대."""
    c.box('paint', x, y, z, w, w, h, r, SA); C, S = math.cos(r), math.sin(r)
    for i in range(4):
        a = r + i * math.pi / 2; X, Y = x + math.cos(a) * w / 2, y + math.sin(a) * w / 2
        for k in (-1, 0, 1): c.box('paint', X - math.sin(a) * k * w * .28, Y + math.cos(a) * k * w * .28, z + h * .45, .1, w * .18, h * .42, a, hexc('#3b2a1a')); c.lit(X - math.sin(a) * k * w * .28, Y + math.cos(a) * k * w * .28, z + h * .45, .14, w * .12, .12, 0, a)
    for q in (.42, .9): c.box('paint', x, y, z + h * q, w * 1.1, w * 1.1, .3, r, LT)
    for k in (-1, 0, 1): c.box('paint', x + C * k * w * .3, y + S * k * w * .3, z + h * .7, .14, w * 1.6, .14, r, WD); c.box('paint', x - S * k * w * .3, y + C * k * w * .3, z + h * .7, w * 1.6, .14, .14, r, WD)
def dome(x, y, z, q=4):
    c.cyl('paint', x, y, z, q, q, 1.6, 16, SA); c.lathe('paint', x, y, [(q * .98, z + 1.6), (q * 1.03, z + 1.6 + q * .35), (q * .8, z + 1.6 + q * .85), (q * .35, z + 1.6 + q * 1.2), (0, z + 1.6 + q * 1.42)], 16, LT); c.cyl('paint', x, y, z + 1.6 + q * 1.4, .1, .03, 1.6, 5, hexc('#c9932f'))
near = lambda a, b: math.hypot((a[0] + b[0]) / 2 - S0[0], (a[1] + b[1]) / 2 - S0[1])
R.seed(11)
for i, b in enumerate(c.D['b']):
    h, q = b[:2]; p = ccw(pts(q)); x, y = sum(a for a, _ in p) / len(p), sum(e for _, e in p) / len(p); w = math.sqrt(abs(area(p)))
    if len(b) > 2 and b[2] or min(math.hypot(a - S0[0], e - S0[1]) for a, e in p) > 420: continue
    c.core = True; c.hide.append(i)
    if i == 195: h = 9
    low = h <= 32; souk = i in (145, 146, 194, 195, 196) or (low and near(p[0], p[1]) < 330)
    z = 5.2 if h > 8 else 0
    if low: c.walls('sand', p, z, max(h, z + 3.4), 3.6, 3.6, off=0)
    else: c.walls('tower', p, z, h, 3.8, 3.4, c=R.choice([W, (1, .94, .86), (.93, .95, .97)]))
    for a, e in zip(p, p[1:] + p[:1]):
        l = math.dist(a, e)
        if not z: continue
        m = ((a[0] + e[0]) / 2, (a[1] + e[1]) / 2); mid = near(a, e)
        if souk and l > 4 and mid < 230: archwall(a, e, z)
        else:
            n = max(1, round(l / 6))
            for k in range(n): u, v = [(a[0] + (e[0] - a[0]) * t / n, a[1] + (e[1] - a[1]) * t / n) for t in (k, k + 1)]; s = c.Sh(R.randrange(8)); c.rect('sign', u, v, 0, z, (s[0], s[2]), (s[1], s[3])) if l > 5 else c.rect('paint', u, v, 0, z, c=shade(SA, .8))
        if low and mid < 330 and l > 3: c.box('paint', *m, h if h > z + 3.4 else z + 3.4, l, .5, .4, math.atan2(e[1] - a[1], e[0] - a[0]), LT)
    H = max(h, z + 3.4) if low else h; c.cap('paint', p, H, shade(SA, .85) if low else hexc('#a59a86'))
    c.core = False
    if low and near(p[0], p[1]) < 330: crenel(p, H)
    if souk:
        lx = [a for a, _ in p]; ly = [e for _, e in p]; k = 0
        for t in range(60):
            X, Y = R.uniform(min(lx), max(lx)), R.uniform(min(ly), max(ly)); ins = False
            for a, e in zip(p, p[1:] + p[:1]):
                if (a[1] > Y) != (e[1] > Y) and X < (e[0] - a[0]) * (Y - a[1]) / (e[1] - a[1]) + a[0]: ins = not ins
            if ins and all(math.hypot(X - a, Y - e) > 5 for a, e in p):
                if k % 3 == 2: dome(X, Y, H, 3 + R.random() * 2)
                else: windtower(X, Y, H, 7 + R.random() * 4, 3.4, R.random())
                k += 1
                if k > 7: break
    elif not low: c.box('tower', x, y, H, w * .6, w * .6, 9, .2, W); c.lit(x, y, H + 9, w * .55, w * .55, .7, 0, .2); c.cyl('paint', x, y, H + 9.7, .5, .1, 14, 6, LT) if h > 200 else None
c.core = True
# 가상의 탑: 다섯 장 꽃잎이 비틀리며 올라가다 고리로 끝난다
X, Y = -161, 189
def petal(z, r, a, n=30): return [(X + math.cos(t * 2 * math.pi / n) * r * (1 + .13 * math.cos(5 * (t * 2 * math.pi / n - a))), Y + math.sin(t * 2 * math.pi / n) * r * (1 + .13 * math.cos(5 * (t * 2 * math.pi / n - a))), z) for t in range(n)]
N = 30; rad = lambda f: 29 * (1 - f) ** .8 + 4.5; HT = 330
for k in range(N):
    f0, f1 = k / N, (k + 1) / N; st = 1 - .05 * (k % 5) ; A, B = petal(6 + f0 * HT, rad(f0) * st, f0 * 2.2), petal(6 + f1 * HT, rad(f1) * st, f1 * 2.2); n = len(A)
    for j in range(n): q = (j + 1) % n; c.face('spire', [A[j], A[q], B[q], B[j]], [(j / 8, k * .4), ((j + 1) / 8, k * .4), ((j + 1) / 8, k * .4 + .4), (j / 8, k * .4 + .4)], W, True, z=1)
    if k % 5 == 4:
        C1, D1 = petal(6 + f1 * HT, rad(f1) * 1.05, f1 * 2.2), petal(6 + f1 * HT + 1.4, rad(f1) * 1.05, f1 * 2.2)
        for j in range(n): q = (j + 1) % n; c.face('sign', [C1[j], C1[q], D1[q], D1[j]], [c.Lt(0)[:2]] * 4, z=1)
        c.face('paint', D1, c=LT, z=1); c.face('paint', C1[::-1], c=DK, z=1)
c.face('paint', petal(6 + HT, rad(1) * 1.0, 2.2), c=LT, z=1)
for j in range(28):
    a, b = j * 2 * math.pi / 28, (j + 1) * 2 * math.pi / 28; P = lambda t, r, d: (X + math.cos(t) * r, Y + d, 352 + math.sin(t) * r)
    for r0, r1, d0, d1 in ((10, 10, -1, 1), (8, 8, 1, -1)): c.face('sign', [P(a, r0, d0), P(a, r0, d1), P(b, r0, d1), P(b, r0, d0)], [c.Lt(0)[:2]] * 4, z=1)
    for d in (-1, 1): c.face('sign', [P(a, 8, d), P(a, 10, d), P(b, 10, d), P(b, 8, d)][::d if d < 0 else 1], [c.Lt(4)[:2]] * 4, z=1)
c.cyl('paint', X, Y, 336, 2.4, 1.6, 8, 10, LT); c.cyl('sign', X, Y, 361, .7, .1, 26, 6, uv=c.Lt(0)[:2])
c.cyl('sand', X, Y, 0, 36, 34.5, 7, 40, u=9, v=.25); c.cyl('sign', X, Y, 7, 34.6, 34.6, .5, 40, uv=c.Lt(0)[:2], cap=False)
for k in range(40): a = k * math.pi / 20; c.box('paint', X + math.cos(a) * 36.2, Y + math.sin(a) * 36.2, 0, .8, 1.0, 7.4, a, LT)
c.blocks.append([[round(X + math.cos(k * math.pi / 8) * 37, 2), round(Y + math.sin(k * math.pi / 8) * 37, 2)] for k in range(16)])
c.core = False
# 호숫가: 돌난간, 대추야자 두 줄, 등불 기둥, 그늘막
def shore():
    for poly in c.D['w']:
        for ring in poly:
            p = pts(ring)
            for a, b in zip(p, p[1:] + p[:1]):
                if near(a, b) < 170 and math.dist(a, b) > 1: yield a, b, abs(area(p))
LC = ['#ffb24d', '#ffd690', '#ff9a48', '#62d6c8']
def lantern(x, y, z, i):
    """색유리 등: 쇠고리, 볼록한 유리, 아래 꼭지."""
    k = i % 3; c.lathe('paint', x, y, [(.02, z), (.1, z - .1), (.13, z - .13)][::-1], 6, hexc('#6b4a22')); c.lathe('sign', x, y, [(.05, z - .46), (.17, z - .34), (.18, z - .24), (.1, z - .12)], 6, hexc(LC[i % 4]), uv=c.Lt(1)[:2]); c.cyl('paint', x, y, z - .55, .01, .05, .1, 5, hexc('#6b4a22'))
    c.light(x, y, z - .55, 16, LC[i % 4], .12, .9)
def planter(x, y, r):
    """부겐빌레아가 넘치는 돌 화분."""
    c.box('paint', x, y, 0, 2.6, .9, .16, r, SA); c.box('paint', x, y, .16, 2.4, .74, .42, r, LT, taper=1.06); c.box('paint', x, y, .56, 2.7, .95, .08, r, SA, top=hexc('#4a3626')); c.block(x, y, 2.6, .9, r)
    for k in (-.75, 0, .75): c.bush(x + math.cos(r) * k, y + math.sin(r) * k, 1.0, .5, .45, .55, 11, .75, '#8fb25c', flower=.62)
tot = 0
for a, b, A in shore():
    if A < 4000: continue
    l = math.dist(a, b); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; r = math.atan2(uy, ux); nx, ny = -uy, ux
    if c.water((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + ny): nx, ny = -nx, -ny
    X1, Y1 = (a[0] + b[0]) / 2 + nx * .3, (a[1] + b[1]) / 2 + ny * .3
    c.box('paint', X1, Y1, .85, l + .2, .42, .16, r, LT); c.box('paint', X1, Y1, 0, l + .2, .36, .16, r, SA)
    g = .8 if c.dist(X1, Y1) < 45 else 2.4; K = max(1, round(l / g))
    for k in range(K): t = (k + .5) / K; c.box('paint', a[0] + (b[0] - a[0]) * t + nx * .3, a[1] + (b[1] - a[1]) * t + ny * .3, .16, .2, .2, .69, r, LT if k % 5 else SA, skip=(4,))
    s = tot
    while s < l:
        x, y = a[0] + ux * s + nx * 1.6, a[1] + uy * s + ny * 1.6; k = round((x + y) / 7) % 2
        if not c.inside(x, y, 1.2) and math.hypot(x - S0[0], y - S0[1]) > 3:
            X2, Y2 = x + nx * 5.5, y + ny * 5.5
            c.cyl('paint', x, y, 0, .3, .2, .5, 8, DK); c.cyl('paint', x, y, .5, .09, .07, 2.5, 6, hexc('#4a3a2a')); c.lathe('sign', x, y, [(0, 2.95), (.2, 3.05), (.24, 3.45), (.1, 3.7), (0, 3.8)], 6, W, uv=c.Lt(0)[:2]); c.block(x, y, .5, .5); c.light(x, y, 3.4, 130, '#ffb765', .22, 2.4) if c.dist(x, y) < 95 else None
            if c.dist(x, y) < 60 and not c.inside(X2, Y2, 2.5):   # 등불 기둥과 야자 사이에 드리운 등
                c.string((x, y), (X2, Y2), 3.7, 4.3, .5, 4, lantern); c.string((X2, Y2), (X2 + ux * 6.5, Y2 + uy * 6.5), 4.3, 4.3, .6, 5, lantern)
                planter(X2 + ux * 3.2, Y2 + uy * 3.2, r)
            for q in (0, 1):
                X3, Y3 = X2 + ux * q * 6.5, Y2 + uy * q * 6.5
                if not (c.inside(X3, Y3, 2.5) or c.water(X3, Y3) or c.road(X3, Y3) < 2 or math.hypot(X3 - S0[0], Y3 - S0[1]) < 4): c.palm(X3, Y3, 8.5 + R.random() * 2, 11, wrap=True); c.box('paint', X3, Y3, 0, 1.9, 1.9, .42, r, LT, top=WD); c.block(X3, Y3, 1.9, 1.9, r)
        s += 13
    tot = s - l
def umbrella(x, y, k):
    if c.inside(x, y, 2) or c.water(x, y): return
    c.cyl('paint', x, y, 0, .06, .06, 2.6, 6, WD); c.lathe('paint', x, y, [(1.7, 2.3), (0, 3.0)], 6, hexc(['#efe2c4', '#b4512f'][k % 2])); c.cyl('paint', x, y, .72, .6, .6, .05, 10, WD); c.block(x, y, 1.4, 1.4)
    for a in (0, 2.1, 4.2): c.box('paint', x + math.cos(a) * 1.05, y + math.sin(a) * 1.05, 0, .42, .42, .46, a, hexc('#7a5636'))
# 안개 너머로 겹쳐 보이는 먼 빌딩 숲
for k in range(46):
    a = math.radians(-70 + k * 5.2 + R.random() * 4); q = 1500 + R.random() * 1500; w = 34 + R.random() * 40; h = 90 + R.random() ** 2 * 420; X, Y = S0[0] + math.sin(a) * q, S0[1] + math.cos(a) * q; P = [(X + math.cos(a) * u * w / 2, Y - math.sin(a) * u * w / 2) for u in (-1, 1)]; f = h * R.choice([1, 1, .8, 1.18]); c.face('haze', [(*P[0], 0), (*P[1], 0), (*P[1], h), (*P[0], f)], c=hexc('#7d8794'), z=0)
def lounge(x, y, a):
    """양탄자 위의 낮은 방석 자리와 찻상."""
    if c.inside(x, y, 2.6) or c.water(x, y): return
    C, S = math.cos(a), math.sin(a); at = lambda u, v: (x + u * C - v * S, y + u * S + v * C)
    for w, d, z, q in ((3.8, 3, .015, '#7c1f22'), (3.5, 2.7, .02, '#d9b36a'), (3.35, 2.55, .025, '#8e2a2a'), (2.2, 1.4, .03, '#23404f'), (1.9, 1.1, .035, '#c9853f')): c.box('paint', x, y, 0, w, d, z, a, hexc(q))
    for u, v, w, d, b in ((0, 1.25, 3, .6, 0), (0, -1.25, 3, .6, 0)):
        c.box('paint', *at(u, v), .03, w, d, .26, a, hexc('#e9dcc0'))
        for k in (-1, 0, 1): c.box('paint', *at(u + k, v * 1.13), .29, .8, .18, .36, a + .05 * k, hexc(['#b4512f', '#2c6e73', '#d39a3a'][k + 1]))
    c.cyl('paint', x, y, .03, .42, .5, .3, 8, hexc('#8a6231')); c.cyl('paint', x, y, .33, .55, .55, .03, 12, hexc('#d9a953')); c.lathe('paint', *at(.15, .1), [(.09, .36), (.12, .45), (.05, .58), (0, .66)], 7, hexc('#e8c777')); c.block(x, y, 3.4, 3, a)
    for u in (-1.7, 1.7): X, Y = at(u, 0); c.cyl('paint', X, Y, 0, .16, .13, .08, 6, hexc('#6b4a22')); c.lathe('sign', X, Y, [(.12, .08), (.17, .25), (.15, .48), (.04, .62)], 6, hexc('#ffb35a'), uv=c.Lt(4)[:2]); c.light(X, Y, .75, 14, '#ffb35a', .1, 1.1)
# 시작점에서 탑으로 이어지는 길: 대추야자 두 줄, 꽃 화분, 머리 위로 엇갈려 드리운 등
AF, AS = (-.3, .954), (.954, .3); av = lambda t, u: (S0[0] + AF[0] * t + AS[0] * u, 20 + AF[1] * t + AS[1] * u); ar = math.atan2(AF[1], AF[0]); av_ok = lambda x, y, q=2: not (c.inside(x, y, q) or c.water(x, y))
row = []
for i in range(7):
    t = 1.5 + i * 8.5; P2 = [av(t, u) for u in (-5.2, 5.2)]; row.append(P2)
    for x, y in P2:
        if not av_ok(x, y): continue
        if i == 0:   # 바로 앞은 야자 대신 돌기둥: 잎이 0시 하늘을 가리지 않는다
            c.box('paint', x, y, 0, .95, .95, .5, ar, SA); c.box('paint', x, y, .5, .62, .62, 4.3, ar, LT); c.box('paint', x, y, 1.6, .7, .7, .1, ar, WD); c.box('paint', x, y, 4.0, .7, .7, .1, ar, WD); c.box('paint', x, y, 4.8, .85, .85, .18, ar, SA)
            c.lathe('sign', x, y, [(.16, 4.98), (.27, 5.15), (.27, 5.5), (.1, 5.75)], 8, hexc('#ffd690'), uv=c.Lt(1)[:2]); c.lathe('paint', x, y, [(.32, 5.5), (.2, 5.72), (.03, 6.0)], 8, WD); c.light(x, y, 4.6, 30, '#ffb765', .25, 2.4); c.block(x, y, .95, .95, ar); continue
        c.palm(x, y, 7.6 + R.random() * 1.4, wrap=True, dates=True); c.box('paint', x, y, 0, 1.7, 1.7, .14, ar, SA); c.cyl('paint', x, y, .14, .72, .8, .42, 8, LT); c.block(x, y, 1.7, 1.7, ar)
        for q in range(5): c.bush(x + math.cos(q * 1.257) * .5, y + math.sin(q * 1.257) * .5, .72, .3, .3, .3, 3, .5, '#8fb25c', flower=.5) if c.dist(x, y) < 40 else None
    for u in (-5.2, 5.2):
        x, y = av(t + 4.25, u)
        if av_ok(x, y) and i < 6: planter(x, y, ar)
for i in range(6):
    (a, b), (d, e) = row[i], row[i + 1]
    for p, q in ((a, b), (a, e), (b, d)) if i < 4 else ((a, e),):
        if av_ok(*p) and av_ok(*q): c.string(p, q, 5.0, 5.0, .85, 8 if i < 3 else 5, lantern)
for t, u in ((11, -9.4), (24, 9.6), (28, -9.6), (12, 10)): lounge(*av(t, u), ar)
for k in range(14): umbrella(-205 + k * 5.2, 27 + (k % 2) * 4 + abs(k - 7) * .9, k)
# 분수: 호수 위에 멈춘 물줄기 세 겹
WT = [(1, 1, 1)]
def jet(x, y, h, w=.28):
    """속의 밝은 물기둥과, 위에서 흩어져 내리는 옅은 물안개."""
    k = lambda v: (v * .92, v * .97, v); n = 6
    def shell(pr):
        for (r0, z0, a), (r1, z1, b) in zip(pr, pr[1:]):
            for i in range(n):
                A, B = 2 * math.pi * i / n, 2 * math.pi * (i + 1) / n; P = [(x + math.cos(t) * r, y + math.sin(t) * r, z) for t, r, z in ((A, r0, z0), (B, r0, z0), (B, r1, z1), (A, r1, z1))]; c.face('jet', P, c=[k(a), k(a), k(b), k(b)], smooth=True)
    shell([(w * .6, .1, .95), (w * .8, h * .55, .7), (w * 1.1, h * .85, .4), (w * .5, h, .05)]); shell([(w * 3.4, .1, .22), (w * 3, h * .4, .12), (w * 1.6, h * .92, .02)])
def rings(cx, cy, q, n, h):
    for k in range(n):
        a = k * 2 * math.pi / n; x, y = cx + math.cos(a) * q, cy + math.sin(a) * q
        if c.water(x, y): jet(x, y, h * (.8 + .2 * math.cos(3 * a)))
for cx, cy, s in ((-70, -25, 1.3), (-118, -52, 1), (-20, -10, 1)): rings(cx, cy, 15 * s, 22, 11 * s); rings(cx, cy, 8 * s, 12, 22 * s); jet(cx, cy, 42 * s, .5)
# 물가에 댄 나무배: 짙은 선체와 모래색 천막
def abra(x, y, r):
    C, S = math.cos(r), math.sin(r); at = lambda a, b=0: (x + a * C - b * S, y + a * S + b * C); H = [(-4.6, 0), (-3.6, -1.35), (3.2, -1.35), (5, 0), (3.2, 1.35), (-3.6, 1.35)]
    c.extrude('paint', [at(*q) for q in H], .05, .75, hexc('#4a2f1e')); c.box('paint', *at(-.2), .75, 6, 1.5, .3, r, hexc('#7a5434'))
    for a in (-3.1, 0, 2.9):
        for b in (-1.15, 1.15): c.box('paint', *at(a, b), .75, .1, .1, 1.75, r, hexc('#5f4229'))
    c.box('paint', *at(-.1), 2.5, 7, 2.8, .3, r, hexc('#e6d3ab'), taper=.86, bottom=True); c.lit(*at(-.1), 2.4, 4.5, .12, .08, 0, r)
boats = []
for a, b, A in shore():
    l = math.dist(a, b)
    if A < 4000 or l < 11: continue
    ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = -uy, ux
    if not c.water((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + ny): nx, ny = -nx, -ny
    x, y = (a[0] + b[0]) / 2 + nx * 2.6, (a[1] + b[1]) / 2 + ny * 2.6
    if len(boats) < 9 and all(math.hypot(x - p, y - q) > 14 for p, q in boats) and math.hypot(x - S0[0], y - S0[1]) > 9: boats.append((x, y)); abra(x, y, math.atan2(uy, ux))
c.walk_road(260, 26, 1.4, lambda x, y, r, s: c.lamp(x, y, 8, r - s * math.pi / 2, 1.7, '#8d8066', 0) if not c.inside(x, y, .5) else None)
c.walk_road(150, 15, 3, lambda x, y, r, s: (c.palm(x, y, 8 + R.random() * 2, 9), c.block(x, y, .5, .5)) if not (c.inside(x, y, 2) or c.water(x, y)) else None)
n = [0]
def cars(x, y, r, s):
    if R.random() < .4 and n[0] < 10: n[0] += 1; k = R.random(); c.car(x, y, r + (0 if s < 0 else math.pi), hexc('#e8dcc0' if k < .5 else R.choice(['#f3f3f1', '#23272b', '#b9bcbe'])), hexc('#b01f26') if k < .5 else None, sign=1 if k < .5 else None)
c.walk_road(280, 17, -1.9, cars, minw=6)
c.start = [-128, 20, -20]; c.cover = [[[-128, 40, 150]], [[-128, 14, 260]]]; c.paving(420)
c.export({'foliage': ('leaf', 0), 'flat_road': ('road', 0), 'sand': ('db_sand', 1.05), 'tower': ('db_tower', .95), 'spire': ('db_spire', 1), 'sign': ('db_sign', 1.2), 'flat_base': ('pave_db', 0), 'flat_walk': ('pave_db', 0), 'flat_path': ('pave_db', 0)}, ORDER, sys.argv[-1], 'pave_db')
