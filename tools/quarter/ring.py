"""먼 풍경: 시작점에서 한 바퀴 돌아본 도시 윤곽. R 먼 겹, G 가까운 겹, B 창 불빛. python ring.py [도시...]
가로는 북쪽부터 시계 방향 방위각, 세로는 -1.2도~12.5도. 실제 방향을 따르되 건물은 지어낸 단순한 모양이다."""
import sys, os, random, math
import numpy as np
from PIL import Image, ImageDraw
S = 2; W, H = 4096*S, 256*S; LO, HI = -1.2, 12.5
X = lambda az: az/360*W
Y = lambda el: H-(math.tan(math.radians(el))-math.tan(math.radians(LO)))/(math.tan(math.radians(HI))-math.tan(math.radians(LO)))*H
class R:
    def __init__(s, seed): s.r = random.Random(seed); s.L = [Image.new('L', (W, H)) for _ in range(3)]; s.d = [ImageDraw.Draw(i) for i in s.L]
    def poly(s, k, P, v=255):
        for o in (-360, 0, 360): s.d[k].polygon([(X(a+o), Y(e)) for a, e in P], fill=v)
    def land(s, k, base, amp, seed, freq=(3, 7, 17, 41), a0=0, a1=360, rough=.03):
        """언덕: 낮은 사인 몇 개와 잔 나무 결"""
        r = random.Random(seed); ph = [r.uniform(0, 6.3) for _ in freq]; P = []; n = int((a1-a0)*8)
        for i in range(n+1):
            a = a0+(a1-a0)*i/n; e = base+amp*sum(math.sin(math.radians(a)*f+p)/(j+1) for j, (f, p) in enumerate(zip(freq, ph)))/1.6+r.uniform(-rough, rough); ed = min(1, (a-a0)/6, (a1-a)/6) if a1-a0 < 360 else 1; P.append((a, max(-1, e*ed-(1-ed))))
        s.poly(k, [(a0, LO), *P, (a1, LO)])
    def tower(s, k, a, w, h, top='flat', lit=.35, base=-1.2, both=1):
        r = s.r; A, B = a-w/2, a+w/2; s.poly(k, [(A, base), (A, h), (B, h), (B, base)])
        if k and both: s.poly(0, [(A, base), (A, h), (B, h), (B, base)], 0)
        if top == 'step':
            for i in range(1, 4): q = w/2*(1-i*.24); s.poly(k, [(a-q, h), (a-q, h+w*.5*i), (a+q, h+w*.5*i), (a+q, h)])
        if top == 'spire': s.poly(k, [(a-w*.3, h), (a-w*.12, h+w*.8), (a, h+w*2.6), (a+w*.12, h+w*.8), (a+w*.3, h)])
        if top == 'taper': s.poly(k, [(A, h), (a-w*.06, h+w*3), (a+w*.06, h+w*3), (B, h)])
        if top == 'mast': s.poly(k, [(a-.03, h), (a-.03, h+w*1.2), (a+.03, h+w*1.2), (a+.03, h)])
        if top == 'dome': s.poly(k, [(a+w/2*math.cos(t*math.pi/12), h+w*.6*math.sin(t*math.pi/12)) for t in range(13)]); s.poly(k, [(a-w*.05, h), (a-w*.05, h+w), (a+w*.05, h+w), (a+w*.05, h)])
        if lit:
            x0, x1, y0, y1 = X(A)+3*S, X(B)-2*S, Y(h)+3*S, Y(max(.12, base)); y = y0
            while y < y1:
                x = x0
                while x < x1:
                    if r.random() < lit: s.d[2].rectangle([x % W, y, x % W+S*1.2, y+S*1.0], fill=r.randint(90, 255))
                    x += 3.1*S
                y += 3.3*S
    def city(s, k, a0, a1, h0, h1, w=(.5, 1.6), lit=.3, gap=.15, tops=('flat',)*6+('step', 'mast'), peak=None):
        a = a0
        while a < a1:
            q = s.r.uniform(*w); f = 1 if peak is None else math.exp(-((a-peak[0])/peak[1])**2); h = h0+(h1-h0)*f*s.r.random()**1.5+(h1-h0)*f*.15; s.tower(k, a+q/2, q, h, s.r.choice(tops), lit); a += q+s.r.uniform(-.2, gap)
    def roofs(s, k, h0, h1, lit=.2, w=(.9, 2.4), a0=0, a1=360):
        """낮은 지붕들: 경사 지붕과 굴뚝"""
        a = a0
        while a < a1:
            q = s.r.uniform(*w); h = s.r.uniform(h0, h1); s.tower(k, a+q/2, q, h, 'flat', lit, both=0); d = .18*q; s.poly(k, [(a, h), (a+d, h+.28), (a+q-d, h+.28), (a+q, h)])
            for _ in range(s.r.randint(0, 3)): c = a+s.r.uniform(.15, .85)*q; s.poly(k, [(c, h), (c, h+.5), (c+.1, h+.5), (c+.1, h)])
            a += q
    def trees(s, k, a0, a1, h, seed):
        r = random.Random(seed); a = a0
        while a < a1:
            q = r.uniform(.25, .7); e = h*r.uniform(.6, 1.1)
            for _ in range(5): x, y, t = a+r.uniform(-.3, .3)*q, e-r.uniform(0, .25), q*r.uniform(.3, .55); s.poly(k, [(x+t*math.cos(i*.7), y+t*.8*math.sin(i*.7)) for i in range(9)])
            s.poly(k, [(a-q*.5, LO), (a-q*.5, e-.1), (a+q*.5, e-.1), (a+q*.5, LO)]); a += q*.75
    def save(s, c):
        d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/assets', c); im = Image.merge('RGB', s.L).resize((W//S, H//S), Image.LANCZOS); im.save(d+'/ring.webp', quality=62, method=6); print(c, os.path.getsize(d+'/ring.webp')//1024, 'KB')

def sydney():
    s = R(3); s.land(0, .7, .45, 5); s.land(1, .35, .25, 9, freq=(5, 11, 23, 53)); s.trees(1, 0, 360, .42, 2)
    s.city(0, 318, 352, .8, 3.4, w=(.45, 1.1), peak=(336, 9)); s.city(0, 175, 262, 1.4, 8.6, w=(.8, 2.1), lit=.34, peak=(222, 22), tops=('flat', 'flat', 'step', 'mast', 'flat')); s.city(1, 186, 252, 1, 5.6, w=(1, 2.4), lit=.4, peak=(220, 20)); s.tower(0, 214, .32, 9.6, 'flat', 0); s.poly(0, [(213.1, 9.2), (213.3, 10), (214.7, 10), (214.9, 9.2)]); s.poly(0, [(213.96, 10), (213.98, 11.8), (214.04, 11.8), (214.06, 10)])
    s.roofs(1, .25, .6, lit=.25, a0=20, a1=120); return s
def paris():
    s = R(5); s.land(0, .5, .22, 4); s.roofs(0, .5, 1.0, lit=.16); s.roofs(1, .25, .62, lit=.22, w=(1.2, 3))
    # 동북쪽 언덕 위의 하얀 돔 성당
    s.land(0, 1.9, .3, 8, a0=34, a1=62); s.tower(0, 48, 1.0, 2.9, 'dome', .1); [s.tower(0, 48+q, .42, 2.6, 'dome', 0) for q in (-.85, .85)]; s.tower(0, 49.6, .3, 3.5, 'dome', 0)
    # 서북쪽 업무 지구의 고층들
    s.city(0, 288, 312, 1.2, 4.6, w=(.6, 1.4), lit=.32, peak=(300, 8), tops=('flat', 'flat', 'flat', 'step'))
    # 남쪽 철탑: 네 다리와 두 층
    c, h, P = 171, 10.6, lambda e, w: (171+w, e); f = lambda e: 1.9*math.exp(-e*.34)+.05; L = [i*h/40 for i in range(41)]
    s.poly(0, [(c-f(e), e) for e in L]+[(c+f(e), e) for e in L[::-1]]); s.poly(0, [(c-1.15, LO), (c-1.05, .7), (c-.6, 1.35), (c, 1.55), (c+.6, 1.35), (c+1.05, .7), (c+1.15, LO)], 0); s.land(0, .5, .1, 4, a0=160, a1=182)
    for e, w in ((1.95, 1.25), (3.9, .72), (9.3, .16)): s.poly(0, [(c-w, e), (c-w, e+.16), (c+w, e+.16), (c+w, e)])
    for lo, hi in ((2.2, 3.8), (4.2, 6), (6.1, 7.4)): s.poly(0, [(c-f(lo)*.55, lo), (c-f(hi)*.45, hi), (c+f(hi)*.45, hi), (c+f(lo)*.55, lo)], 90)
    s.trees(1, 60, 160, .5, 3); return s
def london():
    s = R(7); s.land(0, .45, .2, 2); s.roofs(0, .5, 1.05, lit=.16); s.roofs(1, .3, .7, lit=.24, w=(1, 2.8)); s.trees(1, 20, 70, .55, 4)
    # 동쪽 큰 돔 성당과 금융가
    s.city(0, 66, 92, 1.3, 5.4, w=(.7, 1.5), lit=.36, peak=(78, 8), tops=('flat', 'flat', 'taper', 'step', 'flat')); s.tower(1, 57, 1.9, 1.7, 'flat', .1); s.tower(1, 57, 1.15, 2.4, 'dome', 0); [s.tower(1, 57+q, .28, 2.3, 'spire', 0) for q in (-1.25, 1.25)]
    s.tower(0, 101, .9, 2.6, 'taper', .3); s.city(0, 196, 224, 1, 3.6, w=(.6, 1.3), lit=.3, peak=(210, 9)); s.tower(1, 250, .5, 2.2, 'spire', 0); s.tower(1, 251.4, .5, 2.2, 'spire', 0); return s
def newyork():
    s = R(9); s.city(0, 0, 360, 2.4, 9.2, w=(.9, 2.6), lit=.36, tops=('flat', 'flat', 'step', 'mast', 'spire', 'step')); s.city(1, 0, 360, 1.2, 5.2, w=(1.2, 3), lit=.42, gap=.5); s.tower(0, 172, 1.8, 9, 'step', .4); s.tower(0, 172, .5, 11, 'mast', 0); return s
if __name__ == '__main__':
    for c in sys.argv[1:] or ['sydney', 'paris', 'london', 'newyork']: globals()[c]().save(c)
