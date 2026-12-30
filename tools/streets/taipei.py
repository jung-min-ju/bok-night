"""타이베이: 신이구 네거리. 타일 붙인 아파트와 쇠창살, 치러우(1층 회랑), 세로 간판, 오토바이 줄, 계단처럼 벌어진 초록 탑."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
c = City('taipei', (177.5, -240)); c.gz = (170, -212, 170)
c.start = [177.5, -240, -18]; c.cover = [[[177.5, -240, 110]], [[179, -199, 135]]]
# 거리 사진(SOURCES.md)에서 본 외벽: 때 묻은 콘크리트, 흰 타일과 회색 타일, 벽돌색과 갈색 타일이 좁은 폭으로 섞인다
WALL = [hexc(h) for h in ('#b3afa6', '#e4e3dd', '#9a6250', '#9da2a2', '#cdbda3', '#8f7565', '#bcc2bd', '#c79f86', '#d5d3cb', '#a39a8c')]
OFFICE = [hexc(h) for h in ('#eceae6', '#c6cacd', '#c9b5a6', '#dcd6cb')]
def fronts(p, z0, z1, i, deco):
    """긴 벽을 8~13m 폭의 집으로 나누고 집마다 색을 달리한다. 사이에는 옆벽 기둥을 세운다."""
    k = i * 3
    for a, b in zip(p, p[1:] + p[:1]):
        l = math.hypot(b[0] - a[0], b[1] - a[1])
        if l < .3: continue
        n = max(1, round(l / 10.5)); T = [0] + [(j + (R.random() - .5) * .35) / n for j in range(1, n)] + [1]; at = lambda t: (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); r = math.atan2(b[1] - a[1], b[0] - a[0])
        for j in range(n):
            q = WALL[k % 10]; k += 1 if l > 6 else 0; c.walls('flat', [at(T[j]), at(T[j + 1])], z0, z1, 3.2, 3.4, c=q, open_=True)
            if deco and l > 5: c.core = False; clutter(at(T[j]), at(T[j + 1]), z0, z1); c.core = True
            if j and c.dist(*at(T[j])) < 140: c.box('paint', *at(T[j]), z0, .5, .5, z1 - z0 + .9, r, shade(q, .8), skip=(2,))
def arcade(a, b, h, vi):
    """1층을 2.6m 안으로 들이고 기둥과 가게, 가로 간판을 둔다."""
    l = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = uy, -ux; D = 2.6; r = math.atan2(uy, ux)
    P = lambda t, d: (a[0] + ux * t + nx * d, a[1] + uy * t + ny * d); n = max(1, round(l / 4.4)); w = l / n
    c.face('paint', [(*P(l, 0), 3.7), (*P(0, 0), 3.7), (*P(0, -D), 3.7), (*P(l, -D), 3.7)], c=hexc('#8d877b'))
    for i in range(n):
        s = c.Sh(R.randrange(8)); shut = R.random() < .14
        c.rect('sign', P(i * w, -D), P(i * w + w, -D), 0, 3.7, (s[0], s[2]) if not shut else (c.SLAT[0], c.SLAT[2]), (s[1], s[3]) if not shut else (c.SLAT[1], c.SLAT[3]))
        c.lit(*P(i * w + w / 2, -D / 2), 3.6, 1.3, .16, .06, 1, r)
        if c.dist(*a) < 110: c.panel(*P(i * w + w / 2, -D + .2), 1.9, math.atan2(ny, nx), w * .85, 2.8, 60 if not shut else 8, '#ffe2bc'); c.light(*P(i * w + w / 2, -D / 2), 3.4, 26, '#eaf4ff', .3)
        if c.dist(*a) < 70 and i % 2: X, Y = P(i * w + .75, .35); c.cyl('paint', X, Y, 0, .16, .22, .36, 7, hexc(['#a4502f', '#4d6f78', '#d8d0c0'][i % 3])); c.bush(X, Y, .72, .3, .3, .4, 9, .5, flower=.25 * (i % 3))
        q = c.Hs(R.choice([0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 14, 15])); c.box('sign', *P(i * w + w / 2, .14), 3.75, w * .92, .28, 1.05, r, uv=q, bottom=True)
    for i in range(n + 1): c.box('paint', *P(min(l - .3, max(.3, i * w)), -.3), 0, .55, .55, 3.7, r, hexc('#b9b2a3'), skip=(4,))
    for i in range(1, n):
        if R.random() < .9:
            q = c.V(vi[0]); vi[0] += 1; hh = 3.6 + R.random() * 1.6; z = 5.2 + R.random() * 1.6
            if z + hh > h: continue
            c.box('sign', *P(i * w, .85), z, 1.15, .24, hh, r + math.pi / 2, uv=q, bottom=True); c.light(*P(i * w, 1.1), z - .3, 45, R.choice(['#ff6a50', '#ffd45c', '#7dffb0', '#ffffff', '#ff8ab0']), .4); c.box('paint', *P(i * w, .15), z + hh * .8, .08, .5, .08, r, hexc('#555b5e')); c.box('paint', *P(i * w, .15), z + hh * .2, .08, .5, .08, r, hexc('#555b5e'))
            z += hh + .5; hh = 2.8 + R.random() * 1.8
            if R.random() < .8 and z + hh < h: q = c.V(vi[0]); vi[0] += 1; c.box('sign', *P(i * w, .7), z, .9, .22, hh, r + math.pi / 2, uv=q, bottom=True)
def clutter(a, b, z0, z1):
    """창살 상자와 실외기, 차양."""
    l = math.hypot(b[0] - a[0], b[1] - a[1]); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = uy, -ux; r = math.atan2(uy, ux); k = max(1, round(l / 3.2)); w = l / k; f = max(1, round((z1 - z0) / 3.4)); H = (z1 - z0) / f
    for j in range(min(f, 7)):
        for i in range(k):
            t = i * w + w / 2; x, y = a[0] + ux * t, a[1] + uy * t; q = R.random(); z = z0 + j * H
            if q < .16:
                for e in range(5): c.box('paint', x + ux * (e - 2) * .45 + nx * .55, y + uy * (e - 2) * .45 + ny * .55, z + .8, .04, .04, 1.7, r, hexc('#cfd4d5'), skip=(1, 2, 3, 4))
                c.box('paint', x + nx * .3, y + ny * .3, z + .75, 2.0, .6, .07, r, hexc('#9aa1a3'), skip=(2,)); c.box('paint', x + nx * .35, y + ny * .35, z + 2.5, 2.2, .75, .06, r, hexc('#7fa08d'), skip=(2,))
                if R.random() < .75: c.bush(x + nx * .42, y + ny * .42, z + 1.1, .7, .35, .3, 6, .6, flower=.2)
            elif q < .42: c.box('paint', x + ux * .9 + nx * .3, y + uy * .9 + ny * .3, z + .25, .85, .4, .6, r, hexc('#dcdcd6'), skip=(2,))
            elif q < .5: c.box('paint', x + nx * .4, y + ny * .4, z + 2.75, 2.2, .8, .06, r, hexc(R.choice(['#4d8f6b', '#b0533f', '#5c7ea3'])))
def scooter(x, y, r, col):
    C, S = math.cos(r), math.sin(r); at = lambda a, b=0: (x + a * C - b * S, y + a * S + b * C); k = hexc('#1b1d1f')
    c.box('paint', *at(-.42), .42, .7, .34, .38, r, col, taper=.85); c.box('paint', *at(-.35), .8, .72, .28, .1, r, k); c.box('paint', *at(.12), .26, .5, .3, .08, r, k)
    c.box('paint', *at(.52), .3, .16, .36, .68, r, col, taper=.8); c.box('paint', *at(.5), .98, .1, .62, .06, r, k); c.lit(*at(.6), .84, .05, .16, .12, 1, r); c.lit(*at(-.8), .62, .04, .18, .08, 2, r)
    for a in (-.62, .68):
        X, Y = at(a); P = [(X + math.cos(i * math.pi / 5) * .25 * C + .05 * S, Y + math.cos(i * math.pi / 5) * .25 * S - .05 * C, .25 + math.sin(i * math.pi / 5) * .25) for i in range(10)]; c.face('paint', P, c=k); c.face('paint', [(px - .1 * S, py + .1 * C, pz) for px, py, pz in P[::-1]], c=k)
def roof(p, h):
    x, y = sum(a for a, _ in p) / len(p), sum(b for _, b in p) / len(p); w = math.sqrt(abs(area(p))) * .5
    if h < 60 and w > 4:
        c.box('paint', x, y, h, w, w * .7, 2.8, 0, hexc('#8fa79a'), top=hexc('#5f8273'))
        for i in range(3): c.cyl('paint', x - w * .8 + i * 2.2, y + w * .7, h + .8, .85, .85, 1.7, 8, hexc('#cfd6d8')); c.cyl('paint', x - w * .8 + i * 2.2, y + w * .7, h + 2.5, .85, .1, .35, 8, hexc('#e3e8e9'))
vi = [0]
for i, b in enumerate(c.D['b']):
    h, q = b[:2]
    p = pts(q); p = p[::-1] if area(p) < 0 else p; x, y = p[0]
    if len(b) > 2 and b[2] or math.hypot(x - 179, y + 199) > 330: continue
    c.core = True; c.hide.append(i); d = math.hypot(x - 179, y + 199); near = d < 150
    if i == 315:   # 탑 아래 상가 건물: 돌벽과 큰 유리 정면
        c.walls('office', p, 0, h, 4.2, 5.2, c=hexc('#e9e4d6'))
        for a, e in zip(p, p[1:] + p[:1]):
            l = math.hypot(e[0] - a[0], e[1] - a[1])
            if l < 8: continue
            r = math.atan2(e[1] - a[1], e[0] - a[0]); mx, my = (a[0] + e[0]) / 2, (a[1] + e[1]) / 2; nx, ny = (e[1] - a[1]) / l, -(e[0] - a[0]) / l
            c.box('paint', mx + nx * .4, my + ny * .4, 6.2, l, .9, .7, r, hexc('#bfb8a6'), bottom=True); c.lit(mx + nx * .5, my + ny * .5, 5.95, l * .96, .3, .12, 0, r); c.box('paint', mx + nx * .3, my + ny * .3, h - 1.6, l, .7, 1.2, r, hexc('#cfc8b6'))
            for k in range(int(l / 6)):
                t = (k + .5) * 6 / l; X, Y = a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t; s = c.Sh(k); c.box('paint', X + nx * .3, Y + ny * .3, 0, .9, .7, h - 1.6, r, hexc('#d9d2c1'))
                c.rect('sign', (X + nx * .1 + math.cos(r) * .5, Y + ny * .1 + math.sin(r) * .5), (X + nx * .1 + math.cos(r) * 5.4, Y + ny * .1 + math.sin(r) * 5.4), .3, 5.6, (s[0], s[2]), (s[1], s[3]))
        c.cap('paint', p, h, hexc('#8d8a80')); continue
    if h <= 4.5: c.extrude('paint', p, 0, h, hexc('#c7c2b4')); c.parapet(p, h, hexc('#6f8f7c'), .4); continue
    st = 'glass' if h > 90 or i in (285,) else 'office' if h > 52 or (h > 30 and i % 3 == 0) else 'flat'; col = WALL[i * 3 % 10] if st == 'flat' else OFFICE[i % 4] if st == 'office' else W; z = 4.8 if h > 9 else 0
    if st == 'flat': fronts(p, z, h, i, d < 130)
    else: c.walls(st, p, z, h, *((4.2, 3.6) if st == 'office' else (2.4, 1.9)), n=16 if st == 'glass' else 8, c=col)
    for a, e in zip(p, p[1:] + p[:1]):
        l = math.hypot(e[0] - a[0], e[1] - a[1]); m = ((a[0] + e[0]) / 2, (a[1] + e[1]) / 2)
        if z and near and l > 6 and c.road(*m) < 60 and d < 115: c.core = True; arcade(a, e, h, vi); c.core = True
        elif z:
            s = c.Sh(R.randrange(8)); n = max(1, round(l / 5))
            for k in range(n): u = (a[0] + (e[0] - a[0]) * k / n, a[1] + (e[1] - a[1]) * k / n); v = (a[0] + (e[0] - a[0]) * (k + 1) / n, a[1] + (e[1] - a[1]) * (k + 1) / n); c.rect('sign', u, v, 0, z, (s[0], s[2]), (s[1], s[3])) if l > 5 else c.rect('paint', u, v, 0, z, c=shade(col, .7))
    c.cap('paint', p, h, hexc('#8c8f8a')); c.parapet(p, h, shade(col, .8)) if near or h < 60 else None; c.core = False; roof(p, h)
c.core = True
# 초록 탑: 밑동 위에 위로 벌어지는 여덟 단
X, Y = 81, 22
for q in range(4):
    a = q * math.pi / 2; C, S = math.cos(a), math.sin(a); c.face('paint', [(X + C * 26.7 - S * math.cos(k * math.pi / 8) * 7.6, Y + S * 26.7 + C * math.cos(k * math.pi / 8) * 7.6, 103 + math.sin(k * math.pi / 8) * 7.6) for k in range(16)], c=hexc('#cbd8d6'), z=2)
def sq(z, r, k=.16): q = r * (1 - k); return [(X + a, Y + b, z) for a, b in ((-q, -r), (q, -r), (q, -q), (r, -q), (r, q), (q, q), (q, r), (-q, r), (-q, q), (-r, q), (-r, -q), (-q, -q))]
def tier(z0, r0, z1, r1, mat='tower', col=W, v=2):
    A, B = sq(z0, r0), sq(z1, r1)
    for i in range(12):
        j = (i + 1) % 12; w = math.dist(A[i], A[j]); u = max(1, round(w / 4)) / 8; c.face(mat, [A[i], A[j], B[j], B[i]], [(0, 0), (u, 0), (u, v), (0, v)], col, z=2)
    c.face('paint', B, c=shade(hexc('#7f9d9b'), .8), z=2)
tier(20, 31, 112, 24.5, v=3); z = 112
for s in range(4):
    a = s * math.pi / 2; C, S = math.cos(a), math.sin(a); f = [(X + C * 26.9 - S * math.cos(k * math.pi / 8) * 6.5, Y + S * 26.9 + C * math.cos(k * math.pi / 8) * 6.5, 103 + math.sin(k * math.pi / 8) * 6.5) for k in range(16)]; c.face('sign', f, [c.Lt(0)[:2]] * 16, z=2)
for i in range(8):
    tier(z, 21.5, z + 30.5, 26.3, v=1); tier(z + 30.5, 27, z + 31.6, 27, 'sign', v=0); tier(z + 31.6, 25, z + 33.6, 21.5, 'paint', hexc('#8fabaa'))
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): c.box('paint', X + a * 24.6, Y + b * 24.6, z + 26, 2.2, 2.2, 7, 0, hexc('#afc6c4'))
    z += 33.6
for r0, r1, h in ((16, 14.5, 18), (12.5, 11, 16), (9, 7.5, 14), (5.5, 4.5, 12)): tier(z, r0, z + h, r1, v=1); tier(z + h, r1 + .6, z + h + .8, r1 + .6, 'sign', v=0); z += h
c.cyl('sign', X, Y, z, 1.6, .25, 508 - z, 8, uv=c.Lt(0)[:2])
c.core = False
# 도로: 빨간 차선(주정차 금지), 가로수, 오토바이 줄, 버스 정류장
CARS = ['#f2c21a', '#f2c21a', '#e9ecee', '#2c3035', '#8c9298', '#5a1f24']
c.walk_road(140, 4, .22, lambda x, y, r, s: c.stripe(x, y, r, .16, 4.05, hexc('#c8321f')) if c.crossing(x, y) > 4 else None)
c.walk_road(140, 4, .5, lambda x, y, r, s: c.box('paint', x, y, 0, 4.0, .3, .13, r, hexc('#a7a59c'), skip=(1, 3)) if c.crossing(x, y) > 4 else None)
ok = lambda x, y, pad=.8: not c.inside(x, y, pad) and c.crossing(x, y) > 4.5 and math.hypot(x - 177.5, y + 240) > 5
def trees(x, y, r, s):
    if ok(x, y, 2) and not c.sight(x, y, (81, 22), 13) and c.dist(x, y) > 11: c.tree(x, y, 6.2, 1.9); c.box('paint', x, y, 0, 1.5, 1.5, .18, r, hexc('#8c887c')); c.block(x, y, .5, .5)
c.walk_road(135, 11, 2.4, trees)
bikes = [0]
def row(x, y, r, s):
    if R.random() < .72 and ok(x, y, 1.2) and bikes[0] < 110: 
        bikes[0] += 7; c.block(x, y, 6.2, 1.7, r)
        for k in range(7): scooter(x + math.cos(r) * (k - 3) * .85, y + math.sin(r) * (k - 3) * .85, r - s * math.pi / 2 + .12, hexc(R.choice(['#b8272c', '#e8e8e4', '#24282c', '#2f5fa8', '#e2b72a', '#7aa39a'])))
c.walk_road(75, 11, 4.2, lambda x, y, r, s: row(x + math.cos(r) * 5.5, y + math.sin(r) * 5.5, r, s))
cars = [0]
def park(x, y, r, s):
    if R.random() < .5 and c.crossing(x, y) > 9 and cars[0] < 16 and math.hypot(x - 177.5, y + 240) > 13: cars[0] += 1; k = R.randrange(6); c.car(x, y, r + (0 if s < 0 else math.pi), hexc(CARS[k]), sign=4 if k < 2 else None)
c.walk_road(120, 17, -1.6, park, minw=7)
def lamps(x, y, r, s):
    if ok(x, y, .5) and not c.sight(x, y, (81, 22), 4): c.lamp(x, y, 8, r - s * math.pi / 2, 2.0, '#7d8a88', 1); c.box('sign', x, y, 3.2, 1.9, .06, .5, r, uv=c.Hs(8), bottom=True) if R.random() < .3 else None
c.walk_road(130, 27, 1.3, lamps)
# 네거리 신호등: 대만처럼 가로로 눕힌 신호와 초록 사람 신호
for dx, dy in ((-12, -10), (14, 8), (-12, 10), (16, -10)):
    x, y = 172 + dx, -194 + dy
    if c.road(x, y) < .3: continue
    r = math.atan2(-194 - y, 172 - x); c.cyl('paint', x, y, 0, .13, .1, 6.4, 7, hexc('#6d7a78')); c.box('paint', x + math.cos(r) * 2.2, y + math.sin(r) * 2.2, 6.1, 4.4, .12, .12, r, hexc('#6d7a78')); c.box('paint', x + math.cos(r) * 3.6, y + math.sin(r) * 3.6, 5.7, 1.5, .3, .5, r, hexc('#22282a'))
    for k, i in enumerate((2, 4, 3)): c.lit(x + math.cos(r) * (3.15 + k * .45), y + math.sin(r) * (3.15 + k * .45), 5.8, .3, .36, .3, i if k == 2 else 4 if k == 1 else 2, r) if k == 2 else None
    c.box('paint', x, y, 2.4, .4, .4, .8, r, hexc('#22282a')); c.lit(x, y, 2.5, .28, .46, .28, 3, r); c.block(x, y, .4, .4)
# 공사장 가림막이 아니라 지도에 비어 있는 자리: 낮은 화단과 나무로 가장자리만 두른다
for t in range(0, 13):
    x, y = 24 + t * 11, -178
    if ok(x, y, 2): c.box('paint', x, y, 0, 8, 1.6, .5, 0, hexc('#a39d90')); [c.bush(x + q * 1.4, y, .8, .9, .6, .45, 7, .9, flower=.2) for q in (-2, -1, 0, 1, 2)]; c.tree(x, y, 6, 2.2); c.block(x, y, 8, 1.6)
# 버스 정류장
def stop(x, y, r):
    C, S = math.cos(r), math.sin(r); at = lambda a, b: (x + a * C - b * S, y + a * S + b * C)
    for a in (-2.6, 2.6): c.box('paint', *at(a, 0), 0, .1, .1, 2.7, r, hexc('#4a5a5e'))
    c.box('paint', x, y, 2.7, 6.2, 1.8, .12, r, hexc('#2f7d6b'), bottom=True); c.lit(x, y, 2.62, 5, .2, .08, 1, r); c.box('paint', *at(0, .3), .45, 3.6, .4, .06, r, hexc('#b98d5c')); c.box('sign', *at(3.4, 0), 2.0, 1.4, .12, .5, r, uv=c.Hs(9), bottom=True); c.box('paint', *at(3.4, 0), 0, .08, .08, 2, r, hexc('#4a5a5e')); c.block(x, y, 6.4, 1.2, r)
stop(212, -204.6, 0); stop(178, -290, math.pi / 2) if ok(178, -290, 1) else None
def lantern(x, y, z, i):
    """골목 위에 걸린 종이 등: 붉은색과 노란색이 번갈아 달린다."""
    K = '#ff7258' if i % 2 else '#ffcb5c'; g = hexc('#2a2320'); c.cyl('paint', x, y, z - .1, .09, .09, .06, 6, g); c.lathe('sign', x, y, [(.1, z - .56), (.2, z - .47), (.23, z - .33), (.2, z - .19), (.1, z - .1)], 8, hexc(K), uv=c.Lt(2 if i % 2 else 1)[:2]); c.cyl('paint', x, y, z - .61, .08, .1, .05, 6, g); c.light(x, y, z - .75, 17, '#ff9a70' if i % 2 else '#ffd68a', .15, 1.0)
# 시작점: 길 위로 가로질러 건 종이 등, 인도 쪽 야시장 노점과 화분
AF, AS = (-.31, .951), (.951, .31); av = lambda t, u: (177.5 + AF[0] * t + AS[0] * u, -240 + AF[1] * t + AS[1] * u)
for i, t in enumerate((5, 12, 20, 29, 39)):
    u0 = next((-q / 2 for q in range(8, 60) if c.road(*av(t, -q / 2)) > .8), -14); E = []
    for u in (u0, 6.4):
        x, y = av(t, u); E.append((x, y))
        if not c.inside(x, y, .3): c.cyl('paint', x, y, 0, .16, .13, .5, 7, hexc('#7a2a22')); c.cyl('paint', x, y, .5, .06, .05, 5.9, 6, hexc('#8c3227')); c.cyl('paint', x, y, 6.4, .09, .02, .25, 6, hexc('#d3a03a')); c.block(x, y, .35, .35)
    c.string(E[0], E[1], 6.3, 6.3, 1.1, round(math.dist(*E) / 1.7), lantern)
for i, t in enumerate((7.5, 12.5, 17.5, 24)):
    x, y = av(t, 9.6)
    if ok(x, y, 1.6): c.stall(x, y, math.atan2(-.951, .31), *[('#c8342b', '#f6ecd8'), ('#2f7d6b', '#f6ecd8'), ('#e0a42a', '#fbf2df'), ('#c8342b', '#f6ecd8')][i], goods=[('#e8a13a', '#c9502e', '#f2d9a0'), ('#7fae4a', '#e2c14a', '#d8602f'), ('#f0e2c4', '#b8763c', '#c9502e'), ('#d8432f', '#e8a13a', '#7fae4a')][i])
    x, y = av(t + 2.5, 9.9)
    if ok(x, y, .8):
        for q in range(3): X, Y = x + AF[0] * (q - 1) * .55, y + AF[1] * (q - 1) * .55; c.cyl('paint', X, Y, 0, .17, .23, .36, 7, hexc(['#a4502f', '#4d6f78', '#d8d0c0'][q])); c.bush(X, Y, .75, .32, .32, .42, 9, .55, flower=.3 * (q % 2))
# 멀리 겹쳐 보이는 산
c.ridge(1700, 80, 200, lambda t: 90 + 190 * math.sin(t * math.pi) ** 1.5, 4, '#4d6b45'); c.ridge(3300, -95, 80, lambda t: 260 + 420 * math.exp(-((t - .5) / .22) ** 2), 9, '#5a7060'); c.ridge(2900, 60, 215, lambda t: 260 + 200 * math.sin(t * 6) ** 2, 6, '#5a7060')
c.paving(170)
c.export({'foliage': ('leaf', 0), 'flat_road': ('road', 0), 'flat': ('tp_flat', 1), 'office': ('tp_office', .9), 'glass': ('hk_glass', .9), 'tower': ('tp_tower', .9), 'sign': ('tp_sign', 1.25), 'flat_base': ('pave_tp', 0), 'flat_walk': ('pave_tp', 0), 'flat_path': ('pave_tp', 0)}, ORDER, sys.argv[-1], 'pave_tp')
