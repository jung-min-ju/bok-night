"""뉴욕 타임스스퀘어: 볼 드롭 건물, 전광판, 빨간 계단, 노란 택시, 벽돌 건물과 비상 계단"""
import random, math, sys, os
from kit import *
from common import *
from facade import Facade

def shops(f, r, n, w, h, wall, N, A):
    for i in range(n):
        x = i*w; f.wall(x, x+w, 0, h, [(x+.25, x+w-.25, 0, h-1.5)], wall); f.shop(x+.25, x+w-.25, .35, h-1.6, r, dict(PIZZA='bar', DELI='goods', SOUVENIRS='goods', DINER='bar', THEATRE='fashion', BAGELS='bar', RECORDS='books', TICKETS='fashion', CAMERAS='goods').get(N[i], 'goods'), mull=2, warm=('#ffe0b0', '#fff0dc', '#ffd8a0')[i % 3], e=46); f.b(x+.1, x+w-.1, h-1.5, h-.35, -.35, .2, A[i], .3); f.text(x+w/2, h-.92, N[i], .62 if len(N[i]) < 7 else .46, '#fff6d8', 1, -.38)
        for j in range(int(w/.3)): f.b(x+.18+j*.3, x+.26+j*.3, h-1.62, h-1.54, -.4, -.3, '#ffe9a8', 1)

def brick():
    f = Facade(4, 3.0, [dict(h=4.8, k='g'), dict(h=3.4, k='f'), dict(h=3.4, k='f'), dict(h=3.4, k='f')]); r = random.Random(3); C = ['#8a4636', '#7d3e30', '#95503d', '#84422f']; shops(f, r, 4, 3, 4.8, '#4c3a33', ['PIZZA', 'DELI', 'SOUVENIRS', 'DINER'], ['#b5262b', '#1f5f3c', '#22407e', '#c4452a']); z = 4.8
    for k in range(3):
        H = [(i*3+.85, i*3+2.15, z+.8, z+2.7) for i in range(4)]; y = z; j = 0
        while y < z+3.39:
            x = -.2 if j % 2 else 0
            while x < 12:
                if not any(x < h[1] and x+.4 > h[0] and y+.17 > h[2] and y < h[3] for h in H): f.b(max(0, x), min(12, x+.385), y, min(y+.155, z+3.4), -.012*r.random(), .1, r.choice(C))
                x += .4
            y += .17; j += 1
        f.wall(0, 12, z, z+3.4, H, '#6b3a2e', .01, .5)
        for h in H: f.pane(*h, r, on=.5, mull=0, trans=1, frame='#e6e0d2', cur=.5); f.b(h[0]-.12, h[1]+.12, h[2]-.16, h[2], -.12, .1, '#c9bda4'); f.b(h[0]-.12, h[1]+.12, h[3], h[3]+.26, -.06, .1, '#c9bda4')
        # 비상 계단
        D = '#1d1f22'; a, b = 3.4, 8.6; f.b(a, b, z+.5, z+.58, -1.0, 0, D); f.b(a, b, z+1.4, z+1.45, -1.02, -.97, D)
        for i in range(27): f.b(a+i*.2, a+i*.2+.03, z+.55, z+1.42, -1.0, -.97, D)
        for i in range(14): f.b(4.6+i*.2, 4.85+i*.2, z+.6+i*.24, z+.66+i*.24, -.75, -.3, D)
        z += 3.4
    return f, dict(ledges=[dict(at='t', d=.7, h=.7, c='#6d5a48'), dict(at='g', d=.4, h=.3, c='#4c3a33')], tints=['#ffffff', '#ffe6d4', '#e6dcd6', '#fff4e0'], roof='#4d4a47')

def lime():
    """석회암 고층: 세로 기둥 사이 창"""
    f = Facade(6, 2.2, [dict(h=6, k='g'), dict(h=3.7, k='f'), dict(h=3.7, k='f'), dict(h=3.7, k='f')]); r = random.Random(6); W = '#c4b59b'; shops(f, r, 3, 4.4, 6, '#8d8069', ['THEATRE', 'BAGELS', 'RECORDS'], ['#8c1f3b', '#d08a1f', '#3b2a78']); z = 6
    for k in range(3):
        for i in range(6): x = i*2.2; f.wall(x, x+2.2, z, z+3.7, [(x+.5, x+1.7, z+.95, z+3.2)], W); f.pane(x+.5, x+1.7, z+.95, z+3.2, r, on=.5, mull=0, trans=1, frame='#3d3f42', cur=.35); f.b(x+.5, x+1.7, z+.1, z+.85, -.02, .1, '#a39377'); f.b(x-.2, x+.2, z, z+3.7, -.2, .1, '#d3c5ab')
        z += 3.7
    return f, dict(gm=2, ledges=[dict(at='t', d=.5, h=.8, c='#d3c5ab'), dict(at='g', d=.4, h=.4, c='#d3c5ab')], tints=['#ffffff', '#f0e2cc', '#dfe0e2'], roof='#6d6a64')

def glass():
    f = Facade(6, 2.0, [dict(h=6, k='g'), dict(h=3.8, k='f'), dict(h=3.8, k='f'), dict(h=3.8, k='f')]); r = random.Random(8); shops(f, r, 3, 4, 6, '#23272c', ['TICKETS', 'CAMERAS', 'ICE CREAM'], ['#c21f2e', '#1b6fae', '#d9467a']); z = 6
    for k in range(3):
        for i in range(6): x = i*2; f.pane(x, x+2, z+.7, z+3.8, r, y=.1, on=.42, mull=1, trans=0, frame='#5b6b76', cur=0, glass=('#2c4354', '#38566a', '#46687c', '#263a49'), warm=('#c9b48c', '#8fa3bf', '#d8b47a', '#6f7f93')); f.b(x-.04, x+.04, z, z+3.8, -.12, .1, '#8798a3')
        f.b(0, 12, z, z+.7, .02, .2, '#46545e'); z += 3.8
    return f, dict(gm=2, ledges=[], tints=['#ffffff', '#d9e6ee', '#f2ead8'], roof='#5c6266')

WALLS = dict(brick=brick, lime=lime, glass=glass)

def boards(path):
    """지어낸 광고판 16장. 실제 상표와 작품 이름은 쓰지 않는다"""
    from PIL import Image, ImageDraw, ImageFont
    S = 512; A = Image.new('RGB', (S*4, S*4)); r = random.Random(12); fp = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; fs = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
    def grad(a, b, d=1):
        im = Image.new('RGB', (2, 2)); p = [tuple(int(c[i:i+2], 16) for i in (1, 3, 5)) for c in (a, b)]; im.putdata([p[0], p[0] if d else p[1], p[1], p[1]]); return im.resize((S, S), Image.BICUBIC)
    def T(g, s, y, col, f=fp, w=.86, mx=150):
        z = mx
        while ImageFont.truetype(f, z).getlength(s) > S*w: z -= 4
        g.text((S/2, y), s, fill=col, font=ImageFont.truetype(f, z), anchor='mm')
    W = [(('#1b1464', '#c2185b'), ['HAPPY', 'NEW YEAR'], '#ffe27a'), (('#0b0b16', '#2a1a4a'), ['2027'], '#ffcf5c'), (('#ff512f', '#f09819'), ['BIG', 'CITY', 'LIGHTS'], '#ffffff'), (('#0f2027', '#2c7a7b'), ['MIDNIGHT', 'MUSICAL'], '#c8fff4'),
         (('#7b1fa2', '#e91e63'), None, 'rings'), (('#003973', '#38a3d1'), None, 'waves'), (('#111111', '#b71c1c'), ['ON STAGE', 'TONIGHT'], '#ffffff'), (('#0d1b4c', '#3b5bd0'), None, 'bokeh'),
         (('#004d40', '#7cb342'), ['FRESH', 'COFFEE'], '#fff7d6'), (('#1a237e', '#3949ab'), None, 'city'), (('#ec407a', '#ffca28'), ['GOOD', 'LUCK'], '#4a1030'), (('#212121', '#424242'), ['LIVE', 'MUSIC'], '#ffd54f'),
         (('#4527a0', '#00838f'), None, 'blocks'), (('#e0f7fa', '#80deea'), ['SMILE'], '#00695c'), (('#263238', '#5e35b1'), None, 'stars'), (('#f5f5f5', '#ffcdd2'), ['LUCKY', 'NIGHT'], '#c62828')]
    for n, (bg, tx, c) in enumerate(W):
        im = grad(*bg); g = ImageDraw.Draw(im, 'RGBA')
        if tx:
            for i in range(26): x, y, q = r.random()*S, r.random()*S, r.randint(4, 26); g.ellipse([x-q, y-q, x+q, y+q], fill=(255, 255, 255, r.randint(12, 60)))
            k = len(tx); [T(g, s, S*(i+.5)/k*.8+S*.1, c, fs if n in (1, 3) else fp, mx=230 if k == 1 else 150) for i, s in enumerate(tx)]; g.rectangle([10, 10, S-10, S-10], outline=(255, 255, 255, 150), width=6)
        elif c == 'rings': [g.ellipse([S/2-q, S/2-q, S/2+q, S/2+q], outline=(255, 235-i*14, 120+i*10, 255), width=16) for i, q in enumerate(range(30, 330, 38))]
        elif c == 'waves': [g.line([(x, 90+j*52+30*math.sin(x/55+j)) for x in range(0, S+8, 8)], fill=(255, 255, 255, 90+j*18), width=18) for j in range(8)]
        elif c == 'bokeh':  # 가운데에서 퍼지는 줄무늬는 욱일기로 보여서 쓰지 않는다 (specs/backdrop.md BD-13)
            q = random.Random(5)
            for i in range(34): x, y, z = q.random()*S, q.random()*S, q.randint(14, 62); g.ellipse([x-z, y-z, x+z, y+z], fill=(*q.choice([(255, 226, 160), (190, 205, 255), (222, 190, 255), (255, 255, 255)]), q.randint(60, 170)))
        elif c == 'city': g.ellipse([330, 50, 430, 150], fill='#fff3c4'); [g.rectangle([i*36, S-q, i*36+32, S], fill=(12, 16, 50, 255)) or [g.rectangle([i*36+6+(j % 2)*12, S-q+14+(j//2)*24, i*36+12+(j % 2)*12, S-q+26+(j//2)*24], fill='#ffd76a') for j in range(int(q/13)) if r.random() < .6] for i, q in enumerate([r.randint(120, 360) for _ in range(15)])]
        elif c == 'blocks':
            q = random.Random(9); [g.rounded_rectangle([14+x*83, 14+y*83, 14+x*83+69, 14+y*83+69], 14, fill=(*q.choice([(178, 235, 242), (209, 196, 233), (255, 236, 179), (128, 222, 234)]), q.randint(90, 240))) for x in range(6) for y in range(6)]
        elif c == 'stars':
            for i in range(70): x, y, q = r.random()*S, r.random()*S, r.choice([4, 7, 12, 20]); g.polygon([(x, y-q), (x+q*.25, y-q*.25), (x+q, y), (x+q*.25, y+q*.25), (x, y+q), (x-q*.25, y+q*.25), (x-q, y), (x-q*.25, y-q*.25)], fill=(255, 240, 180, 255))
        A.paste(im, (n % 4*S, n//4*S))
    A.resize((1024, 1024), Image.LANCZOS).save(path, quality=80, method=6); print('boards', os.path.getsize(path)//1024, 'KB')

def ots():
    """볼 드롭 건물. 전광판 그림은 웹에서 붙인다. 폭 17, 깊이 26, 높이 88"""
    k = Kit(1); D = '#565e66'; L = '#aab4bc'; k.box(0, 0, 0, 16.4, 25.4, 88, D)
    for i in range(6):
        z = 9.6+i*15 if i else 8.6; k.box(0, 0, z, 17.6, 26.8, .5, L, .1)
    for x in (-8.4, 8.4):
        for y in (-13, 13): k.box(x, y, 0, .7, .7, 90, L, .1)
    k.box(0, 0, 0, 17, 26, 8, '#2a2e33'); 
    for i in range(6): k.box(-6.8+i*2.72, -13.05, .4, 2.4, .1, 6.6, '#ffe9c0', .9)
    for i in range(9):
        for s in (-1, 1): k.box(s*8.55, -11+i*2.75, .4, .1, 2.4, 6.6, '#ffe9c0', .9)
    k.box(0, 0, 88, 18, 27.4, 1.2, L, .15); k.box(0, 2, 89.2, 11, 14, 4.5, D); k.box(0, 2, 93.7, 11.8, 14.8, .5, L, .3)
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k.beam((a*1.5, b*1.5, 89), (a*.35, b*.35, 113), .22, .22, '#d8dee2', .3)
    for i in range(12): z = 90+i*1.95; q = 1.5-1.15*(z-89)/24; [k.beam((a*q, b*q, z), (c*q, d*q, z+1), .1, .1, '#d8dee2', .3) for a, b, c, d in ((-1, -1, 1, -1), (1, -1, 1, 1), (1, 1, -1, 1), (-1, 1, -1, -1))]
    k.cyl(0, 0, 113, .1, 6, '#ffffff', .03, 6, .5); k.box(0, -13.9, 90, 13, .5, 3.6, '#20242a'); text(k, '2027', 0, -14.2, 91.8, 4.2, '#fff2c0', 1); text(k, '2027', 0, 14.2, 91.8, 4.2, '#fff2c0', 1, math.pi); return k

def ball():
    """반짝이는 공. 삼각 유리 조각"""
    import bmesh as bm
    k = Kit(4); b = bm.new(); bm.ops.create_icosphere(b, subdivisions=3, radius=2.7)
    for f in b.faces: k.face([tuple(v.co) for v in f.verts], k.r.choice(['#ffffff', '#ffd6f2', '#bfe6ff', '#fff0b8', '#e6c9ff', '#ff9ed8', '#9fd8ff']), k.r.uniform(.55, 1))
    return k

def steps():
    """빨간 유리 계단. 앞은 -y, 폭 13, 깊이 21, 높이 4.9"""
    k = Kit()
    for i in range(27): z = (i+1)*.181; y = -10.5+i*.62; k.box(0, y+.31, 0, 12.6, .62, z-.03, '#7a0a12', .3, skip='dnu'); k.box(0, y+.31, z-.03, 12.7, .66, .04, '#e2222c', .6, skip='dn')
    k.box(0, 8.6, 0, 12.6, 4.2, 4.9, '#8d0f18', .3)
    for s in (-1, 1): k.face([(s*6.35, -10.5, 0), (s*6.35, 10.6, 0), (s*6.35, 10.6, 5.9), (s*6.35, 6.2, 5.9), (s*6.35, -10.5, 1.1)][::s], '#cfe2ea', .12); k.beam((s*6.35, -10.5, 1.1), (s*6.35, 6.2, 5.9), .08, .08, '#e8eef0', .2)
    for i in range(6): k.box(-5.2+i*2.08, 10.75, .9, 1.7, .08, 1.7, '#fff0cc', .9)
    k.box(0, 10.8, 3.1, 11.6, .2, 1.3, '#a50f19', .5); text(k, 'TICKETS', 0, 10.95, 3.75, 1.1, '#ffffff', 1, math.pi); return k

def signal():
    """신호등과 초록 거리 이름표"""
    k = Kit(); D = '#2c3a33'; Y = '#d8a41e'; k.lathe([(.2, 0), (.2, .5), (.1, .7), (.085, 6.2)], D, n=8); k.tube([(0, 0, 5.6), (-2, 0, 6.2), (-5.2, 0, 6.3)], .07, D, 6)
    def head(x, z, on):
        k.box(x, 0, z, .36, .3, 1.05, Y)
        for i, c in enumerate(('#2fd17a', '#ffc23d', '#ff3b30')): q = i == on; k.box(x, -.17, z+.08+i*.33, .22, .05, .22, c if q else '#3a2f1c', 1 if q else 0); k.box(x, .17, z+.08+i*.33, .22, .05, .22, c if q else '#3a2f1c', 1 if q else 0)
    head(-5.1, 5.15, 0); head(-2.8, 5.0, 0); head(.35, 3.0, 2)
    k.box(-1.1, 0, 4.72, 1.75, .05, .36, '#0d6b45', .15)
    for s in (0, math.pi): text(k, 'BROADWAY', -1.1, -.04 if not s else .04, 4.9, .25, '#ffffff', .6, s)
    k.box(0, .3, 2.3, .4, .25, .45, '#20242a'); k.box(0, .16, 2.36, .3, .03, .32, '#fff', .9); return k

def cobra():
    k = Kit(); D = '#6e767b'; k.lathe([(.16, 0), (.12, 1), (.08, 8.2)], D, n=7); k.tube([(0, 0, 8), (.5, 0, 8.9), (1.9, 0, 9.1)], .055, D, 5); k.box(2.2, 0, 9.02, .8, .32, .16, D); k.box(2.2, 0, 8.96, .6, .26, .07, '#fff0d0', 1); return k
def cobra_low():
    k = Kit(); D = '#6e767b'; k.lathe([(.12, 0), (.08, 8.6)], D, n=3); k.box(1.2, 0, 8.95, 2.6, .12, .1, D, skip='ew'); k.box(2.2, 0, 8.93, .7, .3, .06, '#fff0d0', 1); return k

def hydrant():
    k = Kit(); R = '#b8281f'; k.lathe([(.18, 0), (.18, .06), (.13, .1), (.13, .55), (.17, .58), (.15, .68), (.05, .76), (0, .8)], R, n=10); k.box(0, 0, .36, .46, .13, .13, '#c9c2ae'); k.box(0, -.15, .32, .16, .12, .16, '#c9c2ae'); return k

def tank():
    """옥상 물탱크"""
    k = Kit(3)
    for a in (-1, 1):
        for b in (-1, 1): k.beam((a*1.5, b*1.5, 0), (a*1.3, b*1.3, 3.2), .18, .18, '#3c3a38')
    k.box(0, 0, 3.1, 3.4, 3.4, .2, '#3c3a38'); k.cyl(0, 0, 3.3, 1.75, 3.8, '#7a5a3f', 1.7, 14); [k.lathe([(1.79, 3.7+i*.8), (1.79, 3.78+i*.8)], '#33302c', n=14) for i in range(5)]; k.lathe([(1.95, 7.1), (0, 8.6)], '#5d5148', n=14); return k

def cart():
    """핫도그 수레"""
    k = Kit(); k.box(0, 0, .5, 2, .95, .85, '#c9ced1'); k.box(0, -.49, .62, 1.8, .03, .55, '#d8a41e', .2); text(k, 'HOT DOGS', 0, -.52, .9, .3, '#b5262b', .3); k.box(0, 0, 1.35, 2.1, 1.05, .06, '#e4e8ea'); k.box(-.5, 0, 1.41, .8, .7, .25, '#aeb4b8')
    for x in (-.7, .7): k.at(x, -.3, .28).put(wheel(.28), rx=math.pi/2)
    k.cyl(.5, 0, 1.4, .03, 1.2, '#aaa', n=5); C = ['#f2c331', '#2458a6']
    for i in range(8): a, b = i*math.tau/8, (i+1)*math.tau/8; p = [(.5+1.35*math.cos(a), 1.35*math.sin(a), 2.45), (.5+1.35*math.cos(b), 1.35*math.sin(b), 2.45), (.5, 0, 2.95)]; k.face(p, C[i % 2], .12); k.face(p[::-1], C[i % 2], .3)
    return k

def subway():
    """지하철 입구: 초록 난간과 둥근 등"""
    k = Kit(); G = '#1f4a38'
    for s in (-1, 1):
        k.box(s*1.1, 0, 0, .1, 4.4, .2, '#8d8d88'); k.box(s*1.1, 0, 1.05, .08, 4.4, .08, G)
        for i in range(15): k.box(s*1.1, -2.1+i*.3, .2, .04, .04, .86, G)
        k.cyl(s*1.1, -2.2, 0, .07, 2.3, G, n=8); k.ball(s*1.1, -2.2, 2.55, .27, '#d9ffe6', 1, 10, 7); k.ball(s*1.1, -2.2, 2.5, .275, '#2fa66a', .8, 10, 3) if 0 else None
    k.box(0, 2.2, 0, 2.3, .1, 1.1, G); k.box(0, 0, .02, 2.1, 4.3, .02, '#0c0d0f')
    for i in range(8): k.box(0, -2+i*.28, .03, 2.05, .2, .02, k.r.choice(['#6d6d69', '#5c5c58']))
    k.box(0, -2.2, 2.0, 2.1, .08, .5, '#15171a'); text(k, 'SUBWAY', 0, -2.26, 2.25, .34, '#ffffff', 1); return k

def stack():
    """길 위의 주황색 증기 굴뚝"""
    k = Kit(); [k.lathe([(.36, .15+i*.42), (.36, .57+i*.42)], '#e8622a' if i % 2 == 0 else '#f3f1ea', n=16, glow=.06) for i in range(7)]; k.lathe([(.5, 0), (.5, .15), (.36, .15)], '#e8622a', n=16); k.lathe([(.36, 3.09), (.3, 3.09), (.3, 2.6)], '#2a2a2c', n=16); return k
def saw():
    """행사 때 쓰는 파란 나무 가로대"""
    k = Kit(); k.box(0, 0, .78, 3.4, .05, .24, '#2b5fa8'); text(k, 'HAPPY NEW YEAR', 0, -.03, .9, .17, '#ffffff'); text(k, 'HAPPY NEW YEAR', 0, .03, .9, .17, '#ffffff', 0, math.pi)
    for x in (-1.25, 1.25):
        for s in (-1, 1): k.beam((x, s*.32, 0), (x, s*.03, 1.0), .07, .05, '#d8d2c2')
    return k
def stand():
    """신문과 기념품 가판대"""
    k = Kit(6); D = '#2b3238'; R = k.r; k.box(0, 0, 0, 4, 2, .14, '#50555a'); k.box(0, .9, .14, 3.9, .1, 2.5, D); [k.box(s*1.92, 0, .14, .1, 1.9, 2.5, D) for s in (-1, 1)]; k.box(0, 0, 2.64, 4.5, 2.6, .16, D); k.box(0, .8, .9, 3.6, .05, 1.65, '#ffe6bc', .6); k.box(0, -.75, .14, 3.7, .5, .85, '#3c444b'); C = ['#c9413a', '#e7b84a', '#2f5d8a', '#efe4cc', '#7b3f6b', '#3c7d64', '#f2f2ee', '#d97a3a']
    for i in range(15): k.box(-1.7+i*.243, -.72, .99, .2, .42, R.uniform(.03, .1), R.choice(C), .3)
    for j in range(3):
        for i in range(14): k.box(-1.62+i*.25, .72, 1.15+j*.45, .2, .06, .32, R.choice(C), .4)
    for i in range(12): k.box(-1.98, -.75+i*.14, 1.2+(i % 2)*.4, .05, .12, .34, R.choice(C), .2); k.box(1.98, -.75+i*.14, 1.2+(i % 2)*.4, .05, .12, .34, R.choice(C), .2)
    k.box(0, -1.3, 2.36, 4.4, .06, .44, '#16304f', .3); text(k, 'NEWS   SNACKS   GIFTS', 0, -1.34, 2.58, .27, '#fff2c8', 1); [spark(k, -2.1+i*.3, -1.28, 2.3, .04, '#ffe9b0') for i in range(15)]; return k
def mail():
    k = Kit(); B = '#27457f'; k.box(0, 0, .14, .55, .5, .85, B); [k.box(a*.22, b*.2, 0, .05, .05, .14, B) for a in (-1, 1) for b in (-1, 1)]; k.at(0, 0, .99, ry=math.pi/2).cyl(0, 0, -.275, .25, .55, B, n=14); return k

def seats():
    """광장의 빨간 의자와 탁자"""
    k = Kit(); R = '#c4202c'
    for x, y in ((-1.2, 0), (1.2, .4)):
        k.cyl(x, y, .7, .36, .03, R, n=12); k.cyl(x, y, 0, .035, .7, '#888', n=5)
        for a in range(3):
            c = k.at(x, y, 0, a*2.09+.4); c.box(.72, 0, .43, .4, .4, .03, R); c.box(.92, 0, .46, .03, .38, .4, R)
            for u in (.56, .88):
                for v in (-.16, .16): c.box(u, v, 0, .025, .025, .43, '#999')
    return k

def tree(d=4):
    k = Kit(9); k.lathe([(.2, 0), (.14, 3)], '#5b5046', n=6); branches(k, 3.2, 2.3, 7 if d > 1 else 4, 3.6, '#5b5046', '#4a4139', 60 if d > 1 else 8, '#ffe2a8', depth=2 if d > 1 else 1); return k

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__)); o = here+'/../../web/assets/newyork/'; boards(o+'boards.webp')
    export({'ots': (ots(), None), 'ball': (ball(), None), 'steps': (steps(), None), 'taxi': (car('#f2b11a', sign='#fff6d8', tall=1.05), dict(dist=1.5)), 'sedan': (car('#1d2126'), dict(dist=1.5)), 'suv': (car('#c9cdd0', tall=1.2), dict(dist=1.5)), 'signal': (signal(), None), 'cobra': (cobra(), None), 'cobra~': (cobra_low(), None),
            'hydrant': (hydrant(), None), 'stack': (stack(), None), 'saw': (saw(), None), 'stand': (stand(), dict(dist=1.5)), 'box': (planter('box', '#4b4f54', 1.6, .8, .7), dict(dist=1)), 'pigeon': (bird(), None), 'bin': (bin_(), None), 'mail': (mail(), None), 'barrier': (barrier(), None), 'tank': (tank(), None), 'cart': (cart(), dict(dist=1)), 'subway': (subway(), dict(dist=1)), 'seats': (seats(), dict(dist=1)), 'tree': (tree(), None), 'tree~': (tree(1), None)}, o+'kit.bin', sys.argv[1] if len(sys.argv) > 1 else None)
