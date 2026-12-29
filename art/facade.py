import sys;sys.path.insert(0,'/root/bl')
from kit import *
import random
kind=sys.argv[-2];night=sys.argv[-1]=='night';NM=['stone','glass','ribbon','brick','paris','shop'];random.seed(20+NM.index(kind))
w=clear();sc=bpy.context.scene
CW,FH=3.0,3.4;N=8;LX=CW*N;LY=FH*N
if kind=='shop':CW,FH=6.0,4.2;LX,LY=48,4.2
def mat(name,col,rough=.7,metal=0,emit=0,noise=0,trans=False,spec=.5,bump=0,scale=3):
    m=bpy.data.materials.new(name);m.use_nodes=True;T=m.node_tree;b=T.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*lin(rgb(col)),1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit:b.inputs['Emission Color'].default_value=(*lin(rgb(col)),1);b.inputs['Emission Strength'].default_value=emit
    if noise:
        n=T.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=6;tc=T.nodes.new('ShaderNodeNewGeometry');T.links.new(tc.outputs['Position'],n.inputs['Vector']);r=T.nodes.new('ShaderNodeMapRange');T.links.new(n.outputs[0],r.inputs[0]);r.inputs[1].default_value=.3;r.inputs[2].default_value=.7;r.inputs[3].default_value=1-noise;r.inputs[4].default_value=1+noise*.4
        v=T.nodes.new('ShaderNodeVectorMath');v.operation='SCALE';v.inputs[0].default_value=lin(rgb(col));T.links.new(r.outputs[0],v.inputs['Scale']);T.links.new(v.outputs[0],b.inputs['Base Color'])
    if trans:
        for n in list(T.nodes):
            if n.type!='OUTPUT_MATERIAL':T.nodes.remove(n)
        o=T.nodes['Material Output'];g=T.nodes.new('ShaderNodeBsdfGlossy');g.inputs['Roughness'].default_value=.03;t=T.nodes.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(*lin(rgb(col)),1);x=T.nodes.new('ShaderNodeMixShader');x.inputs[0].default_value=spec;T.links.new(t.outputs[0],x.inputs[1]);T.links.new(g.outputs[0],x.inputs[2]);T.links.new(x.outputs[0],o.inputs[0])
    return m
V0,F0_,FM=[],[],[];MS=[]
def box(x0,x1,y0,y1,z0,z1,m,skip=''):
    if m not in MS:MS.append(m)
    k=len(V0);V0.extend([(x,-z,y) for x,y,z in((x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1))])
    for n,f in(('b',(1,0,3,2)),('f',(4,5,6,7)),('l',(0,4,7,3)),('r',(5,1,2,6)),('t',(7,6,2,3)),('u',(0,1,5,4))):
        if n not in skip:F0_.append(tuple(k+i for i in f));FM.append(MS.index(m))
R=random.random;U=random.uniform
WALL={'stone':mat('w','#dcd8cf',.8,noise=.14,scale=1.2),'glass':mat('w','#b9c2c8',.4,.3),'ribbon':mat('w','#e2e2de',.45,.1,noise=.06,scale=.8),'brick':mat('w','#d9cfc6',.85,noise=.1),'paris':mat('w','#ece5d6',.85,noise=.12,scale=1.5),'shop':mat('w','#cfcac0',.8,noise=.12)}[kind]
JO=mat('j','#8d8a84');FRD=mat('fd','#33383d',.4,.6);FRL=mat('fl','#d5d8d8',.4,.3);SILL=mat('s','#bdb9b0',.8);IRON=mat('i','#23262a',.5,.7)
GL=mat('g','#c2d2d4' if kind!='glass' else '#7fa0ae',trans=True,spec=.2 if kind!='glass' else .42)
IN=[mat('in%d'%i,c,.9) for i,c in enumerate(['#d8cfbf','#c4c9c9','#b9a98f','#e3dccd'])];FLO=mat('fo','#7c6a58');DARK=mat('da','#4a4f55')
BL=[mat('b%d'%i,c,.8) for i,c in enumerate(['#e6e2d8','#cfd4d4','#c9b99c','#9fb0b5','#d9cdb8'])]
OBJ=[mat('o%d'%i,c,.7) for i,c in enumerate(['#6b4a36','#37474f','#8c3f35','#3f6b55','#c9a24c','#ddd8cc','#4b4f6b'])]
LON=[mat('ln%d'%i,c,emit=e if night else 1.2) for i,(c,e) in enumerate([('#ffd9a0',9),('#fff0d6',10),('#eaf2ff',9),('#ffc27a',7)])];LOFF=mat('lo','#cfcfca')
def room(x0,x1,y0,y1,z1,on,deep=2.2,busy=.6):
    z0=z1-deep;a=random.choice(IN)
    box(x0,x1,y0,y1,z0-.05,z0,a,'blrtu');box(x0-.02,x0,y0,y1,z0,z1,a,'lbftu');box(x1,x1+.02,y0,y1,z0,z1,a,'rbftu');box(x0,x1,y1,y1+.02,z0,z1,IN[3],'tbflr');box(x0,x1,y0-.02,y0,z0,z1,FLO,'ubflr')
    L=random.choice(LON) if on else LOFF
    for q in(.3,.7):
        c=x0+(x1-x0)*q;box(c-.28,c+.28,y1-.06,y1-.02,z0+.6,z0+1.3,L,'t')
    if R()<busy:
        c=U(x0+.3,x1-.5);box(c-.3,c+.35,y0,y0+U(.5,1.5),z0+.05,z0+.45,random.choice(OBJ))
    if R()<busy:
        c=U(x0+.3,x1-.3);box(c-.22,c+.22,y1-U(1.2,1.7),y1-.6,z0,z0+.03,random.choice(OBJ))
def shade(x0,x1,y0,y1,z):
    r=R();b=random.choice(BL)
    if r<.42:
        h=(y1-y0)*random.choice([.2,.35,.5,.75,1]);k=int(h/.07)
        for i in range(k):box(x0,x1,y1-.07*i-.05,y1-.07*i,z-.02,z,b,'b')
    elif r<.62:
        wd=(x1-x0)*U(.14,.3)
        for a in(x0,x1-wd):
            for i in range(5):box(a+wd*i/5,a+wd*(i+.72)/5,y0,y1,z-.03,z-.01+.012*(i%2),b)
def win(x0,x1,y0,y1,z,fr,rec=.2,mull=1,trans_=None,on=None,fw=.05):
    on=R()<.36 if on is None else on
    room(x0,x1,y0,y1,z-rec-.04,on);shade(x0,x1,y0,y1,z-rec-.06);box(x0,x1,y0,y1,z-rec-.012,z-rec,GL,'blrtu')
    for a in(x0,x1-fw):box(a,a+fw,y0,y1,z-rec-.03,z-rec+.05,fr)
    for a in(y0,y1-fw):box(x0,x1,a,a+fw,z-rec-.03,z-rec+.05,fr)
    for i in range(1,mull+1):c=x0+(x1-x0)*i/(mull+1);box(c-fw/2,c+fw/2,y0,y1,z-rec-.03,z-rec+.04,fr)
    if trans_:c=y0+(y1-y0)*trans_;box(x0,x1,c-fw/2,c+fw/2,z-rec-.03,z-rec+.04,fr)
def wallhole(X0,X1,Y0,Y1,x0,x1,y0,y1,m,t=.35):
    box(X0,x0,Y0,Y1,-t,0,m);box(x1,X1,Y0,Y1,-t,0,m);box(x0,x1,Y0,y0,-t,0,m);box(x0,x1,y1,Y1,-t,0,m)
def cell(i,j):
    X0,Y0=i*CW,j*FH;X1,Y1=X0+CW,Y0+FH
    if kind=='stone':
        a,b,c,d=X0+.72,X1-.72,Y0+.95,Y0+2.95;wallhole(X0,X1,Y0,Y1,a,b,c,d,WALL);win(a,b,c,d,0,FRD,.24,1,.72);box(a-.08,b+.08,c-.09,c,-.1,.07,SILL)
        for y in(Y0+.0,Y0+.95,Y0+1.95,Y0+2.95):box(X0,a,y-.012,y+.012,-.01,.004,JO);box(b,X1,y-.012,y+.012,-.01,.004,JO)
        for x in(X0,X0+.72,X1-.72):box(x-.012,x+.012,Y0,Y0+.95,-.01,.004,JO)
    elif kind=='glass':
        box(X0,X1,Y0,Y0+.75,-.1,-.03,mat_sp);win(X0+.02,X1-.02,Y0+.75,Y1-.05,0,FRD,.02,1,None,fw=.045);box(X0,X1,Y1-.07,Y1+.03,-.1,.07,FRL)
        for x in(X0,X0+1.5):box(x-.035,x+.035,Y0,Y1,-.05,.12,FRL)
    elif kind=='ribbon':
        box(X0,X1,Y0,Y0+1.05,-.35,0,WALL);box(X0,X1,Y1-.42,Y1,-.35,0,WALL);win(X0+.0,X1-.0,Y0+1.05,Y1-.42,0,FRD,.14,2 if i%2 else 1,.3 if (i*3+j)%4==0 else None,fw=.05);box(X0,X1,Y0+1.0,Y0+1.06,-.02,.08,FRL)
        for x in(X0,X0+1.5):box(x-.01,x+.01,Y0,Y0+1.0,-.01,.004,JO);box(x-.01,x+.01,Y1-.42,Y1,-.01,.004,JO)
        if R()<.16:
            x=X0+U(.3,1.6);box(x,x+.85,Y0+.18,Y0+.82,.02,.36,FRL);box(x+.1,x+.6,Y0+.26,Y0+.74,.36,.37,FRD)
    elif kind=='brick':
        a,b,c,d=X0+.55,X1-.65,Y0+.95,Y0+2.65;wallhole(X0,X1,Y0,Y1,a,b,c,d,BR);win(a,b,c,d,0,FRL,.16,1,None);box(a-.1,b+.1,c-.12,c,-.1,.08,SILL);box(a-.1,b+.1,d,d+.2,-.1,.03,SILL)
        if R()<.2:
            x=X0+U(.2,1.7);box(x,x+.85,Y0+.12,Y0+.72,.04,.4,FRL);box(x+.1,x+.6,Y0+.18,Y0+.66,.4,.41,FRD)
    elif kind=='paris':
        a,b,c,d=X0+.88,X1-.88,Y0+.32,Y0+2.85;wallhole(X0,X1,Y0,Y1,a,b,c,d,WALL);win(a,b,c,d,0,FRL,.22,1,.78)
        for q in((a-.2,a,c,d+.12),(b,b+.2,c,d+.12),(a-.28,b+.28,d+.12,d+.27)):box(*q,-.05,.09,WALL)
        box(a-.34,b+.34,d+.27,d+.34,-.05,.2,WALL);box(X0,X1,Y0-.02,Y0+.1,-.1,.2,WALL);box(X0,X1,Y0+.1,Y0+.16,-.1,.11,WALL)
        for q in range(17):x=a-.26+q*(b-a+.52)/16;box(x-.014,x+.014,Y0+.16,Y0+1.1,.17,.2,IRON)
        for y in(.24,.62,1.08):box(a-.28,b+.28,Y0+y,Y0+y+.04,.16,.21,IRON)
mat_sp=mat('sp','#5f7682',.18,.4)
BR=None
if kind=='brick':
    BR=mat('br','#d5c8bd',.85);T=BR.node_tree;b=T.nodes['Principled BSDF'];n=T.nodes.new('ShaderNodeTexBrick');g=T.nodes.new('ShaderNodeNewGeometry');s=T.nodes.new('ShaderNodeSeparateXYZ');c=T.nodes.new('ShaderNodeCombineXYZ');T.links.new(g.outputs['Position'],s.inputs[0]);T.links.new(s.outputs[0],c.inputs[0]);T.links.new(s.outputs[2],c.inputs[1]);T.links.new(c.outputs[0],n.inputs['Vector'])
    n.inputs['Scale'].default_value=1;n.inputs['Brick Width'].default_value=.3;n.inputs['Row Height'].default_value=.1;n.inputs['Mortar Size'].default_value=.009;n.inputs[1].default_value=(*lin(rgb('#d8cabd')),1);n.inputs[2].default_value=(*lin(rgb('#b9a596')),1);n.inputs[3].default_value=(*lin(rgb('#a39c94')),1);T.links.new(n.outputs[0],b.inputs['Base Color'])
if kind!='shop':
    for i in range(-1,N+1):
        for j in range(-1,N+1):
            random.seed((i%N)*97+(j%N)*13+NM.index(kind)*1009);cell(i,j)
    PX=(1024,1160);S=LY
else:
    AW=['#7a2f2a','#234d45','#1f2f47','#e8e2d4','#3a3a3c','#5b3a28','#2f5c3b','#c98a2e']
    for i in range(-1,9):
        k=i%8;random.seed(500+k);X0=i*6;X1=X0+6;box(X0,X0+.4,0,4.2,-.4,.05,WALL);box(X1-.4,X1,0,4.2,-.4,.05,WALL);box(X0,X1,3.35,4.2,-.4,.0,WALL);box(X0+.4,X1-.4,3.02,3.95,-.1,.22,mat('aw%d'%i,AW[k],.6));box(X0+.4,X1-.4,0,.42,-.3,-.05,random.choice([DARK,SILL,OBJ[0]]))
        a,b=X0+.4,X1-.4;room(a,b,.0,3.02,-.2,True,3.4,1)
        if night or 1:
            for q in range(5):c=a+(b-a)*(q+.5)/5;box(c-.07,c+.07,2.8,2.9,-1.0,-.86,LON[k%4])
        for q in range(9):c=U(a+.3,b-1.8);h=U(.5,1.9);box(c,c+U(.3,.8),.42,.42+h*.5,-U(.5,2.6)-.4,-.45,random.choice(OBJ+BL))
        for h in(1.1,1.65,2.2):
            box(a+.1,a+2.2,h,h+.04,-3.4,-3.05,OBJ[0])
            for q in range(9):c=a+.2+q*.22;box(c,c+.14,h+.04,h+U(.18,.42),-3.35,-3.12,random.choice(OBJ+BL))
        box(a,b,.0,3.02,-.16,-.15,GL,'blrtu')
        for q in(0,.27,.54,.78,1):c=a+(b-a-.06)*q;box(c,c+.06,0,3.02,-.18,-.06,FRD if k%3 else FRL)
        for y in(.42,2.45,2.98):box(a,b,y,y+.05,-.18,-.06,FRD if k%3 else FRL)
        x=a+(b-a)*.78;box(x-1.2,x-1.12,1.0,1.5,-.1,.02,FRL)
    PX=(2048,180);S=48
me=bpy.data.meshes.new('f');me.from_pydata(V0,[],F0_);[me.materials.append(m) for m in MS];me.polygons.foreach_set('material_index',FM);o=bpy.data.objects.new('f',me);bpy.context.collection.objects.link(o)
T=w.node_tree;bg=T.nodes['Background']
if night:bg.inputs[0].default_value=(.0,.0,.0,1)
else:
    tc=T.nodes.new('ShaderNodeTexCoord');s=T.nodes.new('ShaderNodeSeparateXYZ');r=T.nodes.new('ShaderNodeValToRGB');nz=T.nodes.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;T.links.new(tc.outputs['Generated'],s.inputs[0]);T.links.new(tc.outputs['Generated'],nz.inputs['Vector']);ad=T.nodes.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';T.links.new(nz.outputs[0],ad.inputs[0]);ad.inputs[1].default_value=.35;T.links.new(s.outputs[2],ad.inputs[2]);T.links.new(ad.outputs[0],r.inputs[0])
    e=r.color_ramp.elements;e[0].position=.1;e[0].color=(.12,.13,.14,1);e[1].position=.9;e[1].color=(.45,.62,.85,1);q=e.new(.25);q.color=(.75,.78,.8,1);T.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1.0
    l=light('SUN',(6,30,20),(9,20,0),1.6,'#fff4e2')
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=S;co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);co.location=(LX/2,-40,LY/2);co.rotation_euler=(1.5707963,0,0);sc.camera=co;c.clip_end=200
s=cycles(40);s.cycles.use_denoising=True;s.cycles.max_bounces=5;s.render.resolution_x,s.render.resolution_y=PX;s.view_settings.view_transform='Standard';s.view_settings.exposure=(2.0 if kind=='shop' else 1.0) if night else .1;s.render.filepath='/root/bl/out/f_%s_%s.png'%(kind,'n' if night else 'd');bpy.ops.render.render(write_still=True)
