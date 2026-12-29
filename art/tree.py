import sys;sys.path.insert(0,'/root/bl')
from kit import *
import random
kind=sys.argv[-1];random.seed({'bare':11,'leaf':4,'palm':7}[kind]);w=clear();m=M();lf=M();R=random.random;U=random.uniform
def br(p,d,L,r,k):
    n=3;q=p
    for i in range(n):
        d=(d+V((U(-.16,.16),U(-.03,.13),U(-.16,.16)))).normalized();e=q+d*L/n;m.tube(q,e,r*(1-i*.16),7 if k<2 else 4,'#6a5a4b' if kind!='bare' else '#75675a',0,r*(1-(i+1)*.16));q=e
        if k<5 and i>0 or k==0 and i==2:
            for _ in range(2 if k else 1):
                a=d.cross(V((R()-.5,R()-.5,R()-.5))).normalized();br(q,(d*.72+a*U(.45,.8)+V((0,.12,0))).normalized(),L*U(.62,.8),r*.58,k+1)
    if k<5:br(q,(d+V((U(-.3,.3),.1,U(-.3,.3)))).normalized(),L*.74,r*.6,k+1)
    if kind=='leaf' and k>=3:
        for _ in range(10):
            c=q+V((U(-.5,.5),U(-.4,.4),U(-.5,.5)));u=V((U(-1,1),U(-1,1),U(-1,1))).normalized();v=u.cross(V((R(),R(),R()+.1))).normalized();s=U(.1,.17);lf.face([c-u*s,c+v*s*.6,c+u*s,c-v*s*.6],random.choice(['#5d7f43','#4c6f3a','#729150','#466636']))
if kind=='palm':
    q=V((0,0,0))
    for i in range(16):e=q+V((.02*(i/8-1),.42,0));m.tube(q,e,.19-.004*i,9,'#8a765c' if i%2 else '#75634c',0);q=e
    for a in range(30):
        t=a*2.399;el=U(-.5,1.1);p=q;d=V((math.cos(t)*math.cos(el),math.sin(el),math.sin(t)*math.cos(el)))
        for i in range(12):
            d=(d+V((0,-.11,0))).normalized();e=p+d*.22;m.tube(p,e,.014,3,'#7f8a4a',0);sd=d.cross(V((0,1,0))).normalized();l=.55*math.sin((i+1.5)/13.5*3.14)
            for s in(-1,1):
                for h in(0,.11):b=p+d*h;tp=b+sd*s*l+d*l*.6+V((0,-l*.35,0));lf.face([b-d*.018,b+d*.018,tp],random.choice(['#6d8446','#5b7339','#7f9452']))
            p=e
else:br(V((0,0,0)),V((0,1,0)),2.3,.17,0)
o=m.obj('t');ob=[o]
if lf.v:ob.append(lf.obj('l'))
xs=[v for k in(m,lf) for v in k.v];mx=max(abs(v[0]) for v in xs);my=max(v[1] for v in xs);print(kind,'halfwidth',mx,'height',my)
w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.8,.9,1);light('SUN',(5,12,9),(0,0,0),1.7,'#fff3dd')
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=8.4;co=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(co);co.location=(0,-30,4.2);co.rotation_euler=(1.5707963,0,0);s=cycles(32);s.camera=co;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=768;s.view_settings.view_transform='Standard';s.render.filepath='/root/bl/out/tree_%s.png'%kind;bpy.ops.render.render(write_still=True)
