// 같은 방향의 벽 두 장이 같은 자리에 겹치면 화면을 돌릴 때 깨져 보인다. 걸리면 tools/fix-walls.py를 실행한다.
import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
const D=JSON.parse(fs.readFileSync(new URL('../web/data.json',import.meta.url)));
export function overlaps(list){const g=new Map,hit=new Set;
list.forEach(([,q],k)=>{for(let i=0;i<q.length;i+=2){const j=(i+2)%q.length,a=[q[i]/5,q[i+1]/5],b=[q[j]/5,q[j+1]/5],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue;const w={k,a,b,l,ux:(b[0]-a[0])/l,uy:(b[1]-a[1])/l};
const [x0,x1]=[a[0],b[0]].sort((m,n)=>m-n),[y0,y1]=[a[1],b[1]].sort((m,n)=>m-n);for(let x=Math.floor(x0/20);x<=x1/20;x++)for(let y=Math.floor(y0/20);y<=y1/20;y++){const c=x+','+y;g.has(c)?g.get(c).push(w):g.set(c,[w])}}});
for(const L of g.values())for(const p of L)for(const w of L){if(w.k<=p.k||p.ux*w.ux+p.uy*w.uy<.9999)continue;const d=t=>(t[0]-p.a[0])*p.uy-(t[1]-p.a[1])*p.ux,s=t=>(t[0]-p.a[0])*p.ux+(t[1]-p.a[1])*p.uy;
if(Math.abs(d(w.a))<=.06&&Math.abs(d(w.b))<=.06&&Math.min(p.l,s(w.b))-Math.max(0,s(w.a))>=1)hit.add(p.k+'-'+w.k)}return[...hit]}
test('겹친 벽을 찾아낸다',()=>{const a=[10,[0,0,100,0,100,100,0,100]],b=[20,[50,0,100,0,100,50,50,50]],c=[20,[100,0,200,0,200,100,100,100]];assert.equal(overlaps([a,b]).length,1);assert.equal(overlaps([a,c]).length,0)});
for(const[id,c]of Object.entries(D))test('겹친 벽 없음: '+id,()=>assert.deepEqual(overlaps(c.b),[]));
