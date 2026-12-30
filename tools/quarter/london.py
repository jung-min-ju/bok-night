"""런던 웨스트민스터: 시계탑, 다리 난간과 세 갈래 등, 대관람차, 이층 버스, 전화 상자"""
import random, math, sys, os
from kit import *
from common import *
from facade import Facade
S, S2, S3 = '#c9b083', '#b69a6a', '#d9c496'; GR = '#3f6b54'

def gothic():
    """국회의사당의 세로 무늬 석조 벽"""
    f = Facade(4, 3.2, [dict(h=6, k='g'), dict(h=6.4, k='f'), dict(h=4.2, k='t')]); r = random.Random(3); z = 0
    for k, q in enumerate(f.rows):
        h = q['h']
        for i in range(4):
            x = i*3.2; a, b = x+.62, x+2.58; c, d = z+(1.3 if k < 2 else 1.4), z+h-(1.1 if k < 2 else 1.5)
            if k < 2:
                f.wall(x, x+3.2, z, z+h, [(a, b, c, d)], S); f.pane(a, b, c, d, r, on=.5, mull=2, trans=2, frame=S3, cur=0, glass=('#2a3338', '#36444a'), warm=('#ffc987', '#ffd9a0'), fw=.12)
                for j in range(3): m = a+(j+.5)*(b-a)/3; w = (b-a)/6; f.b(m-w, m-w*.45, d-.28, d, .1, .3, S3); f.b(m+w*.45, m+w, d-.28, d, .1, .3, S3); f.b(m-w, m+w, d-.12, d, .1, .3, S3)
                f.b(a-.15, b+.15, d+.02, d+.16, -.14, .1, S3)
            else: f.wall(x, x+3.2, z, z+h, [], S)
            for j in range(6): p = x+.42+j*.44; f.b(p, p+.06, z+.15, c-.12, -.06, .05, S3); f.b(p, p+.06, d+.25, z+h-.3, -.06, .05, S3)
            for j in range(3): f.b(x+1.0+j*.44, x+1.2+j*.44, z+.45, z+.85, -.09, .05, S2)
            f.b(x-.3, x+.3, z, z+h, -.42, .1, S); f.b(x-.17, x+.17, z, z+h, -.56, 0, S3); f.b(x-.08, x+.08, z+h*.25, z+h*.8, -.62, 0, S2)
        f.b(0, 12.8, z+h-.3, z+h, -.3, .1, S3); f.b(0, 12.8, z+h-.42, z+h-.3, -.15, .1, S2); z += h
    for j in range(16): f.b(j*.8+.1, j*.8+.5, z-.5, z, -.36, .1, S3)
    return f, dict(ledges=[dict(at='t', d=.45, h=.5, c='#c9b083'), dict(at='g', d=.35, h=.35, c='#c9b083')], tints=['#ffffff', '#fbf0dc'], roof='#59646a', flood=[(i*3.2+1.6, .3, 120, '#ffc070') for i in range(4)]+[(i*3.2+1.6, 6.4, 90, '#ffc070') for i in range(4)])

def portland():
    """흰 포틀랜드석 관청: 거친 아래층, 삼각 지붕창"""
    f = Facade(4, 3.3, [dict(h=5, k='g'), dict(h=4.2, k='f'), dict(h=3.6, k='f'), dict(h=3.6, k='t')]); r = random.Random(7); W, W2, W3 = '#dcd6c6', '#c8c1af', '#ebe6d8'; z = 0
    for k, q in enumerate(f.rows):
        h = q['h']
        for i in range(4):
            x = i*3.3; a, b = x+(.95 if k else .8), x+(2.35 if k else 2.5); c, d = z+(.5 if k == 1 else .85), z+h-(.95 if k < 2 else .8)
            f.wall(x, x+3.3, z, z+h, [(a, b, c, d)], W); f.pane(a, b, c, d, r, on=.4 if k else .7, mull=1, trans=3, frame='#f4f2ea', cur=.4, fw=.05)
            f.b(a-.16, a, c, d, -.08, .1, W3); f.b(b, b+.16, c, d, -.08, .1, W3); f.b(a-.26, b+.26, c-.18, c, -.18, .1, W3); f.b(a-.26, b+.26, d, d+.2, -.14, .1, W3)
            if k == 0:
                for j in range(10): f.b(x, x+3.3, z+.5*j+.46, z+.5*j+.5, -.01, .02, '#a39c8b')
                f.b(a+.6, b-.6, d-.1, d+.45, -.2, .1, W3)
            if k == 1:
                for j in range(5): e = j*.17; f.b(a-.3+e, b+.3-e, d+.2+j*.09, d+.29+j*.09, -.2, .1, W3)
                for j in range(6): f.b(a-.05+j*.27, a+.07+j*.27, c-.02, c+.5, -.14, -.04, W3)
                f.b(a-.12, b+.12, c+.48, c+.58, -.18, -.02, W3)
        if k: 
            for i in range(4): f.b(i*3.3-.22, i*3.3+.22, z, z+h, -.14, .1, W3)
        f.b(0, 13.2, z+h-.22, z+h, -.3 if k in (0, 3) else -.14, .1, W3); z += h
    return f, dict(first=0, ledges=[dict(at='t', d=.7, h=.5, c='#e4dfd0'), dict(at='g', d=.35, h=.3, c='#e4dfd0')], tints=['#ffffff', '#f3ecdc', '#ece8e2'], roof='#6b7278', flood=[(i*3.3, 5.3, 30, '#ffd6a0') for i in range(4)])

def bronze():
    """포트컬리스 하우스풍: 돌기둥 사이 검은 청동 창"""
    f = Facade(4, 3.0, [dict(h=5.2, k='g'), dict(h=3.7, k='f'), dict(h=3.7, k='f'), dict(h=3.4, k='t')]); r = random.Random(9); z = 0
    for k, q in enumerate(f.rows):
        h = q['h']
        for i in range(4):
            x = i*3; w = .5-.06*k
            if k < 3: f.pane(x+.4, x+2.6, z+.35, z+h-.15, r, on=.55, mull=1, trans=0, frame='#3a322a', cur=.3); f.b(x, x+3, z-.1, z+.35, .05, .4, '#4a4036'); f.b(x-w, x+w, z, z+h, -.16, .3, '#cdbf9f'); f.b(x-.09, x+.09, z, z+h, -.3, 0, '#3f362d')
            else: f.b(x, x+3, z, z+h, .2, .4, '#3b3630'); [f.b(x+j*.3, x+j*.3+.06, z, z+h, .1, .3, '#544a3f') for j in range(10)]; f.pane(x+.9, x+2.1, z+.7, z+2.5, r, y=.12, on=.5, frame='#5a4f44', cur=0)
        z += h
    return f, dict(slope=1.6, ledges=[dict(at='g', d=.5, h=.3, c='#8d8169')], tints=['#ffffff'], roof='#3b3630')

WALLS = dict(gothic=gothic, portland=portland, bronze=bronze)

def tower():
    """시계탑 96m. 시곗바늘은 웹에서 실제 현지 시각으로 돈다. 눈금판 가운데 55m, 앞면 7.05m"""
    k = Kit(5); g = .5; R = 6; IR = '#4a565c'; GD = '#d6ae55'
    k.box(0, 0, 0, 14.6, 14.6, 3, S2, g*.8); k.box(0, 0, 3, 13.4, 13.4, 1, S3, g); k.box(0, 0, 4, 12, 12, 44, S, g, skip='ud')
    for q in range(4):
        t = k.at(rz=q*math.pi/2)
        for i in range(7):    # 세로 줄과 좁은 창
            x = -4.35+i*1.45; t.box(x, -R-.12, 4, .34, .3, 43.5, S3, g)
        for lv in range(6):
            z = 5+lv*7.2; t.box(0, -R-.2, z+6.6, 10.6, .5, .5, S3, g)
            for i in range(6): x = -3.62+i*1.45; t.box(x, -R-.03, z+.6, .5, .1, 4.6, '#5b4a30', .1); t.box(x, -R-.1, z+5.2, 1.0, .2, .3, S3, g); t.box(x, -R-.08, z+5.7, .5, .16, .5, S2, g)
        for s in (-1, 1): t.box(s*5.6, -5.6, 0, 1.9, 1.9, 48, S, g); t.box(s*5.6, -5.6, 48, 2.3, 2.3, .6, S3, g)
        # 시계 층
        t.box(0, -6.55, 48, 13.1, 1, 1.4, S3, g); t.plate([(-6.6, 49), (6.6, 49), (6.6, 61.5), (-6.6, 61.5)], S, -6.95, -6, holes=[[(3.75*math.cos(a), 55+3.75*math.sin(a)) for a in (i*math.tau/36 for i in range(36))]], glow=g)
        c = t.at(0, -6.75, 55, rx=math.pi/2); c.cyl(0, 0, 0, 3.7, .02, '#fff4d6', n=36, glow=1)
        for r0, r1, col in ((3.42, 3.56, '#23303a'), (2.55, 2.66, '#23303a'), (3.7, 4.0, GD)):
            for i in range(36): a, b = i*math.tau/36, (i+1)*math.tau/36; c.face([(r0*math.cos(a), r0*math.sin(a), .06), (r1*math.cos(a), r1*math.sin(a), .06), (r1*math.cos(b), r1*math.sin(b), .06), (r0*math.cos(b), r0*math.sin(b), .06)], col, .5 if col == GD else 0)
        for i in range(12): a = i*math.pi/6; k2 = c.at(rz=a); k2.box(0, 3.05, .04, .26, .62, .04, '#23303a')
        for i in range(60): c.at(rz=i*math.tau/60).box(0, 3.49, .05, .05, .16, .04, '#23303a')
        for sx in (-1, 1):
            for sz in (-1, 1): t.box(sx*5.1, -7.02, 55+sz*4.7-.8, 1.7, .16, 1.6, GD, .5)
            t.box(sx*6.75, -6.75, 48, 1.1, 1.1, 14.8, S3, g); t.lathe([(.62, 62.8), (.7, 63.4), (.35, 64.2), (0, 67)], S3, sx*6.75, -6.75, 6, g, False)
        t.box(0, -6.9, 61.5, 14.4, .9, .9, S3, g)
        for i in range(11): t.box(-6+i*1.2, -7.1, 62.4, .5, .4, 1, GD, .5)
        # 종 층: 뾰족 아치 일곱
        for i in range(8): t.box(-5.25+i*1.5, -5.7, 62.4, .45, .6, 5.6, S3, g)
        for i in range(7): t.box(-4.5+i*1.5, -5.3, 62.6, 1.05, .1, 4.4, '#ffd88a', .7); t.box(-4.5+i*1.5, -5.65, 66.8, 1.2, .4, 1.2, S, g)
        t.box(0, -5.8, 68, 12.6, 1, .8, GD, .5)
        # 지붕과 지붕창
        t.face([(-6.4, -6.4, 68.8), (6.4, -6.4, 68.8), (3.3, -3.3, 78), (-3.3, -3.3, 78)], IR, .22)
        for lv, n in ((0, 5), (1, 3)):
            for i in range(n): z = 70+lv*3.6; y = -6.4+(z-68.8)/9.2*3.1; x = (i-(n-1)/2)*2; t.box(x, y, z, .8, .9, 1.3, IR, .25); t.face([(x-.5, y-.5, z+1.3), (x+.5, y-.5, z+1.3), (x, y, z+2.5)], GD, .6); t.box(x, y-.47, z+.25, .4, .05, .8, '#ffd88a', .8)
        for s in (-1, 1): t.beam((s*6.4, -6.4, 68.8), (s*3.3, -3.3, 78), .3, .3, GD, .5)
        for i in range(5): t.box(-2.8+i*1.4, -3.1, 78.6, .28, .3, 4, GD, .5)
        t.box(0, -3.2, 78, 7, .8, .6, GD, .5); t.box(0, -3.2, 82.6, 7, .8, .6, GD, .5); t.box(0, -2.4, 78.6, 5, .1, 4, '#ffe9b0', .9)
        t.face([(-3.4, -3.4, 83.2), (3.4, -3.4, 83.2), (.25, -.25, 93)], IR, .25); t.beam((3.4, -3.4, 83.2), (.2, -.2, 93), .22, .22, GD, .5)
    k.box(0, 0, 48, 12, 12, 14, S2, g, skip='ud'); k.cyl(0, 0, 92.8, .14, 4.2, GD, .04, 6, .6); k.ball(0, 0, 94.4, .5, GD, .6, 8, 5); return k

# 시계탑 조명: 네 면 아래, 시계 아래 턱, 종 층
BEN = [(math.cos(a)*r+u*-math.sin(a), math.sin(a)*r+u*math.cos(a), z, w, f) for a in (i*math.pi/2 for i in range(4)) for r, z, w, f, U in ((17, 1, .62, 22, (-4, 4)), (9.5, 24, .3, 14, (0,)), (12, 44, .5, 12, (-4, 4)), (9, 62, .4, 9, (0,))) for u in U]

def eye():
    """강변 대관람차 135m. 회전축은 y"""
    k = Kit(); W = '#dfe6ea'; R = 60; N = 32; C = 69; L = ['#ff5a86', '#ff5a86', '#ff7fb0']
    P = lambda r, a, y: (r*math.cos(a), y, C+r*math.sin(a))
    for i in range(64):
        a, b = i*math.tau/64, (i+1)*math.tau/64
        for r, y in ((R, -2.2), (R, 2.2), (R-4, 0)): k.beam(P(r, a, y), P(r, b, y), .55, .55, W, .25)
        k.beam(P(R, a, -2.2), P(R-4, b, 0), .3, .3, W, .2); k.beam(P(R, a, 2.2), P(R-4, b, 0), .3, .3, W, .2); k.beam(P(R, a, -2.2), P(R, a, 2.2), .3, .3, W, .2); spark(k, *P(R-2, a, 0), .9, L[i % 3])
        k.beam(P(R-4, a, 0), P(1.6, a, 5 if i % 2 else -5), .13, .13, '#b9c4ca', .1)
    for i in range(N):
        a = (i+.5)*math.tau/N; p = P(R+3.2, a, 0); q = k.at(*p); q.lathe([(0, -2.1), (1.1, -1.7), (1.75, -.6), (1.75, .6), (1.1, 1.7), (0, 2.1)], '#cfe3f0', n=8, glow=.45); q.box(0, 0, -.12, 3.7, 3.7, .24, W)
    k.at(0, 0, C, rx=math.pi/2).cyl(0, 0, -7, 1.8, 14, W, n=14, glow=.2)
    for s in (-1, 1): k.beam((s*17, 26, 0), (0, 7, C), 2.4, 2.4, W, .2); k.beam((s*17, 26, 0), (s*30, 44, 0), .6, .6, W); k.beam((s*30, 44, 0), (0, 7.5, C+1), .35, .35, W)
    k.box(0, 0, 1, 40, 11, 1.2, '#8e999f'); return k

def lamp(n=8):
    """웨스트민스터 다리의 초록 세 갈래 등. 난간 기둥 위에 선다"""
    k = Kit(); G = GR; D = '#b99b4e'; k.box(0, 0, 0, .95, .95, 1.35, '#c3b48f'); k.box(0, 0, 1.35, 1.1, 1.1, .14, '#d1c4a2')
    k.lathe([(.4, 1.49), (.34, 1.8), (.16, 2.1), (.2, 2.5), (.1, 2.8), (.08, 4.4), (.15, 4.5)], G, n=n); k.lathe([(.21, 2.42), (.24, 2.5), (.21, 2.58)], D, n=n)
    def lan(x, z): k.lathe([(.12, z), (.2, z+.1), (.29, z+.62)], '#ffe6b4', x, 0, 8, 1, False); k.lathe([(.33, z+.62), (.24, z+.85), (.08, z+1), (0, z+1.25)], G, x, 0, 8, 0, False)
    for s in (-1, 1): k.tube([(0, 0, 3.3), (s*.45, 0, 3.25), (s*.72, 0, 3.55), (s*.72, 0, 3.8)], .05, G, 5); lan(s*.72, 3.8)
    lan(0, 4.5); return k
def lamp_low():
    k = Kit(); k.box(0, 0, 0, 1, 1, 1.45, '#c3b48f', skip='d'); k.lathe([(.3, 1.45), (.08, 4.5)], GR, n=4); k.box(0, 0, 3.5, 1.5, .07, .07, GR)
    for x, z in ((-.72, 3.8), (.72, 3.8), (0, 4.5)): k.lathe([(.14, z), (.29, z+.62)], '#ffe6b4', x, 0, 4, 1, False); k.lathe([(.33, z+.62), (0, z+1.2)], GR, x, 0, 4, 0, False)
    return k

def parapet():
    """세잎 무늬를 뚫은 초록 난간 3m"""
    k = Kit(); H = []
    for i in range(5):
        cx = -1.2+i*.6; c = []
        for j in range(18): a = j*math.tau/18+math.pi/2; r = .13+.075*math.cos(3*(a-math.pi/2)); c.append((cx+r*math.cos(a), .72+r*math.sin(a)))
        H.append(c)
    k.plate([(-1.5, .28), (1.5, .28), (1.5, 1.08), (-1.5, 1.08)], GR, -.07, .07, holes=H); k.box(0, 0, 0, 3, .34, .28, '#8f9a86'); k.box(0, 0, 1.08, 3, .3, .13, GR); return k
def parapet_low():
    k = Kit(); k.box(0, 0, 0, 3, .2, 1.2, '#36594a', skip='ewd'); return k

def bus():
    """빨간 이층 버스. 상표와 노선 이름 없이"""
    k = Kit(2); R, D, G = '#b3151b', '#1a1b1e', '#ffe2ad'; L, W, H = 10.2, 2.5, 4.35
    k.box(0, 0, .35, L, W, H-.75, R); k.box(0, 0, H-.4, L-.3, W-.2, .3, '#c9c4ba', tw=.97, td=.9); k.box(0, 0, .3, L-.4, W-.1, .1, D)
    for s in (-1, 1):
        for z, h in ((1.45, .95), (2.95, .85)):
            for i in range(7):
                x = -L/2+.95+i*1.32
                if z < 2 and i == 6 and s < 0: k.box(x+.1, s*(W/2+.01), .5, 1.05, .03, 1.95, '#5b3a30', .15); continue
                k.box(x, s*(W/2+.01), z, 1.14, .03, h, G, .75)
        k.box(0, s*(W/2+.012), 2.55, L-1.2, .03, .3, '#efe6d2', .15); text(k, 'HAPPY NEW YEAR 2027', .2, s*(W/2+.04), 2.7, .26, R, .1, 0 if s < 0 else math.pi)
        for x in (-3.1, 3.2): k.at(x, s*(W/2-.05), .5).put(wheel(.5), rx=math.pi/2)
    for s in (-1, 1): k.box(s*(L/2+.01), 0, 2.9, .03, 2.2, .95, G if s < 0 else '#d9e4ea', .4); k.box(s*(L/2+.01), 0, 1.35, .03, 2.1, 1.0, '#31414b' if s > 0 else G, .1)
    k.box(L/2+.02, 0, 2.43, .04, 1.5, .36, D); text(k, 'WESTMINSTER', L/2+.06, 0, 2.61, .2, '#ffd34d', 1, math.pi/2)
    for y in (-.85, .85): k.box(L/2+.02, y, .75, .05, .36, .2, '#fff3d8', 1); k.box(-L/2-.02, y, .8, .05, .25, .25, '#ff4a3a', .9)
    return k

def seat():
    """강가의 벤치: 주철 팔걸이"""
    k = Kit()
    for i in range(4): k.box(0, -.2+i*.13, .46, 1.9, .11, .04, '#6b4a30')
    for i in range(3): k.box(0, .3+i*.03, .62+i*.14, 1.9, .035, .11, '#6b4a30')
    for x in (-.85, 0, .85): k.tube([(x, -.28, 0), (x, -.24, .44), (x, .28, .44), (x, .4, .98)], .03, '#1c1e21', 5); k.tube([(x, .26, .44), (x, .34, 0)], .03, '#1c1e21', 5); k.tube([(x, -.24, .44), (x, -.26, .68), (x, .3, .7)], .025, '#1c1e21', 5)
    return k

def boat():
    """창이 환한 템스강 유람선"""
    k = Kit(4); L, W = 32, 6.4; st = [(-.5, .84), (-.3, 1), (.2, 1), (.38, .7), (.5, .06)]
    for (a, w), (b, v) in zip(st, st[1:]):
        for s in (-1, 1): f = [(a*L, s*w*W*.44, -.3), (b*L, s*v*W*.44, -.3), (b*L*1.02, s*v*W/2, 1.5), (a*L, s*w*W/2, 1.4)]; k.face(f[::-s], '#23384f'); f = [(a*L, s*w*W*.506, 1.1), (b*L*1.02, s*v*W*.506, 1.2), (b*L*1.02, s*v*W*.506, 1.45), (a*L, s*w*W*.506, 1.35)]; k.face(f[::-s], '#f3f1ea')
        k.face([(a*L, -w*W/2, 1.4), (b*L*1.02, -v*W/2, 1.5), (b*L*1.02, v*W/2, 1.5), (a*L, w*W/2, 1.4)], '#8b8478')
    k.box(-2.5, 0, 1.4, 21, 5.4, 2.5, '#f3f1ea'); k.box(-2.5, 0, 3.9, 21.8, 5.9, .16, '#dfe3e4'); k.box(4, 0, 4.06, 3.4, 3.6, 1.9, '#f3f1ea'); k.box(5.72, 0, 4.9, .05, 3.2, .85, '#22303a'); k.box(4, 0, 5.96, 3.8, 4, .12, '#23384f')
    for i in range(12):
        for s in (-1, 1): k.box(-12+i*1.72, s*2.71, 1.95, 1.4, .04, 1.45, '#ffd894', .85)
    for i in range(22): spark(k, -13.2+i*1.02, -2.95, 5.0-.25*abs(math.sin(i*.78)), .1, ['#ffe2a0', '#ff9a7a', '#a8d8ff'][i % 3]); spark(k, -13.2+i*1.02, 2.95, 5.0-.25*abs(math.sin(i*.78)), .1, ['#ffe2a0', '#ff9a7a', '#a8d8ff'][i % 3])
    for i in range(8): [k.box(-13+i*2.2, s*2.9, 4.06, .05, .05, 1.0, '#c4cace', skip='ud') for s in (-1, 1)]
    for i in range(6): k.box(-11.5+i*2, 0, 4.06, .5, 3.4, .5, '#a83a2a')
    return k

def phone():
    k = Kit(); R = '#b3151b'; k.box(0, 0, 0, .95, .95, .12, '#444'); k.box(0, 0, .12, .92, .92, .4, R); k.box(0, 0, 2.15, .92, .92, .3, R); k.box(0, 0, 2.45, .98, .98, .06, R); k.lathe([(.62, 2.51), (.5, 2.62), (.3, 2.7), (0, 2.73)], R, n=12)
    for q in range(4):
        t = k.at(rz=q*math.pi/2); t.box(-.41, -.41, .52, .1, .1, 1.63, R); t.box(0, -.4, .52, .74, .02, 1.63, '#ffe8bd', .7)
        for i in range(1, 8): t.box(0, -.42, .52+i*.2, .74, .03, .03, R)
        for x in (-.2, .2): t.box(x, -.42, .52, .03, .03, 1.63, R)
        t.box(0, -.47, 2.2, .7, .02, .17, '#fff4dc', .9); text(t, 'TELEPHONE', 0, -.485, 2.285, .11, '#1a1a1a')
    return k

def plane():
    """겨울 플라타너스"""
    k = Kit(6); k.lathe([(.42, 0), (.3, .6), (.25, 3.4)], '#8d8570', n=8); branches(k, 3.8, 3.4, 9, 4.6, '#7a705c', '#5f5646', depth=4); return k
def plane_low():
    k = Kit(6); k.lathe([(.35, 0), (.2, 3.6)], '#8d8570', n=4); branches(k, 3.8, 3.4, 5, 4.6, '#7a705c', '#5f5646', depth=1); return k

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    export({'tower': (tower(), dict(dist=2, rays=12, big=4, up=BEN)), 'eye': (eye(), None), 'lamp': (lamp(), None), 'lamp~': (lamp_low(), None), 'parapet': (parapet(), None), 'parapet~': (parapet_low(), None), 'bus': (bus(), dict(dist=2)), 'cab': (car('#17181b', sign='#ffb53d', tall=1.18), dict(dist=1.5)), 'phone': (phone(), dict(dist=1)), 'pigeon': (bird(), None), 'gull': (bird('gull'), None), 'barrier': (barrier(), None), 'bollard': (bollard('#1c1e21', '#d8d4c4'), None), 'bin': (bin_(), None), 'flower': (planter('flower', '#4a5048', 1.5, .7, .5), dict(dist=1)), 'bench': (seat(), dict(dist=1)), 'boat': (boat(), None), 'string': (garland(24, 1.1, 30, '#ffe6b8', False), None), 'chalet': (chalet(), dict(dist=1.5)), 'plane': (plane(), None), 'plane~': (plane_low(), None)}, here+'/../../web/assets/london/kit.bin', sys.argv[1] if len(sys.argv) > 1 else None)
