# 작은 모델링 도구: 꼭짓점마다 색(sRGB)과 무늬 좌표를 갖는 한 덩어리를 만든다
import bpy,math,struct,json,sys
from mathutils import Vector as V,Matrix
import numpy as np
def rgb(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16)/255 for i in(0,2,4))
def lin(c):return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)
class M:
    """좌표: x 오른쪽, y 위, z 앞(three.js와 같음). 면은 바깥에서 볼 때 반시계"""
    def __init__(s):s.v=[];s.f=[];s.c=[];s.uv=[];s.sm=[]
    def face(s,pts,col,uv=None,smooth=0):
        k=len(s.v);s.v+=[tuple(p) for p in pts];s.f.append(tuple(range(k,k+len(pts))));s.c+=[rgb(col) if isinstance(col,str) else col]*len(pts);s.uv+=uv or[(-1,-1)]*len(pts);s.sm.append(smooth)
    def grid(s,rows,col,uv=None,smooth=1,closed=False):
        """rows: 같은 길이 점 목록들. 꼭짓점을 함께 쓴다"""
        n=len(rows[0]);k=len(s.v);c=rgb(col) if isinstance(col,str) else None
        for i,r in enumerate(rows):
            for j,p in enumerate(r):
                s.v.append(tuple(p));s.c.append(c or(rgb(col[i]) if isinstance(col[i],str) else col[i]));s.uv.append(uv(i,j) if uv else(-1,-1))
        for i in range(len(rows)-1):
            for j in range(n if closed else n-1):
                a=k+i*n+j;b=k+i*n+(j+1)%n;s.f.append((a,b,b+n,a+n));s.sm.append(smooth)
    def box(s,x0,x1,y0,y1,z0,z1,col,skip='',uvf=None,seg=1,cuts=None):
        """cuts: 긴 쪽을 나눠 빛을 더 곱게 굽는다"""
        F={'f':[(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],'b':[(x1,y0,z0),(x0,y0,z0),(x0,y1,z0),(x1,y1,z0)],'r':[(x1,y0,z1),(x1,y0,z0),(x1,y1,z0),(x1,y1,z1)],'l':[(x0,y0,z0),(x0,y0,z1),(x0,y1,z1),(x0,y1,z0)],'t':[(x0,y1,z1),(x1,y1,z1),(x1,y1,z0),(x0,y1,z0)],'u':[(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)]}
        for k,p in F.items():
            if k in skip:continue
            u=uvf(k) if uvf else None
            if seg==1:s.face(p,col,u);continue
            a,b,c,d=map(V,p);w=(b-a).length;h=(d-a).length;nu=max(1,round(w/seg));nv=max(1,round(h/seg))
            q=lambda i,j:a.lerp(b,i/nu).lerp(d.lerp(c,i/nu),j/nv)
            s.grid([[q(i,j) for i in range(nu+1)] for j in range(nv+1)],col,(lambda j,i:(u[0][0]+(u[1][0]-u[0][0])*i/nu,u[0][1]+(u[3][1]-u[0][1])*j/nv)) if u else None,0)
    def lathe(s,prof,cx,cz,n,cols,smooth=1,uv=None,cap=True,sx=1,sz=1):
        rows=[[(cx+r*math.cos(-j/n*6.28318)*sx,y,cz+r*math.sin(-j/n*6.28318)*sz) for j in range(n+(1 if uv else 0))] for r,y in prof]
        cl=cols if isinstance(cols,list) else[cols]*len(prof)
        s.grid(rows,cl,uv and(lambda i,j:uv(i,j/n)),smooth,closed=not uv)
        if cap and prof[-1][0]>.01:s.face([(cx+prof[-1][0]*math.cos(-j/n*6.28318)*sx,prof[-1][1],cz+prof[-1][0]*math.sin(-j/n*6.28318)*sz) for j in range(n)],cl[-1])
    def tube(s,a,b,r,n,col,cap=1,r2=None,smooth=1):
        a,b=V(a),V(b);d=(b-a).normalized();u=d.cross(V((0,1,0)) if abs(d.y)<.9 else V((1,0,0))).normalized();w=d.cross(u);r2=r if r2 is None else r2
        R=[[p+(u*math.cos(j/n*6.28318)+w*math.sin(j/n*6.28318))*q for j in range(n)] for p,q in((a,r),(b,r2))];s.grid(R,col,None,smooth,True)
        if cap:s.face(R[1],col);s.face(R[0][::-1],col)
    def beam(s,a,b,w,h,col,capcol=None,endonly=False,uv=None):
        """a에서 b로 가는 각재. y가 위"""
        a,b=V(a),V(b);d=(b-a).normalized();r=d.cross(V((0,1,0))).normalized()*w/2;u=r.cross(d).normalized()*h/2
        A=[a-r-u,a+r-u,a+r+u,a-r+u];B=[p+(b-a) for p in A]
        for i in range(4):
            j=(i+1)%4;s.face([A[i],B[i],B[j],A[j]][::-1] if 0 else[A[j],B[j],B[i],A[i]],col,uv and uv(i))
        s.face(B,capcol or col)
        if not endonly:s.face(A[::-1],capcol or col)
    def extrude(s,poly,o,ux,uy,t,col,edge=None,uv=None):
        """poly(2D)를 o+ux*x+uy*y 평면에 놓고 두께 t로"""
        o,ux,uy=V(o),V(ux),V(uy);n=ux.cross(uy).normalized()*t/2
        P=[o+ux*x+uy*y for x,y in poly];s.face([p+n for p in P],col,uv and[uv(x,y) for x,y in poly]);s.face([p-n for p in P][::-1],col,uv and[uv(x,y) for x,y in poly][::-1])
        for i in range(len(P)):
            a,b=P[i],P[(i+1)%len(P)];s.face([a-n,b-n,b+n,a+n],edge or col)
    def add(s,o,mat):
        k=len(s.v);s.v+=[tuple(mat@V(p)) for p in o.v];s.f+=[tuple(i+k for i in(f if mat.determinant()>0 else f[::-1])) for f in o.f];s.c+=o.c;s.uv+=o.uv;s.sm+=o.sm
    def obj(s,name,image=None):
        me=bpy.data.meshes.new(name);me.from_pydata([(x,-z,y) for x,y,z in s.v],[],s.f);me.update()
        me.polygons.foreach_set('use_smooth',[bool(x) for x in s.sm])
        a=me.color_attributes.new('alb','FLOAT_COLOR','POINT');a.data.foreach_set('color',np.array([(*lin(c),1) for c in s.c],'f').ravel())
        u=me.uv_layers.new(name='uv');li=np.empty(len(me.loops),'i');me.loops.foreach_get('vertex_index',li);u.data.foreach_set('uv',np.array(s.uv,'f')[li].ravel())
        o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
        m=bpy.data.materials.new(name);m.use_nodes=True;T=m.node_tree;b=T.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.75;c=T.nodes.new('ShaderNodeVertexColor');c.layer_name='alb';out=c.outputs['Color']
        if image:
            t=T.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(image,check_existing=True);uvn=T.nodes.new('ShaderNodeUVMap');uvn.uv_map='uv';T.links.new(uvn.outputs[0],t.inputs[0])
            x=T.nodes.new('ShaderNodeSeparateXYZ');T.links.new(uvn.outputs[0],x.inputs[0]);g=T.nodes.new('ShaderNodeMath');g.operation='GREATER_THAN';g.inputs[1].default_value=-.5;T.links.new(x.outputs[0],g.inputs[0])
            mx=T.nodes.new('ShaderNodeMix');mx.data_type='RGBA';T.links.new(g.outputs[0],mx.inputs[0]);w=[i for i in mx.inputs if i.type=='RGBA'];w[0].default_value=(1,1,1,1);T.links.new(t.outputs[0],w[1])
            ml=T.nodes.new('ShaderNodeMix');ml.data_type='RGBA';ml.blend_type='MULTIPLY';ml.inputs[0].default_value=1;q=[i for i in ml.inputs if i.type=='RGBA'];T.links.new(out,q[0]);T.links.new([o for o in mx.outputs if o.type=='RGBA'][0],q[1]);out=[o for o in ml.outputs if o.type=='RGBA'][0]
        T.links.new(out,b.inputs['Base Color']);me.materials.append(m);return o
def cycles(samples):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=False;s.render.threads_mode='AUTO';return s
def bake(o,kind,name,samples=48):
    s=cycles(samples);me=o.data;a=me.color_attributes.new(name,'FLOAT_COLOR','POINT');me.color_attributes.active_color=a;bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;s.render.bake.target='VERTEX_COLORS'
    if kind=='AO':bpy.ops.object.bake(type='AO')
    else:s.render.bake.use_pass_color=False;s.render.bake.use_pass_direct=True;s.render.bake.use_pass_indirect=True;bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'})
    r=np.empty(len(me.vertices)*4,'f');me.color_attributes[name].data.foreach_get('color',r);return r.reshape(-1,4)[:,:3]
def clear():
    bpy.ops.wm.read_factory_settings(use_empty=True);w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;return w
def light(kind,loc,to,power,col,size=1,size_y=None,spot=60,blend=.6):
    d=bpy.data.lights.new('l',kind);d.energy=power;d.color=lin(rgb(col));o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);p=V((loc[0],-loc[2],loc[1]));q=V((to[0],-to[2],to[1]));o.location=p;o.rotation_euler=(q-p).to_track_quat('-Z','Y').to_euler()
    if kind=='AREA':
        d.size=size
        if size_y:d.shape='RECTANGLE';d.size_y=size_y
    if kind=='SPOT':d.spot_size=math.radians(spot);d.spot_blend=blend;d.shadow_soft_size=size
    return o
def render(path,eye,to,w=1280,h=800,lens=35,samples=48):
    s=cycles(samples);s.cycles.use_denoising=True;c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);p=V((eye[0],-eye[2],eye[1]));q=V((to[0],-to[2],to[1]));o.location=p;o.rotation_euler=(q-p).to_track_quat('-Z','Y').to_euler();s.camera=o;s.render.resolution_x=w;s.render.resolution_y=h;s.render.filepath=path;s.view_settings.view_transform='AgX';bpy.ops.render.render(write_still=True)
def pack(o,ao,night,path,exp=1.0):
    """[u32 헤더 길이][json][위치 i16x3+pad][법선 i8x3+pad][무늬 u16x2][색 u8x3+ao][밤 u8x4][삼각형 u16/u32]"""
    me=o.data;me.calc_loop_triangles();nv=len(me.vertices);nl=len(me.loops);co=np.empty(nv*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3);li=np.empty(nl,'i');me.loops.foreach_get('vertex_index',li)
    no=np.empty(nl*3,'f');me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);uv=np.empty(nl*2,'f');me.uv_layers['uv'].data.foreach_get('uv',uv);uv=uv.reshape(-1,2);al=np.empty(nv*4,'f');me.color_attributes['alb'].data.foreach_get('color',al);al=al.reshape(-1,4)[:,:3]
    P=co[li][:,[0,2,1]]*[1,1,-1];Nn=no[:,[0,2,1]]*[1,1,-1];s=np.abs(P).max()/32767
    srgb=lambda x:np.where(x<=.0031308,x*12.92,1.055*np.power(np.maximum(x,1e-9),1/2.4)-.055)
    q=np.zeros((nl,20),'u1');q[:,0:6]=np.ascontiguousarray(np.round(P/s).astype('<i2')).view('u1').reshape(-1,6);q[:,6:9]=np.ascontiguousarray(np.round(Nn*127).astype('i1')).view('u1');q[:,9]=np.clip(ao[li].mean(1)*255,0,255)
    U=np.where(uv<-.5,65535,np.clip(uv,0,1)*65000).astype('<u2');q[:,10:14]=np.ascontiguousarray(U).view('u1').reshape(-1,4);q[:,14:17]=np.clip(srgb(al[li])*255+.5,0,255);nn=night[li]*exp;q[:,17:20]=np.clip(srgb(nn/(1+nn))*255+.5,0,255)
    u,inv=np.unique(q,axis=0,return_inverse=True);inv=inv.ravel()
    lt=np.empty(len(me.loop_triangles)*3,'i');me.loop_triangles.foreach_get('loops',lt);T=inv[lt].reshape(-1,3);T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    # 처음 쓰이는 순서로 다시 번호를 매겨 압축이 잘 되게 한다
    fl=T.ravel();_,first=np.unique(fl,return_index=True);order=fl[np.sort(first)];mp=np.empty(len(u),'i');mp[order]=np.arange(len(order));u=u[order];T=mp[T];big=len(u)>65535
    # 속성별로 모아 쓴다
    body=b''.join([np.hstack([u[:,0:6],np.zeros((len(u),2),'u1')]).tobytes(),np.hstack([u[:,6:9],u[:,9:10]]).tobytes(),u[:,10:14].tobytes(),np.hstack([u[:,14:17],np.zeros((len(u),1),'u1')]).tobytes(),np.hstack([u[:,17:20],np.zeros((len(u),1),'u1')]).tobytes(),T.astype('<u4' if big else '<u2').tobytes()])
    h=json.dumps({'v':len(u),'t':len(T),'s':float(s),'big':big}).encode();h+=b' '*(-len(h)%4);open(path,'wb').write(struct.pack('<I',len(h))+h+body);print(path,'verts',len(u),'tris',len(T),'bytes',4+len(h)+len(body))
