// 도시별 거리(web/streets.js) 확인. 먼저 PREVIEW=1 npx wrangler dev --port 8795 를 켜 둔다.
// 사용: node test/streets.mjs [도시] [phone]
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const [city='seoul',phone]=process.argv.slice(2),U=process.env.URL||'http://localhost:8795',b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async block=>{const c=await b.newContext(phone?{viewport:{width:390,height:700},isMobile:true,hasTouch:true}:{viewport:{width:640,height:400}}),p=await c.newPage(),bad=[];p.on('pageerror',e=>bad.push(e.message));if(block)await p.route('**/assets/**',r=>r.abort());
await p.goto(U+'/?preview#'+city);await p.waitForFunction(()=>window.__t,null,{timeout:40000});await p.click('#done');return{p,bad}};
const info=p=>p.evaluate(()=>({...__t.info(),geo:__t.R.info.memory.geometries,tex:__t.R.info.memory.textures}));
const roam=p=>p.evaluate(()=>{const[x,y]=__t.me.p;let n=0;for(let a=0;a<6.28;a+=.2)for(let r=1;r<40;r++)if(__t.free(x+Math.cos(a)*r,y+Math.sin(a)*r))n++;return{start:__t.free(x,y),n}});
const run={async blocked(){const s=await open(true);await s.p.waitForTimeout(4000);const r=await roam(s.p);assert(r.start&&r.n>200,'자료가 막혀도 걸을 수 있다');assert.deepEqual(s.bad,[]);console.log('SR-4 자료를 막아도 걷는다',r,await info(s.p));await s.p.context().close()},
async full(){const s=await open();const a=await info(s.p);await s.p.waitForFunction(()=>__t.street,null,{timeout:50000});await s.p.waitForTimeout(1500);const r=await roam(s.p);assert(r.start&&r.n>200,'시작점이 막히지 않는다');s.bytes=await s.p.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/assets\/|streets\.js|district\.js/.test(r.name)).reduce((n,r)=>n+(r.encodedBodySize||0),0));assert(s.bytes>1e5&&s.bytes<1.5e6,'추가로 받는 양 '+s.bytes);const f=await info(s.p);console.log('SR-2 추가로 받는 양',s.bytes,'SR-5',r,'\n전',a,'\n후',f);
await s.p.evaluate(()=>__t.go(__t.C.find(c=>c.id==='newyork')));await s.p.waitForTimeout(1500);const g=await info(s.p);console.log('뉴욕으로 옮긴 뒤',g);assert(g.tex<=a.tex+40);assert.deepEqual(s.bad,[]);await s.p.context().close()}};
await Promise.all(Object.values(run).map(f=>f()));await b.close();console.log('통과');
