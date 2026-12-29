/* 도시별 자세한 거리. 첫 화면 뒤에 받아 시작점 주변의 건물, 명소, 나무, 가로등, 바닥을 바꾼다. 실패하면 단순한 거리가 그대로 남는다.
   자료는 tools/quarter/ 의 Blender 스크립트가 만든다. 좌표: x 동쪽, y 북쪽 (m). 도시를 더하려면 CITY에 항목 하나를 넣는다. */
export const CITY={
sydney:{at:[380,-90],r:340,pave:{G0:[.9,4],GS:[.9,4],GF:[.9,4]},
fix:d=>{d.b=d.b.filter(b=>{const x=b[1][0]/5,y=b[1][1]/5;return b[2]||!(x>370&&x<425&&y>-60&&y<20)})},
tables:[[404,-26],[399,-31.5],[394.5,-37],[388,-44],[382,-49.5],[376,-54],[411,2],[413.5,9],[309,-118],[305,-130],[302,-142],[300,-172],[299,-186],[297.5,-200],[296.5,-214]],
style:(h,x,y)=>x>440&&y>40?'podium':x<366&&y<-80&&x>280?'quay':h>25?'tower':'sandstone',
dress({K,one,many,D,trees,lamps,cell,rnd,me}){one('bridge',93,612,63*Math.PI/180);
const steps=[];for(let i=0;i<8;i++){const t=(i*10+6)/86;steps.push([451+84*t,31-20*t,1,-.234])}many('steps',steps);
many('umbrella',CITY.sydney.tables.map(([x,y])=>[x,y,1,rnd()*.5]));const f=[],p=[];trees.forEach((t,i)=>(i%4||t[0]>440?f:p).push([t[0],t[1],t[2]*.95,t[3]]));many('fig',f);many('palm',p);
one('ferry',262,70,.5);one('ferry',256,-190,1.45);one('ferry',40,150,-.7);one('ferry',-150,330,.9);
/* 물가를 따라 난간. 시작점 앞은 트여 있다 */
const R=[],L=[];shore(D,(x,y,r,nx,ny)=>{if(Math.hypot(x-380,y+60)>210)return;const X=x+nx*.5,Y=y+ny*.5;if(cell(X+nx,Y+ny)!==0||cell(x-nx*1.5,y-ny*1.5)!==2)return;R.push([X,Y,1,r]);if(R.length%10===5&&Math.hypot(X-me[0],Y-me[1])>14)L.push([X+nx*.9,Y+ny*.9,1,r])});many('rail',R,0);many('globe',[...L,...lamps.filter(e=>!L.some(q=>Math.hypot(q[0]-e[0],q[1]-e[1])<16))])}},
paris:{at:[-20,30],r:330,lod:48,start:[34,-11],pave:{G0:[.85,5],GS:[.85,5],GF:[.85,5]},
/* 광장 위에 잘못 놓인 건물 둘을 빼고, 샹젤리제를 실제 너비로 넓힌다 */
fix:d=>{d.b=d.b.filter(b=>Math.hypot(...mid(b[1],-144,75))>95);const n=d.n.indexOf('Avenue des Champs-Élysées');for(const s of d.s)if(!s[0]&&s[2]===n)s[1]=24},
axis:(t,o)=>[-81+.9003*t+.4353*o,45-.4353*t+.9003*o],
spots(){const A=this.axis,o={tree:[],lamp:[],morris:[],kiosk:[],cafe:[],bench:[]};
for(let t=108;t<470;t+=9)for(const w of[-24,-17,17,24]){if([[222,232],[300,316]].some(q=>t>q[0]&&t<q[1]))continue;o.tree.push([...A(t,w),1,.4504])}
for(let t=112;t<470;t+=27)for(const w of[-14,14])o.lamp.push([...A(t+4.5,w),1,-.4504]);
for(let t=121;t<470;t+=72){o.morris.push([...A(t+4,20.5),1,.3]);o.kiosk.push([...A(t+31,-20.5),1,-.4504])}
for(let t=130;t<470;t+=18)for(const w of[-29.5,29.5])if(t%54>14)o.cafe.push([...A(t,w),1,-.4504]);
for(let t=126;t<470;t+=27)o.bench.push([...A(t+9,-20.5),1,-.4504],[...A(t-4,20.5),1,-.4504+Math.PI]);return o},
size:{tree:.35,lamp:.4,morris:1,kiosk:1.8,cafe:1.6,bench:.7},
style:(h,x,y)=>h<8?null:(Math.abs(Math.round(x*7+y*3))%3?'haussmann':'boulevard'),
dress({one,many,lamps,trees}){one('arc',-144,75,65*Math.PI/180);const o=CITY.paris.spots(),far=(l,d)=>l.filter(e=>{const t=(e[0]+81)*.9003-(e[1]-45)*.4353,w=(e[0]+81)*.4353+(e[1]-45)*.9003;return t<100||Math.abs(w)>d});
many('tree',[...o.tree,...far(trees,38).filter((_,i)=>i%2).map(e=>[e[0],e[1],.8,e[3]])]);many('lamp',[...o.lamp,...far(lamps,34)]);for(const k of['morris','kiosk','cafe','bench'])many(k,o[k])}},
london:{at:[-16,30],r:340,lod:55,pave:{G0:[.85,5],GS:[.85,5],GF:[.85,5]},
/* 웨스트민스터 다리: 가운데 선에서 o만큼 떨어진 자리(+가 북쪽), 폭 26m */
br:(x,o)=>{const k=x<-8.4?-.0752:-.0412,y=x<-8.4?26.2-(x+104.2)*.0752:19-(x+8.4)*.0412;return[x-o*k,y+o,k]},
fix(d){const n=d.n.indexOf('Westminster Bridge'),B=this.br,l=o=>[-80,-8.4,60,172].flatMap(x=>B(x,o).slice(0,2).map(v=>v*5));
d.s=d.s.filter(s=>{const q=s[3],x=[q[0]/5,q[q.length-2]/5];return!(s[0]===1&&Math.min(...x)<-70&&Math.max(...x)>165)});for(const s of d.s)if(!s[0]&&s[2]===n)s[1]=21;d.s.push([1,5,-1,l(10.4)],[1,5,-1,l(-10.4)])},
cars:[['bus',-58,-3.4,Math.PI],['bus',52,3.4,0],['cab',-36,3.2,0],['cab',14,-3.2,Math.PI],['cab',84,-3.2,Math.PI],['bus',128,-3.4,Math.PI]],
phones:[[-93,41],[-93,42.3],[-91.5,-1]],
spots(){const o={lamp:[]};for(let x=-76;x<172;x+=24)for(const w of[-12.75,12.75])o.lamp.push([...this.br(x,w).slice(0,2),1,0]);return o},size:{lamp:.55},
blocks(){return[...this.cars.map(([k,x,o])=>{const[X,Y]=this.br(x,o),l=k==='bus'?5.4:2.6,w=k==='bus'?1.7:1.3;return[[X-l,Y-w],[X+l,Y-w],[X+l,Y+w],[X-l,Y+w]]}),...this.phones.map(([x,y])=>sq(x,y,.6))]},
style:(h,x,y)=>h<4?null:x>-240&&x<-60&&y<14?'gothic':Math.hypot(x+152,y-68)<26?'bronze':'portland',
dress({one,many,lamps,trees,hands}){const C=CITY.london,on=e=>e[0]>-86&&e[0]<178&&Math.abs(e[1]-C.br(e[0],0)[1])<16;one('tower',-145,4,.1);one('eye',201,289,75*Math.PI/180);
for(const[h]of hands){h.position.y=55/2.55;h.position.z=6.98/2.55;h.scale.setScalar(.7)}
const p=[];for(let x=-79;x<172;x+=3)for(const w of[-12.8,12.8]){const[X,Y,k]=C.br(x,w);p.push([X,Y,1.01,Math.atan(k)])}many('parapet',p,0);many('lamp',[...C.spots().lamp,...lamps.filter(e=>!on(e))]);
many('plane',trees.filter(e=>!on(e)).map(e=>[e[0],e[1],e[2]*1.25,e[3]]));for(const n of['bus','cab'])many(n,C.cars.filter(c=>c[0]===n).map(([,x,o,r])=>{const[X,Y,k]=C.br(x,o);return[X,Y,1,Math.atan(k)+r]}));many('phone',C.phones.map(([x,y])=>[x,y,1,.1]))}},
newyork:{at:[-10,0],r:300,lod:60,pave:{G0:[.8,5],GS:[.8,5],GF:[.9,3]},cars:[],
/* 표 파는 곳 자리에 빨간 계단을 놓는다. 노란 택시는 7번가와 옆길에 세운다 */
fix(d){d.b=d.b.filter(b=>Math.hypot(...mid(b[1],46,131))>14);const L=[];let i=0;for(const s of d.s){const n=d.n[s[2]]||'';if(s[0]||!/7th|45th|46th|44th/.test(n))continue;const q=s[3];let at=6;for(let j=2;j<q.length;j+=2){const ax=q[j-2]/5,ay=q[j-1]/5,dx=q[j]/5-ax,dy=q[j+1]/5-ay,l=Math.hypot(dx,dy);if(!l)continue;for(;at<l;at+=15){i++;const o=i%2?2.6:-2.6,x=ax+dx*at/l-dy/l*o,y=ay+dy*at/l+dx/l*o;if(i%5===0||Math.hypot(x-14,y-70)<11||Math.hypot(x,y)>210||L.some(c=>Math.hypot(c[1]-x,c[2]-y)<7))continue;/* 7번가는 남쪽으로 한 방향 */const r=Math.atan2(dy,dx),u=/7th/.test(n)&&dy>0?Math.PI:0;L.push([['taxi','sedan','taxi','taxi','suv'][i*3%5],x,y,r+u])}at-=l}}this.cars=L},
stairs:[46,129,-.38],
fixed:{subway:[[-2,42,1,-.42]],cart:[[24,92,1,.5],[-30,-38,1,.4],[-62,-112,1,-.4]],hydrant:[[36,48],[-26,12],[-50,-92]],seats:[[27,112],[20,96],[-6,-28],[-17,-50],[-52,-120],[-46,-100],[-58,-134]],signal:[[42,76,1,-.42],[-19,5,1,2.7],[-36,-60,1,-.42],[-96,-146,1,2.7],[80,144,1,-.42]]},
blocks(){const[X,Y,r]=this.stairs,c=Math.cos(r),n=Math.sin(r),P=(a,b)=>[X+a*c-b*n,Y+a*n+b*c];return[[P(-6.5,-10.6),P(6.5,-10.6),P(6.5,11),P(-6.5,11)],...this.cars.map(([,x,y,r])=>{const c=Math.cos(r),n=Math.sin(r);return[[-2.5,-1.05],[2.5,-1.05],[2.5,1.05],[-2.5,1.05]].map(([a,b])=>[x+a*c-b*n,y+a*n+b*c])}),...['cart','subway','signal'].flatMap(k=>this.fixed[k].map(e=>k==='subway'?sq(e[0],e[1],1.9):sq(e[0],e[1],k==='cart'?.9:.3)))]},
style:(h,x,y)=>h<4.5?null:h>75?(Math.round(x+y)%3?'glass':'lime'):h>38?'lime':Math.round(x*3+y)%4?'brick':'lime',
dress({T,G,K,mats,one,many,near,lamps,trees,cell,rnd,pic,box,mat,once,base}){const C=CITY.newyork,ots=[-84,-178,-.35];one('ots',...ots);one('steps',...C.stairs);
const H=new T.Group;H.position.set(ots[0],0,-ots[1]);G.add(H);const ball=new T.Mesh(K.ball,mats.kit);ball.scale.setScalar(K.ball.userData.s);ball.position.y=111;H.add(ball);
for(const k of['taxi','sedan','suv'])many(k,C.cars.filter(c=>c[0]===k).map(([,x,y,r])=>[x,y,1,r]));for(const[k,l]of Object.entries(C.fixed))many(k,l.filter(e=>cell(e[0],e[1])!==1||k!=='seats'&&k!=='hydrant'));
many('cobra',lamps);many('tree',trees.filter((_,i)=>i%3===0));
many('tank',near.filter(b=>b.h>14&&b.h<90&&b.s!=='glass').map((b,i)=>{let x=0,y=0;for(const p of b.p){x+=p.x/b.p.length;y+=p.y/b.p.length}return[x,y,1,i,b.h]}).filter((_,i)=>i%3!==1));
/* 전광판: 광장을 바라보는 벽에 위로 쌓는다 */
const W=new Wall,F=new Wall;let n=3;const put=(ax,ay,bx,by,z0,z1,nx,ny,d=.55)=>{const i=n++*7%16,l=Math.hypot(bx-ax,by-ay),q=(z1-z0)/l,c=i%4/4,r=1-(i>>2)/4-.25,cu=q>1?.125/q:.125,cv=q>1?.125:.125*Math.max(q,.45),A=[ax+nx*d,ay+ny*d],B=[bx+nx*d,by+ny*d],N=[nx,ny,0];W.quad([...A,z0],[...B,z0],[...B,z1],[...A,z1],N,[c+.125-cu*.98,c+.125+cu*.98,r+.125-cv*.98,r+.125+cv*.98],[1,1,1]);
const e=.35,s=[(bx-ax)/l*e,(by-ay)/l*e],k=[.045,.05,.06],a=[ax-s[0],ay-s[1]],b=[bx+s[0],by+s[1]],o=d-.06,f=(p,t)=>[p[0]+nx*t,p[1]+ny*t];F.quad([...f(a,o),z0-e],[...f(b,o),z0-e],[...f(b,o),z1+e],[...f(a,o),z1+e],N,[0,0,0,0],k);F.quad([...a,z0-e],[...f(a,o),z0-e],[...f(a,o),z1+e],[...a,z1+e],[-s[0]/e,-s[1]/e,0],[0,0,0,0],k);F.quad([...f(b,o),z0-e],[...b,z0-e],[...b,z1+e],[...f(b,o),z1+e],[s[0]/e,s[1]/e,0],[0,0,0,0],k);F.quad([...f(b,o),z1+e],[...b,z1+e],[...a,z1+e],[...f(a,o),z1+e].slice(0,3),[0,0,1],[0,0,0,0],k)};
const ax=-84,ay=-178,dx=146,dy=353,LL=dx*dx+dy*dy;for(const b of near){let q=0;for(let i=0;i<b.p.length;i++)q+=b.p[i].x*b.p[(i+1)%b.p.length].y-b.p[(i+1)%b.p.length].x*b.p[i].y;const p=q<0?[...b.p].reverse():b.p;for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],l=Math.hypot(c.x-a.x,c.y-a.y);if(l<7||b.h<11)continue;const mx=(a.x+c.x)/2,my=(a.y+c.y)/2,t=Math.max(0,Math.min(1,((mx-ax)*dx+(my-ay)*dy)/LL));if(Math.hypot(mx-ax-dx*t,my-ay-dy*t)>56)continue;const nx=(c.y-a.y)/l,ny=-(c.x-a.x)/l;if(cell(mx+nx*3,my+ny*3)===1)continue;
/* 긴 벽은 나누고, 사이에 벽이 보이게 비운다 */
const m=Math.max(1,Math.round(l/17));for(let j=0;j<m;j++){const w=l/m,s=(j*w+w*.09)/l,e=(j*w+w*.91)/l;let z=7.4+rnd()*2;const top=Math.min(b.h-1.5,34+rnd()*26);while(z<top-4){const h=Math.min(Math.max(4.5,w*(.4+rnd()*.75)),top-z);put(a.x+(c.x-a.x)*s,a.y+(c.y-a.y)*s,a.x+(c.x-a.x)*e,a.y+(c.y-a.y)*e,z,z+h,nx,ny);z+=h+1.1+(rnd()<.3?5:0)}}}}
const co=Math.cos(ots[2]),si=Math.sin(ots[2]),O=(x,y)=>[ax+x*co-y*si,ay+x*si+y*co];for(let i=0;i<5;i++){const z=9.6+i*15,e=[[-7.7,-13,7.7,-13,0,-1],[7.7,13,-7.7,13,0,1],[8.2,-12,8.2,12,1,0],[-8.2,12,-8.2,-12,-1,0]];for(const[x0,y0,x1,y1,u,v]of e)put(...O(x0,y0),...O(x1,y1),z+.8,z+14.2,u*co-v*si,u*si+v*co,.7)}
box(F.geo(),mat(0xffffff,{vertexColors:true}));const o=box(W.geo(),new T.MeshBasicMaterial({color:0x20242c}),0);let tx;const wait=pic(base+'boards.webp').then(t=>{tx=t;o.material.map=t;o.material.color.set(0xffffff);o.material.needsUpdate=true}).catch(()=>{});
return{ball,free(){tx?.dispose();o.material.dispose()}}}}};
const mid=(q,x,y)=>{let a=0,b=0;for(let i=0;i<q.length;i+=2){a+=q[i];b+=q[i+1]}return[a/q.length*2/5-x,b/q.length*2/5-y]};
/* 물가 선을 3m씩 따라간다. n은 땅 쪽 */
const shore=(D,f)=>{for(const w of D.w)for(const h of w){const n=h.length/2;let s=1.5;for(let i=0;i<n;i++){const j=(i+1)%n,ax=h[i*2]/5,ay=h[i*2+1]/5,dx=h[j*2]/5-ax,dy=h[j*2+1]/5-ay,l=Math.hypot(dx,dy);if(!l)continue;const r=Math.atan2(dy,dx);for(;s<l;s+=3)for(const q of[1,-1])f(ax+dx*s/l,ay+dy*s/l,r,-dy/l*q,dx/l*q);s-=l}}};
/* 지도 자료의 잘못된 조각을 뺀다 */
export const fix=(id,d)=>CITY[id]?.fix?.(d);
const sq=(x,y,r)=>[[x-r,y-r],[x+r,y-r],[x+r,y+r],[x-r,y+r]];
/* 걸을 수 없는 자리 */
export const blocks=id=>{const c=CITY[id];return!c?[]:[...(c.tables||[]).map(([x,y])=>sq(x,y,1.25)),...(id==='sydney'?[[[450,31],[536,11],[534,2.5],[448,22.5]]]:[]),...Object.entries(c.spots?.()||{}).flatMap(([k,l])=>c.size[k]?l.map(e=>sq(e[0],e[1],c.size[k])):[])]};
/* 바꿀 건물이면 외벽 이름, 아니면 null. index.html이 이 건물들을 따로 묶어 두었다가 자료가 오면 숨긴다 */
export const styleOf=(id,h,ring,far)=>{const c=CITY[id];if(!c||far)return null;let x=0,y=0;for(const p of ring){x+=p.x;y+=p.y}x/=ring.length;y/=ring.length;return Math.hypot(x-c.at[0],y-c.at[1])>c.r?null:c.style(h,x,y,ring)};

let T,mats,U,few=8;const cache=new Map;
function setup(t,mat){if(T)return;T=t;
const glow=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb*vColor.a;')};m.userData.e=1.7;return m};
mats={kit:glow(mat(0xffffff,{vertexColors:true,emissive:0xffffff})),roof:mat(0xffffff,{vertexColors:true}),tex:new Map}}
/* 바닥 재질 셋에 도시별 무늬를 곱한다. 무늬가 없으면 원래 색 그대로 */
function paveable(m){m.userData.pave={tPave:{value:null},kPave:{value:0},sPave:{value:4}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.pave);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPave;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPave=(modelMatrix*vec4(position,1.)).xz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPave;uniform sampler2D tPave;uniform float kPave,sPave;').replace('#include <color_fragment>','#include <color_fragment>\nif(kPave>0.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tPave,vPave/sPave).rgb,kPave);')};return m}

const once=(k,f)=>{if(!cache.has(k)){const p=f();cache.set(k,p);p.catch(()=>cache.delete(k))}return cache.get(k)};
const pic=(u,rep=1)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=few;t.wrapS=T.RepeatWrapping;t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;ok(t)},0,()=>no(new Error(u))));
/* 모델 묶음: gzip, [머리 길이 u32][JSON][정점과 순서]. 정점 하나는 위치 int16 셋, 여백, 법선 int8 넷, 색과 빛 u8 넷 = 16바이트 */
const kit=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);const b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),at=(4+n+3)&~3,o={};
for(const m of H){const g=new T.BufferGeometry,p=new T.InterleavedBuffer(new Int16Array(b,at+m.v,m.nv*8),8),q=new Int8Array(b,at+m.v,m.nv*16),c=new Uint8Array(b,at+m.v,m.nv*16);g.setAttribute('position',new T.InterleavedBufferAttribute(p,3,0,true));g.setAttribute('normal',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(q,16),3,8,true));g.setAttribute('color',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(c,16),4,12,true));g.setIndex(new T.BufferAttribute(m.w>2?new Uint32Array(b,at+m.i,m.ni):new Uint16Array(b,at+m.i,m.ni),1));g.userData.s=m.s;g.computeBoundingSphere();o[m.n]=g}return o};
const wallMat=async(id,s)=>once(id+'/'+s,async()=>{const[a,e]=await Promise.all([pic(`./assets/${id}/${s}.webp`),pic(`./assets/${id}/${s}-lit.webp`)]);const m=new T.MeshLambertMaterial({vertexColors:true,map:a,emissive:0xffffff,emissiveMap:e});m.userData.e=1.25;return m});

/* 지도 모양 그대로 층마다 외벽 그림을 잘라 붙인다. f: 외벽 정보(rows, bay, n), o: 장식 */
class Wall{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
quad(a,b,c,d,n,uv,col){const k=this.p.length/3;for(const q of[a,b,c,d])this.p.push(q[0],q[2],-q[1]);for(let j=0;j<4;j++){this.n.push(n[0],n[2],-n[1]);this.c.push(...col)}this.u.push(uv[0],uv[2],uv[1],uv[2],uv[1],uv[3],uv[0],uv[3]);this.i.push(k,k+1,k+2,k,k+2,k+3)}
flat(pts,z,col){const k=this.p.length/3;for(const q of pts){this.p.push(q.x,z,-q.y);this.n.push(0,1,0);this.u.push(0,0);this.c.push(...col)}for(const f of T.ShapeUtils.triangulateShape(pts,[]))this.i.push(k+f[0],k+f[1],k+f[2])}
geo(){const g=new T.BufferGeometry;for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(this.i);return g}}
const inset=(p,d)=>p.map((b,i)=>{const a=p[(i+p.length-1)%p.length],c=p[(i+1)%p.length],u=[b.x-a.x,b.y-a.y],v=[c.x-b.x,c.y-b.y],l=Math.hypot(...u)||1,m=Math.hypot(...v)||1,n1=[u[1]/l,-u[0]/l],n2=[v[1]/m,-v[0]/m],s=Math.max(.35,1+n1[0]*n2[0]+n1[1]*n2[1]);return new T.Vector2(b.x-(n1[0]+n2[0])/s*d,b.y-(n1[1]+n2[1])/s*d)});
function raise(h,p,f,W,R,rnd,tint){let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a.x*b.y-b.x*a.y}if(area<0)p=[...p].reverse();
const g=f.rows.filter(r=>r.k==='g')[0],t=f.rows.filter(r=>r.k==='t')[0],F=f.rows.filter(r=>r.k==='f'),H=f.rows.reduce((s,r)=>s+r.h,0);let z=0;for(const r of f.rows){r.v0=z/H;z+=r.h;r.v1=z/H}
const L=[];if(h<(g?.h||0)+F[0].h*.6)L.push([g||F[0],0,h]);else{const gh=g?.h||0,th=t&&h>gh+t.h+2?t.h:0,n=Math.max(1,Math.round((h-gh-th)/F[0].h)),s=(h-gh-th)/n;if(g)L.push([g,0,gh]);for(let i=0;i<n;i++)L.push([i===0&&f.first!=null?F[f.first]:F[rnd()*F.length|0],gh+i*s,gh+i*s+s]);if(th)L.push([t,h-th,h])}
const slope=f.slope||0,top=slope?inset(p,slope):p,rc=f.roof||[.55,.55,.53],lc=f.ledge||[.8,.78,.72];
const o0=rnd()*f.n|0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<.25)continue;const n=[(b.y-a.y)/l,-(b.x-a.x)/l,0];
for(const[r,z0,z1]of L){/* 1층 가게는 gm칸이 한 묶음이라 글자가 잘리지 않게 묶음째 놓는다 */const gm=r.k==='g'&&f.gm||1,sm=l<f.bay*gm*.6,k=sm?l/f.bay*.12:gm*Math.max(1,Math.round(l/f.bay/gm)),o=(r.k==='f'?rnd()*f.n|0:(o0+i)*gm)/f.n+(sm?.002:0),s=slope&&r===t&&r.k==='t',A=s?top[i]:a,B=s?top[(i+1)%p.length]:b;W.quad([a.x,a.y,z0],[b.x,b.y,z0],[B.x,B.y,z1],[A.x,A.y,z1],s?[n[0]*.9,n[1]*.9,.43]:n,[o,o+k/f.n,r.v0+.002,r.v1-.002],tint)}
/* 띠 장식과 난간: 벽에서 튀어나온 진짜 면 */
if(l>1)for(const q of f.ledges||[]){const zz=q.at==='g'?L[0][2]:q.at==='t'?(t&&L[L.length-1][0]===t?L[L.length-1][1]:h):L[q.at]?.[2];if(zz==null||zz>h+.1||L.length<3&&q.at!=='t')continue;const d=q.d,x=e=>[a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e],s=x(-d*.5/l),e=x(1+d*.5/l),so=[s[0]+n[0]*d,s[1]+n[1]*d],eo=[e[0]+n[0]*d,e[1]+n[1]*d],c=q.c||lc,y0=zz-q.h/2,y1=zz+q.h/2,u=[0,0,0,0];R.quad([...so,y0],[...eo,y0],[...eo,y1],[...so,y1],n,u,c);R.quad([...so,y1],[...eo,y1],[...e,y1],[...s,y1],[0,0,1],u,c.map(v=>v*1.05));R.quad([...s,y0],[...e,y0],[...eo,y0],[...so,y0],[0,0,-1],u,c.map(v=>v*.55))}}
R.flat(top,h,rc);return{top,h}}

/* 자료를 받아 묶음 하나로 돌려준다. x: 화면 쪽에서 넘기는 것 */
export async function street(x){const c=CITY[x.id];if(!c)return null;/* 휴대폰: 비스듬한 바닥과 벽의 무늬 읽기가 한 장면에서 가장 오래 걸려 줄인다 */few=x.small?2:8;setup(x.T,x.mat);const base='./assets/'+x.id+'/';
const info=await once(x.id,()=>fetch(base+'info.json').then(r=>{if(!r.ok)throw new Error('info');return r.json()}));
let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;const names=[...new Set(x.near.map(b=>b.s))].filter(s=>info.walls[s]);
const[K,pave,...M]=await Promise.all([once(x.id+'.kit',()=>kit(base+'kit.bin')),c.pave?once(x.id+'.pave',()=>pic(base+'pave.webp')):null,...names.map(s=>wallMat(x.id,s))]);
if(!x.alive())return null;
const G=new T.Group,lit=[mats.kit],R=new Wall,box=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
const M4=new T.Matrix4,V=new T.Vector3,set=(o,l)=>{l.forEach(([X,Y,s=1,r=0,z=0],i)=>{const k=o.geometry.userData.s*s;M4.makeRotationY(r).scale(V.set(k,k,k)).setPosition(X,z,-Y);o.setMatrixAt(i,M4)});o.count=l.length;o.visible=l.length>0;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()},mesh=(n,l,sh)=>{const o=new T.InstancedMesh(K[n],mats.kit,l.length);o.castShadow=!!sh;o.receiveShadow=true;set(o,l);G.add(o);return o};
/* 이름 뒤에 ~가 붙은 간단한 모양이 있으면 먼 것은 그것으로 그리고, 걸어가면 바꾼다 */
const lods=[],many=(n,l,sh=1)=>{if(!K[n]||!l.length)return null;if(!K[n+'~'])return mesh(n,l,sh);const e={l,a:mesh(n,l,sh),b:mesh(n+'~',l,0)};lods.push(e);return e.a};let lx=1e9,ly=1e9;
const move=([X,Y])=>{if(Math.hypot(X-lx,Y-ly)<10)return;lx=X;ly=Y;const r=(c.lod||75)*(x.small?.6:1),R=x.small?180:1e9;for(const e of lods){const d=q=>Math.hypot(q[0]-X,q[1]-Y);set(e.a,e.l.filter(q=>d(q)<r));set(e.b,e.l.filter(q=>d(q)>=r&&d(q)<R))}};
const one=(n,X=0,Y=0,r=0,s=1,z=0)=>{const g=K[n];if(!g)return null;const o=box(g,mats.kit);o.scale.setScalar(g.userData.s*s);o.position.set(X,z,-Y);o.rotation.y=r;return o};
const tops=[];names.forEach((s,i)=>{const W=new Wall;for(const b of x.near)if(b.s===s){const w=.9+rnd()*.14,k=(info.walls[s].tints||[[1,1,1]])[rnd()*(info.walls[s].tints?.length||1)|0];tops.push({s,...raise(b.h,b.p,info.walls[s],W,R,rnd,k.map(v=>v*w))})}if(W.i.length)box(W.geo(),M[i]);lit.push(M[i])});
if(R.i.length)box(R.geo(),mats.roof);
for(const[m,k]of Object.entries(c.pave||{})){const f=x.floor[m];if(f&&!f.userData.pave){paveable(f);f.needsUpdate=true}const p=f?.userData.pave;if(p){p.tPave.value=pave;p.kPave.value=k[0];p.sPave.value=k[1]}}
const r=c.dress?.({...x,G,K,T,one,many,tops,box,pic,info,mats,lit,once,base,rnd})||{};
move(x.me);return{G,lit,move,...r,free(){for(const m of Object.values(x.floor))if(m.userData.pave)m.userData.pave.kPave.value=0;pave?.dispose();for(const m of M){m.map.dispose();m.emissiveMap.dispose()}r.free?.()}}}
