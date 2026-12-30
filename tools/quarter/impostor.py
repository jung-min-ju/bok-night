"""가까운 나무 모양을 Blender로 찍어 먼 나무용 그림 두 장(색, 밤 불빛)을 만든다. python impostor.py 도시 이름..."""
import bpy, sys, os, json, importlib, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
def shoot(city, name, fn, px=(192, 384)):
    from PIL import Image
    k = fn(); bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; V, F, C, E = [], [], [], []
    for P, c, g, N in k.f: F.append(list(range(len(V), len(V)+len(P)))); V += P; C += [(*c, 1)]*len(P); E += [(g, g, g, 1)]*len(P)
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F)
    for n, d in (('C', C), ('E', E)): me.color_attributes.new(n, 'FLOAT_COLOR', 'CORNER').data.foreach_set('color', [v for q in d for v in q])
    m = bpy.data.materials.new('m'); m.use_nodes = True; T = m.node_tree; p = next(q for q in T.nodes if q.type == 'BSDF_PRINCIPLED'); p.inputs['Roughness'].default_value = 1; p.inputs['Specular IOR Level'].default_value = 0
    a = T.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'C'; b = T.nodes.new('ShaderNodeVertexColor'); b.layer_name = 'E'; T.links.new(a.outputs[0], p.inputs['Base Color']); T.links.new(a.outputs[0], p.inputs['Emission Color']); x = T.nodes.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = 1; T.links.new(b.outputs[0], x.inputs[0]); T.links.new(x.outputs[0], p.inputs['Emission Strength']); me.materials.append(m); S.collection.objects.link(bpy.data.objects.new('m', me))
    w = max(max(abs(v.x), abs(v.y)) for v in V)*2.04; h = max(v.z for v in V)*1.01; cd = bpy.data.cameras.new('c'); cd.type = 'ORTHO'; cam = bpy.data.objects.new('c', cd); cam.location = (0, -60, h/2); cam.rotation_euler = (math.pi/2, 0, 0); S.collection.objects.link(cam); S.camera = cam
    q = 512/max(w, h); S.render.resolution_x, S.render.resolution_y = max(8, round(w*q)), round(h*q); cd.ortho_scale = max(w, h); l = bpy.data.lights.new('s', 'SUN'); l.energy = 1.6; l.angle = .6; o = bpy.data.objects.new('s', l); o.rotation_euler = (.7, 0, -.5); S.collection.objects.link(o)
    W = bpy.data.worlds.new('w'); W.use_nodes = True; bg = next(n for n in W.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = .75; S.world = W; S.render.engine = 'CYCLES'; S.cycles.device = 'CPU'; S.cycles.samples = 32; S.render.film_transparent = True; S.view_settings.view_transform = 'Standard'; S.render.image_settings.color_mode = 'RGBA'; x.inputs[1].default_value = 0
    r = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/assets', city); t = f'/tmp/imp{os.getpid()}.png'
    def shot(f, lossy, rgb):
        S.render.filepath = t; bpy.ops.render.render(write_still=True); im = Image.open(t).convert('RGBA').resize(px, Image.LANCZOS)
        if rgb: im = Image.alpha_composite(Image.new('RGBA', px, (0, 0, 0, 255)), im).convert('RGB')
        else:   # 투명한 가장자리에 검은 테가 생기지 않게 평균색을 깔아 둔다
            import numpy as np; A = np.asarray(im).astype(float); k = A[..., 3:]/255; m = (A[..., :3]*k).sum((0, 1))/k.sum(); A[..., :3] = np.where(k > .05, A[..., :3], m); im = Image.fromarray(A.astype('uint8'))
        im.save(f, quality=lossy, method=6, exact=True); print(f, os.path.getsize(f)//1024, 'KB')
    shot(f'{r}/imp-{name}.webp', 70, 0); bg.inputs[1].default_value = 0; l.energy = 0; x.inputs[1].default_value = 1; shot(f'{r}/imp-{name}-lit.webp', 60, 1)
    i = r+'/info.json'; I = json.load(open(i)); I.setdefault('imps', {})[name] = dict(w=round(w, 2), h=round(h, 2)); json.dump(I, open(i, 'w'), separators=(',', ':'))
if __name__ == '__main__':
    M = importlib.import_module(sys.argv[1])
    for n in sys.argv[2:]: shoot(sys.argv[1], n, getattr(M, 'imp_'+n, None) or getattr(M, n))
