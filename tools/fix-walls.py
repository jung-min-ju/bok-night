"""겹친 건물을 정리한다. 같은 방향의 벽 두 장이 같은 자리에 있으면 화면을 돌릴 때 번갈아 보여 깨진다.
지도 데이터를 새로 만들 때마다 실행: pip install shapely && python3 tools/fix-walls.py web/data.json
결과는 npm test의 walls.test.mjs가 확인한다."""
import json,sys,math
from shapely.geometry import Polygon
from shapely.strtree import STRtree
IN=.4  # 겹친 벽을 안쪽으로 옮기는 거리(m). 좌표가 0.2m 단위라 그 두 배
def pieces(g):return [p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon' and p.area>=4]
def poly(q):
    p=Polygon([(q[i]/5,q[i+1]/5) for i in range(0,len(q),2)])
    return [p] if p.is_valid else pieces(p.buffer(0))
def enc(p):
    c=p.exterior.coords;c=list(c if p.exterior.is_ccw else c[::-1])[:-1];o=[]
    for x,y in c:
        k=[round(x*5),round(y*5)]
        if o[-2:]!=k:o+=k
    return o
def edges(p):
    c=list(p.exterior.coords);c=c if p.exterior.is_ccw else c[::-1]
    return [(a,b,math.dist(a,b)) for a,b in zip(c,c[1:]) if math.dist(a,b)>=.3]
def clashes(p,q):
    """q의 벽과 같은 방향으로 겹친 p의 벽들. 간격은 두 벽이 나란한 구간의 양 끝에서 잰다."""
    out=[]
    for a,b,l in edges(p):
        ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l
        for e,f,n in edges(q):
            if (ux*(f[0]-e[0])+uy*(f[1]-e[1]))/n<.999:continue
            d=[(t[0]-a[0])*uy-(t[1]-a[1])*ux for t in(e,f)];s=[(t[0]-a[0])*ux+(t[1]-a[1])*uy for t in(e,f)]
            lo,hi=max(0,s[0]),min(l,s[1])
            if hi-lo<.8:continue
            g=[d[0]+(d[1]-d[0])*(x-s[0])/(s[1]-s[0]) for x in(lo,hi)]
            if min(map(abs,g))<=.12 or g[0]*g[1]<0:out.append((a,b,l));break
    return out
def push(p,walls):
    """겹친 벽만 안쪽으로 옮긴다. 나머지 벽은 그대로 둔다."""
    for a,b,l in walls:
        nx,ny=-(b[1]-a[1])/l*IN,(b[0]-a[0])/l*IN
        p=p.difference(Polygon([a,b,(b[0]+nx,b[1]+ny),(a[0]+nx,a[1]+ny)]))
    return [r for q in pieces(p) for r in poly(enc(q))]
def clean(B):
    B=[[h,enc(p),*f] for h,q,*f in B for p in poly(q)] if any(len(poly(b[1]))!=1 or not Polygon(list(zip(b[1][::2],b[1][1::2]))).is_valid for b in B) else B
    P=[poly(b[1])[0] for b in B];far=lambda i:len(B[i])>2
    t=STRtree(P);dead=set();cut=low=0
    # 1) 가까운 지도와 먼 지도에 두 번 들어온 건물, 다른 건물 속에 완전히 묻힌 건물을 뺀다
    for i in range(len(B)):
        for j in t.query(P[i]):
            if j==i or j in dead or i in dead or far(j) and not far(i):continue
            a=P[i].intersection(P[j]).area
            if a<1:continue
            same=a>.85*max(P[i].area,P[j].area)
            if far(i) and not far(j) and same:B[j][0]=max(B[j][0],B[i][0]);dead.add(i) # 높은 쪽을 남긴다
            elif (a>.95*P[i].area or same) and (B[i][0],P[i].area,i)<=(B[j][0],P[j].area,j):dead.add(i)
            elif far(i) and not far(j) and a>.5*P[i].area and B[i][0]<=B[j][0]:dead.add(i)
    # 2) 남은 겹친 벽은 작은 건물 쪽을 조금 들이고, 높이가 같은 지붕은 조금 낮춘다
    for _ in range(8):
        n=0;live=[i for i in range(len(B)) if i not in dead];t=STRtree([P[i] for i in live]);add=[]
        for i in live:
            for k in t.query(P[i].buffer(.5)):
                j=live[k]
                if j==i or i in dead or j in dead or (P[i].area,i)>(P[j].area,j):continue
                if P[i].intersection(P[j]).area>=1 and abs(B[i][0]-B[j][0])<.25:B[i][0]=round(B[i][0]-.3,1);low+=1;n+=1
                w=clashes(P[i],P[j])
                if w:
                    n+=1;cut+=1;r=push(P[i],w)
                    if not r:dead.add(i);continue
                    P[i]=r[0];B[i][1]=enc(r[0]);add+=[(B[i][0],q,B[i][2:]) for q in r[1:]] # 나뉜 조각도 모두 남긴다
        for h,q,f in add:B.append([h,enc(q),*f]);P.append(q)
        if not n:break
    return [b for i,b in enumerate(B) if i not in dead],len(dead),cut,low
if __name__=='__main__':
    f=sys.argv[1];D=json.load(open(f,encoding='utf-8'))
    for c,v in D.items():
        n=len(v['b']);t=[0,0,0]
        for _ in range(20): # 정리한 뒤 새로 겹친 것이 없을 때까지
            v['b'],*r=clean(v['b']);t=[x+y for x,y in zip(t,r)]
            if not any(r):break
        else:sys.exit(c+': 겹친 벽이 남았어요')
        print(c,n,'→',len(v['b']),'뺌 %d 옮긴 벽 %d 낮춤 %d'%tuple(t))
    json.dump(D,open(f,'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
