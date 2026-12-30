/* 도시 구역 모델(.bin.gz)을 읽는다. 만드는 쪽: tools/streets/lib.py의 write()
   [u32 머리말 길이][머리말 json][메시마다: 위치 i16x3+빈칸, 무늬 좌표 f32x2 대신 u16x2, 색 u8x3+빈칸, 법선 i8x3+빈칸, 삼각형 u16/u32] */
export const HAVE=['taipei','hongkong','dubai'];
const cache=new Map;
async function bytes(url){const r=await fetch(url);if(!r.ok)throw new Error(url);
/* 서버가 이미 풀어서 준 경우도 받는다 */
const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);if(h[0]!==31||h[1]!==139)return b;return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
const image=url=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>no(new Error(url));i.src=url});
export async function load(T,id,part='near'){
const dir=`./assets/${id}/`,b=await bytes(`${dir}${part}.bin.gz`),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));
const tex=(name,srgb)=>{const k=dir+name;if(!cache.has(k))cache.set(k,image(k+'.webp').then(i=>{const t=new T.Texture(i);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=/^pave/.test(name)?2:1;t.needsUpdate=true;return t}).catch(e=>{cache.delete(k);throw e}));return cache.get(k)};
const mats={};await Promise.all(Object.entries(H.mats).map(async([k,m])=>{const[map,em]=await Promise.all([m.map&&tex(m.map),m.e&&tex(m.map+'_e')]);const q=mats[k]=new T.MeshLambertMaterial({map:map||null,emissiveMap:em||null,emissive:em?0xffffff:0,vertexColors:true,side:m.two?T.DoubleSide:T.FrontSide,...(m.o?{depthWrite:false}:{}),...(m.add?{transparent:true,opacity:m.add,blending:T.AdditiveBlending,depthWrite:false}:{})});q.name=k;q.userData={keep:1,e:m.e||0,o:m.o||0}}));
const G=new T.Group;G.name='district-'+part;let p=4+n;const take=(A,c)=>{const a=new A(b,p,c);p+=a.byteLength;p+=-p&3;return a};
for(const m of H.meshes){const g=new T.BufferGeometry,at=(k,A,s,w,nz)=>g.setAttribute(k,new T.InterleavedBufferAttribute(new T.InterleavedBuffer(take(A,m.v*w),w),s,0,nz));
at('position',Int16Array,3,4,true);at('uv',Int16Array,2,2,true);at('color',Uint8Array,3,4,true);at('normal',Int8Array,3,4,true);g.setIndex(new T.BufferAttribute(take(m.big?Uint32Array:Uint16Array,m.t*3),1));
/* 무늬 좌표의 배율은 정점 좌표에 바로 곱할 수 없어 여기서 푼다 */
if(m.u!==1){const a=g.attributes.uv,f=new Float32Array(m.v*2);for(let i=0;i<m.v;i++){f[i*2]=a.getX(i)*m.u;f[i*2+1]=a.getY(i)*m.u}g.setAttribute('uv',new T.BufferAttribute(f,2))}
g.boundingSphere=new T.Sphere(new T.Vector3(...m.bs.slice(0,3)),m.bs[3]);const M=mats[m.m],o=new T.Mesh(g,M);o.position.set(...m.at);o.scale.setScalar(m.s);o.renderOrder=M.userData.o;o.receiveShadow=true;o.castShadow=!M.userData.o&&!M.transparent;G.add(o)}
G.userData.all=[...G.children];return G}
/* 도시를 떠날 때: 모양과 무늬를 모두 내린다 */
export function drop(G){const ms=new Set;for(const o of G.userData.all){o.removeFromParent();o.geometry.dispose();ms.add(o.material)}for(const m of ms){m.map?.dispose();m.emissiveMap?.dispose();for(const[k,p]of cache)p.then(t=>{if(t===m.map||t===m.emissiveMap)cache.delete(k)});m.dispose()}G.removeFromParent()}

/* 한 도시를 연다. free: 내린다, rest: 모델이 대신하는 단순한 건물을 뺀 목록, covers: 모델이 나무와 가로등까지 대신하는 자리인가, into: 가까운 구역을 화면에 넣기, more: 먼 구역을 받아 넣기 */
const holds=(q,x,y)=>{let k=false;for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){const ax=q[i]/5,ay=q[i+1]/5,bx=q[j]/5,by=q[j+1]/5;if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)k=!k}return k};
export async function open(T,id,warm){const[J,near]=await Promise.all([fetch(`./assets/${id}/street.json`).then(r=>{if(!r.ok)throw new Error('street.json');return r.json()}),load(T,id,'near')]);let gone=false;const all=[near];
/* 바닥은 FL에 넣는다. 물에 비친 모습을 그릴 때 화면이 FL을 빼기 때문이다 */
const put=(g,G,FL,lit)=>{G.add(g);const s=new Set;for(const o of[...g.children]){s.add(o.material);if(o.material.userData.o)FL.add(o)}lit.push(...s)};await warm?.(near);
return{J,free(){gone=true;for(const g of all)drop(g);all.length=0},
rest:b=>b.filter(e=>!J.drop.some(([x,y])=>holds(e[1],x,y))),
covers:(x,y,near)=>J.cover[near?0:1].some(([a,b,r])=>Math.hypot(x-a,y-b)<r),
into:(G,FL,lit)=>put(near,G,FL,lit),
async more(at,FL,lit){const far=await load(T,id,'far');await warm?.(far);const G=!gone&&at();if(!G){drop(far);return false}all.push(far);put(far,G,FL(),lit);return true}}}
