"""홍콩: 침사추이 물가. 붉은 벽돌 시계탑, 창 없는 분홍 타일의 문화센터, 둥근 우주관, 세로 네온 간판, 빨간 택시와 이층 버스."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
S0 = (-42, -61); c = City('hongkong', (-60, -25)); c.start = [*S0, -135]; c.gz = (10, 52, 280); c.zone = lambda x, y: 0 if y < 60 and -190 < x < 70 else 1
G = lambda i: pts(c.D['b'][i][1])
TI = hexc('#ffffff'); ST = hexc('#d9cfbd')
def ccw(p): return p[::-1] if area(p) < 0 else p
def slab(p, ax, n):
    """다각형을 축 방향으로 n개로 자른다."""
    t = [x * ax[0] + y * ax[1] for x, y in p]; lo, hi = min(t), max(t); out = []
    def clip(q, k, s):
        r = []
        for a, b in zip(q, q[1:] + q[:1]):
            da, db = s * (a[0] * ax[0] + a[1] * ax[1] - k), s * (b[0] * ax[0] + b[1] * ax[1] - k)
            if da >= 0: r.append(a)
            if da * db < 0: f = da / (da - db); r.append((a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f))
        return r
    for i in range(n):
        q = clip(clip(p, lo + (hi - lo) * i / n, 1), lo + (hi - lo) * (i + 1) / n, -1)
        if len(q) > 2 and abs(area(q)) > .3: out.append(q)
    return out, lo, hi
def swoop(p, ax, zf, n=16, col=TI):
    """양끝이 치솟는 지붕과 타일 벽."""
    p = ccw(p); S, lo, hi = slab(p, ax, n); z = lambda x, y: zf((x * ax[0] + y * ax[1] - lo) / (hi - lo))
    for q in S: c.cap('tile', q, z, shade(col, .92), scale=1 / 5)
    for a, b in zip(p, p[1:] + p[:1]):
        l = math.dist(a, b); k = max(1, round(l / 7))
        for i in range(k):
            u, v = [(a[0] + (b[0] - a[0]) * t / k, a[1] + (b[1] - a[1]) * t / k) for t in (i, i + 1)]; zu, zv = z(*u), z(*v); s0, s1 = l * i / k / 5, l * (i + 1) / k / 5; lo_ = shade(col, .8)
            for g0, g1, ca, cb in ((0, .45, lo_, lo_), (.45, .5, lo_, col), (.5, 1, col, col)):   # 아래쪽 타일이 더 짙다
                c.face('tile', [(*u, zu * g0), (*v, zv * g0), (*v, zv * g1), (*u, zu * g1)], [(s0, zu * g0 / 5), (s1, zv * g0 / 5), (s1, zv * g1 / 5), (s0, zu * g1 / 5)], [ca, ca, cb, cb])
            if zu > 26 and i == k // 2 and l > 25:   # 벽에 난 좁고 긴 유리 띠
                f = math.atan2(v[1] - u[1], v[0] - u[0]); mx, my, mz = (u[0] + v[0]) / 2, (u[1] + v[1]) / 2, min(zu, zv)
                c.box('paint', mx, my, 10, .9, .3, mz * .72 - 10, f, hexc('#39566a'))
                for e in range(int((mz * .72 - 10) / 1.6)): c.box('paint', mx, my, 10 + e * 1.6, 1.0, .36, .12, f, hexc('#cdbfb2'))
            nx, ny = (v[1] - u[1]) / l * k, -(v[0] - u[0]) / l * k; e = .5
            c.face('paint', [(u[0], u[1], zu - .2), (v[0], v[1], zv - .2), (v[0] + nx * e, v[1] + ny * e, zv + .5), (u[0] + nx * e, u[1] + ny * e, zu + .5)], c=hexc('#a9826e')); c.face('paint', [(u[0] + nx * e, u[1] + ny * e, zu + .5), (v[0] + nx * e, v[1] + ny * e, zv + .5), (*v, zv), (*u, zu)], c=hexc('#c69c86'))
def buttress(p, h=9, gap=6.5):
    """비스듬한 기둥이 늘어선 1층 회랑."""
    p = ccw(p)
    for a, b in zip(p, p[1:] + p[:1]):
        l = math.dist(a, b)
        if l < 12: continue
        ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux); n = round(l / gap)
        c.rect('glass', (a[0] + nx * .1, a[1] + ny * .1), (b[0] + nx * .1, b[1] + ny * .1), .2, 4.7, (0, round(l / 2) / 16), (1 / 16, 3 / 16)); c.lit((a[0] + b[0]) / 2 + nx * .9, (a[1] + b[1]) / 2 + ny * .9, 5.0, l * .97, .25, .12, 0, r)
        for i in range(n):
            t = (i + .5) * l / n; x, y = a[0] + ux * t, a[1] + uy * t; w = .55; O = 3.4; c.block(x + nx * 3.35, y + ny * 3.35, 1.1, 1.9, r)
            if i % 2 and c.dist(x, y) < 95: c.light(x + nx * 8, y + ny * 8, 4, 150, '#ffb7a0' if i % 4 == 1 else '#d3a6ff', .4)
            A = lambda s, d, z: (x + ux * s + nx * d, y + uy * s + ny * d, z)
            for s in (-w, w):
                q = [A(s, .1, h), A(s, O, 0), A(s, O + .9, 0), A(s, .1, h + 2)]; c.face('tile', q if s < 0 else q[::-1], [(0, 0), (.6, 0), (.8, 0), (0, 2)], TI)
            c.face('tile', [A(-w, O + .9, 0), A(w, O + .9, 0), A(w, .1, h + 2), A(-w, .1, h + 2)], [(0, 0), (.2, 0), (.2, 2.2), (0, 2.2)], TI); c.face('paint', [A(w, O, 0), A(-w, O, 0), A(-w, .1, h), A(w, .1, h)], c=hexc('#8d6a58'))
c.core = True
p = G(0); swoop(p, (.80, -.60), lambda t: 12 + 33 * abs(2 * t - 1) ** 1.55 * (1 if t < .5 else .84), 24); buttress(p); c.hide.append(0)
p = G(37); swoop(p, (.35, .94), lambda t: 13 + 13 * t ** 1.5, 10, (.97, .95, .95)); c.hide.append(37)
# 시계탑: 붉은 벽돌과 화강석 모서리, 네 면 시계, 흰 돌 종루와 작은 돔
c.hide += [1, 2]; X, Y = -98.8, -.6; r = math.pi / 4; BR = W
def brick(w, z0, z1): 
    k = [(X + math.cos(r + i * math.pi / 2 - math.pi * .75) * w / math.sqrt(2), Y + math.sin(r + i * math.pi / 2 - math.pi * .75) * w / math.sqrt(2)) for i in range(4)]
    for a, b in zip(k, k[1:] + k[:1]): c.rect('brick', a, b, z0, z1, (0, w / 2.6), (0, (z1 - z0) / 2.6), W)
    return k
c.box('paint', X, Y, 0, 9.4, 9.4, 1.1, r, ST); brick(6.6, 1.1, 27)
def stone(x, y, z, w, d, h, r, **k): c.box('stone', x, y, z, w, d, h, r, W, uv=(0, 0, 1, 1), **k)
for a in (-1, 1):   # 네 모서리의 넓은 화강석 띠
    for b in (-1, 1): stone(X + (a * math.cos(r) - b * math.sin(r)) * 2.75, Y + (a * math.sin(r) + b * math.cos(r)) * 2.75, 1.1, 1.7, 1.7, 25.6, r)
for z, w, h in ((6.6, 7.2, .5), (18.6, 7.2, .5), (26.6, 7.8, .7), (27.3, 8.6, .5)): stone(X, Y, z, w, w, h, r, bottom=True)
for i in range(4):
    a = r + i * math.pi / 2; C, S = math.cos(a), math.sin(a); t = a + math.pi / 2; x, y = X + C * 3.42, Y + S * 3.42
    c.box('sign', x, y, 21.2, 3.4, .16, 3.4, t, uv=c.CLOCK); c.box('paint', x - C * .08, y - S * .08, 20.8, 3.9, .16, 4.2, t, ST)
    for z in (8.4, 13): c.box('paint', x, y, z, 1.5, .12, 3.4, t, ST); c.box('paint', x + C * .05, y + S * .05, z + .3, .9, .12, 2.8, t, hexc('#2c3338'))
stone(X, Y, 27.8, 6.2, 6.2, 1.8, r)
for i in range(8): a = r + math.pi / 8 + i * math.pi / 4; c.cyl('stone', X + math.cos(a) * 2.6, Y + math.sin(a) * 2.6, 29.4, .34, .3, 5, 8, W, uv=(.5, .5))
c.cyl('brick', X, Y, 29.4, 1.7, 1.7, 5, 8, u=4, v=2); c.cyl('stone', X, Y, 34.4, 3.3, 3.3, .7, 16, W, uv=(.5, .5)); c.lathe('stone', X, Y, [(2.7, 35.1), (2.6, 36.3), (2.0, 37.9), (1.0, 38.9), (.35, 39.3)], 16, W, uv=(.5, .5)); c.cyl('paint', X, Y, 39.2, .4, .3, 1.4, 8, ST); c.cyl('paint', X, Y, 40.6, .09, .03, 3.4, 5, hexc('#5a5f60')); c.lit(X, Y, 29.6, 3, 3, .1, 0, r); c.block(X, Y, 9.4, 9.4, r)
for i in range(8):   # 탑을 비추는 등: 네 면을 아래와 위에서
    a = r + (i % 4) * math.pi / 2; c.light(X + math.cos(a) * 8, Y + math.sin(a) * 8, (6, 20)[i // 4], (420, 300)[i // 4], '#ffc27a', .5)
c.light(X, Y, 31.5, 120, '#ffd9a0', .3); c.glow(X, Y, 31.5, 9, '#7a5428')
# 우주관: 달걀 같은 흰 반구
c.hide += [154, 38]; p = G(154); x, y = sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p); rx = 22
pr = [(rx * math.cos(k * math.pi / 20), .5 + 23 * math.sin(k * math.pi / 20)) for k in range(11)]; c.lathe('paint', x, y, pr, 36, hexc('#ece9e2'))
for k in range(18):
    a = k * math.pi / 9
    for (r0, z0), (r1, z1) in zip(pr[:9], pr[1:10]):
        w = .12; C, S = math.cos(a), math.sin(a); c.face('paint', [(x + C * (r0 + .06) + S * w, y + S * (r0 + .06) - C * w, z0), (x + C * (r0 + .06) - S * w, y + S * (r0 + .06) + C * w, z0), (x + C * (r1 + .06) - S * w, y + S * (r1 + .06) + C * w, z1 + .05), (x + C * (r1 + .06) + S * w, y + S * (r1 + .06) - C * w, z1 + .05)], c=hexc('#b9b5aa'))
p = ccw(G(38)); c.extrude('tile', p, 0, 10, TI); c.parapet(p, 10, hexc('#d8b8a4'), .8)
# 나머지 건물
vi = [0]; NEON = [0, 1, 2, 3, 4, 5, 6, 7]
def signs(a, b, h, dens):
    """길 위로 튀어나온 간판을 여러 높이에 단다."""
    l = math.dist(a, b); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux); t = 2.5
    while t < l - 1.5:
        if R.random() < dens:
            i = vi[0] % 16; vi[0] += 1; big = i < 8; hh = (6.5 if big else 4) * (.8 + R.random() * .5); out = (2.6 if big else 1.5); z = 5.4 + R.random() * 7
            if z + hh < h:
                x, y = a[0] + ux * t + nx * (out / 2 + .7), a[1] + uy * t + ny * (out / 2 + .7); c.box('sign', x, y, z, hh / 4 * 1.05, .34, hh, r + math.pi / 2, uv=c.V(i), bottom=True); c.light(x, y, z - .3, 34, ['#ff4a7d', '#4de3ff', '#ffd23d', '#5dff9a', '#ff5a40'][i % 5], .5); c.glows.append([round(q, 2) for q in (x, y, z + hh / 2, hh * 1.7)] + [[0x5a1a2c, 0x164a55, 0x55440f, 0x1b5533, 0x551a12][i % 5]]) if big else None
                for q in (.12, .88): c.box('paint', a[0] + ux * t + nx * .4, a[1] + uy * t + ny * .4, z + hh * q, .1, 1.0, .1, r, hexc('#4c5154'))
        t += 2.6 + R.random() * 2.4
for i, b in enumerate(c.D['b']):
    h, q = b[:2]; p = ccw(pts(q)); x, y = sum(a for a, _ in p) / len(p), sum(e for _, e in p) / len(p)
    if i in c.hide or len(b) > 2 and b[2] or h < 3 or math.hypot(x - 40, y - 90) > 330: continue
    c.core = True; c.hide.append(i); street = y > 100 and x > -20; big = abs(area(p)) > 6000
    if i in (28, 29, 30, 69): st, col = 'old', (1, .97, .9)
    else: st = 'glass' if h > 90 or i in (194, 36, 70) or (big and h > 30) else 'old'; col = W if st == 'glass' else R.choice([(1, 1, 1), (.95, .9, .82), (.86, .9, .9), (1, .88, .78), (.9, .84, .8)])
    z = 5 if h > 9 else 0; c.walls(st, p, z, h, *((3.4, 3.2) if st == 'old' else (3, 2.2)), n=8 if st == 'old' else 16, c=col)
    if z:
        for a, e in zip(p, p[1:] + p[:1]):
            l = math.dist(a, e)
            if l < 4: c.rect('paint', a, e, 0, z, c=shade(col, .6)); continue
            c.core = True; ux, uy = (e[0] - a[0]) / l, (e[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux); n = max(1, round(l / 5.5)); m = ((a[0] + e[0]) / 2, (a[1] + e[1]) / 2); near = street and math.hypot(m[0] - 60, m[1] - 150) < 170 and c.road(*m) < 14
            for k in range(n):
                u, v = [(a[0] + ux * l * t / n, a[1] + uy * l * t / n) for t in (k, k + 1)]; s = c.Sh(R.randrange(8)); shut = R.random() < .1
                c.rect('sign', u, v, 0, 3.8, (s[0], s[2]), (s[1], s[3]))
                if near and not shut: c.panel((u[0] + v[0]) / 2 + nx * .3, (u[1] + v[1]) / 2 + ny * .3, 1.9, math.atan2(ny, nx), l / n * .85, 2.8, 32, '#ffdcb0')
                if near: g = c.Hs(R.choice([0, 1, 2, 3, 4, 5, 6, 7, 13, 14, 15])); c.box('sign', (u[0] + v[0]) / 2 + nx * .2, (u[1] + v[1]) / 2 + ny * .2, 3.8, l / n * .95, .4, 1.2, r, uv=g, bottom=True)
                else: c.rect('paint', u, v, 3.8, 5, c=shade(col, .6))
            if near:
                c.box('paint', m[0] + nx * 1.1, m[1] + ny * 1.1, 5.0, l, 2.2, .18, r, shade(col, .75), bottom=True); signs(a, e, h, .8 if st == 'old' else .45); c.core = False
                if st == 'old':
                    for f in range(min(8, int((h - 5) / 3.2))):
                        for k in range(int(l / 3.4)):
                            if R.random() < .3: t = (k + .7) * 3.4; c.box('paint', a[0] + ux * t + nx * .35, a[1] + uy * t + ny * .35, 5.4 + f * 3.2, .8, .6, .5, r, hexc('#d9d8d0'))
    if i in (194, 36):   # 물가 호텔: 돌로 두른 아래층과 세로 기둥
        for a, e in zip(p, p[1:] + p[:1]):
            l = math.dist(a, e)
            if l < 6: continue
            ux, uy = (e[0] - a[0]) / l, (e[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux); mx, my = (a[0] + e[0]) / 2, (a[1] + e[1]) / 2
            c.rect('paint', (a[0] + nx * .3, a[1] + ny * .3), (e[0] + nx * .3, e[1] + ny * .3), 5, 13, c=hexc('#cbbfa9')); c.box('paint', mx + nx * .5, my + ny * .5, 13, l, 1.2, .8, r, hexc('#e2d8c4')); c.lit(mx + nx * .6, my + ny * .6, 12.8, l * .98, .3, .14, 0, r)
            for k in range(int(l / 6.4)): t = (k + .5) * 6.4; c.box('paint', a[0] + ux * t + nx * .4, a[1] + uy * t + ny * .4, 13.8, .7, .9, h - 13.8, r, hexc('#d6cbb6')); c.box('paint', a[0] + ux * t + nx * .5, a[1] + uy * t + ny * .5, 0, 1.0, .9, 13, r, hexc('#d6cbb6'))
    c.core = True; c.cap('paint', p, h, hexc('#7e807c')); c.parapet(p, h, shade(col, .75), .9) if h < 70 else None; c.core = False
    if h < 62 and not big and h > 12: w = math.sqrt(abs(area(p))) * .35; c.box('paint', x, y, h, w, w * .7, 3, 0, shade(col, .7))
    if h > 62 or i in (194,): c.box('sign', x, y, h - .1, math.sqrt(abs(area(p))) * .5, 1, 1.4, 0, uv=c.Lt(i % 8))
c.core = False
# 바다 건너 홍콩섬: 자잘한 창 대신 큰 유리 칸으로 그려 멀리서 지글거리지 않게 하고, 높은 건물은 꼭대기를 색으로 밝힌다
c.core = True; roofs = []; LED = ['#38c8ff', '#ffb648', '#ff5fa2', '#7f8bff', '#5df0b4', '#ffe9c4']
for i, b in sorted(enumerate(c.D['b']), key=lambda e: -max(e[1][1][1::2])):   # 가까운 건물부터 그려야 뒤에 가린 벽을 칠하지 않는다
    if len(b) > 2 and b[2]:
        # 물가에서 화면의 주인공이 되도록 높이만 키운다. 창은 7m 칸으로 크게 그려 멀리서 지글거리지 않게 한다
        p = ccw(pts(b[1])); c.hide.append(i); q = R.randrange(16) / 16; o = R.randrange(16) / 16; col = R.choice([W, (.8, .86, .95), (.95, .9, .82), (.7, .78, .85)]); col = shade(col, R.uniform(.5, .8) if b[0] < 90 else R.uniform(.72, 1)); H = min(b[0], 210) * 2 + max(0, b[0] - 210) * 1.2
        for a, e in zip(p, p[1:] + p[:1]):
            l = math.dist(a, e)
            if l > 2 and -(e[0] - a[0]) / l > -.6: c.rect('sky', a, e, 0, H,   # 물에서 안 보이는 뒷벽과 지붕은 뺀다
                (q, q + max(1, round(l / 7)) / 16), (o, o + max(1, round(H / 8)) / 16), col)
        if b[0] > 105:   # 빛줄: 무늬 좌표 u가 음수면 district.js가 빛으로 그린다. v는 물결의 때
            k = hexc(LED[i % 6]); w = 2.6 + H / 260
            for a, e in zip(p, p[1:] + p[:1]):
                l = math.dist(a, e); nx, ny = (e[1] - a[1]) / max(l, .1), -(e[0] - a[0]) / max(l, .1)
                if l < 12 or ny < .15: continue   # 물을 보는 벽만
                ux, uy = (e[0] - a[0]) / l, (e[1] - a[1]) / l; at = lambda t: (a[0] + ux * t + nx * 5, a[1] + uy * t + ny * 5)   # 멀어서 벽에 바짝 붙이면 겹쳐 떨린다
                for t in ((0, w), (l - w, l)) if b[0] < 230 else ((0, w), (l / 2 - w / 2, l / 2 + w / 2), (l - w, l)): c.rect('sky', at(t[0]), at(t[1]), H * .12, H, (-1, -1), (0, H / 220), k)
                c.rect('sky', at(0), at(l), H - 4 - H / 60, H + 1, (-1, -1), (H / 220, H / 220), k)
        if b[0] > 200: roofs.append((H, *[sum(v) / len(p) for v in zip(*p)], LED[i % 6]))
        if b[0] > 270: w = math.sqrt(abs(area(p))); x, y = roofs[-1][1:3]; c.cyl('paint', x, y, H, w * .3, w * .12, H * .07, 8, hexc('#8d989e')); c.cyl('sky', x, y, H * 1.07, 1.6, .5, H * .09, 5, hexc('#ffe9c4'), uv=(-1, 1))
c.core = False
# 물가 산책로: 난간, 두 갈래 등, 긴 의자, 야자나무
W0 = [(-117, -14), (-111.5, -45), (-101.5, -70.5), (-95, -75.3), (43, -64), (52, -54.2), (100, -49.8), (200, -42)]; c.rail(W0)
def along(p, gap, f, s0=4):
    s = s0
    for a, b in zip(p, p[1:]):
        l = math.dist(a, b)
        while s < l: f(a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, math.atan2(b[1] - a[1], b[0] - a[0])); s += gap
        s -= l
def lamp2(x, y, r):
    if math.hypot(x - S0[0], y - S0[1]) < 22: return   # 시작점 앞의 전망을 비운다
    x, y = x - math.sin(r) * 1.4, y + math.cos(r) * 1.4; k = hexc('#3b4a4d'); c.cyl('paint', x, y, 0, .22, .1, .8, 8, k); c.cyl('paint', x, y, .8, .08, .06, 3.8, 6, k); c.box('paint', x, y, 4.5, 1.5, .08, .08, r, k); c.block(x, y, .4, .4)
    for q in (-1, 1): X, Y = x + math.cos(r) * .75 * q, y + math.sin(r) * .75 * q; c.lathe('sign', X, Y, [(0, 4.35), (.24, 4.5), (.28, 4.7), (.16, 4.92), (0, 4.98)], 8, W, uv=c.Lt(0)[:2]); c.light(X, Y, 4.2, 130, '#ffd9a4', .25, 2.2) if c.dist(X, Y) < 95 else None
along(W0, 18, lamp2)
def bench(x, y, r):
    x, y = x - math.sin(r) * 6.5, y + math.cos(r) * 6.5
    if c.inside(x, y, 1.5) or c.water(x, y) or math.hypot(x - S0[0], y - S0[1]) < 7: return
    c.box('paint', x, y, .38, 2.4, .6, .1, r, hexc('#9a6a42')); c.box('paint', x, y, 0, 1.9, .4, .38, r, hexc('#8a857b')); c.block(x, y, 2.4, .7, r)
along(W0, 13, bench, 9)
def bed(x, y, r, l=3.6):
    """물가의 낮은 화단: 전망을 가리지 않게 허리 아래로 둔다. 바닥 등이 꽃을 비춘다."""
    if c.inside(x, y, 1.6) or c.water(x, y) or c.road(x, y) < 1.5 or math.hypot(x - S0[0], y - S0[1]) < 5: return
    c.box('paint', x, y, 0, l, 1.3, .12, r, hexc('#b8b0a2')); c.box('paint', x, y, .12, l - .2, 1.1, .38, r, hexc('#d9d2c4'), top=hexc('#5a4634')); c.block(x, y, l, 1.3, r)
    for q in (-1.1, 0, 1.1): c.bush(x + math.cos(r) * q, y + math.sin(r) * q, .78, .62, .5, .36, 11, .72, '#93bd6a', flower=.4)
    c.light(x - math.sin(r) * 1.1, y + math.cos(r) * 1.1, .7, 16, '#ffd08a', .2)
along([(-97, -10.5), (-41, -56)], 7, bed, 3); along([(-86.5, 1), (-32, -46.5)], 7, bed, 3)
along([(48, -47), (195, -36)], 15, bed)
def bollard(x, y, r):   # 난간을 따라 선 낮은 등: 전망은 비우고 바닥만 밝힌다
    x, y = x - math.sin(r) * .7, y + math.cos(r) * .7; c.cyl('paint', x, y, 0, .1, .1, .62, 8, hexc('#3b4a4d')); c.cyl('sign', x, y, .62, .11, .11, .16, 8, uv=c.Lt(0)[:2]); c.cyl('paint', x, y, .78, .13, .1, .05, 8, hexc('#3b4a4d')); c.light(x - math.sin(r) * .6, y + math.cos(r) * .6, .9, 34, '#ffcf96', .2); c.glow(x, y, .7, .8, '#7a5428')
along([p for p in W0 if -100 < p[0] < 50], 5.5, bollard, 2)
for f, u in ((1.5, -6.5), (1.5, 6.5), (-5, -8.5), (-5, 8.5)): bed(S0[0] - .707 * f - .707 * u, S0[1] - .707 * f + .707 * u, math.pi / 4)
for x, y in ((10, -46.5), (30, -45.5), (-14, -47.5)): c.box('paint', x, y, 0, 5, 1.8, .55, .06, hexc('#a89a88')); [c.bush(x + q * .85, y + q * .05, .95, .7, .6, .5, 8, .8, flower=.4) for q in (-2, -1, 0, 1, 2)]; c.block(x, y, 5, 1.8, .06)
# 정크선이 아닌 초록·흰 이층 나룻배
def ferry(x, y, r):
    C, S = math.cos(r), math.sin(r); at = lambda a, b=0: (x + a * C - b * S, y + a * S + b * C); GR, CR, DK = hexc('#1f6b4a'), hexc('#f0ead9'), hexc('#20282a')
    h = [(-17, 0), (-13, -4.2), (13, -4.2), (17, 0), (13, 4.2), (-13, 4.2)]; q = [at(*k) for k in h]; c.extrude('paint', q, .1, 2.4, GR); q = [at(a * .93, b * .93) for a, b in h]
    for z, k, uv in ((2.4, .8, 0), (3.2, 1.3, 1), (4.5, .4, 0), (4.9, .7, 0), (5.6, 1.3, 1), (6.9, .3, 0)): c.extrude('sign' if uv else 'paint', q, z, z + k, W if uv else CR, top=not uv) if not uv else [c.rect('sign', a, b, z, z + k, (c.Lt(0)[0],) * 2, (c.Lt(0)[1],) * 2, (.9, .8, .6)) for a, b in zip(q, q[1:] + q[:1])]
    c.box('paint', x, y, 7.2, 4, 3, 2.2, r, CR); c.cyl('paint', x, y, 9.4, .9, .8, 2.6, 10, DK)
# 시계탑 앞길: 가로수 두 줄, 머리 위 붉은 등, 돌 화분과 긴 의자, 노점
AF, AS = (-.03, -1), (-1, .03); av = lambda t, u: (-101 + AF[0] * t + AS[0] * u, 46 + AF[1] * t + AS[1] * u); free = lambda x, y, q=1.6: not (c.inside(x, y, q) or c.water(x, y) or c.road(x, y) < 1)
def lantern(x, y, z, i):
    """붉은 천 등: 금빛 테, 둥근 몸, 술."""
    g = hexc('#c9962e'); K = '#ff7a5c' if i % 4 else '#ffc06a'; c.cyl('paint', x, y, z - .12, .1, .1, .07, 7, g); c.lathe('sign', x, y, [(.1, z - .5), (.21, z - .43), (.255, z - .31), (.21, z - .19), (.1, z - .12)], 8, hexc(K), uv=c.Lt(2)[:2]); c.cyl('paint', x, y, z - .56, .09, .1, .06, 7, g); c.box('paint', x, y, z - .86, .035, .035, .3, 0, hexc('#d1342a'), skip=(4,)); c.light(x, y, z - .7, 17, '#ff9a6e', .15, 1.0)
def pot(x, y):
    c.lathe('paint', x, y, [(.62, 0), (.8, .12), (.72, .2), (.92, .58), (1.0, .62), (.98, .7), (.8, .68)], 10, hexc('#cfc6b6')); c.block(x, y, 1.9, 1.9); c.bush(x, y, 1.05, .75, .75, .5, 22, .8, flower=.55)
row = []
for i in range(5):
    t = 1.5 + i * 7.6; P2 = [av(t, u) for u in (-5.4, 5.4)]; row.append(P2)
    for x, y in P2:
        if not free(x, y, 2.6): continue
        if x < -101 or i == 0:   # 바다 쪽: 0시에 글자와 불꽃이 뜨는 하늘과 항구를 가리지 않게 낮은 꽃나무 화단과 가는 붉은 기둥만 둔다
            c.box('paint', x, y, 0, 2.1, 2.1, .12, 0, hexc('#b8b0a2')); c.box('paint', x, y, .12, 1.9, 1.9, .42, 0, hexc('#d9d2c4'), top=hexc('#5a4634')); c.block(x, y, 2.1, 2.1); c.bush(x, y, 1.15, .95, .95, .62, 34, .95, flower=.5)
            c.hang = True; c.cyl('paint', x, y, .5, .07, .055, 4.6, 7, hexc('#8c2f26')); c.cyl('paint', x, y, 5.1, .1, .02, .26, 6, hexc('#d3a03a')); c.hang = False; c.light(x + .9, y, 1.9, 24, '#ffd08a', .2); continue
        c.tree(x, y, 6.8, 2.5, '#a4c87c', '#77675a'); c.box('paint', x, y, 0, 2.1, 2.1, .12, 0, hexc('#b8b0a2')); c.box('paint', x, y, .12, 1.9, 1.9, .34, 0, hexc('#d9d2c4'), top=hexc('#5a4634')); c.block(x, y, 2.1, 2.1)
        c.light(x + .9 * (1 if x < -101 else -1), y, 1.0, 26, '#ffd08a', .2)   # 나무를 아래에서 비춘다
    for u in (-5.4, 5.4):
        x, y = av(t + 3.8, u)
        if i < 4 and free(x, y): (pot(x, y) if (i + (u > 0)) % 2 else (c.box('paint', x, y, .4, .55, 2.3, .1, 0, hexc('#a5713f')), c.box('paint', x, y, 0, .4, 1.8, .4, 0, hexc('#8a857b')), c.block(x, y, .6, 2.3)))
for i in range(4):
    (a, b), (d, e) = row[i], row[i + 1]
    for p, q in ((a, b), (a, e), (b, d)) if i < 3 else ((a, b),):
        if free(*p) and free(*q): c.string(p, q, 5.0, 5.0, .8, 7 if i < 2 else 5, lantern)
for t, u, k in ((10, -9.6, 0), (17, 9.4, 1), (24, -9.4, 2)):
    x, y = av(t, u)
    if free(x, y, 2): c.stall(x, y, math.pi / 2 * (-1 if u < 0 else 1), *[('#c8342b', '#f6ecd8'), ('#1f7a6b', '#f6ecd8'), ('#d98a24', '#fbf2df')][k])
# 바다 건너 섬 뒤로 겹겹이 솟은 산
end = lambda t: min(1, t * 9, (1 - t) * 9) ** .7   # 능선 끝을 낮춰 벽처럼 끊기지 않게 한다
c.ridge(3000, 112, 292, lambda t: end(t) * (270 + 540 * math.exp(-((t - .56) / .17) ** 2) + 290 * math.exp(-((t - .22) / .13) ** 2) + 200 * math.exp(-((t - .85) / .1) ** 2)), 3, '#4f6a4a'); c.ridge(3700, 105, 300, lambda t: end(t) * (400 + 300 * math.sin(t * 9 + 1) ** 2), 8, '#5a7060'); c.ridge(3000, -60, 70, lambda t: 210 + 200 * math.sin(t * 7 + 2) ** 2, 5, '#5a7060')
ferry(115, -300, .12); ferry(260, -240, .3)
# 길: 노란 겹줄, 빨간 택시, 이층 버스
c.spawn = (40, 110); Z = hexc('#e0b62c')
c.walk_road(150, 4, -.35, lambda x, y, r, s: c.stripe(x, y, r, .1, 4.03, Z)); c.walk_road(150, 4, -.62, lambda x, y, r, s: c.stripe(x, y, r, .1, 4.03, Z))
n = [0]
def traffic(x, y, r, s):
    if R.random() < .62 and n[0] < 22 and c.crossing(x, y) > 7 and all(math.hypot(x - q[0][0], y - q[0][1]) > 9 for q in c.blocks + c.far_blocks if abs(q[0][0]) < 400):
        n[0] += 1; k = R.random(); a = r + (0 if s > 0 else math.pi)
        c.car(x, y, a, hexc('#b5121b') if k < .75 else hexc('#c9ced2'), hexc('#dfe3e4') if k < .5 else None, bus=k > .5 and k < .72, sign=1 if k < .5 else None)
c.walk_road(140, 14, -2.2, traffic, minw=6)
c.walk_road(140, 24, 1.0, lambda x, y, r, s: (c.lamp(x, y, 8.5, r - s * math.pi / 2, 1.8, '#8a9094', 0), c.box('sign', x, y, 2.5, 1.7, .06, .46, r, uv=c.Hs(8), bottom=True) if R.random() < .35 else None) if not c.inside(x, y, .5) else None)
c.walk_road(140, 16, 2.4, lambda x, y, r, s: (c.tree(x, y, 6, 1.9), c.block(x, y, .5, .5)) if not c.inside(x, y, 2.4) and R.random() < .5 else None)
c.spawn = (-60, -25); c.beams = [[round(x), round(y), round(z), k] for z, x, y, k in sorted(roofs, reverse=True)[:14]]; c.keep = True; c.cover = [[[-60, 0, 130]], [[40, 110, 140], [-60, 0, 130]]]; c.paving(330)
c.export({'foliage': ('leaf', 0), 'flat_road': ('road', 0), 'old': ('hk_old', 1), 'glass': ('hk_glass', .95), 'sky': ('hk_sky', 1.25), 'tile': ('hk_tile', 0), 'brick': ('hk_brick', .8), 'stone': ('hk_stone', .8), 'sign': ('hk_sign', 1.35), 'flat_base': ('pave_hk', 0), 'flat_walk': ('pave_hk', 0), 'flat_path': ('pave_hk', 0)}, {**ORDER, 'flat_base': -8.5}, sys.argv[-1], 'pave_hk')
