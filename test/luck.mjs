// 복주머니 모으기: PREVIEW=1 서버를 띄우고 BASE=... node test/luck.mjs [play|more|cities]
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp',ONLY=process.argv[2];
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errs=[],PH={viewport:{width:390,height:780},isMobile:true,hasTouch:true};
const mk=async(city='seoul',o={viewport:{width:480,height:360}},cx)=>{const p=await(cx||await b.newContext(o)).newPage();p.sent=[];p.on('pageerror',e=>errs.push(e.message));p.on('websocket',w=>w.on('framesent',f=>p.sent.push(f.payload)));await p.goto(BASE+'/?preview#'+city);await p.waitForFunction(()=>window.__t?.luck&&__t.play,null,{timeout:60000});if(await p.isVisible('#done'))await p.click('#done');return p};
const ready=p=>p.waitForFunction(()=>__t.luck.slots.slice(0,15).filter(Boolean).length>=10,null,{timeout:20000});
/* 분의 몇 초로 시각을 옮긴다. 시드니 0시보다 한참 앞이라 불꽃과 섞이지 않는다 */
const sec=(p,s)=>p.evaluate(s=>{const c=__t.C.find(c=>'#'+c.id===location.hash);__t.at(-7200+s-(c.at/1000%60))},s);
const grab=(p,i)=>p.evaluate(i=>{const s=__t.luck.slots[i];if(!s)return false;__t.me.p=[s.x,s.y];return true},i);
const n=p=>p.evaluate(()=>__t.luck.my.n);
if(!ONLY||ONLY==='play'){
const p=await mk();await sec(p,35);await ready(p);assert.equal(await p.isVisible('#luck'),false);
await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
/* 이어 모으기: 1+2+3+4+5+5 */
await p.evaluate(async()=>{const L=__t.luck,at=L.my.n;for(let k=0;k<6;k++){const s=L.slots.slice(0,15).find(s=>s&&!s.t),was=L.my.n;__t.me.p=[s.x,s.y];const t=performance.now();while(L.my.n===was&&performance.now()-t<3000)await new Promise(r=>setTimeout(r,15));for(const e of L.slots)if(e&&e!==s)e.t=0}});
const got=await n(p);assert.ok(got>=15,'이어 모으기 '+got);assert.equal(await p.evaluate(()=>__t.luck.combo),5);assert.equal(await p.textContent('#luck .x'),'×5');await p.screenshot({path:OUT+'/luck.png'});
await p.evaluate(()=>{const m=__t.me;__t.luck.slots.fill(null)});await p.waitForFunction(()=>__t.luck.combo===0,null,{timeout:20000});console.log('이어 모으면 5배까지, 끊기면 처음부터. 모은 복',got);
/* 황금 복주머니: 두 사람에게 같은 자리, 30초 뒤 사라짐 */
const q=await mk();for(const x of[p,q]){await sec(x,2);await x.waitForFunction(()=>__t.luck.slots[15],null,{timeout:8000})}
const g=x=>x.evaluate(()=>{const s=__t.luck.slots[15];return s&&[s.x,s.y]});assert.deepEqual(await g(p),await g(q));await p.screenshot({path:OUT+'/luck-gold.png'});
const was=await n(p);await grab(p,15);await p.waitForFunction(w=>__t.luck.my.n>=w+10,was,{timeout:8000});assert.equal(await p.evaluate(()=>__t.luck.my.c.length),1);await p.waitForTimeout(600);assert.equal(await g(p),null);
await sec(q,33);await q.waitForFunction(()=>!__t.luck.slots[15],null,{timeout:8000});console.log('황금 복주머니는 같은 자리, 하나에 10복, 30초 뒤 사라짐');
/* 저장, 0시 */
const total=await n(p);await p.reload();await p.waitForFunction(()=>window.__t?.luck,null,{timeout:60000});assert.equal(await n(p),total);
await p.evaluate(()=>__t.at(-10));await p.waitForFunction(()=>document.body.classList.contains('show'));await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>__t.luck.g.children.filter(o=>o.visible).length),0);assert.equal(await p.isVisible('#luck'),false);
for(const s of[-.5,21]){await p.evaluate(s=>__t.at(s),s);await p.waitForTimeout(1500);assert.equal(await p.evaluate(()=>__t.luck.g.children.filter(o=>o.visible).length),0,'0시에는 불꽃과 소원만 터진다');assert.equal(await p.isVisible('#luck'),false)}console.log('새로고침해도 남고, 카운트다운과 0시에는 아무것도 보이지 않음');
assert.ok(p.sent.concat(q.sent).every(s=>s==='p'||['j','m','e'].includes(JSON.parse(s).t)));assert.equal(await p.evaluate(()=>__t.luck.my.n),total);
}
if(!ONLY||ONLY==='more'){
/* 두 탭: 서로 모은 것을 덮어쓰지 않는다. 같은 분에 다른 도시로 가도 황금 복주머니가 나온다 */
{const cx=await b.newContext({viewport:{width:480,height:360}}),a=await mk('seoul',undefined,cx),d=await mk('taipei',undefined,cx);for(const x of[a,d]){await x.bringToFront();await sec(x,2);await x.waitForFunction(()=>__t.luck.slots[15],null,{timeout:8000});const w=await n(x);await x.waitForFunction(w=>{const s=__t.luck.slots[15];if(s&&!s.t)__t.me.p=[s.x,s.y];return __t.luck.my.c.includes(location.hash.slice(1))},w,{timeout:15000})}
assert.ok(await n(d)>=20);assert.equal(await d.evaluate(()=>__t.luck.my.c.length),2);await d.evaluate(()=>__t.go(__t.C.find(c=>c.id==='london')));await sec(d,4);await d.waitForFunction(()=>location.hash==='#london'&&__t.luck.slots[15],null,{timeout:20000});await cx.close();console.log('두 탭에서 모아도 합쳐지고, 도시를 옮겨도 황금 복주머니가 나옴')}
/* 폰에서 불꽃 쏘기 버튼과 함께 보여도 넘치거나 겹치지 않는다 */
for(const w of[360,390]){const f=await mk('sydney',{...PH,viewport:{width:w,height:740}});await f.evaluate(()=>{__t.luck.my.n=1234;__t.luck.my.c.push('seoul');__t.at(602)});await f.waitForSelector('#fire:not([hidden])');await ready(f);await f.evaluate(()=>{const s=__t.luck.slots.find((s,i)=>s&&i<15);__t.me.p=[s.x,s.y]});await f.waitForFunction(()=>__t.luck.my.n>1234,null,{timeout:10000});await f.evaluate(()=>{document.querySelector('#luck .x').textContent='×5'});
const r=await f.evaluate(()=>['#stick','#luck','#fire'].map(s=>{const e=document.querySelector(s).getBoundingClientRect();return[e.left,e.right,e.width,e.height]}));await f.screenshot({path:`${OUT}/luck-fire-${w}.png`});assert.ok(Math.abs(r[0][2]-r[0][3])<1&&r[0][0]>=0&&r[0][1]<=r[1][0]&&r[1][1]<=r[2][0]&&r[2][1]<=w,JSON.stringify(r));await f.context().close()}console.log('폰에서 불꽃 쏘기 버튼과 겹치지 않음');
/* LK-8: 복이 쌓이면 소원 별이 커진다. 소원이 없으면 빌라고 알리고, 새로고침해도 크기가 남고, 서버로 보내지 않는다 */
{const k=await mk();await sec(k,35);await ready(k);const size=()=>k.evaluate(()=>{const o=__t.wish.up.children.find(o=>o.geometry.attributes.c?.itemSize===4&&o.renderOrder===1);/* 다른 사람의 별은 0이다 */const g=o.geometry;return Math.max(0,...Array.from({length:g.instanceCount},(_,i)=>g.attributes.c.array[i*4+3]))});
const one=async to=>{await k.evaluate(to=>{__t.luck.my.n=to-1;__t.luck.slots[15]=null;const s=__t.luck.slots.find((s,i)=>s&&i<15&&!s.t);__t.me.p=[s.x,s.y]},to);await k.waitForFunction(to=>__t.luck.my.n>=to,to,{timeout:8000})};
await one(30);assert.match(await k.textContent('#note'),/소원을 빌어/);assert.equal(await k.textContent('#luck small'),'소원 별 1/5');
await k.evaluate(()=>{const d=new Date,c=__t.C.find(c=>c.id==='seoul');localStorage.setItem('newyear-wish',JSON.stringify({first:{d:20261231,c:0,a:__t.me.yaw,e:.8,t:'',p:'seoul'},last:{d:20261231,c:0,a:__t.me.yaw,e:.8,t:'',p:'seoul'}}));__t.wish.grow()});
const a1=await size();assert.ok(Math.abs(a1-36*1.15)<.01,'한 단계 '+a1);await sec(k,35);await ready(k);
/* 다른 탭에서 모은 것을 합치며 단계를 넘어도 별이 커진다 */await k.evaluate(()=>{localStorage.setItem('newyear-luck',JSON.stringify({n:120,c:[]}));const s=__t.luck.slots.find((s,i)=>s&&i<15&&!s.t);__t.me.p=[s.x,s.y]});await k.waitForFunction(()=>__t.luck.my.n>120,null,{timeout:8000});assert.ok(Math.abs(await size()-36*1.3)<.01,'다른 탭');await ready(k);await one(1000);assert.match(await k.textContent('#note'),/가장 커졌/);const a5=await size();assert.ok(Math.abs(a5-63)<.01,'다섯 단계 '+a5);
await k.reload();await k.waitForFunction(()=>window.__t?.luck&&__t.wish,null,{timeout:60000});await k.waitForTimeout(300);assert.ok(Math.abs(await size()-63)<.01);assert.ok(k.sent.every(s=>s==='p'||['j','m','e'].includes(JSON.parse(s).t)));await k.context().close();console.log('복이 쌓이면 소원 별이 1.15배에서 1.75배까지 커지고, 새로고침해도 남음')}
/* 파일을 못 받아도 */
const c=await b.newContext({viewport:{width:480,height:360}});await c.route('**/luck.js',r=>r.abort());const z=await c.newPage();z.on('pageerror',e=>errs.push(e.message));await z.goto(BASE+'/?preview#seoul');await z.waitForFunction(()=>window.__t?.play,null,{timeout:60000});await z.click('#done');await z.waitForTimeout(800);assert.equal(await z.isVisible('#luck'),false);assert.equal(await z.isVisible('#toys'),true);console.log('파일을 못 받아도 나머지는 그대로')}
if(!ONLY||ONLY==='cities')for(const id of['sydney','seoul','taipei','hongkong','dubai','paris','london','newyork']){const p=await mk(id,PH);await sec(p,1);const t=Date.now();await p.waitForFunction(()=>__t.luck.slots.some((s,i)=>s&&i<15&&Math.hypot(s.x-__t.me.p[0],s.y-__t.me.p[1])<9),null,{timeout:8000});const ms=Date.now()-t;await ready(p).catch(()=>{});await p.waitForFunction(()=>__t.luck.slots.every(e=>!e||e.t||__t.free(e.x,e.y)),null,{timeout:8000});
const r=await p.evaluate(()=>{const m=__t.me,s=__t.luck.slots;return{n:s.slice(0,15).filter(Boolean).length,ahead:s.slice(0,5).filter(Boolean).some(e=>Math.cos(Math.atan2(e.x-m.p[0],e.y-m.p[1])-m.yaw)>.5),gold:!!s[15]&&Math.hypot(s[15].x-m.p[0],s[15].y-m.p[1])<38,ok:s.every(e=>!e||e.t||__t.free(e.x,e.y))}});await p.evaluate(()=>{const l=__t.luck;l.my.n||(l.my.n=0)});await p.screenshot({path:`${OUT}/luck-${id}.png`});console.log(id,ms+'ms',JSON.stringify(r));assert.ok(r.n>=10&&r.ahead&&r.gold&&r.ok,id);await p.context().close()}
assert.deepEqual(errs,[]);await b.close();
