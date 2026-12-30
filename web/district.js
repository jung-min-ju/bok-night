/* 도시 구역 모델(.bin.gz)을 읽는다. 만드는 쪽: tools/streets/lib.py의 write()
   [u32 머리말 길이][머리말 json][메시마다: 위치 i16x3, 무늬 좌표 i16x2, 색 u8x3, 법선 i8x3, (밤빛 u8x3), 삼각형 u16/u32. 모두 앞 값과의 차이] */
export const HAVE=['taipei','hongkong','dubai'];
const cache=new Map;
async function bytes(url){const r=await fetch(url);if(!r.ok)throw new Error(url);
/* 서버가 이미 풀어서 준 경우도 받는다 */
const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);if(h[0]!==31||h[1]!==139)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const image=url=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error(url));i.src=url});
/* 재질에 미리 구운 밤빛(nl)을 더한다. ground는 길 모양·그늘(m)과 밤빛(l) 그림을 땅의 자리에 맞춰 입히고, 보는 각도가 낮을수록 불빛이 바닥에 비친다 */
const small=Math.min(innerWidth,innerHeight)<600;
/* 홍콩 빛 쇼: 때(t)와 지붕 빛줄기의 세기(k)를 빌딩과 빛줄기가 함께 쓴다 */
/* 빛 쇼를 빼려면 LIVE를 false로 바꾼다. 빛줄은 켜진 채 멈추고 빛줄기는 사라진다 */const LIVE=true;let last=0;
const SHOW={t:{value:0},k:{value:0}},calm=matchMedia('(prefers-reduced-motion: reduce)');
const beams=(T,l)=>{const n=l.length*2,p=[],b=[],c=[],ix=[],K=new T.Color;l.forEach(([x,y,z,q],j)=>{K.set(q);for(const s of[0,1])for(const[u,v]of[[-1,0],[1,0],[1,1],[-1,1]]){const k=p.length/3;p.push(x,z,-y);b.push(u,v,j*2.4+s*1.7);c.push(K.r,K.g,K.b);if(u<0&&!v)ix.push(k,k+1,k+2,k,k+2,k+3)}});
const g=new T.BufferGeometry;for(const[k,a]of[['position',p],['b',b],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(a,3));g.setIndex(ix);
const m=new T.ShaderMaterial({uniforms:{...SHOW,o:{value:0}},vertexShader:'attribute vec3 b,color;uniform float t;varying vec2 u;varying vec3 c;void main(){u=b.xy;c=color;float a=sin(t*.23+b.z)*.75;vec3 d=normalize(vec3(sin(a),1.15,cos(a)*.35)),P=position+d*b.y*620.;vec3 s=normalize(cross(d,cameraPosition-P));P+=s*b.x*(3.+b.y*26.);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}',fragmentShader:'uniform float k,o;varying vec2 u;varying vec3 c;void main(){float e=1.-abs(u.x);gl_FragColor=vec4(c*e*e*pow(1.-u.y,1.4)*.55*k*o,1.);}',transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
m.name='beams';m.userData={keep:1,e:1};Object.defineProperty(m,'emissiveIntensity',{get(){return m.uniforms.o.value},set(v){m.uniforms.o.value=Math.max(0,v-.08);m.visible=v>.12}});
const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=3;o.raycast=()=>{};o.userData.beams=1;return o};
const dress=(q,m,G)=>{if(m.haze){q.customProgramCacheKey=()=>'haze';q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mix(.3,.74,smoothstep(700.,3400.,vFogDepth)));')};return}/* 바다 건너 빌딩: 안개를 적게 섞는다. 무늬 좌표 u가 음수인 곳은 창이 아니라 빛줄이고, v와 자리로 때를 달리해 천천히 물결친다 */
if(m.sky){q.customProgramCacheKey=()=>'sky';q.onBeforeCompile=s=>{s.uniforms.t=SHOW.t;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec3 vW;uniform float t;\n'+s.fragmentShader.replace('#include <map_fragment>','float led=step(vMapUv.x,-.5);if(led<.5){\n#include <map_fragment>\n}else diffuseColor.rgb*=.5;').replace('#include <emissivemap_fragment>','if(led>.5){float w=.5+.5*sin(vMapUv.y*2.6-t*.9+vW.x*.004);totalEmissiveRadiance=emissive*vColor*(.35+1.15*w*w);}else{\n#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor*vColor;}').replace('#include <fog_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,mix(.04,.42,smoothstep(1100.,3000.,vFogDepth)));')};return}
if(!m.l&&!m.g&&!m.cut)return;const swap=(s,l)=>{for(const[a,b]of l)s=s.replace(`#include <${a}>`,b);return s};q.customProgramCacheKey=()=>'d'+!!m.l+!!m.g+!!m.cut+!!m.e;
if(G)q.userData.more=G;q.onBeforeCompile=s=>{if(G){Object.assign(s.uniforms,{gm:{value:G[0]},gl:{value:G[1]},gs:{value:[m.g.x,m.g.y,m.g.s]}})}
s.vertexShader=(m.l?'\nattribute vec3 nl;varying vec3 vN;':'')+(G?'\nvarying vec3 vW;':'')+'\n'+swap(s.vertexShader,[['begin_vertex','#include <begin_vertex>\n'+(m.l?'vN=nl*nl*4.;':'')+(G?'vW=(modelMatrix*vec4(position,1.)).xyz;':'')]]);
s.fragmentShader=(m.l?'\nvarying vec3 vN;':'')+(G?'\nvarying vec3 vW;uniform sampler2D gm,gl;uniform vec3 gs;':'')+'\n'+swap(s.fragmentShader,[...(m.cut?[['normal_fragment_begin','float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;']]:[]),
...(G?[['map_fragment','vec2 w=vec2(vW.x,-vW.z),u=(w-gs.xy)/gs.z;vec3 k=texture2D(gm,u).rgb,p=texture2D(map,w*.25).rgb;float r=smoothstep(.35,.65,k.r);p*=mix(1.,.86,k.g);diffuseColor.rgb*=mix(p,vec3(.078,.083,.09)*(.9+.16*p.g),r)*k.b;']]:[]),
['emissivemap_fragment',(G?'vec3 e=normalize(cameraPosition-vW),n1=texture2D(gl,u).rgb;float f=1.-max(e.y,0.);f*=f;f*=f;'+(small?'vec3 n2=n1;':'vec3 n2=texture2D(gl,u-vec2(e.x,-e.z)*4.5/gs.z).rgb;')+'totalEmissiveRadiance*=diffuseColor.rgb*n1*n1*4.+n2*n2*4.*f*mix(.16,.3,r);':m.e?'vec3 e0=emissive;\n#include <emissivemap_fragment>\n'+(m.l?'totalEmissiveRadiance=totalEmissiveRadiance*vColor/max(.01,max(vColor.r,max(vColor.g,vColor.b)))+e0*diffuseColor.rgb*vN;':''):m.l?'totalEmissiveRadiance*=diffuseColor.rgb*vN;':'')]])}};
/* 불빛 번짐: 등과 간판 둘레의 부드러운 빛 */
let dot=null;const glows=(T,l)=>{if(!dot){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);for(const[a,b]of[[0,.9],[.12,.5],[.35,.16],[.7,.035],[1,0]])q.addColorStop(a,`rgba(255,255,255,${b})`);g.fillStyle=q;g.fillRect(0,0,64,64);dot=c}
const g=new T.BufferGeometry,c=new T.Color,p=[],z=[],k=[];for(const[x,y,h,d,q]of l){p.push(x,h,-y);z.push(d);c.set(q);k.push(c.r,c.g,c.b)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('gz',new T.Float32BufferAttribute(z,1));g.setAttribute('color',new T.Float32BufferAttribute(k,3));
const m=new T.PointsMaterial({map:new T.CanvasTexture(dot),vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,size:1});m.name='glow';m.userData={keep:1,e:1};m.onBeforeCompile=s=>{s.vertexShader='attribute float gz;\n'+s.vertexShader.replace('gl_PointSize = size;','gl_PointSize = size*gz;')};
/* 화면은 밤의 정도를 emissiveIntensity로 알려 준다 */
Object.defineProperty(m,'emissiveIntensity',{get(){return this.opacity},set(v){this.opacity=Math.min(1,Math.max(0,v-.08)*1.5);this.visible=v>.1}});const o=new T.Points(g,m);o.renderOrder=2;return o};
export async function load(T,id,part='near'){
const dir=`./assets/${id}/`,b=await bytes(`${dir}${part}.bin.gz`),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
const tex=(name,srgb)=>{const k=dir+name;if(!cache.has(k))cache.set(k,image(k+'.webp').then(i=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=/^pave/.test(name)?2:1;if(small&&!/^pave/.test(name))t.minFilter=T.LinearMipmapNearestFilter;if(/^ground/.test(name)){t.colorSpace=T.NoColorSpace;t.wrapS=t.wrapT=T.ClampToEdgeWrapping}t.needsUpdate=true;return t}).catch(e=>{cache.delete(k);throw e}));return cache.get(k)};
const lamp=new Set(H.meshes.filter(m=>m.l).map(m=>m.m));for(const k of lamp)H.mats[k].l=1;const mats={};await Promise.all(Object.entries(H.mats).map(async([k,m])=>{const[map,em]=await Promise.all([m.map&&tex(m.map),m.e&&tex(m.map+'_e')]);const q=mats[k]=new T.MeshLambertMaterial({map:map||null,emissiveMap:em||null,emissive:em||m.l||m.g?0xffffff:0,vertexColors:true,...(m.cut?{alphaTest:.42}:{}),side:m.two||m.cut||m.haze?T.DoubleSide:T.FrontSide,...(m.o?{depthWrite:false}:{}),...(m.add?{transparent:true,opacity:m.add,blending:T.AdditiveBlending,depthWrite:false}:{})});q.name=k;q.userData={keep:1,e:m.e||(m.l||m.g?1:0),o:m.o||0}}));
for(const k in mats)dress(mats[k],H.mats[k],k==='ground'?await Promise.all([tex('ground_m'),tex('ground_l')]):null);
const G=new T.Group;G.name='district-'+part;let p=4+n;const B=new Uint8Array(b);
/* 성분마다 앞 값과의 차이를 적은 것을 푼다. n개씩 s성분, 정점 하나는 w칸 */
const take=(A,n,s,w)=>{const a=new A(n*w),z=A.BYTES_PER_ELEMENT;for(let k=0;k<s;k++){let v=0;for(let i=0;i<n;i++){let d=0;for(let j=z-1;j>=0;j--)d=d<<8|B[p+j*n+i];v+=d>>>1^-(d&1);a[i*w+k]=v}p+=n*z}return a};
for(const m of H.meshes){const g=new T.BufferGeometry,at=(k,A,s,w,nz)=>g.setAttribute(k,new T.InterleavedBufferAttribute(new T.InterleavedBuffer(take(A,m.v,s,w),w),s,0,nz));
at('position',Int16Array,3,4,true);at('uv',Int16Array,2,2,true);at('color',Uint8Array,3,4,true);at('normal',Int8Array,3,4,true);if(m.l)at('nl',Uint8Array,3,4,true);else if(lamp.has(m.m))g.setAttribute('nl',new T.BufferAttribute(new Uint8Array(m.v*3),3,true));g.setIndex(new T.BufferAttribute(take(m.big?Uint32Array:Uint16Array,m.t*3,1,1),1));
/* 무늬 좌표의 배율은 정점 좌표에 바로 곱할 수 없어 여기서 푼다 */
if(m.u!==1){const a=g.attributes.uv,f=new Float32Array(m.v*2);for(let i=0;i<m.v;i++){f[i*2]=a.getX(i)*m.u;f[i*2+1]=a.getY(i)*m.u}g.setAttribute('uv',new T.BufferAttribute(f,2))}
g.boundingSphere=new T.Sphere(new T.Vector3(...m.bs.slice(0,3)),m.bs[3]);const M=mats[m.m],o=new T.Mesh(g,M);o.position.set(...m.at);o.scale.setScalar(m.s);o.renderOrder=M.userData.o;const cut=M.alphaTest>0;/* 휴대폰에서는 바닥만 움직이는 그림자를 받는다. 벽과 소품의 그늘은 이미 구워져 있다 */o.receiveShadow=!cut&&(!small||!!M.userData.o);o.castShadow=!M.userData.o&&m.m!=='haze'&&!M.transparent&&!(cut&&small);if(m.h)o.userData.hang=1;G.add(o)}
G.userData.all=[...G.children];return G}
/* 도시를 떠날 때: 모양과 무늬를 모두 내린다 */
export function drop(G){const ms=new Set;for(const o of G.userData.all){o.removeFromParent();o.geometry.dispose();ms.add(o.material)}for(const m of ms){const ts=[m.map,m.emissiveMap,...m.userData.more||[]].filter(Boolean);for(const t of ts)t.dispose();for(const[k,p]of cache)p.then(t=>{if(ts.includes(t))cache.delete(k)});m.dispose()}G.removeFromParent()}

/* 한 도시를 연다. free: 내린다, rest: 모델이 대신하는 단순한 건물을 뺀 목록, covers: 모델이 나무와 가로등까지 대신하는 자리인가, into: 가까운 구역을 화면에 넣기, more: 먼 구역을 받아 넣기 */
const holds=(q,x,y)=>{let k=false;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){const ax=q[i]/5,ay=q[i+1]/5,bx=q[j]/5,by=q[j+1]/5;if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)k=!k}return k};
export async function open(T,id,warm){const[J,near]=await Promise.all([fetch(`./assets/${id}/street.json`).then(r=>{if(!r.ok)throw new Error('street.json');return r.json()}),load(T,id,'near')]);for(const h of[0,1]){const l=(J.glow||[]).filter(g=>!!g[5]===!!h);if(!l.length)continue;const o=glows(T,l);if(h)o.userData.hang=1;near.add(o);near.userData.all.push(o)}if(LIVE&&J.beams){const o=beams(T,J.beams);near.add(o);near.userData.all.push(o)}const hung=near.userData.all.filter(o=>o.userData.hang);let gone=false;const all=[near];
/* 바닥은 FL에 넣는다. 물에 비친 모습을 그릴 때 화면이 FL을 빼기 때문이다 */
const put=(g,G,FL,lit)=>{G.add(g);const s=new Set;for(const o of[...g.children]){s.add(o.material);if(o.material.userData.o||o.isPoints)FL.add(o)}lit.push(...s)};await warm?.(near);
return{J,/* 0시 앞뒤에는 머리 위의 줄과 등을 걷어 하늘의 글자를 가리지 않는다 */hang(on){/* 빛 쇼는 쉬는 동안 때를 멈춘다 */if(LIVE&&J.beams){const n=performance.now()/1000,d=Math.min(.1,n-(last||n));last=n;SHOW.k.value=Math.max(0,Math.min(1,SHOW.k.value+(on?d:-d*3)));if(on&&!calm.matches)SHOW.t.value+=d}if(hung[0]&&hung[0].userData.up!==on){hung[0].userData.up=on;for(const o of hung)o.layers.mask=on?1:0}},free(){gone=true;for(const g of all)drop(g);all.length=0},
rest:b=>b.filter(e=>!J.drop.some(([x,y])=>holds(e[1],x,y))),
covers:(x,y,near)=>J.cover[near?0:1].some(([a,b,r])=>Math.hypot(x-a,y-b)<r),
into:(G,FL,lit)=>put(near,G,FL,lit),
async more(at,FL,lit){const far=await load(T,id,'far');await warm?.(far);const G=!gone&&at();if(!G){drop(far);return false}all.push(far);put(far,G,FL(),lit);return true}}}
