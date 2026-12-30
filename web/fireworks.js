// 0시 불꽃놀이. 별 하나는 리본 한 줄이고, 처음 위치와 속도만 넘기면 GPU가 길과 꼬리를 계산한다. CPU는 불꽃을 만들 때만 일한다.
// 순서(100초마다 되풀이, 5분): 국기 → 2027 → HAPPY NEW YEAR → 도시마다 다른 막 → 은빛과 금빛이 쏟아지는 절정과 컨페티 → 하나씩 잔잔하게
// 자리는 하늘의 각도가 아니라 보는 화면으로 정한다. 그래서 큰 불꽃도 화면 안에서 온전히 핀다.
export const LENGTH=300,CYCLE=100;
/* 높은 탑: 0시에 올려다볼 때 꼭대기가 화면 가운데쯤 보이게 한다. [동, 북, 높이] */
export const TOP={dubai:[-161,189,284],london:[-145,4,96],/* 바다 건너 빌딩 숲이 화면 아래에 걸리게 */hongkong:[-749,-768,877],/* 종각의 지붕과 불꽃이 한 화면에 들어오게 */seoul:[6,-966,776]};
const RISE=1.5,TAU=Math.PI*2,W=[1,1,1],GOLD=[1,.5,.13],SILVER=[.62,.75,1];
const hex=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255].map(c=>c**2.2);
const PAL=[0xff4b4b,0xff8a2b,0xffd23f,0x59e36b,0x37d6d0,0x4a86ff,0x9a62ff,0xff62b8].map(hex).map(c=>{const m=Math.max(...c);return c.map(v=>v/m*1.05+.05)});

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
for(const[sx,sy,bars]of[[-1,1,[1,1,1]],[1,1,[0,1,0]],[-1,-1,[1,0,1]],[1,-1,[0,0,0]]]){const a=Math.atan2(sy*2,sx*3),dx=Math.cos(a),dy=Math.sin(a);bars.forEach((full,i)=>{const d=.62+(i-1)*.085;for(let j=-7;j<=7;j++){if(!full&&Math.abs(j)<2)continue;const t=j*.024;for(const e of[-.013,.013])o.push([dx*(d+e)-dy*t,dy*(d+e)+dx*t,W])}})}
return frame(o,1.5,n,EDGE)},
sydney:n=>grid(n,2,(x,y)=>{if(x<0&&y>0)return jack((x+.5)*60,(y-.25)*60);if(starIn(x+.5,y+.25,.17,7))return W;for(const[a,b,r]of[[.5,.335,.085],[.5,-.335,.085],[.25,.03,.085],[.72,.1,.085],[.6,-.06,.045]])if(starIn(x-a,y-b,r,7))return W;return NAVY.map(v=>v*.6)}),
london:n=>grid(n,2,(x,y)=>jack(x*30,y*30)),
paris:n=>frame(grid(n*.8|0,1.5,x=>x<-1/3?BLUE:x<1/3?WHITE:RED),1.5,n,EDGE),
dubai:n=>frame(grid(n*.9|0,2,(x,y)=>x<-.5?RED:y>1/6?GREEN:y>-1/6?WHITE:null),2,n,[.5,.52,.6]),
newyork:n=>{const c=n+4,s=2/c;return grid(c,1.9,(x,y,h)=>{if(x<-.2&&y>h-h*2*7/13){const i=Math.round((x+1)/s-.5),j=Math.round((h-y)/s-.5);return(i+j)%2||j%2?NAVY:W}return Math.floor((h-y)/(h*2/13))%2?WHITE:RED})},
taipei:n=>{/* 청천백일만지홍: 왼쪽 위 1/4이 파랑, 그 가운데 흰 해와 빛살 12개. 칸으로는 빛살이 뭉개져서 해는 따로 찍는다 */const X=-.5,Y=1/3,o=grid(n,1.5,(x,y)=>x<0&&y>0?Math.hypot(x-X,y-Y)<.285?null:NAVY:RED),dot=(r,a,c)=>o.push([X+Math.sin(a)*r,Y+Math.cos(a)*r,c]);
dot(0,0,W);for(const[r,k]of[[.03,6],[.06,12],[.09,18],[.12,24]])for(let i=0;i<k;i++)dot(r,i*TAU/k,W);for(let i=0;i<12;i++){const a=i*TAU/12;dot(.182,a-.13,W);dot(.182,a+.13,W);dot(.215,a,W);dot(.25,a,W);dot(.245,a+TAU/24,NAVY)}return o},
hongkong:flower(5,.44,hex(0xd04cff),hex(0xff9ae0),GOLD)};
/* 어울리는 빛깔 짝 */
const TONE=[[0xff4b5f,0xffd98a],[0x4a86ff,0xe8f0ff],[0xb06bff,0xff9ad8],[0x35d6c8,0xfff0c0],[0xff8a2b,0xffe08a],[0xff62b8,0x8fd8ff],[0x59e36b,0xfff3b0]].map(q=>q.map(hex));
/* 국기에 이어 터지는 큰 꽃의 색 */
const FLAG={seoul:[RED,W,BLUE],sydney:[BLUE,W,RED],london:[RED,W,BLUE],paris:[BLUE,W,RED],dubai:[GREEN,W,RED],newyork:[BLUE,W,RED],taipei:[RED,W,BLUE],hongkong:[hex(0xd04cff),hex(0xffd0f4),hex(0xff5a6a)]};
const words=(lines,rows,color)=>{const cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),F=`900 ${rows*4*1.36}px "Noto Sans KR Variable","Arial Black",Arial,sans-serif`,o=[];g.font=F;const ws=lines.map(t=>g.measureText(t).width),mw=Math.max(...ws);cv.width=mw+16;cv.height=rows*6;
lines.forEach((t,li)=>{g.clearRect(0,0,cv.width,cv.height);g.font=F;g.textBaseline='alphabetic';g.fillStyle='#fff';g.fillText(t,(cv.width-ws[li])/2,rows*4+4);const d=g.getImageData(0,0,cv.width,cv.height).data,x0=(cv.width-ws[li])/2;for(let r=0;r<rows+1;r++)for(let x=2;x<cv.width;x+=4){const y=r*4+4;if(d[(y*cv.width+(x|0))*4+3]>120){const y1=((lines.length-1)/2-li)*rows*5.4+rows*2-r*4;const at=(x-x0)/ws[li];o.push([(x-cv.width/2)/(mw/2),y1/(mw/2),color(at,li,1-r/rows),at,li])}}});return o};


export function fireworks(T,S,{small,calm,flash,ear}){
const N=small?12000:30000,SEG=small?8:12,dens=small?.85:1.6,STRIDE=24,data=new Float32Array(N*STRIDE),ib=new T.InstancedInterleavedBuffer(data,STRIDE).setUsage(T.DynamicDrawUsage),geo=new T.InstancedBufferGeometry();
/* 리본: p.x 꼬리로 갈수록 1, p.y 양옆, p.z 앞뒤 둥근 끝 */
{const v=[],ix=[],rows=[[0,1]];for(let i=0;i<=SEG;i++)rows.push([i/SEG,0]);rows.push([1,-1]);rows.forEach(([u,c],i)=>{v.push(u,-1,c,u,1,c);if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});geo.setAttribute('position',new T.BufferAttribute(new Float32Array(v),3));geo.setIndex(ix)}
['a','b','c','e','f','n'].forEach((n,i)=>geo.setAttribute(n,new T.InterleavedBufferAttribute(ib,4,i*4)));geo.instanceCount=N;
const U={t:{value:0},px:{value:.002}};
const obj=new T.Mesh(geo,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
/* a 처음 위치, 태어난 때 / b 속도, 수명 / c 공기 저항, 중력, 머무는 시간, 꼬리 길이(초) / e 색, 굵기 / f 바뀔 색, 깜빡임 / n 씨앗, 꼬리의 불티, 색이 바뀌는 때, 사라지기 시작하는 때 */
vertexShader:`attribute vec4 a,b,c,e,f,n;uniform float t,px;varying vec3 v;varying vec4 w;varying vec2 h;
vec3 at(float s){s=max(s,0.);float k=c.x,m=max(s-c.z,0.);vec3 p=a.xyz+b.xyz*(1.-exp(-k*s))/k;p.y-=c.y/k*(m-(1.-exp(-k*m))/k);p.x+=(fract(n.x*13.7)-.5)*c.y*m*min(m,2.2)*.25;return p;}
vec4 pr(float s){return projectionMatrix*modelViewMatrix*vec4(at(s),1.);}
void main(){float s=t-a.w,q=s/b.w;gl_Position=vec4(2.,2.,2.,1.);v=vec3(0.);w=vec4(0.);h=vec2(0.);if(s<=0.||q>=1.)return;
float u=position.x,L0=min(c.w*(c.z>0.?.05+.95*max(exp(-s*5.),smoothstep(c.z,c.z+.6,s)):1.),s);
/* 거의 멈춘 별은 꼬리의 방향을 믿을 수 없어 별이 잘린 조각처럼 보인다. 별 하나가 통째로 같은 값을 쓰게 하고, 짧으면 방향 없는 둥근 점으로 그린다 */
vec4 H=pr(s),K=pr(s-L0);if(H.w<1.||K.w<1.)return;vec2 P=vec2(projectionMatrix[0][0],projectionMatrix[1][1]),Q=(H.xy/H.w-K.xy/K.w)/P;float lt=length(Q)/max(e.w/H.w,px),L=lt<.35?0.:L0*smoothstep(.35,3.,lt),d=max(L/${SEG}.,.004);vec4 o=pr(s-u*L),A=pr(s-u*L+(u<.01?0.:d)),B=pr(s-u*L-d);if(o.w<1.||A.w<1.||B.w<1.)return;
vec2 D=(A.xy/A.w-B.xy/B.w)/P;float l=length(D);D=lt<.35?vec2(0.,1.):normalize(mix(normalize(Q),l>1e-6?D/l:normalize(Q),smoothstep(2.,6.,lt)));
float z=e.w/o.w*mix(1.,.6,smoothstep(n.w*.7,1.,q))*(c.z>0.?1.:mix(.22,1.,smoothstep(.04,.55,s))),r=max(z,px),m=smoothstep(.35,2.,lt),W=r*mix(1.,.42,u*m);/* 멈춘 별은 방향 없는 둥근 점 */o.xy+=(D*position.z+vec2(-D.y,D.x)*position.y)*W*P*o.w;/* 숫자, 국기, 글자의 별(머무는 별)은 건물에 잘리지 않는다. 12m 안의 사람만 앞에 온다 */if(c.z>0.&&o.w>12.){vec4 Z=projectionMatrix*vec4(0.,0.,-12.,1.);o.z=Z.z/Z.w*o.w;}gl_Position=o;
float tw=mix(1.,pow(.5+.5*sin(t*(5.+6.*n.x)+n.x*60.),3.)*1.9,f.w*smoothstep(.12,.3,q)),o1=n.w+.12+(.88-n.w)*.6*fract(n.x*7.31),fade=1.-smoothstep(o1-.13,o1,q);/* 다 같이 흐려지면 겹친 자리가 탁해진다. 별마다 다른 때에 또렷한 채로 꺼진다 */
vec3 C=mix(e.rgb,f.rgb,smoothstep(n.z-.07,n.z+.07,q));C=mix(C,vec3(1.,.93,.8)*max(C.r,max(C.g,C.b)),.6*exp(-s*6.));
/* 막 터진 자리에 별이 다 겹쳐 하얀 공이 되지 않게 */C*=mix(.025,1.,smoothstep(.02,.36,s));v=C*fade*tw*min(1.,z*z/(r*r)+.12);w=vec4(position.z,position.y,u*m,(s-u*L)*46.);h=vec2(n.x,n.y);}`,
fragmentShader:`varying vec3 v;varying vec4 w;varying vec2 h;
void main(){float d=dot(w.xy,w.xy);if(d>1.)discard;
/* 또렷한 심과 옅은 빛무리 */
float i=1.7*exp(-d*24.)+.14*exp(-d*4.)*(1.-d),k=pow(1.-w.z,1.35)*mix(1.,.6,step(.001,w.z));
/* 꼬리의 불티: 지나간 자리에 남아 저마다 빛나는 둥근 알갱이. 굵은 꼬리는 여러 줄로 나누고, 느려져 칸이 납작해지면 칸을 합쳐 빗살처럼 보이지 않게 한다 */
float Y=max(fwidth(w.y),1e-4),X=max(fwidth(w.w),1e-5),n=clamp(floor(2./Y/6.),1.,9.),hr=2./Y/n,lv=exp2(max(0.,ceil(log2(X*hr)))),ha=lv/X,ro=(w.y*.5+.5)*n,rw=min(floor(ro),n-1.),al=w.w/lv+rw*.37,c=floor(al),g=fract(sin(c*12.98+h.x*78.2+rw*37.7)*43758.5),g2=fract(g*57.3),g3=fract(g*913.7);
float ra=(.2+.16*g3)*min(hr,ha),y=(ro-rw-.5-(g2-.5)*(1.-.8*min(1.,2.*ra/hr)))*hr,x=(fract(al)-.5-(g3-.5)*(1.-min(1.,3.*ra/ha)))*ha,p=(exp(-(x*x+y*y)/(ra*ra))*(.25+4.*g*g*g)*(n<1.5?1.4:1.)+.16)*exp(-w.y*w.y*2.6)*(1.-d);
float t=h.y*smoothstep(.02,.16,w.z);vec3 q=v*k*mix(i,p*1.25,t);
gl_FragColor=vec4(q+dot(v,vec3(.3))*exp(-d*70.)*.8*k*(1.-t),1.);
#include <colorspace_fragment>
}`}));obj.frustumCulled=false;obj.visible=false;const v2=new T.Vector2;
obj.onBeforeRender=(R,_,cam)=>{const rt=R.getRenderTarget();U.px.value=2.4/(cam.projectionMatrix.elements[5]*(cam.userData.tall||1)*(rt?rt.height:R.getDrawingBufferSize(v2).y)/2);obj.material.uniformsNeedUpdate=true};S.add(obj);

let head=0,mark=0,count=0,end=0,clock=0,flashAt=-9,flashes=[];
/* 별 하나. p: life 수명, k 공기 저항, g 중력, len 꼬리(초), size 굵기, c d 색, tw 깜빡임, glit 꼬리의 불티, sw 색이 바뀌는 때, fade 사라지기 시작하는 때, hold 머무는 시간 */
const put=(x,y,z,vx,vy,vz,t,p,c=p.c,d=p.d||c,dim=1)=>{const i=head*STRIDE;head=(head+1)%N;count++;
data[i]=x;data[i+1]=y;data[i+2]=z;data[i+3]=t;data[i+4]=vx;data[i+5]=vy;data[i+6]=vz;data[i+7]=p.life;data[i+8]=p.k;data[i+9]=p.g;data[i+10]=p.hold||0;data[i+11]=p.len||.05;
for(let j=0;j<3;j++){data[i+12+j]=c[j]*dim;data[i+16+j]=d[j]*dim}data[i+15]=p.size;data[i+19]=calm?0:p.tw||0;data[i+20]=Math.random();data[i+21]=p.glit||0;data[i+22]=p.sw??2;data[i+23]=p.fade??.45;end=Math.max(end,t+p.life)};
const upload=()=>{if(!count)return;const n=Math.min(count,N),s=mark;if(s+n<=N)ib.addUpdateRange(s*STRIDE,n*STRIDE);else{ib.addUpdateRange(s*STRIDE,(N-s)*STRIDE);ib.addUpdateRange(0,(s+n-N)*STRIDE)}ib.needsUpdate=true;mark=head;count=0};
/* 공 모양으로 고르게 */
const ball=(n,f)=>{for(let i=0;i<n;i++){const u=1-2*(i+.5)/n,s=Math.sqrt(1-u*u),a=i*2.39996;f(Math.cos(a)*s,u,Math.sin(a)*s,i)}};
const num=(n,o)=>Math.max(6,Math.round(n*dens*(o.few||1)));

/* 불꽃 종류. o: x y z 위치, r 반지름, t 터지는 때, c d 색, rn 난수, X 보는 사람의 오른쪽(납작한 모양을 마주 보게). 속도 = 반지름 × 저항이라 어떤 크기든 r에서 멈춘다 */
const go=(o,x,y,z,p,c=o.c,d=p.d||c,t=o.t)=>{const q=o.r*p.k;put(o.x,o.y,o.z,x*q,y*q,z*q,t,{...p,g:p.g*o.r,size:p.size*o.r},c,d)};
const flat=(o,x,y,p,c,d,t)=>go(o,x*o.X[0],y,x*o.X[1],p,c,d,t);
const jit=(o,a=.06)=>1-a*o.rn();
const KINDS={
/* 둥근 꽃: 색이 한 번 바뀌고, 가운데에 다른 색 심이 있다 */
peony(o){const e={life:2.9,k:2.1,g:.13,size:.044,len:.2,sw:.42,fade:.55};ball(num(210,o),(x,y,z)=>{const j=jit(o);go(o,x*j,y*j,z*j,e,o.c,o.d)});ball(num(34,o),(x,y,z)=>go(o,x*.36,y*.36,z*.36,{...e,size:.026},W,GOLD))},
/* 빛살: 가운데에서 끝까지 이어지는 색 꼬리 */
chrys(o){const e={life:2.8,k:1.7,g:.16,size:.026,len:.75,fade:.42,sw:.5,glit:.25};ball(num(92,o),(x,y,z)=>{const j=jit(o,.1);go(o,x*j,y*j,z*j,e,o.c,o.d)})},
/* 금빛 갈기: 불티를 흘리며 길게 늘어진다 */
kamuro(o){const m=o.m||GOLD,e={life:5.4*(o.long||1),k:1.15,g:.3,size:.021,len:1.7,glit:.92,fade:.5,tw:.25};ball(num(150,o),(x,y,z)=>{const j=.88*jit(o,.22);go(o,x*j,y*j+.1,z*j,e,m,m)})},
willow(o){KINDS.kamuro({...o,m:o.m||SILVER})},
/* 야자수: 굵은 줄기 여남은 개가 휘어 내려온다 */
palm(o){const n=Math.max(8,Math.round(13*(o.few||1)));for(let i=0;i<n;i++){const a=(i+o.rn()*.3)*TAU/n,u=.28+o.rn()*.55,s=Math.sqrt(1-u*u);go(o,Math.cos(a)*s,u,Math.sin(a)*s,{life:3.4,k:1.35,g:.42,size:.062,len:1.15,glit:.55,fade:.55,sw:.55},GOLD,o.c)}},
/* 고리와 토성 */
ring(o){const e={life:2.5,k:2,g:.08,size:.036,len:.13,fade:.55,sw:.5},n=num(84,o);for(let i=0;i<n;i++){const a=i*TAU/n;flat(o,Math.cos(a),Math.sin(a),e,o.c,o.d);if(i%2)flat(o,Math.cos(a)*.62,Math.sin(a)*.62,e,o.d,o.c)}},
saturn(o){const e={life:2.6,k:2,g:.1,size:.032,len:.12,fade:.5},A=(o.rn()<.5?-1:1)*.42,n=num(66,o);ball(num(84,o),(x,y,z)=>go(o,x*.52,y*.52,z*.52,e,o.c));for(let i=0;i<n;i++){const a=i*TAU/n,x=Math.cos(a),y=Math.sin(a)*.3;flat(o,x*Math.cos(A)-y*Math.sin(A),x*Math.sin(A)+y*Math.cos(A),{...e,size:.038},o.d)}},
/* 마주 보는 하트 */
heart(o){const e={life:3,k:2.2,g:.08,size:.04,len:.14,fade:.55},n=num(130,o);for(let i=0;i<n;i++){const a=i*TAU/n,x=Math.sin(a)**3,y=(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;flat(o,x*.95,y*.95+.06,e,o.c);if(i%2)flat(o,x*.66,y*.66+.06,{...e,size:.03},o.d)}},
/* 십자 갈라짐: 날아가던 별이 저마다 넷으로 */
crossette(o){const k=1.6,T1=.8,g=.05,e={life:T1+.05,k,g,size:.05,len:.42,fade:.9,glit:.3},E=1-Math.exp(-k*T1);ball(Math.max(9,Math.round(22*(o.few||1)*Math.sqrt(dens))),(x,y,z)=>{const m=.72;go(o,x*m,y*m,z*m,e,GOLD);const X=o.x+x*m*o.r*E,Y=o.y+y*m*o.r*E,Z=o.z+z*m*o.r*E;for(let i=0;i<4;i++){const a=i*TAU/4+.785,r=o.r*.3;put(X,Y,Z,Math.cos(a)*o.X[0]*r*2.2,Math.sin(a)*r*2.2,Math.cos(a)*o.X[1]*r*2.2,o.t+T1,{life:2,k:2.2,g:o.r*.12,size:o.r*.048,len:.4,fade:.55},o.c,o.d)}})},
/* 별가루: 작은 별이 구름처럼 떠서 저마다 깜빡이며 가라앉는다 */
glitter(o){const m=o.m||SILVER;ball(num(230,o),(x,y,z)=>{const j=Math.cbrt(.1+o.rn()*.9);go(o,x*j,y*j,z*j,{life:3.6+o.rn()*1.6,k:1.9,g:.13,size:.017,len:.12,tw:1,fade:.6},m,o.rn()<.4?GOLD:m)})},
/* 천륜: 작은 꽃이 잇달아 핀다 */
thousand(o){const n=Math.max(7,Math.round(15*Math.sqrt(dens)*(o.few||1)));ball(n,(x,y,z,i)=>{const j=.72,c=PAL[(i*3+(o.rn()*8|0))%8],q={...o,x:o.x+(x*o.X[0]-z*o.X[1])*o.r*j,y:o.y+y*o.r*j,z:o.z+(x*o.X[1]+z*o.X[0])*o.r*j,r:o.r*.3,t:o.t+.3+i*.1};ball(num(26,{}),(a,b,g)=>go(q,a,b,g,{life:1.7,k:2.4,g:.12,size:.075,len:.12,fade:.45},c,W))})},
/* 도는 해: 살이 한 바퀴 돌며 차례로 뻗는다 */
sun(o){const n=num(110,o),turn=o.turns||2,D=o.dur||1.9;for(let i=0;i<n;i++){const a=i/n*turn*TAU*(o.back?-1:1);flat(o,Math.cos(a),Math.sin(a),{life:2,k:2,g:.1,size:.026,len:.6,glit:.55,fade:.4,sw:.5},o.c,o.d,o.t+i/n*D)}},
/* 종소리: 고리 하나가 천천히 멀리 퍼진다 */
wave(o){const n=num(110,o);for(let i=0;i<n;i++){const a=i*TAU/n,C=Math.cos(a),D=Math.sin(a),k=.3*o.r;/* 가운데에서 다 겹쳐 노란 접시로 보이지 않게 작은 고리에서 시작한다 */flat({...o,x:o.x+C*k*o.X[0],y:o.y+D*k,z:o.z+C*k*o.X[1],r:o.r*.72},C,D,{life:3.6,k:.85,g:.02,size:.024,len:.5,glit:.5,fade:.3,sw:.45},o.c,o.d)}}};
const RN=11,rg=new T.InstancedBufferGeometry,ra=new Float32Array(RN*12);rg.setAttribute('position',new T.BufferAttribute(new Float32Array([0,-1,0,0,1,0,1,-1,0,1,1,0]),3));rg.setIndex([0,1,2,2,1,3]);{const b=new T.InstancedInterleavedBuffer(ra,12);['a','b','c'].forEach((n,i)=>rg.setAttribute(n,new T.InterleavedBufferAttribute(b,4,i*4)));rg.userData.b=b}
const RU={t:{value:0},on:{value:0}},rays=new T.Mesh(rg,new T.ShaderMaterial({uniforms:RU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,
vertexShader:`attribute vec4 a,b,c;uniform float t;varying vec2 w;varying vec3 v;void main(){vec3 d=normalize(b.xyz+vec3(sin(t*.35+a.w)*.05*c.w,0.,0.)),p=a.xyz+d*b.w*position.x;vec4 o=modelViewMatrix*vec4(p,1.);vec2 e=(modelViewMatrix*vec4(d,0.)).xy;e=normalize(e+1e-5);o.xy+=vec2(-e.y,e.x)*position.y*(2.+position.x*7.*c.w);w=position.xy;v=c.rgb;gl_Position=projectionMatrix*o;}`,
fragmentShader:`uniform float on;varying vec2 w;varying vec3 v;void main(){gl_FragColor=vec4(v*on*exp(-w.y*w.y*5.)*pow(1.-w.x,1.4)*smoothstep(0.,.02,w.x),1.);
#include <colorspace_fragment>
}`}));rays.frustumCulled=false;rays.visible=false;S.add(rays);let rayId='';
const shine=(id,p)=>{const R=RAYS[id],q=p%CYCLE,on=R&&p>=0&&p<LENGTH?Math.min(1,q/1.5)*Math.min(1,Math.max(0,(97-q)/3)):0;rays.visible=on>0;if(!on)return;if(rayId!==id){rayId=id;R.forEach(([x,y,z,a,b,c,l,w,h],i)=>{const C=hex(h);ra.set([x,y,z,i*1.7,a,b,c,l,C[0]*.5,C[1]*.5,C[2]*.5,R.length>2&&!calm?1:0],i*12)});rg.instanceCount=R.length;rg.userData.b.needsUpdate=true}RU.on.value=on;RU.t.value=q};
/* 붉은 줄기가 가운데에서 햇살처럼 퍼지면 욱일기를 떠올리게 한다. 줄기가 긴 모양에 붉은색이 오면 점으로 피는 둥근 꽃으로 바꾼다 */
const reddish=c=>c[0]>2.2*c[1]&&c[0]>2.2*c[2];for(const k of['chrys','sun','wave','willow','kamuro']){const f=KINDS[k];KINDS[k]=o=>[o.c,o.d,o.m].some(c=>c&&reddish(c))?KINDS.peony(o):f(o)}
const names=['peony','chrys','ring','saturn','palm','crossette','glitter','thousand','heart'];

const rise=(x,z,y,t,c,size,from=0)=>{const k=1.25,h=Math.max(20,y-from),q=h*k/(1-Math.exp(-k*RISE));put(x,from,z,0,q,0,t-RISE,{life:RISE,k,g:0,size,len:.42,glit:.7,fade:.75},c,c,.8)};
/* 지금 핀 불꽃의 자리와 크기. 시험에서 화면 안에 드는지 잰다 */const shown=[];
const shell=(kind,o)=>{o={few:1,rn:Math.random,c:GOLD,d:W,X:[1,0],...o};if(o.rise!==false){rise(o.x,o.z,o.y,o.t,GOLD,o.r*.03,o.from||0);ear?.('rise',o)}KINDS[kind](o);if(!o.soft)put(o.x,o.y,o.z,0,0,0,o.t,{life:.5,k:1,g:0,size:o.r*.3,fade:0},o.c,o.c,.16);/* 소리는 모두 내고, 하늘을 밝히는 빛은 soft가 아닌 것만 */flashes.push([o.t,o.c,kind,o]);if(o.stage){shown.push([o.x,o.y,o.z,o.r,o.t,kind,o.c,o.d]);if(shown.length>80)shown.shift()}};

/* ── 무대: 보는 화면에서 건물에 가리지 않는 하늘. u v는 무대의 -1~1, 크기 1은 무대에 꼭 차는 반지름 ──
v: x y z 눈, yaw 방향, up 올려다보는 각, vf 세로 시야각, asp 가로/세로, off 화면을 밀어 둔 비율, sky 트인 하늘 */
const stage=(v,D,low=0)=>{/* 아래를 보고 있어도 땅이 아니라 하늘에서 터진다 */const up=Math.max(.2,v.up),cu=Math.cos(up),su=Math.sin(up),cy=Math.cos(v.yaw),sy=Math.sin(v.yaw),F=[sy*cu,su,-cy*cu],X=[cy,0,sy],Y=[-sy*su,cu,cy*su],ty=Math.tan(v.vf/2),tx=ty*v.asp,g=v.sky,
see=(m,e)=>{const a=v.yaw+m,d=[Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)],f=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],z=Math.max(.05,f(d,F));return[f(d,X)/z/tx,f(d,Y)/z/ty+2*v.off]};
let y1=.94,y0=Math.max(-.62,Math.min(.2,see(g.m,g.e)[1]))-low;y0=Math.max(y0,Math.min(.2,Math.tan(.1-up)/ty+2*v.off));if(g.top<1.5)y1=Math.min(y1,Math.max(y0+.7,see(g.m,g.top)[1]));/* 좁은 틈은 위로 갈수록 더 좁아 보인다. 넓은 아래쪽에 맺히게 */if(g.w<.5&&!low)y1=Math.min(y1,Math.max(y0+.5,.3));const mid=Math.min(1.2,g.e+.25);let x0=Math.max(-.95,see(g.m-g.w/2,mid)[0]),x1=Math.min(.95,see(g.m+g.w/2,mid)[0]);/* 살핀 폭이 다 트였으면 화면 너비를 다 쓴다 */if(g.w>=g.h*2.9){x0=-.95;x1=.95}{/* 좁은 틈에서는 글자가 건물에 가리지 않게 작아진다. 절정은 건물 뒤까지 넓게 편다 */const q=low?.45:v.asp>1?.15:.22;if(x1-x0<q*2){const c=Math.max(q-.95,Math.min(.95-q,(x0+x1)/2));x0=c-q;x1=c+q}}
const A=(x1-x0)/2*tx*D,B=(y1-y0)/2*ty*D,cx=(x0+x1)/2*tx*D,cyy=((y0+y1)/2-2*v.off)*ty*D,R=Math.min(A,B),lim=(a,m)=>Math.max(-m,Math.min(m,a));
const point=(p,q)=>({x:v.x+D*F[0]+p*X[0]+q*Y[0],y:v.y+D*F[1]+q*Y[1],z:v.z+D*F[2]+p*X[2]+q*Y[2]});
return{A,B,R,X:[cy,sy],Y,F,D,/* 반지름 f의 불꽃을 무대 안에 넣는다 */put:(u,w,f=0)=>{const r=f*R*.97;return{...point(cx+lim(u*A,Math.max(0,A-r)),cyy+lim(w*B,Math.max(0,B-r))),r,X:[cy,sy]}}}};

const span=(st,tall,o)=>Math.min(st.A*(o.wide||.92),st.B*(o.high||.86)/tall,st.D*.5);
/* 그림 둘레의 밤하늘을 채운다. 한 점에서 터진 별이 그림 자리만 비우고 무대 가득 흩어져 반짝이며 가라앉는다 */
const veil=(st,tall,o)=>{const w=span(st,tall,o),h=w*tall,c=st.put(0,o.v||0,0),X=st.X,Y=st.Y,F=st.F,rn=Math.random,n=Math.round((small?170:330)*(calm?.45:1)*(o.n||1)),L=o.life||3.4,k=1.9;
for(let i=0;i<n;i++){let a,b,j=0;do{a=(rn()*2-1)*st.A;b=(rn()*2-1)*st.B*.96}while((Math.abs(a)<w*1.04+st.R*.03&&Math.abs(b)<h*1.12+st.R*.03||Math.hypot(a/st.A,b/st.B)>1.2)&&++j<30);if(j>=30)continue;
const z=(.15+rn()*.35)*st.R,m=o.c[i%o.c.length],q=X[0]*a+Y[0]*b+F[0]*z,e=Y[1]*b+F[1]*z,g=X[1]*a+Y[2]*b+F[2]*z;
const f=o.open?0:Math.min(.92,1/Math.max(Math.abs(a)/w,Math.abs(b)/h)*1.06);put(c.x+q*f,c.y+e*f,c.z+g*f,q*k*(1-f),e*k*(1-f),g*k*(1-f),o.t+rn()*.12,{life:L*(.7+rn()*.6),k,g:st.R*.05,size:st.R*(.008+rn()*rn()*.017),len:.8,glit:.6,tw:.5,fade:.55,sw:.5},m,rn()<.35?W:m)}};
/* 알갱이 그림: 여러 발이 터지며 흩어진 알갱이가 날아와 모양으로 맺히고, 저마다 다른 때에 꼬리를 끌며 떨어진다 */
const picture=(st,pts,o)=>{const tall=pts.reduce((m,q)=>Math.max(m,Math.abs(q[1])),0),w=span(st,tall,o),c=st.put(0,o.v||0,0),X=st.X,Y=st.Y,F=st.F,cell=w*2/o.cols,quick=o.quick,
hubs=o.hubs||[[-.62,.3],[-.3,-.35],[0,.3],[.32,-.35],[.62,.3]],P=(x,y,z)=>[c.x+X[0]*x+Y[0]*y+F[0]*z,c.y+Y[1]*y+F[1]*z,c.z+X[1]*x+Y[2]*y+F[2]*z];
const H=hubs.map(([a,b],i)=>{const p=P(a*w,b*w*tall,0);if(!quick){if(!i)ear?.('rise',c);rise(p[0],p[2],p[1],o.t+(o.sweep?o.sweep(a/2+.5,0):0),GOLD,w*.016);flashes.push([o.t+i*.02,GOLD,'peony',{x:c.x,y:c.y,z:c.z,r:w*.5}])}return[a,b,p]});
const k=quick?11:4.6,rn=Math.random;for(const[px,py,col,q=0,li=0]of pts){const x=px*w+(rn()-.5)*cell*.5,y=py*w+(rn()-.5)*cell*.5+Math.sin(px*4)*w*(o.wave||0),z=(rn()-.5)*w*.22;let h=H[0],bd=9;for(const m of H){const d=Math.hypot(m[0]-px,m[1]*tall-py)+rn()*.5;if(d<bd){bd=d;h=m}}
const[a,b,p]=h,e=P(x,y,z),big=.62+rn()**2*.95,stay=o.stay+rn()*(quick?.1:1.3),fall=o.fall;
put(p[0],p[1],p[2],(e[0]-p[0])*k,(e[1]-p[1])*k,(e[2]-p[2])*k,o.t+(o.sweep?o.sweep(q,li):0)+rn()*(quick?.02:.16),{life:stay+fall*(.7+rn()*.6),k,g:w*(quick?.9:1.1),hold:stay,len:quick?.1:.5,size:cell*(o.fat||.66)*big,tw:quick?0:.4,glit:quick?0:.6,sw:quick?2:.86,fade:quick?.72:.6},col.map(v=>v*(.6+rn()*.75)),quick?col:GOLD)}
shown.push([c.x,c.y,c.z,0,o.t,'picture'])};

/* ── 순서표 ── */
let script=[],next=0,key='',base=0,was=['',0];
/* 도시의 큰 건축물. x z 가운데, h 높이, r 높이마다의 반지름 */
const FAR={sydney:760,hongkong:620,taipei:225,dubai:285};
const BRIDGE=(u,up)=>({x:93+Math.cos(1.0996)*u*252,y:(up?5:1.5+12.5*(1-u*u)+4)*8,z:-612-Math.sin(1.0996)*u*252});
const TOWER={dubai:{x:-161,z:-189,h:284,from:36,r:q=>27*(1-q)**.8+3},taipei:{x:81,z:-22,h:400,from:90,r:q=>q<.86?26:12}},ROOF={x:-144,z:-75,y:50,w:20};
/* 건축물에서 하늘로 뻗는 빛줄기. [x, y, z, 오른쪽, 위, 길이, 굵기, 색]. 번쩍이지 않고 천천히 흔들린다 */
const RAYS={paris:[...Array(11)].map((_,i)=>{const u=i/5-1;return[ROOF.x+.434*u*ROOF.w,ROOF.y,ROOF.z-.9*u*ROOF.w,.434*Math.sin(u*1.15),Math.cos(u*1.15),-.9*Math.sin(u*1.15),300,2.6,i%4===3?0x7a4dff:0x2a62ff]}),
dubai:[-1,1].map(s=>[-161+s*27,30,-189+30,-s*.095,.99,0,258,1.5,0xffe6b8]),taipei:[-1,1].map(s=>[81+s*25+9,90,-22+27-s*8,0,1,0,300,1.8,0xfff0d0])};
const plan=(id,colors,rn,n)=>{const L=[],kr=seeded(n*31+7),on=(t,f,late=.7)=>L.push([t,f,late]),F=colors.map(hex),D=FAR[id]||330,keep=()=>!calm||kr()<.45,st=v=>v.st||(v.st=stage(v,D)),/* 절정에는 건물 옆의 낮은 하늘까지 쓴다 */wide=v=>v.wd||(v.wd=stage(v,D,id==='taipei'||id==='dubai'?.55:.2)),up=id==='taipei'||id==='dubai'?150:0;
/* 넉 초 동안은 어울리는 두 빛깔만 쓴다. 아무 색이나 섞으면 겹친 자리가 탁해진다 */const shift=rn()*TONE.length|0,tone=t=>TONE[(Math.floor(t/4)+shift)%TONE.length];
/* 한 발. u v 무대의 자리, f 크기. 색을 안 주면 뽑는다 */
const S=(t,kind,u,w,f,ex={})=>{const[a,b]=tone(t),s=rn()*1e9|0;if(!keep()&&!ex.must)return;on(t-RISE,(v,now)=>{const p=(ex.wide?wide(v):st(v)).put(u,w,f);shell(kind,{from:up&&Math.max(0,p.y-up),c:a,d:b,stage:true,...p,...ex,few:(ex.few||1)*(calm?.6:1),t:now+RISE,rn:seeded(s)})})};
/* 부채: 무대 아래에서 여러 줄기가 벌어진다. 끝이 무대 안에 든다 */
const comet=(p,dx,dy,dz,len,t,c,ex={})=>{const k=1.3;put(p.x,p.y,p.z,dx*len*k*1.1,dy*len*k*1.1,dz*len*k*1.1,t,{life:1.9,k,g:len*.12,size:len*(up?.028:.016),len:.6,glit:.5,fade:.45,sw:.6,...ex},c,ex.d||GOLD)};
const fan=(t,u,cnt,spread,h,c,gap=0,ex={})=>{if(!keep())return;on(t,(v,now)=>{const s=st(v),p=s.put(u,-1,0),l=s.B*2*h;for(let i=0;i<cnt;i++){const a=cnt>1?(i/(cnt-1)*2-1)*spread:spread;comet(p,s.X[0]*Math.sin(a)+s.Y[0]*Math.cos(a),s.Y[1]*Math.cos(a),s.X[1]*Math.sin(a)+s.Y[2]*Math.cos(a),l,now+i*gap,c,ex)}})};
/* 건축물의 한 점에서 화면을 따라 뻗는다. a 위에서 오른쪽으로 기운 각 */
const jet=(p,v,a,len,t,c,ex)=>comet(p,Math.cos(v.yaw)*Math.sin(a),Math.cos(a),Math.sin(v.yaw)*Math.sin(a),len,t,c,ex);
const quiet=calm?.45:1;
/* 층층 나무: 탑의 여러 층이 한꺼번에 양옆으로 뿜는다. 끝 색이 다른 휘는 줄기와 짧은 흰 꽃술이 층마다 번갈아 나온다 */
const tree=(t,T0,cs,len=78,lv=8)=>{if(!keep())return;on(t,(v,now)=>{const cy=Math.cos(v.yaw),sy=Math.sin(v.yaw);for(let i=0;i<lv;i++){const q=(i+.35)/lv,y=T0.from+(T0.h-T0.from)*q,c=cs[i%cs.length],l=len*(1.1-.45*q);for(const s of[-1,1]){const p={x:T0.x+cy*s*T0.r(q),y,z:T0.z+sy*s*T0.r(q)};
for(let j=0;j<(small?6:8);j++)jet(p,v,s*(.62+j*(small?.17:.125)),l*(.82+.3*rn2()),now+i*.03+rn2()*.08,[1,.86,.8],{d:c,sw:.32,g:l*.5,life:2.3,len:.75,glit:.25,size:l*.03,fade:.5});
for(let j=0;j<(small?4:7);j++)jet(p,v,s*(.35+rn2()*1.2),l*.42,now+i*.03+rn2()*.1,W,{d:W,g:l*.16,life:1.7,len:.4,glit:.85,size:l*.024})}}})};
/* 거친 꼬리 부채: 굵은 줄기가 불티를 흘리며 솟아 휘고, 끝에 색 별이 달린다 */
const rough=(t,at,c,tip,len,n=5,spread=.5)=>{if(!keep())return;on(t,(v,now)=>{const p=at(v),cy=Math.cos(v.yaw),sy=Math.sin(v.yaw);for(let i=0;i<n;i++){const a=(i/(n-1)*2-1)*spread+(rn2()-.5)*.12,l=len*(.8+.35*rn2());comet(p,cy*Math.sin(a),Math.cos(a),sy*Math.sin(a),l,now+rn2()*.12,c,{d:c,g:l*.36,life:3.1,len:1.35,glit:.95,size:l*.021,fade:.55});
if(tip){const T1=1.15,e=l*1.1*(1-Math.exp(-1.3*T1)),X=p.x+cy*Math.sin(a)*e,Y=p.y+Math.cos(a)*e-l*.16,Z=p.z+sy*Math.sin(a)*e;for(let j=0;j<(small?5:8);j++){const b=rn2()*TAU,w=l*(.12+.12*rn2())*2;put(X,Y,Z,cy*Math.cos(b)*w,Math.sin(b)*w,sy*Math.cos(b)*w,now+T1,{life:1.9,k:2,g:l*.12,size:l*.02,len:.16,fade:.5},tip[(i+j)%tip.length])}}}})};
/* 불꽃 빛에 물든 옅은 연기 */
const haze=(t,u,w,f,c)=>on(t,(v,now)=>{if(calm)return;const p=wide(v).put(u,w,0),R0=st(v).R*f;put(p.x,p.y,p.z,R0*.1,R0*.12,0,now,{life:4.5,k:.4,g:0,size:R0,len:.01,fade:.35},c.map(q=>q*.05))});

/* 0. 카운트다운 숫자 */
if(!n)for(let i=10;i>0;i--)on(-i,(v,now)=>picture(st(v),words([String(i)],small?22:30,(q,l,y)=>[1.1,.42+.36*y,.06+.26*y]),{t:now,quick:true,hubs:[[0,0]],stay:.72,fall:.24,cols:small?38:54,fat:1,wide:.62,high:.7}));
/* 1. 국기: 알갱이로 맺혔다가 쏟아지고, 같은 색의 큰 꽃이 잇는다 */
const FB={high:.68},NB={high:.6},HB={high:.74};
on(-RISE,(v,now)=>picture(st(v),PICTURES[id](small?46:68),{t:now+RISE,stay:2.3,fall:1.9,cols:small?46:68,fat:.8,wave:.05,...FB}),RISE+.7);
/* 그림이 떠 있는 동안에도 둘레가 쉬지 않는다: 하늘 가득 별이 흩어지고, 박자마다 양옆에서 솟고, 빈 자리에서 꽃이 핀다 */
const dress=(t0,len,box,tall,cs)=>{const T=v=>typeof tall==='function'?tall(v):tall;for(let i=0;i*1.5<len-.4;i++)on(t0+i*1.5,(v,now)=>veil(st(v),T(v),{...box,t:now,c:i%2?[SILVER,[.5,.42,1]]:[SILVER,[.3,.5,1]],n:i?.7:1.15,open:!i&&!t0}));
for(let i=0;i<len*2;i++){const s=i%2?1:-1,c=cs[i%cs.length];fan(t0+i*.5,s*.9,3,.16,i%4<2?.5:.34,c,0,{d:c});if(i%2===0){const q=i/2,kd=['peony','crossette','palm','peony'][q%4],a=cs[q%cs.length],b=cs[(q+1)%cs.length],sd=rn()*1e9|0;if(!keep())continue;on(t0+i*.5+.25-RISE,(v,now)=>{const S0=st(v),h=span(S0,T(v),box)*T(v)/S0.B,wd=span(S0,T(v),box)/S0.A,tallSky=1-h>1-wd,f=tallSky?Math.max(.3,Math.min(.55,(1-h)*S0.B/S0.R*.62)):Math.max(.3,Math.min(.55,(1-wd)*S0.A/S0.R*.62)),p=tallSky?S0.put((q%2?1:-1)*.5,q%4<2?1:-.95,f):S0.put(q%2?1:-1,q%4<2?.7:-.05,f);shell(kd,{c:a,d:b,stage:true,...p,t:now+RISE,rn:seeded(sd),few:calm?.5:.8})})}}};
{const c=FLAG[id];const tl={taipei:2/3,seoul:2/3,paris:2/3,sydney:.5,london:.5,dubai:.5,newyork:.53,hongkong:.72}[id];dress(0,4,FB,tl,[c[0],c[2],c[1]]);S(4,'peony',-.62,.1,.68,{c:c[0],d:c[1],must:1});S(4.5,'peony',.62,.2,.68,{c:c[2],d:c[1],must:1});S(5.5,'chrys',0,.3,.95,{c:c[1],d:c[0],must:1});for(let i=0;i<9;i++)fan(6+i*.125,(i/4-1)*.85,2,.12,.55,c[i%3]);S(6.5,'palm',-.6,.3,.7);S(7,'palm',.6,.3,.7)}
/* 2. 2027: 숫자가 하나씩 */
on(8-RISE,(v,now)=>picture(st(v),words(['2027'],small?22:30,(q,l,y)=>[1.05,.42+.4*y,.08+.36*y]),{t:now+RISE,stay:2.4,fall:1.8,cols:small?70:98,fat:1,hubs:[[-.75,0],[-.25,0],[.25,0],[.75,0]],...NB,sweep:q=>Math.floor(Math.min(.99,q)*4)*.25}),RISE+.7);
dress(8,4,NB,.22,[GOLD,PAL[7],PAL[4]]);S(12.5,'saturn',0,.3,.9,{must:1});S(13.5,'palm',-.6,.25,.75);S(14,'palm',.6,.35,.75);for(let i=0;i<9;i++)fan(14.5+i*.125,(1-i/4)*.85,2,.12,.55,PAL[i%8]);
/* 3. HAPPY NEW YEAR */
on(16-RISE,(v,now)=>{const tl=v.asp<.9,lines=tl?['HAPPY','NEW','YEAR']:['HAPPY','NEW YEAR'],tone=[hex(0xff7fb4),hex(0xffdc82),hex(0x7fdcff)];picture(st(v),words(lines,small?16:22,(q,l)=>tone[l]),{t:now+RISE,stay:2.9,fall:1.9,cols:tl?67:116,fat:1,...HB,sweep:(q,l)=>l*.5,hubs:tl?[[-.5,.65],[.5,.65],[0,0],[-.4,-.65],[.4,-.65]]:[[-.5,.5],[.5,.5],[-.6,-.5],[0,-.5],[.6,-.5]]})},RISE+.7);
dress(16,5,HB,v=>v.asp<.9?.95:.36,[hex(0xff7fb4),hex(0x7fdcff),hex(0xffdc82)]);S(21.5,'heart',0,.25,.95,{c:hex(0xff4f8f),d:hex(0xffb3d0),must:1});S(22.5,'crossette',-.6,.3,.7);S(23,'crossette',.6,.3,.7);

/* 4. 도시마다 다른 막 (24~40초). 한 번에 두세 송이만 핀다 */
const pair=(t,k,f,ex)=>{S(t,k,-.62,.2,f,ex);S(t+.35,k,.62,.2,f,ex)};
const wh0=[.95,.97,1.05],LAG=[hex(0xff3d5a),hex(0xb49bff),hex(0xff7fb4)];
/* 움직임 줄이기에서는 막의 줄기도 줄인다 */const act=(t,f)=>{if(keep())on(t,f)};
const ACT={
/* 다리: 아치를 따라 부채가 달리고, 상판에서 빛 폭포가 쏟아진다 */
sydney(){for(let i=0;i<13;i++)act(24+i*.13,(v,now)=>{const u=i/6-1,p=BRIDGE(u);for(const a of[-.22,0,.22])jet(p,v,u*.45+a,330,now,F[i%2],{d:W})});
for(let i=0;i<13;i++)act(26.4+i*.13,(v,now)=>{const u=1-i/6,p=BRIDGE(u);for(const a of[-.22,0,.22])jet(p,v,u*.45+a,380,now,F[1],{d:GOLD})});
for(let i=0;i<46*quiet;i++)act(29+i*.17/quiet,(v,now)=>{for(let j=0;j<(small?26:48);j++){const p=BRIDGE(rn2()*2-1,j%2);put(p.x,p.y,p.z,(rn2()-.5)*5,-2-rn2()*7,(rn2()-.5)*5,now+rn2()*.17,{life:2.1+rn2()*.8,k:.9,g:34,size:2.6,len:.7,glit:.75,fade:.45},rn2()<.3?GOLD:[.85,.92,1])}});
S(28.2,'crossette',0,.3,.8,{c:F[1]});pair(31,'peony',.7);S(34,'saturn',0,.4,.85);pair(36.6,'ring',.6);S(39,'thousand',0,.3,.95)},
/* 탑: 아래층부터 꼭대기까지 양옆으로 뿜으며 올라간다 */
dubai(){const T0=TOWER.dubai,lv=(q,s)=>({x:T0.x,y:T0.from+(T0.h-T0.from)*q,z:T0.z}),side=(v,p,s,q)=>({x:p.x+Math.cos(v.yaw)*s*T0.r(q),y:p.y,z:p.z+Math.sin(v.yaw)*s*T0.r(q)});
const race=(t,d,c,ang,len,cnt=14)=>{for(let i=0;i<cnt;i++)act(t+i*d,(v,now)=>{const q=i/(cnt-1),p=lv(q);for(const s of[-1,1])for(const a of ang)jet(side(v,p,s,q),v,s*a,len*(1-.35*q),now,c,{d:W})})};
race(24,.13,GOLD,[1.15,.75],92);for(let i=0;i<5;i++)tree(26.5+i*1.5,T0,i%2?[LAG[1],LAG[0]]:[LAG[0],LAG[0],LAG[1]]);for(let k=0;k<6;k++)for(let i=0;i<11;i++)act(26+k*2+Math.abs(i-5)*.07,(v,now)=>{const a=v.yaw+(i/5-1)*.62,d=125-8*Math.abs(i-5),p={x:v.x+Math.sin(a)*d,y:1,z:v.z-Math.cos(a)*d};for(const b of[-.12,0,.12])jet(p,v,b,58,now,[1,.9,.85],{d:LAG[0],sw:.4,size:1.1,len:.8,glit:.5})});
act(34.5,(v,now)=>{for(let i=0;i<13;i++)jet({x:T0.x,y:T0.h,z:T0.z},v,(i/6-1)*1.2,110,now,GOLD,{d:W,life:2.6})});for(let i=0;i<30*quiet;i++)act(35+i*.16/quiet,(v,now)=>{for(let j=0;j<(small?16:28);j++){const q=.15+rn2()*.85,s=rn2()<.5?-1:1,p=side(v,lv(q),s,q);put(p.x,p.y,p.z,Math.cos(v.yaw)*s*(10+rn2()*16),4,Math.sin(v.yaw)*s*(10+rn2()*16),now+rn2()*.16,{life:2.4+rn2(),k:1,g:15,size:1,len:.7,glit:.8,fade:.45},rn2()<.5?GOLD:[.85,.92,1])}});
S(29.2,'palm',-.7,.4,.55);S(33,'saturn',.72,.4,.6);S(37.4,'chrys',-.7,.4,.6);S(39,'crossette',.7,.3,.6)},
/* 탑을 감아 오르는 나선과 층층의 날개 */
taipei(){const T0=TOWER.taipei,spin=(t,dir,c)=>{for(let i=0;i<34;i++)act(t+i*.085,(v,now)=>{const q=i/33,a=dir*i*.62,p={x:T0.x+Math.cos(v.yaw)*Math.sin(a)*T0.r(q),y:T0.from+(T0.h-T0.from)*q,z:T0.z+Math.sin(v.yaw)*Math.sin(a)*T0.r(q)};jet(p,v,Math.sin(a)*1.2,85,now,c,{d:W});jet(p,v,Math.sin(a)*.8,70,now,c,{d:W})})};
spin(24,1,hex(0xff4a5c));spin(24.05,-1,hex(0x6aa0ff));for(let i=0;i<6;i++)tree(28+i*1.5,T0,i%2?[LAG[1],hex(0x6aa0ff)]:[LAG[0],LAG[2]],100);for(let k=0;k<7;k++)rough(27+k*2,v=>wide(v).put(k%2?.62:-.62,-1,0),W,[hex(0xff4a5c),hex(0x4fe07a)],190,6,.34);
S(31,'peony',.5,.3,.7);S(34.4,'thousand',-.4,.3,.8);S(36.6,'ring',.5,.4,.7);S(38.8,'crossette',0,.3,.85)},
/* 종소리처럼 퍼지는 금빛 고리, 그 사이로 야자수 */
seoul(){for(let i=0;i<5;i++)S(24+i*1.35,'wave',0,.1,.98,{c:i%2?W:GOLD,d:F[i%3],rise:i?false:undefined,soft:i>0,must:1});pair(31.4,'palm',.74);S(33.6,'peony',0,.45,.82,{c:hex(0xff4a5c),d:hex(0x5c8dff)});pair(35.8,'crossette',.66);S(38.4,'thousand',0,.25,.98)},
/* 도는 해와 삼색 */
paris(){const roof=u=>()=>({x:ROOF.x+.434*u*ROOF.w,y:ROOF.y,z:ROOF.z-.9*u*ROOF.w}),AG=[1,.62,.26];
/* 지붕의 여러 곳에서 금빛 부채가 솟아 버드나무처럼 휘어 떨어진다 */for(let k=0;k<9;k++)for(let i=0;i<5;i++)if((i+k)%2===0||k%3===2)rough(24+k*2+i*.08,roof(i/2-1),AG,k%3===1?[W]:0,150+20*(k%3),5,.42);
S(26.5,'glitter',0,.35,.95,{m:wh0});haze(26.6,0,.2,1,[.4,1,.85]);S(28,'chrys',.62,.35,.75,{c:hex(0xff8a5c),d:GOLD});for(const[i,c]of[[0,hex(0x3f6bff)],[1,W],[2,hex(0xff3a50)]])rough(30+i*.5,roof(i-1),c,0,165,6,.4);haze(32,-.3,.3,1.1,[1,.2,.25]);S(32,'peony',-.4,.4,.85,{c:hex(0xff4a5c),d:W});S(32.5,'peony',.5,.3,.8,{c:hex(0xff4a5c),d:GOLD});
/* 거친 금빛 꼬리가 겹쳐 하늘을 채운다 */for(let i=0;i<9;i++)S(34.5+i*.6,'kamuro',[-.6,.5,0,-.9,.9,-.2,.35,-.5,.7][i],[.2,.5,.8,.6,.1,-.1,.3,.8,.7][i],.8,{few:.8,long:.8,soft:i%3>0,wide:true,m:i%4===2?wh0:AG});haze(35.5,.3,.2,1.2,[1,.55,.2])},
/* 바퀴: 한 점에서 살이 돌며 뻗고 테두리가 닫힌다 */
london(){S(24,'sun',0,.1,.95,{c:hex(0xa58bff),d:W,turns:3,dur:2.6,must:1,rise:false});S(26.4,'wave',0,.1,.95,{c:W,d:hex(0x6c9cff),rise:false,soft:1});S(28.4,'sun',0,.1,.95,{c:hex(0x6c9cff),d:W,turns:3,dur:2.6,back:1,must:1,rise:false});for(let i=0;i<9;i++)fan(31.6+i*.13,(i/4-1)*.8,1,(i/4-1)*-.35,.78,i%2?W:F[0]);S(33.2,'chrys',0,.3,.88,{c:F[0],d:W});pair(35.4,'peony',.7);S(38.2,'crossette',0,.3,.9,{c:W,d:F[2]})},
/* 빛나는 공이 내려왔다가 네 빛깔로 터진다 */
newyork(){act(24,(v,now)=>{const s=st(v),r=s.R*.3,a=s.put(0,.6,.3);ball(small?90:150,(x,y,z)=>put(a.x+x*r,a.y+y*r,a.z+z*r,0,0,0,now+rn2()*.3,{life:3.6,k:.6,g:s.B*.2,size:r*.055,len:.12,tw:.9,fade:.9},PAL[rn2()*8|0].map(q=>q*.5+.5),W))});S(27.8,'thousand',0,-.1,.98,{must:1,rise:false});pair(30.6,'saturn',.7);S(33.4,'chrys',0,.3,.9,{c:F[1],d:F[0]});pair(35.6,'crossette',.7);S(38.4,'heart',0,.2,.85,{c:hex(0xff4a5c),d:GOLD})},
/* 낮은 층과 높은 층, 두 겹의 하늘 */
hongkong(){for(let k=0;k<2;k++)for(let i=0;i<7;i++)fan(24+k*2.2+i*.12,(k?1:-1)*(i/3-1)*.86,3,.3,.42,[hex(0xff4a4a),GOLD][k],.02);S(25.4,'ring',-.5,.55,.5,{c:hex(0xff5a5a),d:GOLD});S(27.6,'ring',.5,.55,.5,{c:GOLD,d:SILVER});for(const[i,u]of[[0,-.75],[1,0],[2,.75]])S(29.6+i*.3,'willow',u,.6,.55,{few:.6,m:[GOLD,SILVER,GOLD][i]});for(let i=0;i<7;i++)fan(32.6+i*.12,(i/3-1)*.86,3,.35,.4,F[2],.02);S(34,'peony',-.45,.45,.62,{c:hex(0xff4a5c),d:GOLD});S(34.6,'peony',.45,.45,.62,{c:F[2],d:SILVER});S(37,'chrys',0,.3,.88,{c:hex(0xff5a4a),d:GOLD});S(39.2,'crossette',0,.35,.8)}};
const rn2=seeded(n*97+id.length*13);ACT[id]();

/* 도시의 막 아래에 낮은 층을 깔아 하늘이 비지 않게 한다: 두 마디마다 왼쪽과 오른쪽에서 번갈아 달려 나오는 줄기 */
/* 그 위로 큰 꽃이 박자마다 자리를 옮기며 겹겹이 핀다: 색 꽃이 피면 금빛 갈기가 뒤를 받친다 */
{const q=['chrys','peony','palm','chrys','crossette','peony','thousand','palm'],at=[[-.55,.5],[.6,.15],[.1,.7],[-.7,-.1],[.7,.6],[-.2,.1],[.4,.4],[-.6,.7]];for(let i=0;i<15;i++){const[u,w]=at[(i+n*3)%8];S(24.5+i,q[(i+id.length)%8],u,w,.74+.12*(i%3),{soft:i%2>0,wide:true});if(i%4===1)S(25+i,'kamuro',-u,w+.1,.8,{few:.6,long:.75,soft:true,m:i%8===1?GOLD:SILVER})}}
for(let k=0;k<8;k++)for(let i=0;i<5;i++)fan(24+k*2+i*.125,(k%2?1:-1)*(.95-i*.22),2,.14,.3+.06*i,F[k%F.length],0,{d:k%3?W:GOLD});
/* 5. 절정: 은빛과 금빛이 겹겹이 퍼져 오래 쏟아지며 하늘을 하얗게 채운다. 밝기는 번쩍이지 않고 차오른다 */
for(let k=0;k<2;k++)for(let i=0;i<9;i++)fan(40.5+k*.75+i*.06,(k?1:-1)*(i/4-1)*.85,3,.2,.5+k*.2,(i+k)%2?W:GOLD);S(40.5,'crossette',-.6,.4,.7,{c:GOLD,d:W});S(41,'crossette',.6,.4,.7,{c:W,d:GOLD});
const wh=[.95,.97,1.05],cast=['willow','kamuro','glitter','willow','kamuro','willow','glitter','willow'],spot=[[0,.45],[-.85,.35],[.85,.35],[-.4,.7],[.45,.6],[-.95,.75],[.95,.75],[0,-.1]];
for(let i=0;i<21;i++){const t=42+i*.5,k=cast[i%8],[u,w]=spot[i%8],m=i%4===1?GOLD:wh,big=i%8===0;if(calm&&i%2){/* 뽑기 순서를 맞춘다 */rn();continue}S(t,k,u,w,big?1:.86,{m,c:m,d:W,few:big?1.3:1.05,wide:true,must:i%4===0,soft:i%4>0,long:t>48?.8:.95})}
for(let k=0;k<5;k++)for(let i=0;i<5;i++)fan(42.5+k*2+i*.1,(k%2?1:-1)*(.95-i*.45),3,.22,.42,i%2?wh:GOLD,0,{d:wh});
/* 초대형 한 발: 하늘이 잠깐 고요해지고, 금빛 꼬리를 끄는 한 발이 4초 동안 솟아 하늘을 덮으며 터진다. 밝기가 아니라 줄기의 수와 길이로 크다. 이것만은 화면을 조금 넘친다 */
on(54,(v,now)=>{const s=wide(v),c=s.put(0,.3,0),b=s.put(0,-1,0),k=.55,T1=4,q=k/(1-Math.exp(-k*T1)),d=[c.x-b.x,c.y-b.y,c.z-b.z],up=1.35;put(c.x-d[0]*up,c.y-d[1]*up,c.z-d[2]*up,d[0]*up*q,d[1]*up*q,d[2]*up*q,now,{life:T1,k,g:0,size:s.R*.045,len:.95,glit:.75,fade:.85},[1,.8,.5],GOLD);ear?.('rise',c);
for(let i=0;i<(small?14:30);i++){const e=s.put(rn2()*2-1,rn2()*.7-1,0);put(e.x,e.y,e.z,0,-2,0,now+rn2()*2.5,{life:1.6,k:.5,g:s.R*.05,size:s.R*.007,len:.3,glit:.5,fade:.3},GOLD)}},3);
on(58,(v,now)=>{const s=wide(v),c=s.put(0,.3,0),R0=Math.max(s.R*1.2,Math.min(s.R*1.6,Math.max(s.A,s.B)*.78)),rn=seeded(n*13+5),k=.8,N0=Math.round((small?380:720)*(calm?.4:1));ball(N0,(x,y,z,i)=>{const j=(i%4===0?.62:.95)*(1-.16*rn()),q=R0*j*k;put(c.x,c.y,c.z,x*q,y*q,z*q,now,{life:7+rn()*2.4,k,g:R0*.13,size:R0*.0105,len:1.5,glit:.45,sw:.2,fade:.52},[1,.97,.9],i%7?[1,.66,.28]:[1,.9,.7])});flashes.push([now,GOLD,'kamuro',{...c,r:R0}])},3);
/* 붉은 별이 옅은 붉은 빛 속에 떠서 천천히 사윈다 */
on(65.5,(v,now)=>{const s=wide(v),rn=seeded(n*17+3);for(let i=0;i<(small?16:26);i++){const p=s.put(rn()*2-1,rn()*1.8-.8,.05),c=hex(0xff2f55);put(p.x,p.y,p.z,(rn()-.5)*6,2,(rn()-.5)*6,now+rn()*1.6,{life:3+rn()*2,k:.4,g:s.R*.02,size:s.R*(.012+.016*rn()),len:.05,fade:.5},c,hex(0xff6a7f));if(i%3===0&&!calm)put(p.x,p.y,p.z,0,1,0,now+rn()*1.2,{life:4,k:.4,g:0,size:s.R*.4,len:.01,fade:.3},c.map(q=>q*.05))}},2);
/* 6. 하나씩 잔잔하게 */
{const q=['peony','ring','palm','chrys','saturn','crossette','heart','thousand','glitter','kamuro'];let i=rn()*10|0;for(let t=70;t<95;t+=3.1){const u=(rn()*2-1)*.55;S(t,q[i++%10],u,.1+rn()*.4,.66+rn()*.22);if(i%3===0)S(t+.8,q[i++%10],-Math.sign(u||1)*.65,.2+rn()*.3,.5)}}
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
/* 컨페티가 내리는 때: 회마다 42초부터 74초까지 */
const rainOn=(p)=>{const c=Math.floor(p/CYCLE),q=p-c*CYCLE;return p>=0&&p<LENGTH&&q>=42&&q<96?q-42:-1};

/* 피날레 동안에는 하늘이 이미 가득하다. 모두가 쏴도 한곳이 번쩍이지 않게 옆 사람 것은 드물게, 내 것은 별을 줄여 부드럽게 쏜다 */let busy=false,otherAt=-9,noPaper='';
const one=(x,z,h,r,few,colors,mine)=>{if(busy){if(!mine){if(Math.abs(clock-otherAt)<1)return;otherAt=clock}few*=.6}const F=colors.map(hex),k=names[Math.random()*names.length|0];shell(k,{x,z,y:h,r,few,t:clock+RISE*.8,c:F[Math.random()*3|0],d:PAL[Math.random()*8|0],rise:true,mine,soft:busy})};
const wipe=()=>{data.fill(0);count=N;mark=head=0;end=0;flashAt=-9;flashes.length=0;upload();obj.visible=false},clear=()=>{wipe();key='';paper.visible=rays.visible=false};
return{obj,paper,rays,one,shown,
/* 따로 만든 색종이가 있는 도시에서는 여기 컨페티를 끈다 */own:id=>{noPaper=id},
clear,
/* 지금 그림이 하늘에 있는가. 다른 작은 불꽃이 가리지 않게 할 때 쓴다 */
drawing:p=>p>=-11&&p<LENGTH-RISE&&(p<0||(p+RISE)%CYCLE<24),
frame(now,past,id,colors,view,eye){
/* 며칠 켜 둔 화면에서도 매끄럽게: 시각은 32비트로 넘기므로, 하늘이 비었을 때 기준을 새로 잡는다 */if(!obj.visible&&now-base>300&&now-base>=end){wipe();base=now}
/* 시계가 뒤로 고쳐지면 지나친 순서를 다시 맞춘다 */if(id===was[0]&&past<was[1]-.5)clear();was=[id,past];
const sec=now-base;clock=sec;{const q=past%CYCLE;busy=past>=0&&past<LENGTH&&q>23&&q<66}U.t.value=sec;shine(id,past);
if(past>=-11&&past<LENGTH){const n=Math.min(LENGTH/CYCLE-1,Math.max(0,Math.floor((past+RISE+.2)/CYCLE))),p=past-n*CYCLE,k=id+n;if(k!==key){key=k;script=plan(id,colors,seeded(n*7919+id.length*31+id.charCodeAt(0)),n);next=0}
let v=null;while(next<script.length&&script[next][0]<=p){const[t,f,late]=script[next++];if(p-t<late)f(v||(v=view()),sec-(p-t))}}
const c=id===noPaper?-1:rainOn(past);paper.visible=c>=0;if(c>=0){CU.t.value=c;CU.stop.value=30;CU.eye.value.copy(eye)}
/* 번쩍임은 0.45초에 한 번까지. 움직임 줄이기에서는 없다 */
flashes=flashes.filter(([t,co,kind,o])=>{if(t>sec)return true;if(sec-t<.3)ear?.(kind,o);if(!calm&&!o.soft&&sec-t<.2&&sec-flashAt>.45){flashAt=sec;flash.color.setRGB(...co);flash.intensity=.4}return false});
upload();obj.visible=sec<end}}}
