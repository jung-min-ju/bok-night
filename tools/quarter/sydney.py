"""시드니 서큘러 키 동쪽: 하버 브리지, 흰 발코니 아파트, 사암 건물, 부두 산책로"""
import random, math, sys, os
from kit import *
from common import *
from facade import Facade

def quay():
    """물가 아파트: 흰 띠 발코니, 유리 난간, 1층 회랑"""
    f = Facade(4, 4.0, [dict(h=6.2, k='g'), dict(h=3.2, k='f'), dict(h=3.2, k='f'), dict(h=3.4, k='t')]); r = random.Random(4); W = '#eee9df'
    N = ['CAFE', 'OYSTER BAR', 'GELATO', 'BAR & GRILL']; A = ['#23405e', '#f4efe4', '#8e2f2a', '#2e5a4c']
    for i in range(4):
        x = i*4; f.wall(x, x+4, 0, 6.2, [(x+.7, x+3.3, .3, 4.2)], '#8d8376', 2.2, 2.4); f.shop(x+.7, x+3.3, .3, 4.2, r, ['bar', 'bar', 'goods', 'bar'][i], y=2.0, mull=2, frame='#3a3632', e=60)
        f.b(x-.4, x+.4, 0, 5.0, 0, .8, '#d9c39a'); f.b(x-.5, x+.5, 4.7, 5.1, -.08, .8, '#e6d3ae'); f.b(x-.5, x+.5, 0, .5, -.08, .8, '#b39b72')
        f.b(x, x+4, 5.1, 6.2, 0, .6, '#dcc7a0'); f.b(x+.6, x+3.4, 4.35, 4.95, .3, .4, A[i], .25); f.text(x+2, 4.65, N[i], .42, '#fff4dc' if i != 1 else '#23405e', .9, .25)
    z = 6.2
    for k in range(3):
        h = f.rows[k+1]['h']
        for i in range(4):
            x = i*4; f.wall(x, x+4, z, z+h, [(x+.35, x+3.65, z+.15, z+2.6)], '#d8d3c8', .9, 1.3); f.pane(x+.35, x+3.65, z+.15, z+2.6, r, y=1.1, on=.55, mull=2, trans=0, frame='#c9ccca', cur=.6)
            f.b(x+1.95, x+2.05, z+.2, z+1.15, -.02, .02, '#b8c2c4')
            if r.random() < .5: f.b(x+.8, x+1.5, z+.2, z+.75, .3, .7, r.choice(['#4e7a45', '#6b8f4e', '#7a5a3a']))
        f.b(0, 16, z-.28, z+.2, -.12, 1, W); f.b(0, 16, z+.25, z+1.1, 0, .03, '#9fb9bd'); f.b(0, 16, z+1.1, z+1.17, -.04, .05, '#e4e6e4'); z += h
    f.b(0, 16, z-.45, z, -.2, 1, W); return f, dict(ledges=[dict(at='g', d=.9, h=.35, c='#f1ece2'), *[dict(at=i, d=.9, h=.22, c='#f1ece2') for i in (1, 2, 3, 4, 5)], dict(at='t', d=1.1, h=.4, c='#f1ece2')], tints=['#ffffff', '#f6efe2'], roof='#c9c5bb')

def sandstone():
    """식민지 시대 사암 건물: 거친 돌, 아치 문, 녹색 창틀"""
    f = Facade(4, 3.4, [dict(h=4.2, k='g'), dict(h=3.5, k='f'), dict(h=3.5, k='f')]); r = random.Random(8); C = ['#d2ae74', '#c99f63', '#dabb85', '#bd9157', '#d6b57c']
    def stone(x0, x1, z0, z1, holes):
        z = z0; j = 0
        while z < z1-.01:
            h = .35; x = x0-(.45 if j % 2 else 0)
            while x < x1:
                a, b = max(x, x0), min(x+.88, x1)
                if b-a > .05 and not any(a < q[1]-.02 and b > q[0]+.02 and z < q[3]-.02 and z+h > q[2]+.02 for q in holes): f.b(a, b, z, min(z+h, z1), -r.uniform(0, .05), .3, r.choice(C))
                x += .9
            z += .35; j += 1
        f.wall(x0, x1, z0, z1, holes, '#c09a60', .03, .6)
    H = [(i*3.4+.75, i*3.4+2.65, 0, 3.15) for i in range(4)]; stone(0, 13.6, 0, 4.2, H); N = ['TAVERN', '', 'WOOL STORE', '']
    for i, h in enumerate(H):
        f.pane(h[0], h[1], .5 if i % 2 else .1, 3.15, r, on=.85, frame='#25503f', mull=1, cur=.2); f.b(h[0]-.12, h[1]+.12, 3.1, 3.4, -.12, .1, '#e3c896')
        if N[i]: f.text(h[0]+.95, 3.75, N[i], .4, '#2a2018', 0, -.08)
    z = 4.2
    for k in range(2):
        H = [(i*3.4+1.05, i*3.4+2.35, z+.8, z+2.8) for i in range(4)]; stone(0, 13.6, z, z+3.5, H)
        for h in H: f.pane(*h, r, on=.4, frame='#f0e9d8', trans=1); f.b(h[0]-.15, h[1]+.15, z+.66, z+.82, -.14, .1, '#e3c896'); f.b(h[0]-.1, h[1]+.1, z+2.8, z+3.05, -.07, .1, '#e3c896')
        f.b(0, 13.6, z-.14, z+.14, -.12, .1, '#dfc28d'); z += 3.5
    return f, dict(ledges=[dict(at='t', d=.35, h=.4, c='#dfc28d')], tints=['#ffffff', '#fff3e0', '#f0e6d8'], roof='#8a5a44')

def tower():
    """도심 유리 고층"""
    f = Facade(8, 1.6, [dict(h=6, k='g'), dict(h=3.6, k='f'), dict(h=3.6, k='f'), dict(h=3.6, k='f')]); r = random.Random(5); z = 0
    for k, q in enumerate(f.rows):
        h = q['h']; row = r.random()
        for i in range(8):
            x = i*1.6; f.pane(x, x+1.6, z+(.9 if k else .1), z+h, r, y=.12, on=1 if not k else .5, mull=0, trans=0, frame='#8fa0a8', cur=0, glass=('#38566b', '#466a80', '#2f4a5e', '#5a8096'), warm=('#fff0d2', '#e8f0ff', '#ffe2b0')); f.b(x-.05, x+.05, z, z+h, -.12, .2, '#b7c3c8')
        f.b(0, 12.8, z, z+(.9 if k else .1), 0, .2, '#7d909b'); z += h
    return f, dict(ledges=[], tints=['#ffffff', '#dfe8ee', '#f2e6d6'], roof='#7f8486')

def podium():
    """분홍 화강암 판을 두른 낮은 기단"""
    f = Facade(8, 2.4, [dict(h=9, k='f')]); r = random.Random(2)
    for i in range(8):
        for j in range(4): f.b(i*2.4+.03, i*2.4+2.37, j*2.25+.03, j*2.25+2.22, -r.uniform(0, .04), .3, r.choice(['#c9a893', '#c2a08b', '#d0b09c', '#bd9a86']))
        if i % 2: f.pane(i*2.4+.2, i*2.4+2.2, 5.2, 6.3, r, y=.25, on=.8, mull=3, trans=0, frame='#5a4a40', cur=0); f.boxes = [b for b in f.boxes if not (b[4] < 0 and b[0] >= i*2.4 and b[1] <= i*2.4+2.4 and 4.4 < b[2] < 6.7)]; f.wall(i*2.4, i*2.4+2.4, 4.5, 6.75, [(i*2.4+.2, i*2.4+2.2, 5.2, 6.3)], '#c6a590')
    f.b(0, 19.2, 0, 9, .35, .5, '#8a7062'); return f, dict(ledges=[dict(at='t', d=.25, h=.5, c='#d8bba8')], roof='#cdb09d')

WALLS = dict(quay=quay, sandstone=sandstone, tower=tower, podium=podium)

def bridge():
    k = Kit(2); ST, S2 = '#7b8a94', '#66757f'; N = 28; HX = 251.5
    lo = lambda u: 9+109*(1-u*u); up = lambda u: 57+77*(1-abs(u)**2.15)
    X = [(i/N*2-1) for i in range(N+1)]; DK = 52
    for y in (-15, 15):
        for i in range(N+1):
            u = X[i]; x = u*HX; a, b = lo(u), up(u); k.beam((x, y, a), (x, y, b), 1.5, 1.5, ST, .62)
            if a > DK+2: k.beam((x, y, DK), (x, y, a), .55, .55, ST, .62)
            elif a < DK-3: k.beam((x, y, a), (x, y, DK), 1, 1, ST, .62)
            if i < N:
                v = X[i+1]; q = v*HX; k.beam((x, y, a), (q, y, lo(v)), 2.6, 3, ST, .62); k.beam((x, y, b), (q, y, up(v)), 2.2, 2.4, ST, .62)
                k.beam((x, y, b), (q, y, lo(v)), 1.2, 1.2, S2, .5) if u < -.001 else k.beam((x, y, a), (q, y, up(v)), 1.2, 1.2, S2, .5)
    for i in range(N+1):
        u = X[i]; x = u*HX; k.beam((x, -15, up(u)), (x, 15, up(u)), 1, 1, S2, .5)
        if i < N:
            q = X[i+1]*HX; w = up(X[i+1]); k.beam((x, -15, up(u)), (q, 15, w), .7, .7, S2, .5); k.beam((x, 15, up(u)), (q, -15, w), .7, .7, S2, .5)
        if lo(u) > DK+8: k.beam((x, -15, lo(u)), (x, 15, lo(u)), 1, 1, S2, .5)
    k.box(0, 0, DK-3.4, 780, 49, 2.6, '#59666d'); k.box(0, 0, DK-.8, 780, 47, .4, '#4d5256')
    for y in (-24, 24):
        k.box(0, y, DK-.4, 780, .3, 2.2, '#7b888f')
        for i in range(53): k.box(-390+i*15, y, DK, .25, .25, 7, S2, .5); k.ball(-390+i*15, y, DK+7.2, .8, '#ffdf9e', 1, 6, 4)
    for x in range(-380, 381, 20): k.box(x, 0, DK-6.4, 1.4, 47, 3, S2)
    for i in range(-12, 13): k.ball(i*20, 0, up(i*20/HX)+1.4, 1, '#ffe7b8', 1, 6, 4)
    for sx in (-1, 1):
        for y in (-23, 23):
            x = sx*268; G, G2 = '#c9b48d', '#b8a27a'; k.box(x, y, 0, 26, 17, 46, G, .5, tw=.94, td=.94); k.box(x, y, 46, 27, 18, 3, G2, .6); k.box(x, y, 49, 22, 13.5, 34, G, .55, tw=.93, td=.93)
            for q in (-1, 1): k.box(x+q*4.4, y, 53, 2.4, 13.9, 24, G2, .7); k.box(x+q*11, y, 53, .5, 8, 22, G2, .7)
            k.box(x, y, 83, 22.5, 14, 2, G2, .7); k.box(x, y, 85, 18, 10.5, 4, G, .6)
        for j in range(1, 5): k.box(sx*(268+j*30), 0, 0, 5, 40, DK-3, '#b8a27a', tw=.85, td=.9)
    return k

def globe(n=10):
    """부두 산책로의 둥근 유리 가로등"""
    k = Kit(); D = '#3c4a44'; k.lathe([(.24, 0), (.24, .3), (.14, .45), (.1, .8), (.07, 1.1), (.06, 4.2)], D, n=min(8, n+1)); k.box(0, 0, 4.15, 1.3, .07, .07, D)
    for x in (-.62, .62): k.cyl(x, 0, 4.2, .1, .1, D, n=min(8, n+1)); k.ball(x, 0, 4.52, .27, '#fff1d0', 1, n, n*2//3)
    k.cyl(0, 0, 4.2, .05, .5, D, n=6); k.ball(0, 0, 4.98, .3, '#fff1d0', 1, n, n*2//3); return k

def leafball(k, x, y, z, r, C, n=8, m=5, j=.2, sz=.85):
    R = k.r; P = [[None]*n for _ in range(m+1)]
    for a in range(m+1):
        for b in range(n): q = r*(1+R.uniform(-j, j)) if 0 < a < m else r*.9; t = a*math.pi/m; p = b*math.tau/n; P[a][b] = (x+q*math.sin(t)*math.cos(p), y+q*math.sin(t)*math.sin(p), z-q*sz*math.cos(t))
        if a in (0, m): P[a] = [P[a][0]]*n
    for a in range(m):
        for b in range(n):
            c = (b+1) % n; q = [P[a][b], P[a][c], P[a+1][c], P[a+1][b]]; col = R.choice(C)
            if a == 0: k.face([q[0], q[2], q[3]], col)
            elif a == m-1: k.face([q[0], q[1], q[2]], col)
            else: k.face([q[0], q[1], q[2]], col); k.face([q[0], q[2], q[3]], col)

def fig():
    """무화과나무(모턴 베이)"""
    k = Kit(6); B = '#6b5a48'; k.lathe([(.75, 0), (.5, .5), (.38, 1.2), (.36, 2.4)], B, n=9); C = ['#3f5a32', '#4a673a', '#37502d', '#557343']
    for i in range(6): a = i*1.047; k.tube([(0, 0, 2.1), (math.cos(a)*1.3, math.sin(a)*1.3, 3.6), (math.cos(a)*2.5, math.sin(a)*2.5, 4.6)], .14, B, 5); leafball(k, math.cos(a)*2.6, math.sin(a)*2.6, 5.0+k.r.uniform(-.3, .4), 1.75, C)
    leafball(k, 0, 0, 6, 2.5, C, 10, 6); return k

def palm():
    k = Kit(3); k.lathe([(.3, 0), (.22, .6), (.19, 4), (.17, 8.2)], '#8d7a62', n=8)
    for i in range(1, 16): k.lathe([(.225-.003*i, i*.5), (.245-.003*i, i*.5+.05), (.22-.003*i, i*.5+.1)], '#75644f', n=8)
    for i in range(15):
        a = i*2.4; e = .9-.09*(i % 9); P = [(math.cos(a)*d, math.sin(a)*d, 8.2+e*d-.17*d*d) for d in (0, .8, 1.6, 2.4, 3.1)]; s = (-math.sin(a), math.cos(a)); c = k.r.choice(['#4f6f3a', '#5d8044', '#456333'])
        for j, (p, q) in enumerate(zip(P, P[1:])):
            w0, w1 = (.1, .5, .55, .4, .05)[j:j+2]
            for t in (1, -1): f = [p, q, (q[0]+s[0]*w1*t, q[1]+s[1]*w1*t, q[2]-w1*.5), (p[0]+s[0]*w0*t, p[1]+s[1]*w0*t, p[2]-w0*.5)]; k.face(f, c); k.face(f[::-1], c)
    return k

def low(k0, trunk, crowns, C, n=6, m=4):
    """먼 나무: 줄기 하나와 덩어리 몇 개"""
    k = Kit(9); k.lathe([(trunk[0], 0), (trunk[1], trunk[2])], '#6b5a48', n=5)
    for c in crowns: leafball(k, *c, C, n, m, .12)
    return k

def umbrella():
    """부두 식당의 흰 파라솔과 식탁"""
    k = Kit(); k.cyl(0, 0, 0, .3, .08, '#8b8b88'); k.cyl(0, 0, 0, .03, 2.9, '#d8d4c8', n=6); a = 1.7; W = '#f4efe3'
    P = [(-a, -a, 2.35), (a, -a, 2.35), (a, a, 2.35), (-a, a, 2.35)]
    for i in range(4):
        p, q = P[i], P[(i+1) % 4]; k.face([p, q, (0, 0, 3.05)], W, .12); k.face([q, p, (0, 0, 3.0)], '#ded6c4', .25); k.face([(p[0], p[1], 2.12), (q[0], q[1], 2.12), q, p], W, .1); k.face([(q[0], q[1], 2.12), (p[0], p[1], 2.12), p, q], '#ded6c4', .2)
    for x, y in ((-.95, -.8), (.95, .8), (-.95, .85), (.95, -.85)):
        k.cyl(x, y, .7, .38, .04, '#e9e4d8', n=10); k.cyl(x, y, 0, .035, .7, '#777', n=5); k.ball(x, y, .82, .05, '#ffcf80', 1, 6, 4)
        for d in (-.55, .55):
            k.box(x+d, y, .42, .4, .4, .05, '#a5794f'); k.box(x+d*1.32, y, .47, .05, .4, .42, '#a5794f')
            for u in (-.16, .16):
                for v in (-.16, .16): k.box(x+d+u, y+v, 0, .035, .035, .42, '#555')
    return k

def ferry():
    """초록과 크림색 항구 연락선"""
    k = Kit(4); GR, CR = '#1f5a43', '#efe3bd'
    def hull(z0, z1, s0, s1, col, g=0, L=21, B=5.4):
        o = lambda s: [(L*s*math.copysign(abs(math.cos(t))**.7, math.cos(t)), B*s*math.copysign(abs(math.sin(t))**.75, math.sin(t))) for t in (i*math.tau/28 for i in range(28))]; a, b = o(s0), o(s1)
        for i in range(28): j = (i+1) % 28; k.face([(*a[i], z0), (*a[j], z0), (*b[j], z1), (*b[i], z1)], col, g)
        k.face([(*p, z1) for p in b], '#a89a7a')
    hull(-.4, 1.7, .93, 1, GR); hull(1.7, 2.0, 1.01, 1.01, '#d9b64a')
    def deck(z, h, L, B, n):
        k.box(0, 0, z, L, B, .9, CR); k.box(0, 0, z+h-.45, L+.8, B+.8, .45, CR, .05)
        for i in range(n):
            x = -L/2+(i+.5)*L/n
            for s in (-1, 1): k.box(x, s*(B/2-.12), z+.9, L/n-.35, .06, h-1.35, '#ffd89a', .9)
            for s in (-1, 1): k.box(x-L/n/2, s*(B/2-.05), z+.9, .35, .14, h-1.35, CR)
        for s in (-1, 1): k.box(s*(L/2-.1), 0, z+.9, .1, B, h-1.35, '#ffd89a', .7)
    deck(2.0, 2.7, 32, 9, 14); deck(4.7, 2.6, 24, 8, 10)
    for s in (-1, 1): k.box(s*9, 0, 7.3, 3.4, 4, 2.2, CR); k.box(s*10.72, 0, 8.1, .05, 3.4, 1, '#22303a'); k.box(s*9, 0, 9.5, 4, 4.6, .2, GR)
    k.cyl(0, 0, 7.3, 1.1, 3.6, GR, n=14); k.cyl(0, 0, 9.4, 1.13, .6, '#d9b64a', n=14); k.cyl(9, 0, 9.7, .06, 3.5, CR, n=5)
    return k

def rail():
    """물가 난간 3m"""
    k = Kit(); D = '#4a5357'
    for x in (-1.5, 0, 1.5): k.box(x, 0, 0, .09, .09, 1.08, D)
    for z in (.2, .45, .7, .9): k.box(0, 0, z, 3, .03, .03, '#8d979b')
    k.box(0, 0, 1.08, 3.05, .11, .06, '#9a6f47'); return k

def rail_low():
    k = Kit(); k.box(0, 0, 1.08, 3.05, .11, .06, '#9a6f47', skip='ewd'); k.box(0, 0, .45, 3, .03, .06, '#8d979b', skip='ewdu'); k.box(-1.5, 0, 0, .12, .12, 1.08, '#4a5357', skip='ud'); return k

def bench():
    k = Kit()
    for i in range(4): k.box(0, -.21+i*.14, .44, 1.9, .11, .05, '#a77a4e')
    for x in (-.7, .7): k.box(x, 0, 0, .12, .5, .44, '#c9b18a')
    return k

def steps():
    """기단 앞 넓은 계단 한 칸 폭 10m"""
    k = Kit(5)
    for i in range(18): k.box(0, -i*.42, 0, 10, .42, 9-(i+1)*.473, k.r.choice(['#d0b09c', '#c8a792']), skip='dn')
    return k

def chair():
    """불꽃을 기다리는 자리: 줄무늬 접이의자 둘, 돗자리, 아이스박스"""
    k = Kit(3); C = [('#f2efe6', '#2f6f8f'), ('#f2efe6', '#d9573f')]
    for q, x in enumerate((-.62, .62)):
        c = k.at(x, 0, 0, rz=(-.15, .2)[q]); w = '#a9794c'
        for s in (-1, 1): c.beam((s*.3, -.5, .02), (s*.3, .42, .95), .04, .04, w); c.beam((s*.3, .5, .02), (s*.3, -.3, .5), .04, .04, w)
        for i in range(6):
            a = i/6; x0, x1 = -.29+a*.58, -.29+(a+1/6)*.58; P = [(-.42, .42), (-.1, .24), (.12, .42), (.42, .93)]
            for (y0, z0), (y1, z1) in zip(P, P[1:]): f = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z1), (x0, y1, z1)]; k2 = C[q][i % 2]; c.face(f, k2); c.face(f[::-1], k2)
    for i in range(7): k.box(-1.05+i*.35, -1.25, .005, .35, 1.1, .015, ['#c9413a', '#f4efe3', '#2f6f8f'][i % 3])
    k.box(.75, -1.1, .02, .55, .36, .34, '#2f6f8f'); k.box(.75, -1.1, .36, .57, .38, .07, '#f4f4f0'); k.lathe([(.08, .02), (.08, .22), (.03, .27)], '#ffe2a0', -.5, -1.2, 8, .9); return k

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); A = {}
    export(dict(bridge=(bridge(), None), globe=(globe(), A), fig=(fig(), dict(dist=3)), palm=(palm(), dict(dist=2)), **{'fig~': (low(0, (.5, .35, 3.5), [(0, 0, 5.4, 3.4)], ['#40592f', '#49653a', '#38502d']), {}), 'palm~': (low(0, (.25, .17, 8.2), [(0, 0, 8.4, 2)], ['#4f6f3a', '#456333'], 5, 3), {}), 'globe~': (globe(3), None)}, umbrella=(umbrella(), dict(dist=2)), ferry=(ferry(), dict(ground=False)), rail=(rail(), None), **{'rail~': (rail_low(), None)}, bench=(bench(), dict(dist=1)), steps=(steps(), None), agave=(planter('agave', '#d9d2c2', 1.7, .8, .6), dict(dist=1)), gull=(bird('gull'), None), yacht=(yacht(), None), string=(garland(30, 1.5, 40, '#ffe0a8', False), None), bin=(bin_(), None), chair=(chair(), None)), here+'/../../web/assets/sydney/kit.bin', sys.argv[1] if len(sys.argv) > 1 else None)
