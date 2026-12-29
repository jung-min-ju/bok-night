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
