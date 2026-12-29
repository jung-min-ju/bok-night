"""겹친 건물을 정리한다. 같은 방향의 벽 두 장이 같은 자리에 있으면 화면을 돌릴 때 번갈아 보여 깨진다.
지도 데이터를 새로 만들 때마다 실행: pip install shapely && python3 tools/fix-walls.py web/data.json
결과는 npm test의 walls.test.mjs가 확인한다."""
import json,sys,math
from shapely.geometry import Polygon
from shapely.strtree import STRtree
IN=.4  # 겹친 벽을 안쪽으로 들이는 거리(m). 좌표가 0.2m 단위라 그 두 배
def poly(q):return Polygon([(q[i]/5,q[i+1]/5) for i in range(0,len(q),2)])
def enc(p):
    c=p.exterior.coords;c=list(c if p.exterior.is_ccw else c[::-1])[:-1];o=[]
    for x,y in c:
        k=[round(x*5),round(y*5)]
        if o[-2:]!=k:o+=k
    return o
def flicker(p,q):
    def E(r):
        c=list(r.exterior.coords);return [(a,b,math.dist(a,b)) for a,b in zip(c,c[1:]) if math.dist(a,b)>=.3]
    for a,b,l in E(p):
        ux,uy=(b[0]-a[0])/l,(b[1]-a[1])/l
        for e,f,n in E(q):
            if (ux*(f[0]-e[0])+uy*(f[1]-e[1]))/n<.999:continue
            d=[(t[0]-a[0])*uy-(t[1]-a[1])*ux for t in(e,f)];s=[(t[0]-a[0])*ux+(t[1]-a[1])*uy for t in(e,f)]
            if min(l,s[1])-max(0,s[0])>=.8 and (abs(d[0])<=.12 or abs(d[1])<=.12 or d[0]*d[1]<0):return True
    return False
def clean(B):
    P=[poly(b[1]) for b in B];P=[p if p.is_valid else p.buffer(0) for p in P]
    far=lambda i:len(B[i])>2
    t=STRtree(P);dead=set();cut=low=0
    # 1) 가까운 지도와 먼 지도에 두 번 들어온 건물, 다른 건물 속에 완전히 묻힌 건물을 뺀다
    for i in range(len(B)):
        for j in t.query(P[i]):
            if j==i or j in dead or i in dead:continue
            a=P[i].intersection(P[j]).area
            if a<1:continue
            if far(i) and not far(j) and a>.5*P[i].area:dead.add(i)
            elif far(i)==far(j) or far(i):
                same=a>.85*max(P[i].area,P[j].area)
                if (a>.95*P[i].area or same) and (B[i][0],P[i].area,i)<=(B[j][0],P[j].area,j):dead.add(i)
    # 2) 남은 겹친 벽은 작은 건물을 조금 들이고, 높이가 같은 지붕은 조금 낮춘다
    for _ in range(8):
        n=0;live=[i for i in range(len(B)) if i not in dead];t=STRtree([P[i] for i in live])
        for i in live:
            for k in t.query(P[i].buffer(.5)):
                j=live[k]
                if j==i or i in dead or j in dead or (P[i].area,i)>(P[j].area,j):continue
                if P[i].intersection(P[j]).area>=1 and abs(B[i][0]-B[j][0])<.25:B[i][0]=round(B[i][0]-.3,1);low+=1;n+=1
                if flicker(P[i],P[j]):
                    p=P[i].buffer(-IN,join_style=2);n+=1
                    if p.geom_type=='MultiPolygon':p=max(p.geoms,key=lambda g:g.area)
                    if p.is_empty or p.area<4:dead.add(i);continue
                    B[i][1]=enc(p);P[i]=poly(B[i][1]);cut+=1
                    if not P[i].is_valid:P[i]=P[i].buffer(0)
        if not n:break
    return [b for i,b in enumerate(B) if i not in dead],len(dead),cut,low
if __name__=='__main__':
    f=sys.argv[1];D=json.load(open(f))
    for c,v in D.items():
        n=len(v['b']);t=[0,0,0]
        while 1: # 정리한 뒤 새로 겹친 것이 없을 때까지
            v['b'],*r=clean(v['b']);t=[x+y for x,y in zip(t,r)]
            if not any(r):break
        print(c,n,'→',len(v['b']),'뺌 %d 들임 %d 낮춤 %d'%tuple(t))
    json.dump(D,open(f,'w'),ensure_ascii=False,separators=(',',':'))
