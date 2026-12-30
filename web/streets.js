/* 도시별 거리를 첫 화면 뒤에 입힌다. 파일을 못 받으면 원래의 단순한 거리가 그대로 남는다.
   web/assets/도시/street.json 이 있는 도시만 HAS 에 적는다. 형식은 art/README.md */
/* 이 파일의 주소에 붙은 배포본 표시(?v=)를 받는 자료에도 붙인다 */const VER=new URL(import.meta.url).search;
const HAS=['seoul'],KIT='./assets/kit/';
const get=async(u,k='json')=>{const r=await fetch(u+VER);if(!r.ok)throw new Error(u);return r[k]()};
const img=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>i.decode().then(()=>ok(i),no);i.onerror=()=>no(new Error(u));i.src=u+VER});
/* 한 번에 6ms(느린 기기는 화면 한 장 시간의 40%) 넘게 붙잡지 않는다 */
let t0=0,bud=6;const rest=()=>{const t=performance.now();return t-t0<bud?null:new Promise(f=>setTimeout(()=>{t0=performance.now();bud=Math.max(6,Math.min(60,(t0-t)*.4));f()}))};

/* art/kit.py 가 만든 .bin 읽기 */
async function bin(u){let b=await get(u,'arrayBuffer');if(new Uint8Array(b,0,1)[0]===31)b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));let o=4+n;const cut=(A,k)=>{const a=new A(b,o,k);o+=a.byteLength;return a},v=h.v;
const p=cut(Int16Array,v*4),m=cut(Int8Array,v*4),uv=cut(Uint16Array,v*2),c=cut(Uint8Array,v*4),l=cut(Uint8Array,v*4),i=cut(h.big?Uint32Array:Uint16Array,h.t*3);
const ao=new Uint8Array(m.buffer,m.byteOffset,v*4);for(let j=0;j<v;j++)c[j*4+3]=ao[j*4+3];return{s:h.s,v,p,m,uv,c,l,i}}

export function streets(E){const{T,S,small}=E,V=T.Vector3;let now=null;
const lit=(m,e)=>{m.userData.e=e;m.emissiveIntensity=e*E.night;E.lit.push(m);now.mats.push(m);return m};
const tex=async(u,rep)=>{const t=new T.Texture(await img(u));t.colorSpace=T.SRGBColorSpace;t.anisotropy=small?2:8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;now?.tex.push(t);return t};
const patch=(m,key,f)=>{m.onBeforeCompile=f;m.customProgramCacheKey=()=>key;return m};
const rep=(s,...l)=>{for(const[a,b]of l)s=s.replace(`#include <${a}>`,b);return s};

/* 구운 색, 그늘(ao), 밤빛을 꼭짓점에서 읽는 재질 */
/* 눈이 오면 하늘이 보이는 윗면에 쌓인다 (기와, 난간, 소나무, 소품) */
const SN={value:0},baked=(map,lamp)=>patch(new T.MeshLambertMaterial({vertexColors:true,emissive:0xffffff}),'baked'+!!map+!!lamp,s=>{if(map)s.uniforms.at={value:map};s.uniforms.sn=SN;
s.vertexShader=rep('attribute vec3 aL;attribute vec2 aT;varying vec3 vL;varying vec2 vT;varying float vU;uniform float sn;\n'+s.vertexShader,['begin_vertex','#include <begin_vertex>\nvL=aL;vT=aT;vU=sn*smoothstep(.2,.65,normalize(mat3(modelMatrix)*normal).y)*smoothstep(.45,.75,color.a);']);
s.fragmentShader=rep('varying vec3 vL;varying vec2 vT;varying float vU;uniform sampler2D at;\n'+s.fragmentShader,['color_fragment',`vec3 k=pow(vColor.rgb,vec3(2.2));${map?'vec3 q=texture2D(at,vT).rgb;if(vT.x<1.001)k*=q;':''}diffuseColor.rgb=k*(.12+.88*pow(vColor.a,.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.93),vU);`],['emissivemap_fragment',`vec3 n=pow(vL,vec3(2.2));totalEmissiveRadiance*=min(n/(1.004-n),vec3(4.))${lamp?'':'*k'};`])});
const model=(d,m)=>{const g=new T.BufferGeometry,A=(k,a,n,st,norm)=>g.setAttribute(k,st===n?new T.BufferAttribute(a,n,norm):new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,st),n,0,norm));
A('position',d.p,3,4);A('normal',d.m,3,4,true);A('color',d.c,4,4,true);A('aL',d.l,3,4,true);const t=new Float32Array(d.v*2);for(let i=0;i<t.length;i++)t[i]=d.uv[i]===65535?9:d.uv[i]/65000;g.setAttribute('aT',new T.BufferAttribute(t,2));g.setIndex(new T.BufferAttribute(d.i,1));
const o=new T.Mesh(g,m);o.scale.setScalar(d.s);o.castShadow=o.receiveShadow=true;return o};
/* 작은 소품 여럿을 한 덩어리로 */
const bundle=(l,m)=>{let v=0,n=0;for(const e of l){v+=e.d.v;n+=e.d.i.length}const p=new Float32Array(v*3),q=new Float32Array(v*3),c=new Uint8Array(v*4),a=new Uint8Array(v*4),t=new Float32Array(v*2).fill(9),ix=new Uint32Array(n);let o=0,k=0;
for(const{d,x,y,r=0,s=1}of l){const C=Math.cos(r),N=Math.sin(r),z=d.s*s;for(let i=0;i<d.v;i++){const X=d.p[i*4]*z,Z=d.p[i*4+2]*z,j=(o+i)*3,U=d.m[i*4]/127,W=d.m[i*4+2]/127;p[j]=x+X*C+Z*N;p[j+1]=d.p[i*4+1]*z;p[j+2]=-y-X*N+Z*C;q[j]=U*C+W*N;q[j+1]=d.m[i*4+1]/127;q[j+2]=-U*N+W*C}c.set(d.c,o*4);a.set(d.l,o*4);for(const f of d.i)ix[k++]=o+f;o+=d.v}
const g=new T.BufferGeometry;for(const[w,b,s,z]of[['position',p,3],['normal',q,3],['color',c,4,1],['aT',t,2]])g.setAttribute(w,new T.BufferAttribute(b,s,!!z));g.setAttribute('aL',new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a,4),3,0,true));g.setIndex(new T.BufferAttribute(ix,1));const h=new T.Mesh(g,m);h.castShadow=h.receiveShadow=true;return h};

/* 외벽: 다섯 가지 무늬를 한 재질로 (낮, 밤) */
async function wall(){const z=small?512:1024,arr=async n=>{const i=await img(`${KIT}wall-${n}-${z}.webp`),k=document.createElement('canvas');k.width=z;k.height=z*5;const g=k.getContext('2d',{willReadFrequently:true});for(let j=0;j<5;j++){g.setTransform(1,0,0,-1,0,(j+1)*z);g.drawImage(i,0,j*z,z,z,0,0,z,z)}
const t=new T.DataArrayTexture(new Uint8Array(g.getImageData(0,0,z,z*5).data.buffer),z,z,5);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=small?2:8;t.needsUpdate=true;k.width=1;now.tex.push(t);return t};
const d=await arr('d');await rest();const n=await arr('n');return lit(patch(new T.MeshLambertMaterial({vertexColors:true,emissive:0xffffff}),'wall',s=>{s.uniforms.wd={value:d};s.uniforms.wn={value:n};
s.vertexShader=rep('attribute float aF;varying vec3 vF;\n'+s.vertexShader,['begin_vertex','#include <begin_vertex>\nvF=vec3(uv,aF);']);
s.fragmentShader=rep('varying vec3 vF;uniform mediump sampler2DArray wd,wn;\n'+s.fragmentShader,['map_fragment','vec3 f3=vec3(vF.xy,floor(vF.z+.5));diffuseColor.rgb*=texture(wd,f3).rgb;'],['emissivemap_fragment','totalEmissiveRadiance*=texture(wn,f3).rgb;'])}),1.15)}

/* 바닥: 눈이 와서 바탕색이 밝아지면 무늬를 덮는다. 화면 좌표가 아니라 땅의 자리에 맞춰 무늬를 깐다 */
const ground=(src,t,m,k,tint=0xffffff)=>{const o=patch(new T.MeshLambertMaterial({depthWrite:false,side:T.DoubleSide}),'ground',s=>{s.uniforms.gt={value:t};s.uniforms.gs={value:1/m};s.uniforms.gk={value:k};s.uniforms.gc={value:new T.Color(tint)};s.vertexShader=rep('varying vec2 vG;\n'+s.vertexShader,['begin_vertex','#include <begin_vertex>\nvG=vec2(position.x,-position.z);']);
s.fragmentShader=rep('varying vec2 vG;uniform sampler2D gt;uniform float gs,gk;uniform vec3 gc;\n'+s.fragmentShader,['map_fragment',`vec3 g1=texture2D(gt,vG*gs).rgb,g2=${small?'vec3(.305)':'texture2D(gt,vG.yx*gs*.137+.3).rgb'};float sn=smoothstep(.5,.65,diffuse.b)*.95;diffuseColor.rgb*=mix(gc*mix(vec3(1.),g1/.305,gk)*mix(1.,g2.g/.305,.35),vec3(1.),sn);`])});o.color=src.color;now.mats.push(o);return o};

/* 상호를 지어낸 한글 간판. 실제 가게 이름과 상표는 쓰지 않는다 */
const WORD='국밥 약국 칼국수 노래연습장 커피 치과 만두 안경 분식 한의원 치킨 당구장 떡집 미용실 서점 호프 빵집 PC방 삼겹살 부동산 스터디카페 꽃집 포장마차 편의점'.split(' '),INK=[['#f4f1e8','#c22d2a'],['#17633f','#fff'],['#f7d24a','#33251c'],['#b5282c','#fff3d6'],['#20304f','#ffe9b0'],['#f3f3f1','#1c5fa8'],['#2b2623','#ffcf7a'],['#e9702c','#fff'],['#ffffff','#1d7a4d'],['#5a2a63','#ffe3f5'],['#0f6f86','#fff'],['#efe3c8','#5b2f1c']];
async function signs(){const f='"Noto Sans KR Variable",sans-serif';try{await Promise.race([document.fonts.load('800 60px '+f,WORD.join('')),new Promise(r=>setTimeout(r,4000))])}catch{}
const k=E.cv(2048,1024,g=>{g.textAlign='center';g.textBaseline='middle';WORD.forEach((w,i)=>{const[a,b]=INK[(i*5+(i/12|0))%12],x=(i%2)*512,y=(i>>1)*85;g.fillStyle=a;g.fillRect(x,y,512,85);g.fillStyle=b;g.globalAlpha=.5;g.fillRect(x,y+79,512,6);g.globalAlpha=1;g.font='800 58px '+f;const n=[...w].join(w.length<4?'  ':' ');g.fillText(n,x+(i%3===0?286:256),y+42,440);if(i%3===0){g.beginPath();g.arc(x+58,y+41,22,0,7);g.fill()}
const X=1024+(i%12)*85.33,Y=(i/12|0)*512,[c,d]=INK[(i*7+3)%12];g.fillStyle=c;g.fillRect(X,Y,86,512);g.strokeStyle=d;g.lineWidth=3;g.strokeRect(X+6,Y+6,74,500);g.fillStyle=d;const L=[...w],s=Math.min(66,470/L.length);g.font=`800 ${s}px ${f}`;L.forEach((q,j)=>g.fillText(q,X+43,Y+256+(j-(L.length-1)/2)*Math.min(96,480/L.length)))})});
const t=E.tx(k);now.tex.push(t);return lit(new T.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t}),.95)}

/* 상자 하나: 앞면에만 글자, 옆면은 바탕색 */
class Sign{constructor(){this.p=[];this.n=[];this.u=[];this.i=[]}
q(a,b,c,d,n,u){const k=this.p.length/3;for(const e of[a,b,c,d]){this.p.push(...e);this.n.push(...n)}this.u.push(u[0],u[1],u[2],u[1],u[2],u[3],u[0],u[3]);this.i.push(k,k+1,k+2,k,k+2,k+3)}
/* 가운데 (x,y,z), 가로 방향 (ax,az), 바깥 방향 (nx,nz) */
box(x,y,z,ax,az,w,h,t,u,both){const nx=-az,nz=ax,P=(i,j,k)=>[x+ax*w/2*i+nx*t/2*k,y+h/2*j,z+az*w/2*i+nz*t/2*k],e=[u[0]+.001,u[1]+.004,u[0]+.0015,u[1]+.005];
this.q(P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),[nx,0,nz],u);if(both)this.q(P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1),[-nx,0,-nz],u);
this.q(P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1),[ax,0,az],e);this.q(P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1),[-ax,0,-az],e);this.q(P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1),[0,-1,0],e)}
mesh(m){const g=new T.BufferGeometry;for(const[k,a,s]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2]])g.setAttribute(k,new T.Float32BufferAttribute(a,s));g.setIndex(this.i);const o=new T.Mesh(g,m);o.receiveShadow=true;return o}}
const flatU=i=>{const x=(i%2)/4,y=1-(i>>1)*85/1024;return[x,y-84/1024,x+.25,y-1/1024]},tallU=i=>{const x=.5+(i%12)/24,y=1-(i/12|0)/2;return[x,y-.5,x+1/24,y]};

const near=(p,q)=>{let d=1e9,o=null;for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],X=b.x-a.x,Y=b.y-a.y,l=X*X+Y*Y;if(!l)continue;const t=Math.max(0,Math.min(1,((p[0]-a.x)*X+(p[1]-a.y)*Y)/l)),u=a.x+X*t,v=a.y+Y*t,e=Math.hypot(p[0]-u,p[1]-v);if(e<d){d=e;o=[u,v]}}return[d,o]};
const inside=(x,y,q)=>{let r=false;for(let a=0,z=q.length-2;a<q.length;z=a,a+=2)if((q[a+1]/5>y)!==(q[z+1]/5>y)&&x<(q[z]-q[a])/5*(y-q[a+1]/5)/((q[z+1]-q[a+1])/5)+q[a]/5)r=!r;return r};

/* 서울: 공용 외벽, 간판, 겨울나무, 바닥, 소품 */
async function dress(c,W){const{G,D,FL,M}=E;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=l=>l[rnd()*l.length|0];
const[wm,sd,sn,tr,as,sl,sg,kit]=await Promise.all([wall(),tex(KIT+'shop-d.webp',1),tex(KIT+'shop-n.webp',1),tex(KIT+'tree-bare.webp'),tex(KIT+'asphalt.webp',1),tex(KIT+'slab.webp',1),signs(),Promise.all(['lamp','bollard','signal','bus','bench','fence'].map(async k=>[k,await bin(KIT+k+'.bin.gz')])).then(Object.fromEntries)]);if(!W.on)return;
const sm=lit(new T.MeshLambertMaterial({vertexColors:true,map:sd,emissive:0xffffff,emissiveMap:sn}),1.3),km=lit(baked(null,1),1),near0=G.children.filter(o=>o.isMesh&&[M.wallM,M.glassM,M.shopM,M.roofM].includes(o.material)),fresh=[],put=o=>{o.visible=false;fresh.push(o);G.add(o)};
/* 건물 */
const Z={},edge=new Map,col=h=>new T.Color(h),TN={0:['#fff6ea','#efe9e0','#f4efe6','#dfe3e4'],1:['#cfe0ea','#dfe9ee','#b9ccd6'],2:['#f2f1ee','#dcdedd','#cfc8bd'],3:['#b98672','#c9a58c','#e6dccf','#a58b7c','#d8d0c6'],4:['#fff']};for(const k in TN)TN[k]=TN[k].map(col);const gr=[0x5f8f76,0x8f8e88,0x7d7f7e,0x6a9079].map(col),pent=col('#cfcac0'),tank=col('#3d6f9e');
for(let[h,q,far]of D.b){await rest();if(!W.on)return;const tw=W.j.tower&&inside(...W.j.tower.at,q)&&W.j.tower;if(tw)h=tw.body;const p=E.ring(q),B=Z[far?'far':E.zone(p[0].x,p[0].y)]??={w:new E.Buf,f:[],s:new E.Buf,r:new E.Buf},L=tw?1:h>60?pick([1,1,2]):h>24?pick([0,1,2,2,0]):pick([0,3,3,3,2]),t=pick(TN[L]).clone().multiplyScalar(.86+rnd()*.2),shop=!far&&h>7&&h<200?4.2:0,fl=Math.max(1,Math.round((h-shop)/3.4)),lip=h+(h<60?.9:1.6);
for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b.x-a.x,b.y-a.y);if(l<.3)continue;const nx=(b.y-a.y)/l,nz=(b.x-a.x)/l,A=[a.x,-a.y],e=[b.x,-b.y],n=Math.max(1,Math.round(l/3)),o=(rnd()*8|0)/8,v=(rnd()*8|0)/8;
if(shop){const k=Math.max(1,Math.round(l/6));B.s.quad(A,e,0,shop,nx,nz,l<3?.01:o,l<3?.03:o+k/8,0,1,t)}const w=(u0,u1,y0,y1,v0,v1)=>{B.w.quad(A,e,y0,y1,nx,nz,u0,u1,v0,v1,t);B.f.push(L,L,L,L)};w(l<1.4?.002:o,l<1.4?.012:o+n/8,shop,h,v,v+fl/8);w(.002,.012,h,lip,.002,.01);
if(!far&&h>6&&l>4.5&&h<200){const mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(E.cell(mx+nx*2.5,my-nz*2.5)!==1){const k=key(mx,my);edge.has(k)||edge.set(k,[]);edge.get(k).push([a.x,a.y,b.x,b.y,l,h,nx,-nz,rnd()*1e6|0])}}}
B.r.tri(p,T.ShapeUtils.triangulateShape(p,[]),h,h<40?pick(gr):gr[1]);
if(tw){const cx=tw.at[0],cy=tw.at[1],K=tw.top,g=col('#aab4ba'),P=p.map(e=>new T.Vector2(cx+(e.x-cx)*.94,cy+(e.y-cy)*.94)),D3=new E.Buf;for(const[x,y]of tw.legs)for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283,R=4.2;D3.quad([x+Math.cos(a)*R,-y-Math.sin(a)*R],[x+Math.cos(b)*R,-y-Math.sin(b)*R],h,K,Math.cos(a+.314),-Math.sin(a+.314),0,0,0,0,g)}
for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b.x-a.x,b.y-a.y),nx=(b.y-a.y)/l,nz=(b.x-a.x)/l,A=[a.x,-a.y],e=[b.x,-b.y];B.w.quad(A,e,K+2,tw.h-2,nx,nz,0,Math.max(1,Math.round(l/3))/8,0,.25,t);B.f.push(L,L,L,L);for(const[y0,y1]of[[K,K+2],[tw.h-2,tw.h]])D3.quad(A,e,y0,y1,nx,nz,0,0,0,0,g)}
const S2=T.ShapeUtils.triangulateShape(P,[]);D3.tri(P,S2,tw.h,g);const k=D3.p.length/3;D3.tri(P,S2.map(([a,b,c])=>[c,b,a]),K,g);for(let i=k*3+1;i<D3.n.length;i+=3)D3.n[i]=-1;put(E.add(D3.geo(),M.roofM))}
/* 옥탑과 물탱크 */
if(!far&&!tw&&h>8){let x=0,y=0;for(const e of p){x+=e.x/p.length;y+=e.y/p.length}if(inside(x,y,q)){const bx=(cx,cy,w,d,z,cl)=>{const P=[[cx-w,cy-d],[cx+w,cy-d],[cx+w,cy+d],[cx-w,cy+d]];if(!P.every(e=>inside(e[0],e[1],q)))return;for(let i=0;i<4;i++){const m=P[i],n=P[(i+1)%4],l=Math.hypot(n[0]-m[0],n[1]-m[1]);B.r.quad([m[0],-m[1]],[n[0],-n[1]],h,h+z,(n[1]-m[1])/l,(n[0]-m[0])/l,0,0,0,0,cl)}B.r.tri(P.map(e=>({x:e[0],y:e[1]})),[[0,1,2],[0,2,3]],h+z,cl)};bx(x,y,2,1.6,2.9,pent);if(h<40&&rnd()<.5)bx(x+3.4,y,.9,.9,1.9,tank)}}}
for(const b of Object.values(Z)){if(b.w.i.length){const g=b.w.geo();g.setAttribute('aF',new T.Float32BufferAttribute(b.f,1));put(E.add(g,wm))}if(b.s.i.length)put(E.add(b.s.geo(),sm));if(b.r.i.length)put(E.add(b.r.geo(),M.roofM));await rest()}if(!W.on)return;

/* 바닥: 아스팔트, 보도블록, 화강석 경계, 노란 점자블록, 차선 */
const rg=new Map;for(const[k,w,,q]of D.s)if(!k&&w>=5){const p=E.ring(q);for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.y-a.y)/20)),seen=new Set;for(let j=0;j<=n;j++)for(const u of[-9,9])for(const v of[-9,9]){const z=key(a.x+(b.x-a.x)*j/n+u,a.y+(b.y-a.y)*j/n+v);if(!seen.has(z)){seen.add(z);(rg.get(z)||rg.set(z,[]).get(z)).push([q,[a,b],w])}}}}
const clear=(x,y,q,m=.2)=>!(rg.get(key(x,y))||[]).some(([o,g,w])=>o!==q&&near([x,y],g)[0]<w/2+m),LS=small?5:2/* 휴대폰은 선을 길게 끊어 삼각형을 줄인다 */,line=(b,p,q,w,m)=>E.along(p,LS,0,(x,y,dx,dy)=>{if(clear(x+dx*LS/2,y+dy*LS/2,q,m)&&(!small||clear(x+dx*.5,y+dy*.5,q,m)&&clear(x+dx*4.5,y+dy*4.5,q,m)))b.q(x,y,x+dx*LS*1.01,y+dy*LS*1.01,w)}),dash=(b,p,q)=>E.along(p,8,2,(x,y,dx,dy)=>{if(clear(x+dx*1.5,y+dy*1.5,q))b.q(x,y,x+dx*3,y+dy*3,.13)}),swap=new Map([[M.GR,ground(M.GR,as,5,.8)],[M.GS,ground(M.GS,sl,2.4,.85)],[M.GF,ground(M.GS,sl,2.4,.85)],[M.G0,ground(M.G0,sl,3.2,.8,0xf4ece0)],[M.GP,ground(M.GP,as,3,.35,new T.Color(2.8,1.3,1.15))]]),cu=new E.Rib,ta=new E.Rib,ln=new E.Rib,yl=new E.Rib,par=(p,o)=>p.map((e,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y)||1;return{x:e.x-(b.y-a.y)/l*o,y:e.y+(b.x-a.x)/l*o}});
for(const[k,w,,q]of D.s){const p=E.ring(q);if(k===2)E.along(p,1,.3,(x,y,dx,dy)=>ln.q(x,y,x+dx*.5,y+dy*.5,3.8));else if(!k){cu.line(p,w+.5);if(w>=9)for(const z of[-1,1])line(ta,par(p,z*(w/2+1.6)),q,.3,2.6);if(w>=9){for(const o of[-w/6,w/6])dash(ln,par(p,o),q);for(const z of[-1,1])line(yl,par(p,z*(w/2-.35)),q,.12)}else if(w>=5)line(yl,par(p,w/2-.3),q,.12)}await rest()}
const fm=(h,o)=>{const m=new T.MeshLambertMaterial({color:h,depthWrite:false,side:T.DoubleSide});m.userData.o=o;now.mats.push(m);return m},floor=[[cu,fm(0xb9b6ae,-6.4)],[ta,fm(0xb8994a,-6.7)],[ln,fm(0xe4e2da,-4)],[yl,fm(0xc99a2e,-4)]].filter(([b])=>b.i.length).map(([b,m])=>{const o=E.add(b.geo(),m,FL);o.visible=false;return o});await rest();

/* 겨울나무: 엇갈린 판 두 장, 밤에는 가지에 작은 전구 */
const tm=lit(patch(new T.MeshLambertMaterial({map:tr,alphaTest:.35,side:T.DoubleSide,emissive:0xffb45c}),'tree',s=>{s.fragmentShader=rep(s.fragmentShader,['emissivemap_fragment','vec2 tc=vMapUv*vec2(46.,46.),ti=floor(tc);float th=fract(sin(dot(ti,vec2(12.98,78.23)))*43758.5);totalEmissiveRadiance*=min(emissive.r*.5,1.)*step(.8,th)*smoothstep(.42,.12,length(fract(tc)-.5))*step(.18,vMapUv.y);'])}),2.2),tz={},woods=[];
for(const[x,y,s,r]of E.LM.trees){const b=tz[small?key(x,y):E.zone(x,y)]??=new Sign,w=4.2*s,h=8.4*s;for(const a of[r,r+Math.PI/2]){const X=Math.cos(a)*w,Y=Math.sin(a)*w;b.q([x-X,0,-y-Y],[x+X,0,-y+Y],[x+X,h,-y+Y],[x-X,h,-y-Y],[0,1,0],[0,0,1,1])}}for(const b of Object.values(tz)){const o=b.mesh(tm);o.castShadow=true;put(o);if(small){o.geometry.computeBoundingSphere();woods.push(o)}}

/* 가로등: 멀리서는 막대, 가까이에서는 모델 */
const far=(()=>{const a=new T.BoxGeometry(.14,6.6,.14).translate(0,3.3,0).toNonIndexed(),b=new T.BoxGeometry(.24,.12,.6).translate(0,6.6,1.6).toNonIndexed(),g=new T.BufferGeometry,j=(k,n)=>{const f=new Float32Array(72*n);f.set(a.attributes[k].array);f.set(b.attributes[k].array,36*n);return f};g.setAttribute('position',new T.BufferAttribute(j('position',3),3));g.setAttribute('normal',new T.BufferAttribute(j('normal',3),3));const c=new Float32Array(288),l=new Float32Array(216);for(let i=0;i<72;i++){c.set([.24,.26,.28,1],i*4);if(i>35)l.set([.75,.66,.45],i*3)}g.setAttribute('color',new T.BufferAttribute(c,4));g.setAttribute('aL',new T.BufferAttribute(l,3));g.setAttribute('aT',new T.BufferAttribute(new Float32Array(144).fill(9),2));return g})(),wide=D.s.filter(s=>!s[0]).map(s=>E.ring(s[3])),LA=E.LM.lamps.map(([x,y])=>{let d=1e9,o;for(const q of wide){const r=near([x,y],q);if(r[0]<d)[d,o]=r}return{x,y,r:o?Math.atan2(o[0]-x,y-o[1]):0}}),lm=new T.InstancedMesh(far,km,Math.max(1,LA.length)),M4=new T.Matrix4,set=(i,on)=>{const e=LA[i];M4.makeRotationY(e.r).scale(new V(on,on,on)).setPosition(e.x,0,-e.y);lm.setMatrixAt(i,M4);lm.instanceMatrix.needsUpdate=true};lm.count=LA.length;lm.frustumCulled=false;LA.forEach((_,i)=>set(i,1));put(lm);
const prop=new Map,plus=(k,x,y,r=0,i=-1)=>{const z=key(x,y);prop.has(z)||prop.set(z,[]);prop.get(z).push({d:kit[k],x,y,r,i})};LA.forEach((e,i)=>plus('lamp',e.x,e.y,e.r,i));
for(const[k,w,,q]of D.s)if(k===2){const p=E.ring(q),n=p.length;for(const[a,b]of[[p[0],p[1]],[p[n-1],p[n-2]]]){const l=Math.hypot(b.x-a.x,b.y-a.y)||1,dx=(b.x-a.x)/l,dy=(b.y-a.y)/l,x=a.x-dx*.3,y=a.y-dy*.3;if(!E.cell(x-dy*2.6,y+dx*2.6))plus('signal',x-dy*2.6,y+dx*2.6,Math.atan2(dy,dx));for(const o of[-1.6,0,1.6])if(!E.cell(x-dy*o-dx*.6,y+dx*o-dy*.6))plus('bollard',x-dy*o-dx*.6,y+dx*o-dy*.6)}}
for(const[k,x,y,r]of W.j.props||[])plus(k,x,y,(r||0)*Math.PI/180);
if(!W.on)return;

/* 도시의 꾸밈. 못 받아도 거리는 그대로 나온다 */
let mood=null;if(W.j.scene)try{mood=await(await import(`./${W.j.scene}.js`+VER)).scene({T,E,W,km,put,rest,inside,stone:()=>ground(M.GS,as,2.6,.75,new T.Color(1.75,1.85,2.05))})}catch(e){console.warn('도시 꾸밈을 건너뜀',e)}if(!W.on)return;mood?.(false);
/* 다 만든 뒤 한 번에 바꾼다 */
for(const o of[...near0,...G.children.filter(o=>o.isInstancedMesh&&[M.trunkM,M.leafM,M.poleM,M.bulbM].includes(o.material))]){o.removeFromParent();if(o.isInstancedMesh)o.dispose();else o.geometry.dispose()}
for(const o of FL.children){if(swap.has(o.material))o.material=swap.get(o.material);else if(o.material===M.GL)o.visible=false}for(const o of[...fresh,...floor])o.visible=true;

/* 가까운 칸만 자세히: 간판과 소품 */
const live=new Map,R=small?95:150,make=k=>{const o=[],pr=prop.get(k),e=edge.get(k);if(pr){o.push(bundle(pr,km));for(const p of pr)if(p.i>=0)set(p.i,0)}
if(e){const s=new Sign;for(const[ax,ay,bx,by,l,h,nx,ny,sd]of e){let q=sd%2147483646+1;const r=()=>(q=(q*16807)%2147483647)/2147483647;r();const dx=(bx-ax)/l,dy=(by-ay)/l,P=(t,o)=>[ax+dx*t+nx*o,-(ay+dy*t+ny*o)],n=Math.max(1,Math.round(l/6)),w=l/n,hi=h<45;for(let i=0;i<n;i++){const t=(i+.5)*w;if(r()<(hi?.9:.45)){const W2=Math.min(w-.5,4.6),[x,z]=P(t,.16);s.box(x,3.72,z,dx,-dy,W2,W2/6,.28,flatU(r()*24|0))}
if(hi)for(let f=1;f<Math.min(5,(h-4.2)/3.4|0);f++)if(r()<.42/f**.4){const W2=Math.min(w-.6,2.6+r()*2),[x,z]=P(t,.12);s.box(x,4.2+f*3.4-.05,z,dx,-dy,W2,W2/6,.2,flatU(r()*24|0))}}
if(hi&&h>9)for(const t of l>14?[.7,l/2,l-.7]:[.7,l-.7])if(r()<.62){let y=5.3+r()*.8;const c=1+(r()*3|0);for(let i=0;i<c&&y+3.4<h;i++){const H=2.6+r()*1.1,[x,z]=P(t,.75);s.box(x,y+H/2,z,nx,-ny,H/6+.32,H,.2,tallU(r()*24|0),1);y+=H+.25}}}if(s.i.length)o.push(s.mesh(sg))}
for(const m of o)G.add(m);live.set(k,o)},all=[...new Set([...prop.keys(),...edge.keys()])].map(k=>[k,...k.split(',').map(v=>(+v+.5)*CELL)]);
W.tick=()=>{SN.value=M.GS.color.b>.75?1:0;mood?.(SN.value>0);const[x,y]=E.me.p;let b=null,bd=R;/* 휴대폰은 140m보다 먼 나무를 그리지 않는다 */for(const o of woods){const c=o.geometry.boundingSphere.center;o.visible=Math.hypot(c.x-x,c.z+y)<140}for(const[k,X,Y]of all){const d=Math.hypot(X-x,Y-y);if(live.has(k)){if(d>R+50){for(const m of live.get(k)){m.removeFromParent();m.geometry.dispose()}live.delete(k);for(const p of prop.get(k)||[])if(p.i>=0)set(p.i,1)}}else if(d<bd){bd=d;b=k}}if(b)make(b)}}
const CELL=50,key=(x,y)=>Math.floor(x/CELL)+','+Math.floor(y/CELL);

/* 받은 자료를 거리에 놓고, 필요하면 옛 명소와 건물을 뺀다 */
async function enter(c){leave();if(!HAS.includes(c.id)||navigator.deviceMemory<=2)return;const W=now={on:true,mats:[],tex:[],tick:null,D:E.D,b:E.D.b},dir=`./assets/${c.id}/`;t0=performance.now();
try{const j=W.j=await get(dir+'street.json');if(!W.on)return;const got=await Promise.all((j.put||[]).map(async p=>({p,d:await bin(dir+p.m+'.bin.gz'),t:p.tex&&await tex(dir+p.tex+'.webp')})));if(!W.on)return;await rest();
for(const{p,d,t}of got){const o=model(d,lit(baked(t),p.e??1.7));o.position.set(p.at[0],p.z||0,-p.at[1]);o.rotation.y=(p.r||0)*Math.PI/180;o.scale.multiplyScalar(p.s||1);E.G.add(o)}
if(!j.keepLand&&j.put?.length){for(const o of E.LM.land){o.removeFromParent();o.traverse(m=>m.geometry?.dispose())}E.LM.blocks.length=0}if(j.drop)E.D.b=W.b.filter(b=>!j.drop.some(([x,y])=>inside(x,y,b[1])));if(j.blocks)E.LM.blocks.push(...j.blocks);/* 큰 소품도 뚫고 지나가지 않는다 */
for(const[k,x,y,r=0]of j.props||[]){const z={bus:[3.75,.95],fence:[1.65,.3],bench:[1,.35]}[k];if(!z)continue;const a=r*Math.PI/180,C=Math.cos(a),N=Math.sin(a);E.LM.blocks.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*z[0]*C-v*z[1]*N,y+u*z[0]*N+v*z[1]*C]))}
if(j.drop||j.blocks||j.props){E.regrid();for(const m of[E.me,...E.mobs])if(!E.free(...m.p))m.p=E.spot(...m.p)}
await dress(c,W);if(W.on)W.done=true}catch(e){if(W.on)console.warn('거리 꾸미기를 건너뜀',e)}}
function leave(){if(!now)return;now.on=false;now.D.b=now.b;for(const m of now.mats)m.dispose();for(const t of now.tex)t.dispose();now=null}
return{enter,leave,tick:()=>now?.tick?.(),hang:on=>now?.hang?.(on),get done(){return!!now?.done}}}
