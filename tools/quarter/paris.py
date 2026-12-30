"""파리 샹젤리제: 개선문, 오스만 양식 건물, 상자 모양 가로수, 등불, 신문 가판대"""
import random, math, sys, os
from kit import *
from common import *
from facade import Facade
S = '#dccba6'; S2 = '#cdb98f'; S3 = '#e8dbbd'

def rail(f, x0, x1, z, h, y, col='#23262b'):
    """주철 난간 무늬"""
    f.b(x0, x1, z+h-.06, z+h, y-.05, y+.02, col); f.b(x0, x1, z+.05, z+.1, y-.03, y, col); x = x0
    while x < x1-.01: f.b(x, x+.035, z, z+h, y-.03, y, col); f.b(x+.07, x+.2, z+h*.42, z+h*.58, y-.03, y, col); f.b(x+.115, x+.15, z+h*.25, z+h*.75, y-.03, y, col); x += .25

def haussmann(alt=0):
    f = Facade(4, 3.0, [dict(h=4.8, k='g'), dict(h=3.5, k='f'), dict(h=3.4, k='f'), dict(h=3.4, k='f'), dict(h=3.6, k='t')], seed=5+alt); r = random.Random(11+alt); W = f.W
    N = [['CAFÉ', 'BRASSERIE', 'PARFUMERIE', 'CHOCOLATS'], ['JOAILLIER', 'COUTURE', 'PARFUMS', 'MAROQUINERIE']][alt]; A = [['#8e1f26', '#7a1a22', '#b98a34', '#1f3b34'], ['#14171f', '#b98a34', '#14171f', '#7a1a22']][alt]
    for i in range(4):
        x = i*3; f.wall(x, x+3, 0, 4.8, [(x+.22, x+2.78, .05, 3.7)], S2 if not alt else '#d9cdb2'); f.shop(x+.3, x+2.7, .5, 3.05, r, [['bar', 'bar', 'goods', 'goods'], ['goods', 'fashion', 'goods', 'fashion']][alt][i], frame=A[i], e=62, warm='#ffe2b4', **(dict(wall='#c9a05a') if alt else {})); f.b(x+.22, x+2.78, 0, .5, .15, .4, A[i]); f.b(x+.15, x+2.85, 3.1, 3.72, .02, .3, A[i]); f.text(x+1.5, 3.4, N[i], .36, '#f7e6bd', .95, -.02)
        f.b(x-.16, x+.16, 0, 4.4, -.1, .1, S)
        if i % 2 == 0 and not alt:
            for q in range(6): f.b(x+.2+q*.433, x+.2+q*.433+.217, 2.5, 3.08, -.75, -.7, A[i]); f.b(x+.2+q*.433+.217, x+.2+q*.433+.433, 2.5, 3.08, -.75, -.7, '#efe3c6')
    f.b(0, W, 4.4, 4.62, -.16, .2, S3); f.b(0, W, 4.62, 4.8, -.32, .2, S); z = 4.8
    for k in range(3):
        h = f.rows[k+1]['h']
        for i in range(4):
            x = i*3; a, b = x+.9, x+2.1; f.wall(x, x+3, z, z+h, [(a, b, z+.12, z+2.62)], S if k else S3); f.pane(a, b, z+.12, z+2.62, r, on=.48, mull=1, trans=2, frame='#efe8d8', cur=.7)
            for p, q in ((a-.2, a), (b, b+.2)): f.b(p, q, z+.12, z+2.7, -.07, .05, S3)
            f.b(a-.25, b+.25, z+2.62, z+2.86, -.12, .05, S3); f.b(a-.32, b+.32, z+2.86, z+2.95, -.2, .05, S3); f.b(a+.45, b-.45, z+2.55, z+2.95, -.22, 0, S)
            if k == 0:
                for q in (a-.32, b+.12): f.b(q, q+.2, z+2.3, z+2.86, -.26, 0, S)
            if k == 1: rail(f, a-.12, b+.12, z+.1, .95, -.22); f.b(a-.18, b+.18, z, z+.12, -.28, .1, S)
            if k == 2 and i % 2: rail(f, a-.02, b+.02, z+.12, .8, -.04)
            for j in range(int(h/.42)): f.b(x+.0, x+.03, z, z+h, -.005, .01, S2)
        for j in range(int(h/.45)): f.b(0, W, z+j*.45, z+j*.45+.02, -.003, .01, S2)
        if k == 0: rail(f, 0, W, z+.02, 1.0, -.6)
        f.b(0, W, z+h-.14, z+h, -.1, .1, S3); z += h
    f.b(0, W, z, z+3.6, .3, .5, '#6d7884')
    for i in range(16): f.b(i*.75, i*.75+.04, z, z+3.6, .24, .3, '#7d8894')
    for i in range(4):
        x = i*3; a, b = x+.95, x+2.05; f.b(a-.16, a, z+.2, z+2.6, -.1, .4, S3); f.b(b, b+.16, z+.2, z+2.6, -.1, .4, S3); f.b(a-.24, b+.24, z+2.6, z+2.82, -.2, .4, S3); f.b(a-.1, b+.1, z+2.82, z+2.98, -.12, .4, '#5d6874'); f.pane(a, b, z+.4, z+2.6, r, y=.1, on=.4, mull=1, trans=1, frame='#efe8d8')
    rail(f, 0, W, z+.0, .85, -.5)
    # 연말 장식: 기둥마다 세로로 드리운 금빛 전구 줄, 층마다 늘어진 줄
    for i in range(4):
        x = i*3
        for u in (-.42, 0, .42):
            for j in range(62 if u == 0 else 46): f.b(x+u-.028+(f.W if x+u < 0 else 0), x+u+.028+(f.W if x+u < 0 else 0), 14.9-j*.16, 14.9-j*.16+.055, -.36, -.3, '#ffdc9a', 1)
        for j in range(25): t = j/24; q = x+.42+t*2.16; f.b(q-.03, q+.03, 4.36-.42*(1-(2*t-1)**2), 4.42-.42*(1-(2*t-1)**2), -.42, -.36, '#fff0c8', 1)
    return f, dict(first=0, slope=1.5, ledges=[dict(at='g', d=.75, h=.2, c='#dfd0ac'), dict(at='t', d=.85, h=.34, c='#e6d9b8'), dict(at=3, d=.28, h=.18, c='#dfd0ac')], tints=['#ffffff', '#fbf3e4', '#f1ebe0', '#fff6e6'], roof='#66717d', flood=[(i*3+.0, 5.2, 26, '#ffcf96') for i in range(4)])

WALLS = dict(haussmann=haussmann, boulevard=lambda: haussmann(1))

def arc():
    k = Kit(3); A, B, C = '#d8c08e', '#c6ab78', '#e6d0a0'; g = .62; X, Y = 22.4, 11.1
    M = arch(0, 0, 14.6, 29.2, 20)[2:]; k.plate([(7.3, 32), (-7.3, 32)]+M[::-1], A, -Y, Y, glow=g)
    side = arch(0, 0, 8.4, 18.7, 14)
    for s in (-1, 1):
        # 기둥은 옆 아치가 뚫린 판을 x쪽으로 민 것
        q = k.at(s*14.85, 0, 0, rz=math.pi/2); q.plate([(-Y, 0), (Y, 0), (Y, 32), (-Y, 32)], A, -7.55, 7.55, holes=[[(x, max(z, .001)) for x, z in side]], glow=g)
        for y in (-1, 1):
            f = lambda x, z, w, h, d, c, gl=g: k.box(s*x, y*(Y+d/2), z, w, d, h, c, gl)
            f(14.85, 0, 15.9, 2.6, .9, C); f(14.85, 2.6, 15.5, .5, .6, B); f(14.85, 19.4, 15.8, .9, .8, C); f(14.85, 21.4, 11.6, 5.6, .12, B); f(14.85, 21, 12.4, .4, .4, C); f(14.85, 27, 12.4, .4, .4, C)
            for i in range(16): f(9.5+i*.71, 21.6, .36, k.r.uniform(3, 4.4), .4, C)      # 위쪽 돋을새김 띠
            # 큰 조각 무리: 실제 조각을 베끼지 않은 단순한 사람 무리와 날개
            f(14.85, 3.1, 7.4, 1.6, 1.8, C)
            for i in range(9): u = (i-4)/4; hh = 5.6-abs(u)*2.0+k.r.uniform(-.4, .4); k.lathe([(.75, 4.7), (.9, 5.6), (.62, 4.7+hh*.55), (.72, 4.7+hh*.72), (.2, 4.7+hh*.84)], C, s*14.85+u*2.9, y*(Y+.7+.5*(1-abs(u))), 7, g); k.ball(s*14.85+u*2.9, y*(Y+.7+.5*(1-abs(u))), 4.7+hh*.93, .42, C, g, 7, 5)
            for w in (-1, 1): k.face([(s*14.85, y*(Y+.9), 9.4), (s*14.85+w*3.4, y*(Y+.7), 13.6), (s*14.85+w*2.2, y*(Y+.8), 10.2)][::(1 if w*y < 0 else -1)], C, g)
            k.lathe([(.6, 9), (.75, 10.2), (.5, 11.4), (.2, 12.4)], C, s*14.85, y*(Y+1), 8, g); k.ball(s*14.85, y*(Y+1), 13, .5, C, g, 8, 5)
        for x in (-1, 1): k.box(s*(X+.35), x*7.6, 0, .7, 6.4, 2.6, C, g); k.box(s*(X+.3), x*7.6, 19.4, .6, 6.6, .9, C, g)
        k.box(s*(X+.2), 0, 21.4, .4, 18, 5.4, B, g)
        for i in range(20): k.box(s*(X+.35), -8.6+i*.9, 21.7, .4, .45, k.r.uniform(3, 4.4), C, g)
    # 아치 테두리
    for y in (-1, 1):
        for w, z0, h, cx in ((14.6, 0, 29.2, 0),):
            P, Q = arch(cx, z0, w, h, 20)[2:], arch(cx, z0-.0, w+2.2, h+1.1, 20)[2:]; o = y*(Y+.35)
            for a, b, c, d in zip(P, P[1:], Q, Q[1:]): f = [(a[0], o, a[1]), (c[0], o, c[1]), (d[0], o, d[1]), (b[0], o, b[1])]; k.face(f if y < 0 else f[::-1], C, g); e = [(c[0], o, c[1]), (c[0], y*Y, c[1]), (d[0], y*Y, d[1]), (d[0], o, d[1])]; k.face(e if y < 0 else e[::-1], C, g)
        k.box(0, y*(Y+.5), 28.6, 1.9, 1.2, 3.2, C, g)
    # 천장 우물 무늬
    for i in range(1, 12):
        a = i*math.pi/12
        for j in range(7): y = -9+j*3; r0 = 7.25; k.box(r0*math.cos(a)*.99, y, 21.9+r0*math.sin(a)*.99-.35, .7, 1.7, .5, B, .2)
    k.box(0, 0, 32, 46.4, 23.8, .7, C, g); k.box(0, 0, 32.7, 45.2, 22.6, 3.2, B, g)
    for i in range(62):   # 행렬 돋을새김
        x = -22+i*.72; h = k.r.uniform(1.9, 2.7)
        for y in (-1, 1): k.box(x, y*11.4, 32.9, .4, .5, h, C, g)
    for i in range(30):
        y = -10.6+i*.73
        for x in (-1, 1): k.box(x*22.7, y, 32.9, .5, .4, k.r.uniform(1.9, 2.7), C, g)
    k.box(0, 0, 35.9, 47.4, 24.8, .5, C, g)
    for i in range(48):
        for y in (-1, 1): k.box(-23.2+i*.987, y*12.1, 36.4, .5, .8, .6, C, g)
    for i in range(25):
        for x in (-1, 1): k.box(x*23.4, -11.8+i*.983, 36.4, .8, .5, .6, C, g)
    k.box(0, 0, 37, 49.2, 26.6, 1.1, C, g); k.box(0, 0, 38.1, 45.6, 23, 8.2, A, g)
    for i in range(10):   # 방패
        x = -20.2+i*4.49
        for y in (-1, 1): k.at(x, y*11.5, 42.2, rx=math.pi/2*y).cyl(0, 0, 0, 1.45, .35, C, n=16, glow=g); k.box(x+2.24, y*11.65, 38.3, .7, .4, 7.8, C, g)
    for i in range(5):
        for x in (-1, 1): k.at(x*22.8, -9+i*4.5, 42.2, ry=math.pi/2*x).cyl(0, 0, 0, 1.45, .35, C, n=16, glow=g)
    k.box(0, 0, 46.3, 47.6, 25, .9, C, g); k.box(0, 0, 47.2, 45, 22.4, 2.4, B, g); k.box(0, 0, 49.6, 45.6, 23, .4, C, g)
    return k

# 개선문 조명: 네 다리의 앞뒤와 옆, 아치 안쪽, 위층
ARC = [(sx*q, sy*24, .5, .62, 17) for sx in (-1, 1) for q in (7.5, 14.8, 22) for sy in (-1, 1)]+[(sx*34, y, .5, .6, 16) for sx in (-1, 1) for y in (-8, 8)]+[(sx*6, y, .6, .5, 13) for sx in (-1, 1) for y in (-7, 0, 7)]+[(x, sy*16, 34, .34, 9) for x in (-18, -6, 6, 18) for sy in (-1, 1)]

def lamp(n=8):
    """두 갈래 등불 가로등"""
    k = Kit(); D = '#3a2f27'; Q = '#a9874a'; k.lathe([(.34, 0), (.34, .5), (.22, .7), (.26, 1.1), (.13, 1.5), (.09, 2), (.075, 5.6), (.12, 5.75)], D, n=n); k.lathe([(.27, 1.05), (.29, 1.12), (.27, 1.19)], Q, n=n)
    def lantern(x, z): k.lathe([(.1, z), (.2, z+.12), (.29, z+.72)], '#ffe2a8', x, 0, 6, 1, False); k.lathe([(.33, z+.72), (.2, z+.92), (.06, z+1.08), (0, z+1.25)], D, x, 0, 6, 0, False)
    for s in (-1, 1): k.tube([(0, 0, 4.9), (s*.35, 0, 5.35), (s*.75, 0, 5.3), (s*.85, 0, 5.55)], .045, D, 5); lantern(s*.85, 5.5)
    lantern(0, 5.95); return k

def lamp_low():
    k = Kit(); D = '#3a2f27'; k.lathe([(.3, 0), (.1, 1.4), (.07, 5.6)], D, n=4)
    for x, z in ((-.85, 5.5), (.85, 5.5), (0, 5.95)): k.lathe([(.12, z), (.29, z+.7)], '#ffe2a8', x, 0, 4, 1, False); k.lathe([(.33, z+.72), (0, z+1.2)], D, x, 0, 4, 0, False)
    k.box(0, 0, 5.3, 1.8, .06, .06, D); return k

def tree(lights=110, twigs=430, wrap=110):
    """네모로 다듬은 가로수에 연말 전구"""
    k = Kit(8); B = '#6a5c4c'; k.lathe([(.24, 0), (.17, .5), (.14, 3.4), (.09, 8.5)], B, n=7); W, D, Z0, Z1 = 1.75, 1.75, 3.1, 11.2
    for i in range(12): z = 3+i*.6; a = i*2.4; k.tube([(0, 0, z), (math.cos(a)*W*.9, math.sin(a)*D*.9, z+1.1)], .04, B, 4)
    k.box(0, 0, Z0+.5, W*1.6, D*1.6, Z1-Z0-1, '#4f4629')
    for i in range(twigs):
        side = k.r.randrange(5); u, v = k.r.uniform(-1, 1), k.r.random(); z = Z0+(Z1-Z0)*v; e = k.r.uniform(.8, 1.02); p = [(u*W, -D*e, z), (W*e, u*D, z), (u*W, D*e, z), (-W*e, u*D, z), (u*W, k.r.uniform(-1, 1)*D, Z1*k.r.uniform(.95, 1.01))][side]
        s = k.r.uniform(.2, .34); a = k.r.uniform(0, 6.3); d = (math.cos(a)*s, math.sin(a)*s); c = k.r.choice(['#7b6a43', '#8a7446', '#6b6238', '#9a7c42', '#5f5c38']); f = [(p[0]-d[0], p[1]-d[1], p[2]-s*.7), (p[0]+d[0], p[1]+d[1], p[2]-s*.4), (p[0]+d[1]*.4, p[1]-d[0]*.4, p[2]+s)]; k.face(f, c); k.face(f[::-1], c)
    for i in range(lights): s = k.r.choice([(1, 0), (-1, 0), (0, 1), (0, -1)]); u = k.r.uniform(-1, 1); spark(k, s[0]*W+(u*W if not s[0] else 0), s[1]*D+(u*D if not s[1] else 0), k.r.uniform(Z0, Z1), .06, k.r.choice(['#ffdf9e', '#ffd080', '#fff0cc']))
    for i in range(wrap): a = i*.62; spark(k, math.cos(a)*(.27-.0009*i), math.sin(a)*(.27-.0009*i), .3+i*.026, .032, '#ffdf9e')   # 줄기를 감은 전구
    return k

def tree_low():
    k = Kit(8); k.lathe([(.22, 0), (.14, 3.4)], '#6a5c4c', n=4); k.box(0, 0, 3.1, 3.5, 3.5, 8.1, '#71633f', .1)
    for i in range(16): s = [(1, 0), (-1, 0), (0, 1), (0, -1)][i % 4]; u = k.r.uniform(-1, 1); z = k.r.uniform(3.3, 11); p = (s[0]*1.8+(u*1.7 if not s[0] else 0), s[1]*1.8+(u*1.7 if not s[1] else 0)); spark(k, *p, z, .1, '#ffdf9e')
    return k

def morris():
    """둥근 광고탑. 그림은 상표 없는 무늬"""
    k = Kit(2); G = '#1f4034'; k.lathe([(.85, 0), (.85, .35), (.72, .5)], G, n=16); C = ['#c9413a', '#e7b84a', '#2f5d8a', '#efe4cc', '#7b3f6b', '#3c7d64']
    for i in range(16):
        a, b = i*math.tau/16, (i+1)*math.tau/16; r = .72; c = C[(i//3) % 6]; p = lambda t, z: (r*math.cos(t), r*math.sin(t), z); k.face([p(a, .5), p(b, .5), p(b, 3), p(a, 3)], c, .5)
        if i % 3 == 1: k.face([(x*1.01, y*1.01, z) for x, y, z in (p(a, 1.5), p(b, 1.5), p(b, 2.3), p(a, 2.3))], C[(i//3+3) % 6], .6)
    k.lathe([(.8, 3), (.95, 3.1), (.95, 3.35), (.8, 3.45), (.75, 3.7), (.5, 4.2), (.18, 4.5), (.1, 4.7), (.16, 4.85), (0, 5.2)], G, n=16); return k

def cafe():
    """길가 카페 자리: 둥근 탁자와 등나무 의자"""
    k = Kit()
    for tx in (-1.5, 0, 1.5):
        k.cyl(tx, 0, .72, .32, .03, '#e8dcc0', n=12); k.cyl(tx, 0, 0, .03, .72, '#222', n=5); k.cyl(tx, 0, 0, .2, .03, '#222', n=8); k.ball(tx, 0, .82, .045, '#ffc875', 1, 6, 4)
        for s in (-1, 1):
            c = k.at(tx+s*.55, .1, 0, rz=0); c.box(0, 0, .44, .42, .42, .05, '#c79a55'); c.box(s*.19, 0, .49, .04, .42, .42, '#b5452f' if s > 0 else '#c79a55')
            for u in (-.17, .17):
                for v in (-.17, .17): c.box(u, v, 0, .035, .035, .44, '#7a5a30')
    return k

def kiosk():
    """초록 신문 가판대"""
    k = Kit(4); G = '#23483a'; k.box(0, 0, 0, 3.2, 2, .3, G); k.box(0, .25, .3, 3, 1.5, 2.3, G); k.box(0, -.52, 1.0, 2.7, .06, 1.4, '#ffd9a0', .8); k.box(0, -.75, .3, 2.8, .5, .75, G)
    for i in range(11): k.box(-1.25+i*.25, -.8, 1.05, .2, .32, .03, k.r.choice(['#c9413a', '#e7b84a', '#2f5d8a', '#efe4cc', '#3c7d64']), .25)
    k.box(0, 0, 2.6, 3.7, 2.5, .18, G); k.box(0, 0, 2.78, 3.2, 2, .55, G, tw=.55, td=.45); k.ball(0, 0, 3.35, .28, G, 0, 8, 5); return k

def bench():
    k = Kit(); G = '#2c5243'
    for i in range(3): k.box(0, -.18+i*.16, .43, 1.8, .13, .05, G); k.box(0, .24, .55+i*.14, 1.8, .04, .1, G)
    for x in (-.75, .75): k.box(x, .02, 0, .07, .5, .92, '#1c332a', td=.25)
    return k

def plaque():
    """거리 이름판: 초록 테두리의 파란 판을 두 기둥에 세웠다. 양쪽에서 읽힌다"""
    k = Kit(); G = '#1c3a2c'
    for x in (-1.75, 1.75): k.cyl(x, 0, 0, .06, 3.55, G, n=8); k.cyl(x, 0, 0, .14, .5, G, n=8); k.ball(x, 0, 3.6, .11, '#d9b65a', .5, 8, 6)
    k.box(0, 0, 2.3, 3.4, .1, 1.05, '#2c6b48', .12); k.box(0, 0, 2.38, 3.22, .13, .89, '#1b3f8f', .3)
    for s in (0, 1):
        q = k.at(0, 0, 0, rz=s*math.pi); q.text(0, -.075, 2.98, 'AVENUE DES', .2, '#ffffff', .75); q.text(0, -.075, 2.63, 'CHAMPS-ÉLYSÉES', .36, '#ffffff', .85)
    for i in range(23): k.ball(-1.76+i*.16, 0, 3.42, .032, '#ffe2a4', 1, 5, 4)
    return k

imp_tree = lambda: tree(330, 430, 160)   # 멀리서는 전구가 촘촘해야 빛나 보인다

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    export({'arc': (arc(), dict(dist=5, big=3.6, up=ARC)), 'lamp': (lamp(), None), 'lamp~': (lamp_low(), None), 'tree': (tree(), dict(dist=1.5, rays=8)), 'tree~': (tree_low(), None), 'morris': (morris(), {}), 'cafe': (cafe(), dict(dist=1)), 'kiosk': (kiosk(), dict(dist=2)), 'bench': (bench(), dict(dist=1)), 'box': (planter('box', '#3b4a42'), dict(dist=1)), 'flower': (planter('flower', '#6f6a60', 1.3, .7, .5), dict(dist=1)), 'pigeon': (bird(), None), 'chalet': (chalet(), dict(dist=1.5)), 'string': (garland(28, star=((-.3, .95), (.3, .95))), None), 'barrier': (barrier(), None), 'bollard': (bollard(), None), 'bin': (bin_(), None), 'plaque': (plaque(), None)}, here+'/../../web/assets/paris/kit.bin', sys.argv[1] if len(sys.argv) > 1 else None)
