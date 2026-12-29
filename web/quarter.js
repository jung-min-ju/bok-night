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
many('tree',[...o.tree,...far(trees,38).filter((_,i)=>i%2).map(e=>[e[0],e[1],.8,e[3]])]);many('lamp',[...o.lamp,...far(lamps,34)]);for(const k of['morris','kiosk','cafe','bench'])many(k,o[k])}}};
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

let T,mats,U;const cache=new Map;
function setup(t,mat){if(T)return;T=t;
const glow=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor.rgb*vColor.a;')};m.userData.e=1.7;return m};
mats={kit:glow(mat(0xffffff,{vertexColors:true,emissive:0xffffff})),roof:mat(0xffffff,{vertexColors:true}),tex:new Map}}
/* 바닥 재질 셋에 도시별 무늬를 곱한다. 무늬가 없으면 원래 색 그대로 */
function paveable(m){m.userData.pave={tPave:{value:null},kPave:{value:0},sPave:{value:4}};m.onBeforeCompile=s=>{Object.assign(s.uniforms,m.userData.pave);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPave;').replace('#include <begin_vertex>','#include <begin_vertex>\nvPave=(modelMatrix*vec4(position,1.)).xz;');
s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vPave;uniform sampler2D tPave;uniform float kPave,sPave;').replace('#include <color_fragment>','#include <color_fragment>\nif(kPave>0.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(tPave,vPave/sPave).rgb,kPave);')};return m}

const once=(k,f)=>{if(!cache.has(k)){const p=f();cache.set(k,p);p.catch(()=>cache.delete(k))}return cache.get(k)};
const pic=(u,rep=1)=>new Promise((ok,no)=>new T.TextureLoader().load(u,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.wrapS=T.RepeatWrapping;t.wrapT=rep?T.RepeatWrapping:T.ClampToEdgeWrapping;ok(t)},0,()=>no(new Error(u))));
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
const o0=rnd()*f.n|0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<.25)continue;const n=[(b.y-a.y)/l,-(b.x-a.x)/l,0],k=l<f.bay*.6?l/f.bay*.12:Math.max(1,Math.round(l/f.bay));
for(const[r,z0,z1]of L){const o=(r.k==='f'?rnd()*f.n|0:o0+i)/f.n+(l<f.bay*.6?.002:0),s=slope&&r===t&&r.k==='t',A=s?top[i]:a,B=s?top[(i+1)%p.length]:b;W.quad([a.x,a.y,z0],[b.x,b.y,z0],[B.x,B.y,z1],[A.x,A.y,z1],s?[n[0]*.9,n[1]*.9,.43]:n,[o,o+k/f.n,r.v0+.002,r.v1-.002],tint)}
/* 띠 장식과 난간: 벽에서 튀어나온 진짜 면 */
if(l>1)for(const q of f.ledges||[]){const zz=q.at==='g'?L[0][2]:q.at==='t'?(t&&L[L.length-1][0]===t?L[L.length-1][1]:h):L[q.at]?.[2];if(zz==null||zz>h+.1||L.length<3&&q.at!=='t')continue;const d=q.d,x=e=>[a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e],s=x(-d*.5/l),e=x(1+d*.5/l),so=[s[0]+n[0]*d,s[1]+n[1]*d],eo=[e[0]+n[0]*d,e[1]+n[1]*d],c=q.c||lc,y0=zz-q.h/2,y1=zz+q.h/2,u=[0,0,0,0];R.quad([...so,y0],[...eo,y0],[...eo,y1],[...so,y1],n,u,c);R.quad([...so,y1],[...eo,y1],[...e,y1],[...s,y1],[0,0,1],u,c.map(v=>v*1.05));R.quad([...s,y0],[...e,y0],[...eo,y0],[...so,y0],[0,0,-1],u,c.map(v=>v*.55))}}
R.flat(top,h,rc);return{top,h}}

/* 자료를 받아 묶음 하나로 돌려준다. x: 화면 쪽에서 넘기는 것 */
export async function street(x){const c=CITY[x.id];if(!c)return null;setup(x.T,x.mat);const base='./assets/'+x.id+'/';
const info=await once(x.id,()=>fetch(base+'info.json').then(r=>{if(!r.ok)throw new Error('info');return r.json()}));
let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;const names=[...new Set(x.near.map(b=>b.s))].filter(s=>info.walls[s]);
const[K,pave,...M]=await Promise.all([once(x.id+'.kit',()=>kit(base+'kit.bin')),c.pave?once(x.id+'.pave',()=>pic(base+'pave.webp')):null,...names.map(s=>wallMat(x.id,s))]);
if(!x.alive())return null;
const G=new T.Group,lit=[mats.kit],R=new Wall,box=(g,m,sh=1)=>{const o=new T.Mesh(g,m);o.castShadow=!!sh;o.receiveShadow=true;G.add(o);return o};
const M4=new T.Matrix4,V=new T.Vector3,set=(o,l)=>{l.forEach(([X,Y,s=1,r=0,z=0],i)=>{const k=o.geometry.userData.s*s;M4.makeRotationY(r).scale(V.set(k,k,k)).setPosition(X,z,-Y);o.setMatrixAt(i,M4)});o.count=l.length;o.visible=l.length>0;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere()},mesh=(n,l,sh)=>{const o=new T.InstancedMesh(K[n],mats.kit,l.length);o.castShadow=!!sh;o.receiveShadow=true;set(o,l);G.add(o);return o};
/* 이름 뒤에 ~가 붙은 간단한 모양이 있으면 먼 것은 그것으로 그리고, 걸어가면 바꾼다 */
const lods=[],many=(n,l,sh=1)=>{if(!K[n]||!l.length)return null;if(!K[n+'~'])return mesh(n,l,sh);const e={l,a:mesh(n,l,sh),b:mesh(n+'~',l,0)};lods.push(e);return e.a};let lx=1e9,ly=1e9;
const move=([X,Y])=>{if(Math.hypot(X-lx,Y-ly)<10)return;lx=X;ly=Y;const r=(c.lod||75)*(x.small?.6:1);for(const e of lods){const d=q=>Math.hypot(q[0]-X,q[1]-Y)<r;set(e.a,e.l.filter(d));set(e.b,e.l.filter(q=>!d(q)))}};
const one=(n,X=0,Y=0,r=0,s=1,z=0)=>{const g=K[n];if(!g)return null;const o=box(g,mats.kit);o.scale.setScalar(g.userData.s*s);o.position.set(X,z,-Y);o.rotation.y=r;return o};
const tops=[];names.forEach((s,i)=>{const W=new Wall;for(const b of x.near)if(b.s===s){const w=.9+rnd()*.14,k=(info.walls[s].tints||[[1,1,1]])[rnd()*(info.walls[s].tints?.length||1)|0];tops.push({s,...raise(b.h,b.p,info.walls[s],W,R,rnd,k.map(v=>v*w))})}if(W.i.length)box(W.geo(),M[i]);lit.push(M[i])});
if(R.i.length)box(R.geo(),mats.roof);
for(const[m,k]of Object.entries(c.pave||{})){const f=x.floor[m];if(f&&!f.userData.pave){paveable(f);f.needsUpdate=true}const p=f?.userData.pave;if(p){p.tPave.value=pave;p.kPave.value=k[0];p.sPave.value=k[1]}}
const r=c.dress?.({...x,G,K,T,one,many,tops,box,pic,info,mats,lit,once,base,rnd})||{};
move(x.me);return{G,lit,move,...r,free(){for(const m of Object.values(x.floor))if(m.userData.pave)m.userData.pave.kPave.value=0;pave?.dispose();for(const m of M){m.map.dispose();m.emissiveMap.dispose()}r.free?.()}}}
