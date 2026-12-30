"""여러 도시가 같이 쓰는 모양"""
from kit import *
import bpy

def text(k, s, x, y, z, size, col, glow=0, rz=0):
    """세운 글자. rz=0이면 -y쪽에서 읽힌다"""
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.resolution_u = 1; o = bpy.data.objects.new('t', c); bpy.context.scene.collection.objects.link(o); me = o.to_mesh(); q = k.at(x, y, z, rz)
    for p in me.polygons: v = [me.vertices[i].co for i in p.vertices]; q.face([(a.x, 0, a.y) for a in v], col, glow)
    o.to_mesh_clear(); bpy.data.objects.remove(o)

def car(body, roof=None, sign=None, tall=1, L=4.6, W=1.85):
    """x축이 앞. 상표 없는 모양"""
    k = Kit(); D = '#1b1d20'; G = '#26323a'; h = L/2; b = W/2
    side = [(-h, .35), (h, .35), (h, .72), (h-.15, .86), (h*.42, .98), (-h*.62, .98), (-h+.05, .92)]
    k.plate(side, body, -b, b); w = b*.9; t = .98; T = 1.45*tall
    top = [(h*.44, t), (h*.14, T), (-h*.42, T), (-h*.66, t)]
    for q, y in ((1, w), (-1, -w)):
        f = [(top[0][0], y, t), (top[1][0], y*.86, T), (top[2][0], y*.86, T), (top[3][0], y, t)]; k.face(f if q > 0 else f[::-1], G)
        for x in (top[0][0], -.12, top[3][0]):
            a = {top[0][0]: top[1][0], -.12: -.12, top[3][0]: top[2][0]}[x]; k.beam((x, y*1.005, t), (a, y*.868, T), .09, .06, body)
    k.face([(top[0][0], -w, t), (top[0][0], w, t), (top[1][0], w*.86, T), (top[1][0], -w*.86, T)], G); k.face([(top[3][0], w, t), (top[3][0], -w, t), (top[2][0], -w*.86, T), (top[2][0], w*.86, T)], G)
    k.box((top[1][0]+top[2][0])/2, 0, T-.02, top[1][0]-top[2][0]+.06, w*1.76, .07, roof or body)
    for x in (h*.62, -h*.6):
        for y in (-b, b): k.at(x, y+(-.1 if y > 0 else .1), .34, rx=math.pi/2).put(wheel())
    for y in (-b*.68, b*.68): k.box(h, y, .62, .04, .34, .16, '#fff3d8', 1); k.box(-h, y, .66, .04, .3, .14, '#ff4a3a', .8)
    k.box(h, 0, .42, .05, 1.2, .16, D); k.box(-h, 0, .5, .05, .5, .12, '#e8e4d0')
    if sign: k.box(-.2, 0, T+.05, .3, .85, .2, sign, .9)
    return k

def wheel(r=.34):
    k = Kit(); k.cyl(0, 0, -.12, r, .24, '#17181a', n=12); k.cyl(0, 0, -.13, r*.6, .26, '#9a9da0', n=8); k.face([(r*math.cos(-i*math.tau/12), r*math.sin(-i*math.tau/12), -.12) for i in range(12)], '#17181a'); return k

def branches(k, z, r, n, up, col, twig, lights=0, lc='#ffd9a0', depth=2):
    """잎 진 가지. 끝을 돌려준다"""
    E = []
    for i in range(n):
        a = i*math.tau/n+k.r.uniform(-.3, .3); l = r*k.r.uniform(.75, 1.1); p = (0, 0, z*k.r.uniform(.75, 1)); q = (math.cos(a)*l*.5, math.sin(a)*l*.5, z+up*.5); e = (math.cos(a)*l, math.sin(a)*l, z+up*k.r.uniform(.8, 1.1)); k.tube([p, q, e], .06, col, 4)
        for j in range(depth*2): b = a+k.r.uniform(-.9, .9); s = k.r.uniform(.3, .6)*r; m = tuple(q[t]+(e[t]-q[t])*k.r.random() for t in range(3)); w = (m[0]+math.cos(b)*s, m[1]+math.sin(b)*s, m[2]+k.r.uniform(.3, 1)*s); k.tube([m, w], .028, twig, 3); E.append(w); E.append(tuple((m[t]+w[t])/2 for t in range(3)))
        E += [q, e]
    for i in range(lights): p = k.r.choice(E); spark(k, p[0]+k.r.uniform(-.25, .25), p[1]+k.r.uniform(-.25, .25), p[2]+k.r.uniform(-.25, .25), .05, lc)
    return E

def spark(k, x, y, z, r, c, g=1):
    v = [(x+r, y, z), (x, y+r, z), (x-r, y, z), (x, y-r, z)]; T, B = (x, y, z+r), (x, y, z-r)
    for i in range(4): j = (i+1) % 4; k.face([v[i], v[j], T], c, g); k.face([v[j], v[i], B], c, g)

def leaf(k, p, a, l, w, up, col, bend=.35):
    """휘는 잎 하나. p에서 방향 a로 길이 l, 위로 up"""
    c, s = math.cos(a), math.sin(a); n = (-s*w/2, c*w/2); x, y, z = p; m = (x+c*l*.5, y+s*l*.5, z+up); e = (x+c*l, y+s*l, z+up*(1-bend))
    A, B, C, D = (x-n[0]*.4, y-n[1]*.4, z), (x+n[0]*.4, y+n[1]*.4, z), (m[0]+n[0], m[1]+n[1], m[2]), (m[0]-n[0], m[1]-n[1], m[2])
    for f in ([A, B, C, D], [D, C, e]): k.face(f, col); k.face(f[::-1], col)

def bush(k, x, y, z, r, C, n=9, m=6, j=.09, leaves=60, L=(.09, .16)):
    """동그랗게 다듬은 나무와 겉의 잎"""
    R = k.r; P = [[(x+q*math.sin(t)*math.cos(b*math.tau/n), y+q*math.sin(t)*math.sin(b*math.tau/n), z-q*math.cos(t)) for b in range(n) for q in (r*(1+R.uniform(-j, j)),)] for t in (a*math.pi/m for a in range(m+1))]
    for a in range(m):
        for b in range(n): c = (b+1) % n; k.face([P[a][b], P[a][c], P[a+1][c]], R.choice(C)); k.face([P[a][b], P[a+1][c], P[a+1][b]], R.choice(C))
    for _ in range(leaves):
        t, b = math.acos(R.uniform(-.8, 1)), R.uniform(0, 6.3); d = Vector((math.sin(t)*math.cos(b), math.sin(t)*math.sin(b), math.cos(t))); p = Vector((x, y, z))+d*r*R.uniform(.96, 1.08); u = d.cross(Vector((0, 0, 1))+d*.1).normalized(); v = d.cross(u); s = R.uniform(*L); q = R.uniform(0, 6.3); e1 = (u*math.cos(q)+v*math.sin(q))*s; e2 = d*s*.5+(v*math.cos(q)-u*math.sin(q))*s*.4; f = [p-e1, p+e1, p+e2]; c = R.choice(C); k.face(f, c); k.face(f[::-1], c)

def planter(kind='box', pot='#5a5f63', w=1.5, d=.7, h=.62):
    """화분: box 회양목, agave 용설란과 꽃, flower 겨울 꽃"""
    k = Kit(4); R = k.r; k.box(0, 0, 0, w*.94, d*.94, .08, '#2c2e30'); k.box(0, 0, .08, w, d, h, pot, tw=1.04, td=1.06); k.box(0, 0, .08+h, w*1.08, d*1.12, .06, pot); k.box(0, 0, .1+h, w*.96, d*.94, .05, '#3a2c20'); z = .15+h
    if kind == 'box': bush(k, 0, 0, z+.36, .44, ['#2f4a2c', '#37552f', '#294226', '#42633a']); [bush(k, s*w*.33, 0, z+.2, .27, ['#2f4a2c', '#37552f', '#42633a'], 7, 5, leaves=30) for s in (-1, 1)]
    if kind == 'agave':
        for x in (-w*.28, w*.28):
            for i in range(17): leaf(k, (x, 0, z), i*2.4, R.uniform(.36, .6), .11, R.uniform(.2, .62), R.choice(['#5f8a6a', '#6f9a78', '#4f7a5c', '#86a884']), .2)
        for i in range(26): x, y = R.uniform(-w*.44, w*.44), R.uniform(-d*.38, d*.38); q = R.uniform(.1, .3); leaf(k, (x, y, z), R.uniform(0, 6.3), .2, .05, q, '#4e7a3e'); spark(k, x, y, z+q+.04, .05, R.choice(['#ffffff', '#f2b8d0', '#e8577a', '#ffd257']), .08)
    if kind == 'flower':
        for i in range(60): x, y = R.uniform(-w*.44, w*.44), R.uniform(-d*.4, d*.4); q = R.uniform(.08, .26); leaf(k, (x, y, z), R.uniform(0, 6.3), .16, .08, q, R.choice(['#3f6a3a', '#4e7a3e', '#355c34'])); spark(k, x, y, z+q+.05, .06, R.choice(['#f4efe6', '#c43a5a', '#e8577a', '#8a4fa0', '#ffcf5a']), .08)
        bush(k, 0, 0, z+.3, .3, ['#2f4a2c', '#37552f'], 7, 5, leaves=30)
    return k

def bird(kind='pigeon'):
    """땅에 앉은 새"""
    k = Kit(); B, H, W, L = ('#7d848c', '#4a5a5c', '#5f666e', '#c4524a') if kind == 'pigeon' else ('#f4f4f0', '#f8f8f4', '#b9c0c6', '#e0702a'); q = 1 if kind == 'pigeon' else 1.45; k = k.at(sc=q)
    P = [(-.17, .13, .012), (-.1, .13, .05), (0, .13, .07), (.08, .15, .055), (.12, .2, .032), (.14, .235, .034), (.17, .24, .02), (.18, .24, .002)]
    for i, ((x0, z0, r0), (x1, z1, r1)) in enumerate(zip(P, P[1:])):
        for j in range(8): a, b = j*math.pi/4, (j+1)*math.pi/4; f = lambda x, z, r, t: (x, r*math.cos(t), z+r*1.05*math.sin(t)); k.face([f(x0, z0, r0, b), f(x0, z0, r0, a), f(x1, z1, r1, a), f(x1, z1, r1, b)], H if i > 3 else B)
    for s in (-1, 1): f = [(-.19, s*.02, .125), (-.02, s*.074, .11), (.07, s*.06, .16), (-.04, s*.06, .185)]; k.face(f[::s], W); k.face(f[::-s], W); k.box(.01, s*.025, 0, .012, .012, .08, L)
    k.box(.19, 0, .232, .035, .014, .014, L if kind != 'pigeon' else '#2a2a2a'); return k

def barrier():
    """행사 때 세우는 쇠 울타리 2.3m"""
    k = Kit(); C = '#aeb6bb'
    k.tube([(-1.1, 0, .12), (-1.1, 0, 1.02), (-1.02, 0, 1.1), (1.02, 0, 1.1), (1.1, 0, 1.02), (1.1, 0, .12)], .02, C, 5); k.box(0, 0, .2, 2.2, .03, .03, C)
    for i in range(17): k.box(-1+i*.125, 0, .2, .016, .016, .9, C, skip='ud')
    for x in (-.8, .8): k.box(x, 0, .0, .05, .62, .04, C); k.box(x, 0, 0, .04, .04, .22, C)
    return k

def bollard(col='#23262a', band='#c9a24a'):
    k = Kit(); k.lathe([(.13, 0), (.13, .12), (.085, .18), (.075, .82), (.1, .86), (.1, .92), (.06, .98), (0, 1.02)], col, n=10); k.lathe([(.082, .7), (.084, .76)], band, n=10); return k

def bin_():
    k = Kit(); k.cyl(0, 0, 0, .27, .1, '#1d2022', n=12); [k.at(rz=i*math.tau/18).box(.27, 0, .1, .025, .06, .78, '#33403a') for i in range(18)]; k.cyl(0, 0, .1, .24, .74, '#16181a', n=12); k.lathe([(.32, .88), (.32, .94), (.2, .98)], '#33403a', n=12); return k

def yacht(L=11, col='#f3f1ea'):
    """돛 내린 요트. 돛대 끝과 갑판에 불"""
    k = Kit(2); st = [(-.5, .13), (-.3, .17), (0, .185), (.25, .14), (.42, .06), (.5, 0)]
    for (a, w), (b, v) in zip(st, st[1:]):
        for s in (-1, 1): f = [(a*L, s*w*L*.7, -.3), (b*L, s*v*L*.7, -.3), (b*L*1.03, s*v*L, 1.15), (a*L*1.03, s*w*L, 1.05)]; k.face(f[::-s], col); f = [(a*L*1.03, s*w*L*1.01, .82), (b*L*1.03, s*v*L*1.01, .9), (b*L*1.03, s*v*L*1.01, 1.0), (a*L*1.03, s*w*L*1.01, .92)]; k.face(f[::-s], '#24476b')
        k.face([(a*L*1.03, -w*L, 1.05), (b*L*1.03, -v*L, 1.15), (b*L*1.03, v*L, 1.15), (a*L*1.03, w*L, 1.05)], '#b58a5c')
    k.face([(-.515*L, -.13*L, 1.05), (-.515*L, .13*L, 1.05), (-.5*L, .09*L, -.3), (-.5*L, -.09*L, -.3)], col); k.box(L*.06, 0, 1.05, L*.36, L*.17, .62, col, tw=.86, td=.8); [k.box(L*.06, s*L*.08, 1.3, L*.27, .04, .2, '#ffd890', .8) for s in (-1, 1)]
    k.cyl(L*.1, 0, 1.6, .07, L*1.15, '#d9dde0', .04, 6); k.beam((L*.1, 0, 2.5), (-L*.4, 0, 2.6), .16, .22, '#e9e6dc'); [k.beam((L*.1, 0, L*1.12), p, .025, .025, '#c4cace') for p in ((L*.51, 0, 1.2), (-L*.5, 0, 1.1), (L*.08, L*.18, 1.1), (L*.08, -L*.18, 1.1))]; k.ball(L*.1, 0, L*1.15+1.7, .13, '#fff2cc', 1, 6, 4)
    for i in range(1, 9): t = i/9; spark(k, L*.1+(L*.41)*t, 0, (L*1.12)*(1-t)+1.2*t, .07, '#ffe0a0'); spark(k, L*.1-(L*.6)*t, 0, (L*1.12)*(1-t)+1.1*t, .07, '#ffe0a0')
    return k

def chalet():
    """연말 장터의 나무 오두막. 앞은 -y"""
    k = Kit(5); R = k.r; W = ['#8a5c38', '#7d5232', '#966642', '#83583a']
    for i in range(15): x = -1.4+i*.2; k.box(x, .95, .1, .19, .08, 2.3, R.choice(W)); k.box(x, -1, .1, .19, .08, .95, R.choice(W))
    for s in (-1, 1):
        for i in range(10): k.box(s*1.46, -.95+i*.21, .1, .08, .2, 2.3, R.choice(W))
    k.box(0, 0, 0, 3.1, 2.2, .12, '#4a3524'); k.box(0, -1.12, 1.03, 3.1, .42, .06, '#b98a58'); k.box(0, .88, 1.0, 2.8, .03, 1.35, '#ffcf8a', .5)
    for z in (1.35, 1.75): k.box(0, .74, z, 2.7, .26, .04, '#6b4528'); [k.box(-1.25+i*.17+R.uniform(-.02, .02), .72, z+.04, .12, .12, R.uniform(.12, .28), R.choice(['#c8352f', '#e2b13c', '#efe4cc', '#2f6f58', '#d97a3a', '#b04a6a']), .35) for i in range(16)]
    for i in range(11): x = -1.3+i*.26; k.box(x, -1.12, 1.09, .2, .26, R.uniform(.06, .2), R.choice(['#c8352f', '#e2b13c', '#efe4cc', '#8a4a2a', '#d97a3a', '#3c7d64']), .22)
    for s in (-1, 1): k.box(s*1.46, -1.0, 1, .1, .1, 1.5, '#6b4528'); f = [(-1.85, s*1.55, 2.28), (1.85, s*1.55, 2.28), (1.85, 0, 3.15), (-1.85, 0, 3.15)]; k.face(f[::-s], '#5c4232'); k.face([(x, y, z-.05) for x, y, z in f][::s], '#7a5638', .1); g = [(-1.87, s*1.57, 2.34), (1.87, s*1.57, 2.34), (1.87, s*.0, 3.21), (-1.87, s*.0, 3.21)]; k.face(g[::-s], '#e9eef2')
    for s in (-1, 1): f = [(s*1.46, -1, 2.3), (s*1.46, 1, 2.3), (s*1.46, 0, 3.05)]; k.face(f[::s], '#8a5c38')
    for i in range(19): x = -1.8+i*.2; spark(k, x, -1.6, 2.24-.05*abs(math.sin(i*1.05)), .045, ['#ffd98a', '#ff8a6a', '#ffe9b0', '#a8e0b0'][i % 4])
    for i in range(26): t = i/25; bushx = -1.8+3.6*t; spark(k, bushx, -1.585, 2.31, .07, R.choice(['#2f5a36', '#3b6a3e']), 0)
    k.box(0, -1.5, 2.45, 1.7, .06, .36, '#7a1f22', .3); return k

def garland(L=28, sag=1.6, n=34, col='#ffdca0', star=((0, 1.0), (-.22, .7), (.22, .7))):
    """길을 가로지르는 전구 줄. 가운데에 별"""
    k = Kit(3); z = lambda t: -sag*4*t*(1-t); P = [(0, -L/2+L*i/16, z(i/16)) for i in range(17)]; k.tube(P, .018, '#2a2c30', 3)
    for i in range(1, n): t = i/n; spark(k, 0, -L/2+L*t, z(t)-.1, .075, col)
    if star:
        for s, q in star:
            s *= L; t = (s+L/2)/L; c = z(t)-q*.95; pts = [((q if i % 2 == 0 else q*.4)*math.sin(i*math.pi/5), (q if i % 2 == 0 else q*.4)*math.cos(i*math.pi/5)) for i in range(10)]
            for a, b in zip(pts, pts[1:]+pts[:1]): k.beam((0, s+a[0], c+a[1]), (0, s+b[0], c+b[1]), .07, .07, '#fff0c8', 1)
    return k
