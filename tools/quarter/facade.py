"""외벽 한 벌을 Blender로 세우고 정면에서 구워 그림 두 장(색, 밤 불빛)으로 만든다.
python facade.py 도시 [외벽...]   벽면 y=0, 튀어나온 쪽이 -y. 가로로 이어 붙는다."""
import bpy, sys, os, json, random, math, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import hexc

class Facade:
    def __init__(s, n, bay, rows, seed=3): s.n, s.bay, s.rows, s.seed, s.boxes, s.txt = n, bay, rows, seed, [], []; s.W = n*bay; s.H = sum(r['h'] for r in rows)
    def b(s, x0, x1, z0, z1, y0, y1, col, em=0): s.boxes.append((x0, x1, z0, z1, y0, y1, col, em))
    def wall(s, x0, x1, z0, z1, holes, col, y0=0, y1=.5):
        """구멍 (a,b,c,d)을 뺀 벽. 구멍은 겹치지 않아야 한다"""
        xs = sorted({x0, x1, *[v for h in holes for v in h[:2]]})
        for a, b in zip(xs, xs[1:]):
            H = sorted(h[2:4] for h in holes if h[0] < (a+b)/2 < h[1]); z = z0
            for c, d in H:
                if c > z: s.b(a, b, z, c, y0, y1, col)
                z = d
            if z < z1: s.b(a, b, z, z1, y0, y1, col)
    def pane(s, a, b, c, d, r, y=.3, on=.45, frame='#e8e2d4', mull=1, trans=1, cur=.5, glass=('#24313b', '#3a4c58', '#4d626e'), warm=('#ffc98a', '#ffdba8', '#ffe9c8', '#dfe9ff'), fw=.06):
        """유리창과 살, 커튼"""
        L = r.random() < on; g = r.choice(glass); e = r.choice(warm); s.b(a, b, c, d, y, y+.05, e if L else g, (.35+.65*r.random()) if L else 0); s.boxes[-1] += (g,)
        if r.random() < cur:
            w = (b-a)*r.uniform(.12, .3)
            for q in ((a, a+w), (b-w, b)): s.b(*q, c, d, y-.03, y-.01, '#cfc3ae' if not L else '#e6c9a0', .16 if L else 0)
        for i in range(mull+2): x = a+(b-a)*i/(mull+1); s.b(x-fw/2, x+fw/2, c, d, y-.08, y, frame)
        for i in range(trans+2): z = c+(d-c)*(i/(trans+1) if trans != 1 else (0, .72, 1)[i]); s.b(a, b, z-fw/2, z+fw/2, y-.08, y, frame)
    def text(s, x, z, t, size, col, em=0, y=-.2): s.txt.append((x, z, t, size, col, em, y))

def bake(f, out, px=1024, spp=24, sun=1.0, flood=()):
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; mats = {}
    def mat(col, em, off):
        k = (col, round(em, 2), off)
        if k not in mats:
            m = bpy.data.materials.new('m'); m.use_nodes = True; p = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Base Color'].default_value = (*hexc(col), 1); p.inputs['Roughness'].default_value = .85; p.inputs['Specular IOR Level'].default_value = .1
            p.inputs['Emission Color'].default_value = (*hexc(col), 1); p.inputs['Emission Strength'].default_value = 0; mats[k] = (m, p, em, off)
        return mats[k][0]
    G = {}
    for q in f.boxes:
        for sh in (-1, 0, 1):
            x0, x1 = q[0]+sh*f.W, q[1]+sh*f.W
            if x1 < -2 or x0 > f.W+2: continue
            G.setdefault((q[6], round(q[7], 2), q[8] if len(q) > 8 else None), []).append((x0, x1, *q[2:6]))
    for k, L in G.items():
        V, F = [], []
        for x0, x1, z0, z1, y0, y1 in L:
            n = len(V); V += [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; F += [[n+i for i in t] for t in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
        me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.materials.append(mat(*k)); S.collection.objects.link(bpy.data.objects.new('b', me))
    for x, z, t, size, col, em, y in f.txt:
        c = bpy.data.curves.new('t', 'FONT'); c.body = t; c.size = size; c.extrude = .02; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.materials.append(mat(col, em, None)); o = bpy.data.objects.new('t', c); o.location = (x, y, z); o.rotation_euler = (math.pi/2, 0, 0); S.collection.objects.link(o)
    cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('c', cd); cam.location = (f.W/2, -30, f.H/2); cam.rotation_euler = (math.pi/2, 0, 0); S.collection.objects.link(cam); S.camera = cam
    k = px/max(f.W, f.H); S.render.resolution_x, S.render.resolution_y = round(f.W*k), round(f.H*k); cd.ortho_scale = max(f.W, f.H)
    ld = bpy.data.lights.new('s', 'SUN'); ld.energy = 1.5*sun; ld.angle = .5; so = bpy.data.objects.new('s', ld); so.rotation_euler = (math.radians(48), 0, math.radians(-22)); S.collection.objects.link(so)
    w = bpy.data.worlds.new('w'); w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); S.world = w
    S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = spp; S.cycles.use_denoising = True; S.cycles.max_bounces = 3; S.view_settings.view_transform = 'Standard'; S.render.image_settings.file_format = 'PNG'
    from PIL import Image
    def shot(p, w_, h_):
        S.render.filepath = f'/tmp/bake{os.getpid()}.png'; bpy.ops.render.render(write_still=True); im = Image.open(f'/tmp/bake{os.getpid()}.png').convert('RGB').resize((w_, h_), Image.LANCZOS); im.save(p, quality=78, method=6); return im
    for m, p, em, off in mats.values():
        if off: p.inputs['Base Color'].default_value = (*hexc(off), 1)
    bg.inputs[1].default_value = .62; a = shot(out+'.webp', 1024, 1024)
    ld.energy = 0; bg.inputs[1].default_value = .0; S.render.resolution_percentage = 60
    for m, p, em, off in mats.values():
        if em: p.inputs['Emission Strength'].default_value = em; p.inputs['Base Color'].default_value = (0, 0, 0, 1)
    for x, z, e, c in flood:  # 벽을 비추는 조명
        for sh in (-1, 0, 1):
            l = bpy.data.lights.new('f', 'SPOT'); l.energy = e; l.color = hexc(c); l.spot_size = 1.7; l.spot_blend = 1; l.shadow_soft_size = .2; o = bpy.data.objects.new('f', l); o.location = (x+sh*f.W, -1.1, z); o.rotation_euler = (math.radians(155), 0, 0); S.collection.objects.link(o)
    b = shot(out+'-lit.webp', 512, 512); print(out, os.path.getsize(out+'.webp')//1024, os.path.getsize(out+'-lit.webp')//1024, 'KB'); return a, b

if __name__ == '__main__':
    city = sys.argv[1]; mod = importlib.import_module(city); root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/assets', city); os.makedirs(root, exist_ok=True); info = os.path.join(root, 'info.json')
    I = json.load(open(info)) if os.path.exists(info) else {'walls': {}}
    for n, fn in mod.WALLS.items():
        if sys.argv[2:] and n not in sys.argv[2:]: continue
        f, meta = fn(); flood = meta.pop('flood', ()); bake(f, os.path.join(root, n), flood=flood, sun=meta.pop('sun', 1)); I['walls'][n] = dict(n=f.n, bay=f.bay, rows=[dict(h=r['h'], k=r['k']) for r in f.rows], **{k: ([round(v, 3) for v in hexc(x)] if k in ('roof', 'ledge') else [[round(v, 3) for v in hexc(t)] for t in x] if k == 'tints' else [dict(q, **({'c': [round(v, 3) for v in hexc(q['c'])]} if 'c' in q else {})) for q in x] if k == 'ledges' else x) for k, x in meta.items()})
    I['walls'] = {k: v for k, v in I['walls'].items() if k in mod.WALLS}; json.dump(I, open(info, 'w'), separators=(',', ':'))
