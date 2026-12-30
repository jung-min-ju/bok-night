// 0시 불꽃놀이. 별(입자)의 길은 처음 위치와 속도만 넘기고 GPU가 계산한다. CPU는 불꽃을 만들 때만 일한다.
// 순서(100초마다 되풀이, 5분): 국기 → 2027 → HAPPY NEW YEAR → 온 하늘 피날레와 컨페티 → 잔잔한 불꽃
export const LENGTH=300,CYCLE=100;
const RISE=1.5,TAU=Math.PI*2,W=[1,1,1],GOLD=[1,.5,.13],SILVER=[.62,.75,1];
const hex=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255].map(c=>c**2.2);
const PAL=[0xff4b4b,0xff8a2b,0xffd23f,0x59e36b,0x37d6d0,0x4a86ff,0x9a62ff,0xff62b8].map(hex);

/* ── 그림 불꽃: [x, y, 색] 점 목록. 가로가 -1~1 ── */
const grid=(cols,ratio,f)=>{const o=[],s=2/cols,h=1/ratio;for(let y=h-s/2;y>-h;y-=s)for(let x=-1+s/2;x<1;x+=s){const c=f(x,y,h);if(c)o.push([x,y,c])}return o};
const frame=(o,ratio,n,c)=>{const h=1/ratio,s=2/n;for(let x=-1;x<=1.001;x+=s)o.push([x,h,c],[x,-h,c]);for(let y=h-s;y>-h+s/2;y-=s)o.push([-1,y,c],[1,y,c]);return o};
const RED=hex(0xff2a3c),BLUE=hex(0x2f5bff),NAVY=hex(0x2447d8),GREEN=hex(0x18c060),WHITE=[.8,.84,.9],EDGE=[.3,.32,.38];
const jack=(x,y)=>{/* 가로 60, 세로 30 */const X=Math.abs(x),Y=Math.abs(y);if(X<3||Y<3)return RED;if(X<5||Y<5)return WHITE;const s=x*y>0?1:-1,d=(y-s*x/2)/Math.hypot(1,.5),a=Math.abs(d);if(a>3)return NAVY;/* 깃대 쪽 위에서는 넓은 흰 띠가 붉은 띠보다 위에 온다. 바뀌면 거꾸로 단 깃발이 된다 */const side=x>0?1:-1;return a<2.1&&d*side>=-.15?RED:WHITE};
const starIn=(x,y,r,n)=>{const d=Math.hypot(x,y);if(d>r)return false;const a=((Math.atan2(x,y)%(TAU/n))+TAU/n)%(TAU/n),k=Math.abs(a-TAU/n/2)/(TAU/n/2);return d<r*(.45+.55*k**1.6)};
const flower=(petals,wide,c0,c1,mid)=>n=>{const o=[];for(let i=0;i<petals;i++){const a=i*TAU/petals;for(let r=.16;r<=1;r+=2.1/n){const w=wide*Math.sin(Math.PI*Math.min(1,(r-.04)/1.0)**1.25)**.6*.62,s=2.1/n;for(let t=-w;t<=w+1e-6;t+=s){const x=Math.sin(a)*r+Math.cos(a)*t,y=Math.cos(a)*r-Math.sin(a)*t,k=Math.abs(t)<s*.6&&r<.7?1:r;o.push([x*.72,y*.72,k===1&&r<.7?c1:c0.map((v,j)=>v*(.55+.45*r)+c1[j]*.12)])}}}for(let i=0;i<14;i++){const a=i*TAU/14;o.push([Math.sin(a)*.09,Math.cos(a)*.09,mid])}return o};
export const PICTURES={
seoul:n=>{/* 검은 괘는 밤하늘에 안 보여서 흰빛으로 */const o=[],s=2/n*.86,r=1/3,A=Math.atan(2/3),ca=Math.cos(A),sa=Math.sin(A);
for(let y=r;y>=-r;y-=s)for(let x=-r;x<=r;x+=s){if(Math.hypot(x,y)>r)continue;const X=x*ca-y*sa,Y=x*sa+y*ca;o.push([x,y,Math.hypot(X+r/2,Y)<r/2?RED:Math.hypot(X-r/2,Y)<r/2?BLUE:Y>0?RED:BLUE])}
for(const[sx,sy,bars]of[[-1,1,[1,1,1]],[1,1,[0,1,0]],[-1,-1,[1,0,1]],[1,-1,[0,0,0]]]){const a=Math.atan2(sy*2,sx*3),dx=Math.cos(a),dy=Math.sin(a);bars.forEach((full,i)=>{const d=.62+(i-1)*.085;for(let j=-4;j<=4;j++){if(!full&&!j)continue;const t=(j+(full?0:Math.sign(j)*.45))*.04;o.push([dx*d-dy*t,dy*d+dx*t,W])}})}
return frame(o,1.5,34,EDGE)},
sydney:n=>grid(n,2,(x,y)=>{if(x<0&&y>0)return jack((x+.5)*60,(y-.25)*60);if(starIn(x+.5,y+.25,.17,7))return W;for(const[a,b,r]of[[.5,.335,.085],[.5,-.335,.085],[.25,.03,.085],[.72,.1,.085],[.6,-.06,.045]])if(starIn(x-a,y-b,r,7))return W;return NAVY.map(v=>v*.6)}),
london:n=>grid(n,2,(x,y)=>jack(x*30,y*30)),
paris:n=>frame(grid(n*.8|0,1.5,x=>x<-1/3?BLUE:x<1/3?WHITE:RED),1.5,40,EDGE),
dubai:n=>frame(grid(n*.9|0,2,(x,y)=>x<-.5?RED:y>1/6?GREEN:y>-1/6?WHITE:null),2,44,[.5,.52,.6]),
newyork:n=>{const c=n+4,s=2/c;return grid(c,1.9,(x,y,h)=>{if(x<-.2&&y>h-h*2*7/13){const i=Math.round((x+1)/s-.5),j=Math.round((h-y)/s-.5);return(i+j)%2||j%2?NAVY:W}return Math.floor((h-y)/(h*2/13))%2?WHITE:RED})},
taipei:n=>{/* 청천백일만지홍: 왼쪽 위 1/4이 파랑, 그 가운데 흰 해와 빛살 12개. 칸으로는 빛살이 뭉개져서 해는 따로 찍는다 */const X=-.5,Y=1/3,o=grid(n,1.5,(x,y)=>x<0&&y>0?Math.hypot(x-X,y-Y)<.285?null:NAVY:RED),dot=(r,a,c)=>o.push([X+Math.sin(a)*r,Y+Math.cos(a)*r,c]);
dot(0,0,W);for(const[r,k]of[[.04,6],[.08,12],[.118,18]])for(let i=0;i<k;i++)dot(r,i*TAU/k,W);for(let i=0;i<12;i++){const a=i*TAU/12;dot(.182,a-.13,W);dot(.182,a+.13,W);dot(.215,a,W);dot(.25,a,W);dot(.245,a+TAU/24,NAVY)}return o},
hongkong:flower(5,.44,hex(0xd04cff),hex(0xff9ae0),GOLD)};
const words=(lines,rows,color)=>{const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),F=`900 ${rows*4*1.36}px "Noto Sans KR Variable","Arial Black",Arial,sans-serif`,o=[];g.font=F;const ws=lines.map(t=>g.measureText(t).width),mw=Math.max(...ws);cv.width=mw+16;cv.height=rows*6;
lines.forEach((t,li)=>{g.clearRect(0,0,cv.width,cv.height);g.font=F;g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(t,(cv.width-ws[li])/2,rows*4+4);const d=g.getImageData(0,0,cv.width,cv.height).data,x0=(cv.width-ws[li])/2;for(let r=0;r<rows+1;r++)for(let x=2;x<cv.width;x+=4){const y=r*4+4;if(d[(y*cv.width+(x|0))*4+3]>120){const y1=((lines.length-1)/2-li)*rows*5.4+rows*2-r*4;const at=(x-x0)/ws[li];o.push([(x-cv.width/2)/(mw/2),y1/(mw/2),color(at,li,1-r/rows),at,li])}}});return o};

export function fireworks(T,S,{small,calm,sprite,flash,ear}){
const N=small?22000:64000,dens=small?.55:1,STRIDE=20,data=new Float32Array(N*STRIDE),ib=new T.InterleavedBuffer(data,STRIDE).setUsage(T.DynamicDrawUsage),geo=new T.BufferGeometry();
['a','b','c','e','f'].forEach((n,i)=>geo.setAttribute(n,new T.InterleavedBufferAttribute(ib,4,i*4)));geo.setAttribute('position',geo.attributes.a);
const U={t:{value:0},px:{value:800},m:{value:sprite}};
const obj=new T.Points(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,
/* a 처음 위치, 태어난 때 / b 속도, 수명 / c 공기 저항, 중력, 머무는 시간, 꼬리 늦음 / e 색, 크기 / f 바뀔 색, 반짝임 */
vertexShader:`attribute vec4 a,b,c,e,f;uniform float t,px;varying vec3 v;
void main(){float s=t-a.w-c.w,q=s/b.w;if(s<=0.||q>=1.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;v=vec3(0.);return;}
float k=c.x,h=max(s-c.z,0.);vec3 p=a.xyz+b.xyz*(1.-exp(-k*s))/k;p.y-=c.y/k*(h-(1.-exp(-k*h))/k);
vec4 o=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*o;float z=e.w*px/max(1.,-o.z),d=max(z,2.);
float r=fract(sin(dot(b.xyz,vec3(12.9,78.2,37.7))+floor(t*6.+b.x))*43758.5);
float l=(c.z>0.?1.-smoothstep(.76,1.,q):pow(1.-q,.75))*mix(1.,(.35+1.1*r),f.w*smoothstep(.35,.7,q))*min(1.,(z*z)/(d*d)+.25);
v=mix(mix(e.rgb,vec3(1.,.95,.85)*max(e.r,max(e.g,e.b)),.55*exp(-s*7.)),f.rgb,smoothstep(.38,.62,q))*l;gl_PointSize=min(d,220.);}`,
fragmentShader:`uniform sampler2D m;varying vec3 v;void main(){gl_FragColor=vec4(v,texture2D(m,gl_PointCoord).a);
#include <colorspace_fragment>
}`}));obj.frustumCulled=false;obj.visible=false;const v2=new T.Vector2;
obj.onBeforeRender=(R,_,cam)=>{const rt=R.getRenderTarget();U.px.value=cam.projectionMatrix.elements[5]*(rt?rt.height:R.getDrawingBufferSize(v2).y)/2;obj.material.uniformsNeedUpdate=true};S.add(obj);

let head=0,mark=0,count=0,end=0,clock=0,flashAt=-9,flashes=[];
const add=(x,y,z,vx,vy,vz,o,c0,c1,lag=0,size=o.size,dim=1)=>{const i=head*STRIDE;head=(head+1)%N;count++;
data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=o.t;data[i+4]=vx;data[i+5]=vy;data[i+6]=vz;data[i+7]=o.life;data[i+8]=o.k;data[i+9]=o.g;data[i+10]=o.hold||0;data[i+11]=lag;
data[i+12]=c0[0]*dim;data[i+13]=c0[1]*dim;data[i+14]=c0[2]*dim;data[i+15]=size;data[i+16]=c1[0]*dim;data[i+17]=c1[1]*dim;data[i+18]=c1[2]*dim;data[i+19]=calm?0:o.tw||0;end=Math.max(end,o.t+o.life+lag)};
/* 꼬리: 같은 길을 조금씩 늦게 따라가는 별 */
const star=(x,y,z,vx,vy,vz,o,c0,c1=c0)=>{const n=Math.max(1,Math.round((o.tail||0)*(small?.6:1))+1);for(let i=0;i<n;i++){const q=i/n;add(x,y,z,vx,vy,vz,o,c0,c1,q**1.25*(o.len||0),o.size*(1-q*.55),i?(1-q)*(o.glow||.6):1)}};
const upload=()=>{if(!count)return;const n=Math.min(count,N),s=mark;if(s+n<=N)ib.addUpdateRange(s*STRIDE,n*STRIDE);else{ib.addUpdateRange(s*STRIDE,(N-s)*STRIDE);ib.addUpdateRange(0,(s+n-N)*STRIDE)}ib.needsUpdate=true;mark=head;count=0};
/* 공 모양으로 고르게 */
const ball=(n,f)=>{for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,s=Math.sqrt(1-u*u),a=i*2.39996;f(Math.cos(a)*s,u,Math.sin(a)*s,i)}};
const num=(n,o)=>Math.max(8,Math.round(n*dens*(o.few||1)));

/* 불꽃 종류. o: x y z 위치, r 반지름, t 터지는 때, c d 색, rn 난수 */
const KINDS={
peony(o){const e={t:o.t,life:2.3,k:1.9,g:9,size:o.r*.055,tail:1,len:.05};ball(num(190,o),(x,y,z)=>{const q=o.r*1.9*(.94+o.rn()*.1);star(o.x,o.y,o.z,x*q,y*q,z*q,e,o.c,o.d)})},
/* 여러 겹 국화: 일본 대회의 기준이 되는 동심원 */
rings3(o){[[1,150,o.c],[.64,80,o.d],[.32,34,W]].forEach(([m,n,c])=>{const e={t:o.t,life:2.7,k:1.8,g:7,size:o.r*.05,tail:3,len:.16};ball(num(n,o),(x,y,z)=>{const q=o.r*1.8*m;star(o.x,o.y,o.z,x*q,y*q,z*q,e,c)})})},
chrys(o){const e={t:o.t,life:2.7,k:1.45,g:10,size:o.r*.04,tail:12,len:.42,glow:.75};ball(num(110,o),(x,y,z)=>{const q=o.r*1.45*(.95+o.rn()*.1);star(o.x,o.y,o.z,x*q,y*q,z*q,e,o.c,o.d)})},
/* 금빛 관(가무로): 길게 늘어져 하늘을 덮는다 */
kamuro(o){const e={t:o.t,life:4.6,k:1.05,g:15,size:o.r*.028,tail:24,len:1.25,glow:.85,tw:.8};ball(num(110,o),(x,y,z)=>{const q=o.r*1.05*(.9+o.rn()*.2);star(o.x,o.y,o.z,x*q,y*q+o.r*.12,z*q,e,o.m||GOLD,(o.m||GOLD).map(v=>v*.75))})},
willow(o){KINDS.kamuro({...o,m:SILVER,r:o.r*.9})},
palm(o){const n=Math.max(7,Math.round(13*(o.few||1)));for(let i=0;i<n;i++){const a=i*TAU/n+o.rn()*.2,u=.35+o.rn()*.5,s=Math.sqrt(1-u*u),q=o.r*1.5;star(o.x,o.y,o.z,Math.cos(a)*s*q,u*q,Math.sin(a)*s*q,{t:o.t,life:3.2,k:1.2,g:22,size:o.r*.085,tail:22,len:.85,glow:.8},GOLD,o.c)}},
saturn(o){const e={t:o.t,life:2.4,k:1.8,g:7,size:o.r*.05,tail:2,len:.1},A=o.rn()*TAU,B=.3+o.rn()*.7,n=num(80,o);ball(num(90,o),(x,y,z)=>{const q=o.r*1.8*.5;star(o.x,o.y,o.z,x*q,y*q,z*q,e,o.c)});for(let i=0;i<n;i++){const a=i*TAU/n,q=o.r*1.8,x=Math.cos(a),z0=Math.sin(a),y=z0*Math.sin(B),z=z0*Math.cos(B);star(o.x,o.y,o.z,(x*Math.cos(A)-z*Math.sin(A))*q,y*q,(x*Math.sin(A)+z*Math.cos(A))*q,e,o.d)}},
/* 십자 갈라짐: 날아가던 별이 넷으로 */
crossette(o){const k=1.5,T1=.75,e={t:o.t,life:T1+.05,k,g:4,size:o.r*.07,tail:7,len:.25},E=(1-Math.exp(-k*T1))/k;ball(Math.max(9,Math.round(26*(o.few||1)*Math.sqrt(dens))),(x,y,z)=>{const q=o.r*1.25,X=o.x+x*q*E,Y=o.y+y*q*E-4/k*(T1-E),Z=o.z+z*q*E;star(o.x,o.y,o.z,x*q,y*q,z*q,e,GOLD);const h=Math.hypot(x,z)||1,ax=-z/h,az=x/h,bx=-y*x/h,by=h,bz=-y*z/h;for(let i=0;i<4;i++){const a=i*TAU/4+.785,c=Math.cos(a)*o.r*.8,s=Math.sin(a)*o.r*.8;star(X,Y,Z,ax*c+bx*s,by*s,az*c+bz*s,{t:o.t+T1,life:1.5,k:2.1,g:8,size:o.r*.055,tail:6,len:.28},o.c,o.d)}})},
/* 반짝이 구름 */
glitter(o){const e={t:o.t,life:3.4,k:1.7,g:6,size:o.r*.04,tw:1};ball(num(260,o),(x,y,z)=>{const q=o.r*1.7*Math.cbrt(.15+o.rn()*.85);star(o.x,o.y,o.z,x*q,y*q,z*q,e,o.c,W)})},
/* 천륜: 작은 꽃이 잇달아 핀다 */
thousand(o){const n=Math.max(4,Math.round(11*Math.sqrt(dens)*(o.few||1)));ball(n,(x,y,z,i)=>{const c=PAL[(i*3+(o.rn()*8|0))%8];KINDS.peony({...o,x:o.x+x*o.r*.75,y:o.y+y*o.r*.75,z:o.z+z*o.r*.75,r:o.r*.34,few:.2*(o.few||1),t:o.t+.35+i*.09,c,d:c})})}};
const names=Object.keys(KINDS);

const rise=(x,z,h,t,c,size)=>{const k=1.3,v=h*k/(1-Math.exp(-k*RISE));star(x,0,z,0,v,0,{t:t-RISE,life:RISE,k,g:0,size,tail:12,len:.3,glow:.7},c)};
const shell=(kind,o)=>{o={few:1,rn:Math.random,c:GOLD,d:W,...o};if(o.rise!==false)rise(o.x,o.z,o.y,o.t,GOLD,Math.max(.8,o.r*.03));KINDS[kind](o);add(o.x,o.y,o.z,0,0,0,{t:o.t,life:.7,k:1,g:0},o.c,o.c,0,o.r*(o.soft?.5:1.3),.2);flashes.push([o.t,o.c,kind,o]);if(o.rise!==false)ear?.('rise',o)};
/* 땅에서 부채꼴로 쏘는 혜성. a는 기울기 */
const comet=(x,z,rx,rz,a,h,t,c)=>{const k=1,q=h*1.35;star(x,2,z,rx*Math.sin(a)*q,Math.cos(a)*q,rz*Math.sin(a)*q,{t,life:1.9,k,g:12,size:h*.028,tail:14,len:.45,glow:.8},c,GOLD)};

/* v: 보는 사람. x z 위치, yaw 방향, up 올려다보는 각, hf 가로 시야각, sky 건물에 안 가리는 하늘 */
const at=(v,a,e,d)=>({x:v.x+Math.sin(a)*Math.cos(e)*d,y:Math.sin(e)*d,z:v.z-Math.cos(a)*Math.cos(e)*d});
const narrow=g=>g.w<g.h*1.7;
const picture=(v,pts,wide,o)=>{const g=v.sky,D=300,want=Math.min(v.hf*wide,.95),tall=pts.reduce((m,q)=>Math.max(m,Math.abs(q[1])),0),fit=Math.max(.25,Math.min(1,g.w>g.h*1.9?1:(g.w+g.h*.02)*Math.cos(g.e+.2)/want,g.top>1.5?1:(g.top-g.e+.03)/(want*tall))),w=D*Math.tan(want*fit/2),hh=Math.atan(w/D*tall),a=v.yaw+g.m,/* 하늘을 보고 있으면 화면 위로 잘리지 않게 */e=Math.min(1.3,v.up>.3?v.up+.36-hh:9,Math.max(g.e+hh+.03,g.top>1.5?Math.min(.95,v.up+.05):0)),c=at(v,a,e,D),rx=Math.cos(a),rz=Math.sin(a),ux=-Math.sin(a)*Math.sin(e),uy=Math.cos(e),uz=Math.cos(a)*Math.sin(e),k=o.k||3.4;
if(o.rise!==false)rise(c.x,c.z,c.y,o.t,GOLD,3);const s=w*2/(o.cols||46);
for(const[px,py,col,q=0,li=0]of pts){const t=o.t+(o.sweep?o.sweep(q,li):0),ox=o.from?o.from(q,li)*w:0,X=px*w-ox,Y=py*w,b=Math.sin(px*4)*w*.05;star(c.x+rx*ox,c.y,c.z+rz*ox,(rx*X+ux*Y-Math.sin(a)*b)*k,uy*Y*k,(rz*X+uz*Y+Math.cos(a)*b)*k,{t,life:o.life,k,g:o.g??9,hold:o.life*.72,size:s*(o.fat||1.15),tail:o.quiet?(small?3:2):small?1:3,len:o.quiet?.04:.16,glow:o.quiet?1:.35,tw:o.tw??.5},col,col)}
if(!o.quiet){const q={...c,r:120};flashes.push([o.t,GOLD,'peony',q]);if(o.rise!==false)ear?.('rise',q)}};

/* ── 순서표 ── */
let script=[],next=0,key='',base=0,was=['',0];
const plan=(id,colors,rn,n)=>{const L=[],kr=seeded(n*31+7),on=(t,f,late=.7)=>L.push([t,f,late]),F=colors.map(hex),any=()=>rn()<.5?F[rn()*F.length|0]:PAL[rn()*8|0],pick=a=>a[rn()*a.length|0],/* 줄일지는 따로 뽑아, 남은 불꽃은 모두에게 같게 한다 */keep=()=>!calm||kr()<.34;
const sky=(t,kind,az,el,d,r,ex={})=>{const c=any(),e=any(),s=rn()*1e9|0;if(!ex.must&&!keep())return;on(t-RISE,(v,now)=>{/* 건물 사이가 좁으면 앞쪽 불꽃을 트인 틈으로 모으고, 한곳이 번쩍이지 않게 반만, 별도 줄여 쏜다 */const g=v.sky,tight=t>20&&narrow(g)&&Math.abs(az)<1.2,half=tight&&t<34&&s%2;if(half)return;const p=at(v,v.yaw+(tight?g.m+az*g.w*.6:az),tight?Math.max(el,g.e+.12):el,d);shell(kind,{...p,r,few:tight&&t<34?.65:1,t:now+RISE,c,d:e,rn:seeded(s),...ex})})};
const fan=(t,az,n,h,spread,c,gap)=>{if(!keep())return;on(t,(v,now)=>{const p=at(v,v.yaw+az,0,210),a=v.yaw+az;for(let i=0;i<n;i++){const q=n>1?i/(n-1)*2-1:0;comet(p.x,p.z,Math.cos(a),Math.sin(a),q*spread,h,now+i*gap,c)}})};
/* 0. 카운트다운 숫자: 0이 되는 순간 국기가 터진다 */
if(!n)for(let i=10;i>0;i--)on(-i,(v,now)=>picture(v,words([String(i)],small?17:21,(q,l,y)=>[1.2,.38+.34*y,.04+.24*y]),i>9?.5:.3,{t:now,life:1.06,k:9,cols:small?20:26,fat:1.8,rise:false,quiet:true,g:0,tw:0}));
/* 1. 국기 */
on(-RISE,(v,now)=>picture(v,PICTURES[id](small?38:50),.74,{t:now+RISE,life:6.4,cols:small?38:50}),RISE+.7);
for(const s of[-1,1]){fan(.1,s*.62,7,150,.5,F[0],.05);fan(1.6,s*.85,7,170,.5,F[1],.05);fan(3.2,s*.62,7,150,.5,F[2],.05);sky(.9,'chrys',s*1.15,.62,310,72);sky(2.6,'peony',s*1.4,.7,320,80);sky(4.3,'rings3',s*1.1,.62,310,70)}
/* 2. 2027: 숫자가 하나씩 */
on(7-RISE,(v,now)=>{const p=words(['2027'],small?14:17,(q,l,y)=>[1,.38+.42*y,.06+.38*y]);picture(v,p,.76,{t:now+RISE,life:6.2,cols:small?42:50,fat:1.3,sweep:q=>Math.floor(q*4)*.32,from:q=>(Math.floor(q*4)-1.5)*.5})},RISE+.7);
for(const s of[-1,1]){sky(8.6,'palm',s*1.05,.6,310,85);sky(10.4,'crossette',s*1.2,.7,310,85);fan(9.4,s*.7,5,150,.4,GOLD,.06)}
/* 3. HAPPY NEW YEAR */
on(14.2-RISE,(v,now)=>{const lines=v.hf<.9?['HAPPY','NEW','YEAR']:['HAPPY','NEW YEAR'],tone=[hex(0xff6fae),hex(0xffd76a),hex(0x6fd8ff)];picture(v,words(lines,small?11:13,(q,l)=>tone[l]),v.hf<.9?.8:.72,{t:now+RISE,life:6.4,cols:v.hf<.9?44:66,fat:1.2,sweep:(q,l)=>l*.7})},RISE+.7);
for(const s of[-1,1]){sky(16,'saturn',s*1.15,.66,310,80);sky(17.6,'glitter',s*1.3,.7,310,85)}
/* 4. 피날레: 부채, 온갖 모양, 마지막에 금빛이 사방을 덮는다 */
const all=['peony','chrys','rings3','palm','saturn','crossette','glitter','thousand'];
for(let i=0;i<9;i++)fan(20.6+i*.22,(i-4)*.2,1,210,0,F[i%3],0);
for(let i=0;i<6;i++)fan(22.5+i*1.7,(i%2?1:-1)*(.2+rn()*.5),9,190,.62,any(),i%2?.05:0);
for(let t=21.5;t<34;t+=.3){const front=rn()<.62;sky(t,pick(all),front?(rn()*2-1)*.8:rn()*TAU,.42+rn()*(front?.5:.65),270+rn()*90,95+rn()*60)}
for(const[t,ring,n,el,r]of[[33.6,.0,3,.62,170],[35.2,.4,4,.85,185],[37,0,6,.6,190],[38.6,.5,5,1.12,200]])for(let i=0;i<n;i++)sky(t+i*.16,i%3===2?'willow':'kamuro',ring===0&&n===3?(i-1)*.62:i*TAU/n+ring,el,310,r,{must:!calm||i%2===0});
/* 5. 잔잔하게 이어진다 */
for(let t=45;t<CYCLE-4;t+=.95+rn()*.7)sky(t,rn()<.2?'kamuro':pick(all),rn()<.65?(rn()*2-1)*.8:rn()*TAU,.4+rn()*.5,290+rn()*70,62+rn()*45);
return L.sort((a,b)=>a[0]-b[0])};
const seeded=s=>()=>{s=s+0x6d2b79f5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ── 컨페티: 내 주변에만 내린다. 땅에 떨어지면 잠시 머문다 ── */
const CN=calm?140:small?420:900,CB=26,CH=15,cg=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1)),ca=new Float32Array(CN*4),cb=new Float32Array(CN*4),cc=new Float32Array(CN*3);cg.instanceCount=CN;
for(let i=0;i<CN;i++){ca.set([Math.random()*CB,Math.random()*CB,Math.random()*8,1.1+Math.random()*1.1],i*4);cb.set([Math.random()*TAU,(calm?.5:1.5)+Math.random()*(calm?.5:4),.05+Math.random()*.06,Math.random()<.25?2.6:1.3],i*4);cc.set(i%5?PAL[Math.random()*8|0]:GOLD,i*3)}
cg.setAttribute('a',new T.InstancedBufferAttribute(ca,4));cg.setAttribute('b',new T.InstancedBufferAttribute(cb,4));cg.setAttribute('c',new T.InstancedBufferAttribute(cc,3));
const CU={t:{value:0},stop:{value:0},eye:{value:new T.Vector3}};
const paper=new T.Mesh(cg,new T.ShaderMaterial({uniforms:CU,side:T.DoubleSide,fog:false,
vertexShader:`attribute vec4 a,b;attribute vec3 c;uniform float t,stop;uniform vec3 eye;varying vec3 v;
void main(){float fall=${CH}./a.w,per=fall+4.,s=t-a.z,n=floor(s/per),u=s-n*per,on=step(0.,s)*step(n*per+a.z,stop),air=min(u,fall),y=max(.03,${CH}.-air*a.w),live=step(u,fall);
vec2 g=mod(a.xy+n*7.3+vec2(sin(air*1.3+b.x),cos(air*1.1+b.x))*.5-eye.xz,${CB}.)-${CB/2}.;float r=b.x+air*b.y*live,w=(live>.5?r:0.);
vec3 p=vec3(position.x*b.z,position.y*b.z*b.w,0.);float C=cos(w),Z=sin(w);p=live>.5?vec3(p.x,p.y*C,p.y*Z):vec3(p.x,0.,p.y);C=cos(b.x+air*.9);Z=sin(b.x+air*.9);p=vec3(p.x*C-p.z*Z,p.y,p.x*Z+p.z*C);
float end=smoothstep(per,per-.6,u);vec3 q=vec3(g.x+eye.x,y,g.y+eye.z)+p*on*end;v=c*(.45+.75*abs(sin(w+.6)));vec4 o=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*o;/* 종이 가운데로 재야 한 꼭짓점만 잘려 길게 늘어나지 않는다 */if(on<.5||(modelViewMatrix*vec4(g.x+eye.x,y,g.y+eye.z,1.)).z>-1.6)gl_Position=vec4(2.,2.,2.,1.);}`,
fragmentShader:`varying vec3 v;void main(){gl_FragColor=vec4(v,1.);
#include <colorspace_fragment>
}`}));paper.frustumCulled=false;paper.visible=false;S.add(paper);
/* 컨페티가 내리는 때: 회마다 21초부터 58초까지 */
const rainOn=(p)=>{const c=Math.floor(p/CYCLE),q=p-c*CYCLE;return p>=0&&p<LENGTH&&q>=21&&q<80?q-21:-1};

/* 피날레 동안에는 하늘이 이미 가득하다. 모두가 쏴도 한곳이 번쩍이지 않게 옆 사람 것은 드물게, 내 것은 별을 줄여 부드럽게 쏜다 */let busy=false,otherAt=-9;
const one=(x,z,h,r,few,colors,mine)=>{if(busy){if(!mine){if(Math.abs(clock-otherAt)<1)return;otherAt=clock}few*=.6}const F=colors.map(hex),k=names[Math.random()*names.length|0];shell(k,{x,z,y:h,r,few,t:clock+RISE*.8,c:F[Math.random()*3|0],d:PAL[Math.random()*8|0],rise:true,mine,soft:busy})};
const wipe=()=>{data.fill(0);count=N;mark=head=0;end=0;flashAt=-9;flashes.length=0;upload();obj.visible=false},clear=()=>{wipe();key='';paper.visible=false};
return{obj,paper,one,
clear,
/* 지금 그림이 하늘에 있는가. 다른 작은 불꽃이 가리지 않게 할 때 쓴다 */
drawing:p=>p>=-11&&p<LENGTH-RISE&&(p<0||(p+RISE)%CYCLE<21),
frame(now,past,id,colors,view,eye){
/* 며칠 켜 둔 화면에서도 매끄럽게: 시각은 32비트로 넘기므로, 하늘이 비었을 때 기준을 새로 잡는다 */if(!obj.visible&&now-base>300&&now-base>=end){wipe();base=now}
/* 시계가 뒤로 고쳐지면 지나친 순서를 다시 맞춘다 */if(id===was[0]&&past<was[1]-.5)clear();was=[id,past];
const sec=now-base;clock=sec;{const q=past%CYCLE;busy=past>=0&&past<LENGTH&&q>18&&q<38}U.t.value=sec;
if(past>=-11&&past<LENGTH){const n=Math.min(LENGTH/CYCLE-1,Math.max(0,Math.floor((past+RISE+.2)/CYCLE))),p=past-n*CYCLE,k=id+n;if(k!==key){key=k;script=plan(id,colors,seeded(n*7919+id.length*31+id.charCodeAt(0)),n);next=0}
let v=null;while(next<script.length&&script[next][0]<=p){const[t,f,late]=script[next++];if(p-t<late)f(v||(v=view()),sec-(p-t))}}
const c=rainOn(past);paper.visible=c>=0;if(c>=0){CU.t.value=c;CU.stop.value=37;CU.eye.value.copy(eye)}
/* 번쩍임은 0.45초에 한 번까지. 움직임 줄이기에서는 없다 */
flashes=flashes.filter(([t,co,kind,o])=>{if(t>sec)return true;if(sec-t<.3)ear?.(kind,o);if(!calm&&sec-t<.2&&sec-flashAt>.45){flashAt=sec;flash.color.setRGB(...co);flash.intensity=.4}return false});
upload();obj.visible=sec<end}}}
