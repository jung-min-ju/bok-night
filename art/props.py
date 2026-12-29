import sys;sys.path.insert(0,'/root/bl')
from kit import *
GL=(1,1,1);IR='#2b2f33';ST='#b9b5ac';G=[]
def go(name,f,lit=()):
    if len(sys.argv)>1 and name not in sys.argv:return
    w=clear();m=M();f(m);o=m.obj(name);g=bpy.data.meshes.new('g');g.from_pydata([(-20,-20,0),(20,-20,0),(20,20,0),(-20,20,0)],[],[(0,1,2,3)]);q=bpy.data.objects.new('g',g);bpy.context.collection.objects.link(q)
    w.light_settings.distance=2.5;ao=bake(o,'AO','ao',48);ng=np.zeros((len(m.v),3),'f')
    for a,b,c,e in lit:ng[a:b]=np.array(lin(rgb(c)))*e
    pack(o,ao,ng,'/root/bl/out/%s.bin'%name)
def lamp(m):
    m.lathe([(.17,0),(.17,.12),(.12,.18),(.1,.7),(.075,.78),(.06,1),(.045,6.4),(.045,6.6),(0,6.66)],0,0,8,IR,cap=False);m.tube((0,6.35,0),(0,6.62,1.5),.035,5,IR);m.tube((0,5.3,0),(0,5.4,-.8),.03,5,IR)
    m.box(-.13,.13,6.6,6.68,1.15,1.95,IR,'u');m.box(-.1,.1,5.36,5.42,-1.2,-.75,IR,'u');a=len(m.v);m.face([(-.13,6.6,1.15),(.13,6.6,1.15),(.13,6.6,1.95),(-.13,6.6,1.95)],'#fff4dc');m.face([(-.1,5.36,-1.2),(.1,5.36,-1.2),(.1,5.36,-.75),(-.1,5.36,-.75)],'#fff4dc');L.append((a,len(m.v),'#ffdca8',9))
def bollard(m):m.lathe([(.13,0),(.13,.62),(.145,.64),(.145,.74),(.1,.82),(0,.85)],0,0,10,[ST,ST,'#8f8b83','#c9c5bb','#c9c5bb','#c9c5bb'],cap=False)
def signal(m):
    m.lathe([(.16,0),(.16,.15),(.1,.2),(.08,6.3)],0,0,8,'#6a6f73');m.tube((0,6,0),(4.6,6.25,0),.06,6,'#6a6f73')
    m.box(3.1,4.6,5.95,6.4,-.12,.14,'#1d2022');m.box(-.2,.2,2.3,3.1,.1,.32,'#1d2022')
    for i,(c,e) in enumerate([('#ff3b2f',.0),('#ffc02e',.0),('#28e07a',7),('#3fa0ff',.0)]):
        a=len(m.v);x=3.32+i*.36;m.face([(x+.13*math.cos(k*.785),6.18+.13*math.sin(k*.785),.145) for k in range(8)],c if e else '#3a2f2b')
        if e:L.append((a,len(m.v),c,e))
    a=len(m.v);m.face([(-.13,2.76,.325),(.13,2.76,.325),(.13,3.02,.325),(-.13,3.02,.325)],'#ff3b2f');L.append((a,len(m.v),'#ff3b2f',5));m.face([(-.13,2.4,.325),(.13,2.4,.325),(.13,2.66,.325),(-.13,2.66,.325)],'#24382c')
def bus(m):
    for x in(-3.4,0,3.4):m.box(x-.06,x+.06,0,2.5,-.75,-.63,'#4a5055','');m.box(x-.04,x+.04,2.42,2.5,-.7,.75,'#4a5055','')
    m.box(-3.7,3.7,2.5,2.62,-.85,.95,'#5b6266','',None,1.2);a=len(m.v);m.box(-3.4,3.4,2.44,2.48,.1,.25,'#ffffff','t',None,1.2);L.append((a,len(m.v),'#fff1d8',7))
    m.box(-3.3,3.3,.45,2.35,-.71,-.68,'#9fb3bb','',None,1.1);m.box(-2.6,1.2,.42,.48,-.55,-.1,'#9a6a42','',None,1)
    for x in(-2.3,.9):m.box(x-.04,x+.04,0,.42,-.5,-.15,'#4a5055')
    a=len(m.v);m.box(2.1,3.25,.6,2.2,-.55,-.4,'#dfe9ee','b');L.append((a,len(m.v),'#bfe0ff',1.6))
    a=len(m.v);m.box(-3.7,3.7,2.62,2.95,.8,.9,'#2f6fae','');L.append((a,len(m.v),'#3f8ede',1.1))
def bench(m):
    for x in(-.75,.75):m.box(x-.05,x+.05,0,.42,-.22,.22,IR)
    for z in(-.18,-.06,.06,.18):m.box(-.95,.95,.42,.47,z-.05,z+.05,'#8a5f3d')
def fence(m):
    # 보신각 앞 낮은 철제 울타리와 회양목
    for x in(-1.5,1.5):m.box(x-.11,x+.11,0,.95,-.11,.11,ST);m.lathe([(.12,.95),(.1,1.05),(0,1.1)],x,0,8,ST,cap=False)
    for y in(.25,.75):m.box(-1.4,1.4,y,y+.05,-.025,.025,IR)
    for i in range(9):x=-1.25+i*.3125;m.box(x-.015,x+.015,.1,.8,-.015,.015,IR)
for f in(lamp,bollard,signal,bus,bench,fence):L=[];go(f.__name__,f,L)
