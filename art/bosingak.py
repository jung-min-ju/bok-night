import sys;sys.path.insert(0,'/root/bl')
from kit import *
from math import *
import random;random.seed(3)
def A(x,y,w,h):return(x/1024,1-(y+h)/512,(x+w)/1024,1-y/512)
def quad(r,rx=1):x0,y0,x1,y1=r;return[(x0,y0),(x0+(x1-x0)*rx,y0),(x0+(x1-x0)*rx,y1),(x0,y1)]
CH=A(0,1,1024,94);DO=A(0,97,1024,62);RL=A(0,161,1024,62);CP=A(1,225,510,126);SG=A(512,224,256,128);RF=A(769,225,62,62);BY=A(833,225,62,62);HB=A(1,353,510,158);GN=A(513,353,510,158)
RED='#a83c33';W='#ffffff';TEAL='#3b8f7d';DT='#2a6a5d';CR='#e9dcc0';TILE='#3b4046';TILE2='#2f3439';ST='#cfcbc2'
X=[-8.5,-5.1,-1.7,1.7,5.1,8.5];Z=[-6.2,-3.1,0,3.1,6.2];P=.95;F0=4.0;F1=4.75;CT=7.7
m=M()
# 석조 기단과 돌난간
def stone(x0,x1,y0,y1,z0,z1,skip='u',s=.9):
    def uv(k):
        w={'f':x1-x0,'b':x1-x0,'l':z1-z0,'r':z1-z0}.get(k)
        return None if w is None else quad(GN,min(1,w/6.4)) 
    n=max(1,round((x1-x0)/6.4)) if x1-x0>7 else 1;nz=max(1,round((z1-z0)/6.4)) if z1-z0>7 else 1
    for i in range(n):
        for j in range(nz):
            sk=skip+('' if i==0 else'l')+('' if i==n-1 else'r')+('' if j==0 else'b')+('' if j==nz-1 else'f')
            a,b=x0+(x1-x0)*i/n,x0+(x1-x0)*(i+1)/n;c,d=z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz
            m.box(a,b,y0,y1,c,d,ST,sk+'t',uv,s);m.box(a,b,y0,y1,c,d,'#bdb8ad','fblru',None,1.1)
PX,PZ=12.6,9.4
stone(-PX,PX,0,.16,-PZ-.25,PZ+.25);stone(-PX+.12,PX-.12,.1,P-.14,-PZ+.12,PZ-.12);stone(-PX,PX,P-.14,P,-PZ,PZ,'')
for i in range(5):stone(-2.15,2.15,0,P-.19*(i+1)+.0,PZ+.36*i,PZ+.36*(i+1),'ub',.7)
for s in(-1,1):stone(s*2.35-.2,s*2.35+.2,0,P*.62,PZ,PZ+1.9)
def post(x,z):
    m.box(x-.17,x+.17,P,P+1.02,z-.17,z+.17,ST,'u',None,.5);m.lathe([(.2,P+1.02),(.2,P+1.1),(.13,P+1.14),(.18,P+1.24),(.15,P+1.36),(.0,P+1.42)],x,z,8,ST,cap=False)
def rail(a,b):
    ax,az=a;bx,bz=b;L=hypot(bx-ax,bz-az);n=max(1,round(L/1.0));dx,dz=(bx-ax)/L,(bz-az)/L
    for i in range(n):
        t=(i+.5)*L/n;m.lathe([(.2,P),(.2,P+.1),(.09,P+.2),(.1,P+.32),(.25,P+.5),(.27,P+.6),(.12,P+.66)],ax+dx*t,az+dz*t,8,['#c4bfb4','#d6d2c8','#bdb8ad','#c8c4ba','#dedad0','#dedad0','#c8c4ba'],cap=False)
    for y,h,w in((P+.76,.19,.21),):m.tube((ax,y,az),(bx,y,bz),.12,8,'#dad6cc',0)
R=PZ-.35;Q=PX-.35
for a,b in(((-Q,R),(-6.3,R)),((-6.3,R),(-2.4,R)),((2.4,R),(6.3,R)),((6.3,R),(Q,R)),((-Q,-R),(-4,-R)),((-4,-R),(4,-R)),((4,-R),(Q,-R)),((Q,R),(Q,0)),((Q,0),(Q,-R)),((-Q,R),(-Q,0)),((-Q,0),(-Q,-R))):rail(a,b)
for x,z in((-Q,R),(-6.3,R),(-2.4,R),(2.4,R),(6.3,R),(Q,R),(-Q,-R),(-4,-R),(4,-R),(Q,-R),(Q,0),(-Q,0)):post(x,z)
# 기둥
def col(x,z,y0,y1,r,cap=True,n=14,base=True):
    if base:m.lathe([(r*1.45,y0),(r*1.45,y0+.1),(r*1.2,y0+.16)],x,z,12,ST)
    ys=[y0+(y1-y0)*i/5 for i in range(6)];top=y1-1.08 if cap else y1
    m.lathe([(r*(1-.06*(y-y0)/(y1-y0)),min(y,top)) for y in ys if y<top]+[(r*.94,top)],x,z,n,RED,cap=False)
    if cap:m.lathe([(r*.95,y1-.5),(r*.95,y1)],x,z,8,TEAL,cap=False);m.lathe([(r*.95,top),(r*.95,y1-.5)],x,z,n,W,uv=lambda i,j:(CP[0]+(CP[2]-CP[0])*j,CP[1]+(CP[3]-CP[1])*i),cap=False)
per=[(x,z) for x in X for z in Z if abs(x)>8 or abs(z)>6];inner=[(x,z) for x in(-5.1,5.1) for z in(-3.1,0,3.1)]+[(x,z) for x in(-1.7,1.7) for z in(-3.1,3.1)]
for x,z in per:col(x,z,P,F0,.31,False);col(x,z,F1,CT,.27,base=False)
for x,z in inner:col(x,z,P,F0,.3,False);col(x,z,F1,CT+.9,.3,base=False)
# 2층 바닥과 난간
bx,bz=10.05,7.75
def band(y0,y1,ex,ez,r,rep,col=W):
    for(a,b) in(((-ex,ez),(ex,ez)),((ex,ez),(ex,-ez)),((ex,-ez),(-ex,-ez)),((-ex,-ez),(-ex,ez))):
        a,b=V((a[0],0,a[1])),V((b[0],0,b[1]));n=max(1,round((b-a).length/rep))
        for i in range(n):
            p,q=a.lerp(b,i/n),a.lerp(b,(i+1)/n);m.grid([[(p.x+(q.x-p.x)*k/4,y,p.z+(q.z-p.z)*k/4) for k in range(5)] for y in(y0,y1)],col,(lambda j,k:(r[0]+(r[2]-r[0])*k/4,r[1]+(r[3]-r[1])*j)) if r else None,0)
m.box(-bx,bx,F0+.02,F0+.1,-bz,bz,'#8e352d','tfblr',None,1.2);m.box(-bx,bx,F1-.1,F1-.03,-bz,bz,'#7d5a43','ufblr',None,1.0)
band(F0,F1-.26,bx-.1,bz-.1,None,3.4,'#a94138');band(F1-.26,F1,bx,bz,None,3.4,'#b84d43');band(F0-.32,F0,8.56,6.26,DO,3.4);band(F1,F1+.36,bx+.02,bz+.02,RL,3.4)
for(a,b) in(((-bx,bz),(bx,bz)),((bx,bz),(bx,-bz)),((bx,-bz),(-bx,-bz)),((-bx,-bz),(-bx,bz))):
    a,b=V((a[0],0,a[1])),V((b[0],0,b[1]));d=(b-a).normalized();o=V((-d.z,0,d.x))*-1;o=V((d.z*-1,0,d.x));o=o if o.dot(a)>0 else -o;n=round((b-a).length/.85)
    a+=o*0;h=F1+.98
    for i in range(n+1):
        p=a.lerp(b,i/n);pr=[(0,F1-.2),(.07,F1+.05),(.05,F1+.38),(.13,F1+.7),(.2,F1+.92)]
        for k in range(4):m.beam(p+o*(pr[k][0]+.05)+V((0,pr[k][1],0)),p+o*(pr[k+1][0]+.05)+V((0,pr[k+1][1],0)),.09,.1,'#a33a31' if k<3 else TEAL)
        m.lathe([(.04,F1+.86),(.12,F1+.93),(.05,F1+.98)],(p+o*.25).x,(p+o*.25).z,6,TEAL,cap=False)
    e=o*.25;m.tube(a+e-d*.45+V((0,h+.04,0)),b+e+d*.45+V((0,h+.04,0)),.062,7,'#b24a40');m.beam(a+o*.06+V((0,F1+.4,0)),b+o*.06+V((0,F1+.4,0)),.1,.07,TEAL)
# 계단
for s in(-1,1):
    for i in range(13):
        y=P+(F1-P)*(i+1)/13;z=4.6-i*.42;m.box(s*6.8-1.0,s*6.8+1.0,y-.09,y,z-.44,z,'#7c2c26','',None)
    for q in(-1.08,1.08):m.beam((s*6.8+q,P+.12,4.75),(s*6.8+q,F1+.05,-.7),.1,.42,RED);m.beam((s*6.8+q,P+1.0,4.75),(s*6.8+q,F1+.95,-.7),.07,.08,'#8e352d')
# 창방, 도리
def ring(y0,y1,ex,ez,t,r):
    for i in range(5):
        for z in(-ez,ez):
            x0,x1=X[i],X[i+1];m.box(x0,x1,y0,y1,z-t/2,z+t/2,W,'lr',lambda k:quad(r) if k in'fb' else None)
    for j in range(4):
        for x in(-ex,ex):
            z0,z1=Z[j],Z[j+1];m.box(x-t/2,x+t/2,y0,y1,z0,z1,W,'fb',lambda k:quad(r) if k in'lr' else None)
ring(CT-.52,CT-.06,8.5,6.2,.24,CH);ring(CT,CT+.2,8.5,6.2,.5,DO);ring(CT+.72,CT+1.0,8.5,6.2,.3,CH);ring(CT+1.02,CT+1.3,8.5,6.2,.34,DO)
# 익공과 화반
def curl(o,out,L,h):
    up=V((0,1,0));pl=[(0,0),(L*.45,.02),(L*.7,.12),(L,.3),(L*1.02,.42),(L*.8,.33),(L*.62,.36),(L*.5,h),(0,h)]
    m.extrude(pl,o,out,up,.13,W,CR,lambda x,y:(HB[0]+(HB[2]-HB[0])*(.05+x/L*.3),HB[1]+(HB[3]-HB[1])*(.1+y*.9)))
for x,z in per:
    D=[]
    if abs(z)>6:D.append(V((0,0,copysign(1,z))))
    if abs(x)>8:D.append(V((copysign(1,x),0,0)))
    if len(D)==2:D.append((D[0]+D[1]).normalized())
    for d in D:
        k=1.35 if len(D)==3 and d is D[2] else 1
        curl(V((x,CT-.42,z)),d,.95*k,.42);curl(V((x,CT+.12,z)),d,1.25*k,.46);curl(V((x,CT+.55,z)),d,1.0*k,.44);curl(V((x,CT-.3,z)),-d,.8,.4)
    m.box(x-.3,x+.3,CT+.2,CT+.42,z-.3,z+.3,DT,'',None)
leaf=[(-.62,0),(-.68,.22),(-.4,.3),(-.3,.52),(.3,.52),(.4,.3),(.68,.22),(.62,0)]
def hw(o,ux):m.extrude(leaf,o,ux,V((0,1,0)),.1,W,CR,lambda x,y:(HB[0]+(HB[2]-HB[0])*(.5+x*.35),HB[1]+(HB[3]-HB[1])*(.05+y*1.4)))
for i in range(5):
    for z in(-6.2,6.2):
        for f in(.32,.68):hw(V((X[i]+3.4*f,CT+.2,z)),V((1 if z>0 else -1,0,0)))
for j in range(4):
    for x in(-8.5,8.5):
        for f in(.32,.68):hw(V((x,CT+.2,Z[j]+3.1*f)),V((0,0,-1 if x>0 else 1)))
# 지붕 곡면
EX,EZ,XG=12.1,9.75,6.9;YE=CT+1.0;H=5.7
def hh(d):t=d/EZ;return H*(.56*t+.44*t*t)
def bump(t,d):return exp(-(max(t,0)/3.4)**1.35)*exp(-max(d,0)/4.6)
def front(x,d,s,dy=0):
    t=EX-abs(x)-d if d<EX-XG else 99;b=bump(t,d);g=.5*b;e=exp(-max(t,0)/1.2) if t<50 else 0
    return V((x+copysign(g*e,x),YE+hh(d)+0.9*b+dy,s*(EZ-d+g)))
def side(z,d,s,dy=0):
    t=EZ-abs(z)-d;b=bump(t,d);g=.5*b;e=exp(-max(t,0)/1.2);return V((s*(EX-d+g),YE+hh(d)+0.9*b+dy,z+copysign(g*e,z)))
prof=[(-.155,0),(-.075,.015),(0,.11),(.075,.015),(.155,0)]
def tile_row(fn,c,dm,s,flip):
    n=max(1,min(6,ceil(dm/1.6)));rows=[]
    for i in range(n+1):
        d=dm*i/n;r=[fn(c+o,d,s,y) for o,y in prof];rows.append(r if not flip else r[::-1])
    m.grid(rows,[TILE]*(n+1),None,1)
    p=fn(c,0,s,.03);q=fn(c,.08,s,.03);dr=(p-q).normalized();R=dr.cross(V((0,1,0))).normalized();U=R.cross(dr)
    m.face([p+dr*.03+(R*cos(k*1.0472)+U*sin(k*1.0472))*.088 for k in range(6)],'#6d747a')
nx=round(2*EX/.31)
for i in range(nx):
    x=-EX+(i+.5)*2*EX/nx;dm=EZ if abs(x)<XG else EX-abs(x)
    if dm>.12:
        for s in(-1,1):tile_row(front,x,dm,s,s<0)
nz=round(2*EZ/.31)
for i in range(nz):
    z=-EZ+(i+.5)*2*EZ/nz;dm=min(EX-XG,EZ-abs(z))
    if dm>.12:
        for s in(-1,1):tile_row(side,z,dm,s,s>0)
# 처마 안쪽 판, 평고대, 서까래, 부연
IN=3.7
def soffit(fn,E,s,flip):
    n=26
    for d0,d1,dy0,dy1 in((0.02,1.3,-.16,-.18),(1.3,IN,-.18,-.2)):
        rows=[]
        for d,dy in((d0,dy0),(d1,dy1)):
            r=[fn((E-d)*(2*k/n-1),d,s,dy) for k in range(n+1)];rows.append(r)
        m.grid(rows if flip else rows[::-1],'#35806f',None,1)
    e=[fn((E)*(2*k/n-1),0,s,-.17) for k in range(n+1)];f=[p+V((0,.17,0)) for p in e];m.grid([e,f] if not flip else[f,e],['#7a3b30','#7a3b30'],None,1)
for s in(-1,1):soffit(front,EX,s,s<0);soffit(side,EZ,s,s>0)
def raf(fn,c,E,s):
    lim=E-abs(c)
    d1=min(IN,lim)
    if d1<.35:return
    a=fn(c,d1,s,-.33);b=fn(c,min(1.0,d1-.2),s,-.36);m.tube(a,b,.075,5,'#8f4438',0);dr=(b-a).normalized();r=dr.cross(V((0,1,0))).normalized();u=r.cross(dr)
    m.face([b+dr*.01+(r*cos(k*1.0472)+u*sin(k*1.0472))*.078 for k in range(6)],W,[((RF[0]+RF[2])/2+cos(k*1.0472)*.03,(RF[1]+RF[3])/2+sin(k*1.0472)*.06) for k in range(6)])
    a=fn(c,min(1.25,d1),s,-.25);b=fn(c,.12,s,-.25);k=len(m.v);m.beam(a,b,.11,.12,'#3f9482',W,True);n=4;m.uv[-4:]=quad(BY)
nr=round(2*EX/.37)
for i in range(nr):
    c=-EX+(i+.5)*2*EX/nr
    for s in(-1,1):raf(front,c,EX,s)
nr=round(2*EZ/.37)
for i in range(nr):
    c=-EZ+(i+.5)*2*EZ/nr
    for s in(-1,1):raf(side,c,EZ,s)
for sx in(-1,1):
    for sz in(-1,1):m.beam(front(sx*(EX-IN),IN,sz,-.45),front(sx*(EX-.1),.1,sz,-.38),.26,.3,DT,CR)
# 합각
gy=YE+hh(EX-XG);RY=YE+hh(EZ)
for s in(-1,1):
    n=8;rt=[front(XG-.02,EX-XG+(EZ-EX+XG)*i/n,1,0) for i in range(n+1)];gz=EZ-(EX-XG)
    for i in range(n):
        a,b=rt[i],rt[i+1]
        q=[(s*(XG-.55),gy-.2,a.z),(s*(XG-.55),a.y,a.z),(s*(XG-.55),b.y,b.z),(s*(XG-.55),gy-.2,b.z)];w=[(x,y,-z) for x,y,z in q]
        for f in(q,w):
            f=f if((V(f[1])-V(f[0])).cross(V(f[2])-V(f[1])).x*s>0) else f[::-1];m.face(f,'#8c4a3a')
    for sz in(-1,1):
        for i in range(n):
            a,b=rt[i],rt[i+1];p=V((s*XG,a.y-.02,a.z*sz));q=V((s*XG,b.y-.02,b.z*sz));m.beam(p+V((0,-.22,0)),q+V((0,-.22,0)),.1,.42,'#3b8f7d')
    m.lathe([(.55,0),(.5,.04),(0,.05)],0,0,12,CR) if 0 else None
# 마루: 용마루, 내림마루, 추녀마루
def ridge(pts,w,h,col='#8b8a80'):
    n=len(pts);R=[]
    for i,p in enumerate(pts):
        d=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized();r=d.cross(V((0,1,0))).normalized()*w/2;R.append([p-r,p-r+V((0,h*.78,0)),p-r*1.25+V((0,h*.8,0)),p+V((0,h*1.12,0)),p+r*1.25+V((0,h*.8,0)),p+r+V((0,h*.78,0)),p+r])
    for i in range(n-1):
        for j in range(6):m.face([R[i][j+1],R[i+1][j+1],R[i+1][j],R[i][j]],TILE2 if j in(2,3,1,4) else col)
    m.face(R[0],col);m.face(R[-1][::-1],col)
n=12;ridge([V((x,RY-.05+.32*(abs(x)/XG)**2.4,0)) for x in[(-XG-.1)+(2*XG+.2)*i/n for i in range(n+1)]],.42,.62)
for sx in(-1,1):
    o=V((sx*(XG+.05),RY+.55,0));m.extrude([(-.35,0),(-.45,.45),(-.2,.85),(.12,1.05),(.05,.75),(.3,.6),(.42,.15),(.3,0)],o,V((sx,0,0)),V((0,1,0)),.3,TILE2)
    for sz in(-1,1):
        ridge([front(sx*XG,EX-XG+(EZ-EX+XG-.1)*(1-i/6),sz,-.02) for i in range(7)],.36,.42)
        pts=[front(sx*(EX-d),d,sz,-.02) for d in[(EX-XG)*(1-i/7)+.2*(i/7) for i in range(8)]];ridge(pts,.32,.36)
        for p in(front(sx*XG,EX-XG+.2,sz,.4),pts[-1]+V((0,.36,0))):m.extrude([(-.2,0),(-.25,.35),(0,.6),(.2,.42),(.25,0)],p,V((sx,0,sz)).normalized(),V((0,1,0)),.2,TILE2)
        for k in range(4):
            d=.75+k*.38;p=front(sx*(EX-d),d,sz,.36);m.lathe([(.075,0),(.06,.12),(.075,.2),(.04,.27),(0,.33)],0,0,5,TILE2,cap=False);q=len(m.v)-25
            for i in range(q,len(m.v)):v=m.v[i];m.v[i]=(v[0]+p.x,v[1]+p.y,v[2]+p.z)
# 천장과 보
m.box(-8.4,8.4,CT+1.45,CT+1.5,-6.1,6.1,'#2f7a69','tfblr',None,1.7)
for x in X[1:-1]:m.box(x-.2,x+.2,CT+.75,CT+1.3,-6.2,6.2,W,'fbt',lambda k:quad(CH) if k in'lr' else None)
for z in(-3.1,3.1):m.box(-8.5,8.5,CT+.9,CT+1.35,z-.16,z+.16,W,'lrt',lambda k:quad(CH) if k in'fb' else None)
# 종
BZ=0;by=F1+.35;s=1.14;pr=[(1.0,0),(1.03,.08),(1.02,.34),(1.0,.4),(1.01,.9),(1.0,1.5),(.96,2.0),(.9,2.4),(.86,2.42),(.84,2.62),(.7,2.78),(.3,2.86),(.16,2.88)]
m.lathe([(r*s,by+y) for r,y in pr],0,BZ,28,['#b08a48','#c79f58','#c79f58','#8c6a34','#a8834a','#a8834a','#a8834a','#a07b43','#c79f58','#c79f58','#a8834a','#8c6a34','#8c6a34'])
m.lathe([(.2,by+3.25),(.2,by+3.6)],0,BZ,8,'#8c6a34');m.box(-.14,.14,by+3.2,CT+1.3,-.1,.1,'#5b4a3a','')
for a in range(4):
    t=a*pi/2+.785;c=V((sin(t)*1.13*s,by+1.35,cos(t)*1.13*s));m.lathe([(.0,0),(.0,0)],0,0,3,'#fff',cap=False) if 0 else None
    d=V((sin(t),0,cos(t)));u=V((d.z,0,-d.x));m.face([c-d*.1+(u*cos(k*.785)+V((0,sin(k*.785),0)))*.3 for k in range(8)],'#d8b36a')
m.tube((0,by+.62,1.9),(0,by+.62,4.4),.13,10,'#7a5236')
for z in(2.3,4.0):m.tube((0,by+.7,z),(0,CT+1.2,z),.018,4,'#cbbd9c',0)
# 현판
o=V((0,CT+.42,6.72));up=V((0,cos(.2),sin(.2)));
w_,h_=1.15,.56;pt=[o+V((-w_,0,0))-up*h_,o+V((w_,0,0))-up*h_,o+V((w_,0,0))+up*h_,o+V((-w_,0,0))+up*h_];m.face(pt,W,quad(SG));m.box(-1.2,1.2,CT-.14,CT+.94,6.5,6.62,'#5a5048','')
if __name__=='__main__':
    w=clear();o=m.obj('bosingak','/root/bl/atlas.png');print('verts',len(m.v),'tris',sum(len(f)-2 for f in m.f))
    import time;t=time.time();mode=sys.argv[-1]
    g=bpy.data.meshes.new('g');g.from_pydata([(-60,-60,0),(60,-60,0),(60,60,0),(-60,60,0)],[],[(0,1,2,3)]);go=bpy.data.objects.new('g',g);bpy.context.collection.objects.link(go);gm=bpy.data.materials.new('g');gm.use_nodes=True;gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.12,.12,.115,1);g.materials.append(gm)
    ao=None
    if mode=='bake':
        w.light_settings.distance=5;ao=bake(o,'AO','ao',40);print('ao',ao.mean(),time.time()-t)
    # 밤 조명: 처마 밑, 난간 위, 기단 앞
    w.node_tree.nodes['Background'].inputs[0].default_value=(.006,.009,.02,1)
    for s in(-1,1):
        light('AREA',(0,F1+.2,s*7.0),(0,CT+2,s*8.6),900,'#fff1d6',16,.5);light('AREA',(s*9.3,F1+.2,0),(s*11,CT+2,0),620,'#fff1d6',.5,11)
        light('AREA',(0,3.8,s*5.0),(0,1,s*5.6),300,'#ffe0b0',15,1);light('AREA',(s*7.4,3.8,0),(s*7.6,1,0),170,'#ffe0b0',1,10)
    light('AREA',(0,.35,15.5),(0,4.6,7),1100,'#ffe8c4',20,.6);light('AREA',(0,.35,-15.5),(0,4.6,-7),700,'#ffe8c4',20,.6);light('AREA',(18,.35,0),(9,4.6,0),700,'#ffe8c4',.6,14);light('AREA',(-18,.35,0),(-9,4.6,0),700,'#ffe8c4',.6,14)
    light('SPOT',(0,F1+.4,5.4),(0,by+1.7,0),900,'#ffd08a',.3,spot=55);light('SPOT',(0,F1+.4,-5.4),(0,by+1.7,0),500,'#ffd08a',.3,spot=55);light('AREA',(0,CT+1.2,0),(0,0,0),220,'#ffd9a0',9)
    if mode=='bake':
        ng=bake(o,'L','ng',96);print('night',ng.mean(),np.percentile(ng,[50,90,99]),time.time()-t);pack(o,ao,ng,'/root/bl/out/bosingak.bin',1.0);np.savez('/root/bl/out/b.npz',ao=ao,ng=ng)
    else:
        render('/root/bl/out/night.png',(3,1.7,30),(0,6.2,0),1100,680,30,24)
    print(time.time()-t)
