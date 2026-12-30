/* 도시 자료를 받는 곳. 첫 화면을 그리는 동안 자세한 거리의 자료를 미리 받아 두고, 쓸 때 건네준다 (PF-7~9).
   LIST와 V는 build.mjs가 채운다. V는 자료 전체의 해시라서, 자료가 바뀌면 주소도 바뀐다. 그래서 브라우저에 하루 동안 담아 둘 수 있다 */
const V='__V__',LIST=__LIST__,held=new Map,small=Math.min(innerWidth,innerHeight)<600;
const at=u=>u+'?v='+V;
const image=(u,priority)=>new Promise((ok,no)=>{const i=new Image;if(priority)i.fetchPriority=priority;i.onload=()=>ok(i);i.onerror=()=>no(new Error(u));i.src=at(u)});
const bytes=async(u,priority)=>{const r=await fetch(at(u),priority?{priority}:{});if(!r.ok)throw new Error(u);return r.arrayBuffer()};
const load=(u,p)=>/\.webp$/.test(u)?image(u,p):bytes(u,p);
const hold=(u,p)=>{if(held.has(u))return;const q=load(u,p);q.catch(()=>{});held.set(u,q)};
/* 미리 받은 것이 있으면 그것을, 없거나 받다 실패했으면 새로 받아 준다 */
export const take=u=>{const p=held.get(u);held.delete(u);return p?p.catch(()=>load(u)):load(u)};
export const json=async u=>JSON.parse(new TextDecoder().decode(await take(u)));
/* 압축된 묶음. 서버가 이미 풀어서 준 경우도 받는다 */
export const unzip=async u=>{const b=await take(u),h=new Uint8Array(b,0,2);return h[0]!==31||h[1]!==139?b:new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()};
const map=id=>`./data/${id}.json`;
export const data=id=>json(map(id));
/* 도시 목록을 열면 지도(여덟 도시 합쳐 0.4MB)를 받아 둔다. 데이터 절약 모드에서는 받지 않는다 */
export const maps=ids=>{if(!navigator.connection?.saveData)for(const id of ids)hold(map(id),'low')};
/* 한 도시의 자세한 거리. 먼저 있던 도시의 것 가운데 아직 쓰지 않은 것은 버린다 */
export function ahead(id){for(const u of held.keys())if(u.startsWith('./assets/'))held.delete(u);if(id==='seoul'&&navigator.deviceMemory<=2)return;
import(id==='seoul'?'./streets.js':/^(taipei|hongkong|dubai)$/.test(id)?'./district.js':'./quarter.js').catch(()=>{});
for(const[u,only]of LIST[id]||[])if(only==null||!!only===small)hold('./assets/'+u,'low')}
/* 첫 도시의 지도는 화면 코드와 글꼴을 기다리지 않고 바로 받기 시작한다 */
{const h=location.hash.slice(1),t=[['sydney',13],['seoul',15],['taipei',16],['dubai',20],['paris',23],['london',24],['newyork',29]];hold(map(LIST[h]?h:(t.find(([,t])=>Date.UTC(2026,11,31,t+1)>Date.now())||t[1])[0]))}
/* 시험용: 받아 두고 아직 쓰지 않은 것 */
export const left=()=>[...held.keys()];
