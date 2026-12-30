// 소원 빌기 (specs/wish.md): PREVIEW=1 서버를 띄우고 BASE=http://localhost:8790 node test/wish.mjs [flow|gate|free|bare|two] (안 적으면 모두)
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp',run=k=>!process.argv[2]||process.argv[2]===k,TEXT='비밀 소원 가나다';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const watch=p=>{p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|404|WebSocket/.test(m.text())&&p.errs.push(m.text()));p.wire=[];p.on('websocket',w=>{w.on('framesent',f=>p.wire.push(String(f.payload)));w.on('framereceived',f=>p.wire.push(String(f.payload)))});return p};
const open=async(p,city='seoul',wish=true)=>{await p.goto(BASE+'/?preview#'+city);await p.waitForFunction(w=>window.__t?.play&&(!w||__t.wish),wish,{timeout:60000});if(await p.isVisible('#done'))await p.click('#done')};
const state=p=>p.evaluate(()=>__t.wish.state()),me=p=>p.evaluate(()=>[__t.me.yaw,__t.me.pitch,__t.me.dist]);
/* 화면을 그리지 않고 소원 장면의 시각만 넘긴다. until초까지 가며 일어난 일의 시각을 적는다 */
const film=(p,until)=>p.evaluate(u=>{const W=__t.wish,L={},on=n=>W.up.children.some(o=>o.visible&&o.renderOrder===5);for(let i=0;i<600;i++){const s=W.state();if(!s.film||s.film.t>=u)break;W.step(.05,performance.now()/1000,false,false);const f=W.state().film;if(!f){L.free??=L.end+.05;break}if(f.spot)L.rise??=f.t;if(on())L.bloom??=f.t;if(f.free)L.free??=f.t;L.end=f.t}return L},until);
const wishFor=async(p,text=TEXT)=>{await p.click('#wishb');await p.waitForSelector('#wish input');if(text)await p.keyboard.type(text);await p.keyboard.press('Enter');await p.waitForFunction(()=>__t.wish.state().film,null,{timeout:5000})};
const near=(a,b,m)=>a.forEach((v,i)=>assert.ok(Math.abs(v-b[i])<.02,m+' '+a+' / '+b));
/* 서버 없이 혼자 */
const solo=async(o={},init)=>{const c=await b.newContext({viewport:{width:420,height:300},...o}),p=watch(await c.newPage());p.ctx=c;await p.addInitScript(()=>{window.WebSocket=class{send(){}close(){}}});if(init)await p.addInitScript(init);return p};

if(run('flow')){const p=await solo();await open(p);
/* WS-1, WS-6 순서와 시점 */
const was=await me(p);await p.click('#wishb');await p.waitForSelector('#wish input');assert.equal((await state(p)).glow,false);await p.keyboard.type(TEXT);assert.equal((await state(p)).glow,true);await p.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='me'&&a[1]===6));
await p.keyboard.press('Enter');await p.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='me'&&a[1]===5));const L=await film(p,99);assert.ok(L.rise<=3&&L.bloom<=6&&L.free<=12,JSON.stringify(L));near(await me(p),was,'원래 시점');assert.equal((await state(p)).film,null);
assert.match(await p.textContent('#wish h2'),/^2027년 나의 빛 · /);console.log('WS-1·6 빛이 오름',L.rise.toFixed(1),'핌',L.bloom.toFixed(1),'시점이 돌아옴',L.free.toFixed(1));
/* WS-5 내 소원 보기 */
const seen=async(p,m)=>{await p.click('#wishb');await p.waitForFunction(()=>__t.wish.state().view);assert.match(await p.textContent('#wish'),new RegExp(TEXT));await p.evaluate(()=>{for(let i=0;i<60;i++)__t.wish.step(.05,performance.now()/1000,false,false)});await p.waitForTimeout(1500);const r=await p.evaluate(()=>{const e=document.querySelector('#mywish'),r=e.getBoundingClientRect(),k=document.querySelector('#wish').getBoundingClientRect();return{h:e.hidden,x:r.left,X:r.right,y:r.top-24,Y:r.bottom,W:innerWidth,H:innerHeight,card:k.top}});assert.ok(!r.h&&r.x>=0&&r.X<=r.W&&r.y>=0&&r.Y<=r.H,m+JSON.stringify(r))};
const button=()=>p.evaluate(()=>document.querySelector('#wishb').textContent.trim());assert.equal(await button(),'내 소원 보기');await seen(p,'같은 화면 ');
{/* 끌면 멈추고, 걸으면 닫힌다 */await p.mouse.move(60,150);await p.mouse.down();await p.mouse.move(130,150,{steps:4});await p.waitForTimeout(600);await p.mouse.up();const y=(await me(p))[0];await p.waitForTimeout(1200);assert.ok(Math.abs((await me(p))[0]-y)<.02);await p.keyboard.down('KeyW');await p.waitForFunction(()=>!__t.wish.state().view,null,{timeout:8000});await p.keyboard.up('KeyW')}
const one=(await state(p)).wish.first;await p.reload();await p.waitForFunction(()=>window.__t?.wish,null,{timeout:60000});if(await p.isVisible('#done'))await p.click('#done');assert.equal(await button(),'내 소원 보기');await seen(p,'새로고침 뒤 ');await p.keyboard.press('Escape');
await p.evaluate(()=>{const c=__t.C.find(c=>c.id==='paris');return __t.go(c)});await p.waitForTimeout(1500);assert.equal(await button(),'내 소원 보기');await seen(p,'파리에서 ');await p.keyboard.press('Escape');assert.deepEqual((await state(p)).wish.first,one);console.log('WS-5 새로고침, 다른 도시에서도 내 별과 글이 보임');
/* WS-2, WS-12 날이 바뀌면 다시 */
await p.evaluate(()=>__t.at(3*86400));await p.waitForFunction(()=>document.querySelector('#wishb').textContent.trim()==='소원 빌기',null,{timeout:10000});await wishFor(p,'');await film(p,99);assert.match(await p.textContent('#wish h2'),/^오늘의 빛 · /);
{const s=await state(p);assert.deepEqual(s.wish.first,one);assert.notEqual(s.wish.last.d,one.d);assert.equal(s.stars,2)}await p.click('#wishb');await p.click('#wish .link');assert.match(await p.textContent('#wish h2'),/^2027년 나의 빛/);await p.keyboard.press('Escape');console.log('WS-2·12 날이 바뀌면 오늘의 빛, 첫 소원은 남음');
assert.equal(p.errs.length,0,p.errs.join());await p.ctx.close()}

if(run('gate')){const p=await solo();await open(p);
for(const[t,want]of[[-37,true],[-33,false],[120,false],[302,true]]){await p.evaluate(t=>{__t.at(t);__t.wish.press()},t);const s=await p.evaluate(()=>[__t.wish.state().mode,document.querySelector('#note').textContent]);assert.equal(s[0]==='write',want,t+'초 '+s);if(!want)assert.match(s[1],/불꽃놀이가 끝나면 빌 수 있어요/);await p.evaluate(()=>document.querySelector('#wish .x')?.click())}
/* 쓰는 사이에 0시가 다가오면 카드가 닫힌다 */await p.evaluate(()=>{__t.at(-36.5);__t.wish.press()});assert.equal((await state(p)).mode,'write');await p.waitForFunction(()=>!__t.wish.state().mode,null,{timeout:8000});assert.equal(p.errs.length,0,p.errs.join());await p.ctx.close();console.log('0시 35초 전부터 불꽃놀이가 끝날 때까지는 빌 수 없음')}

if(run('free')){const ways={
걷기:async p=>{await p.keyboard.down('KeyW');await p.waitForFunction(()=>!__t.wish.held,null,{timeout:8000});await p.keyboard.up('KeyW')},
끌기:async p=>{await p.mouse.move(60,150);await p.mouse.down();await p.mouse.move(150,150,{steps:4});await p.waitForFunction(()=>!__t.wish.held,null,{timeout:8000});await p.mouse.up()},
'탭 숨기기':p=>p.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden}),
도시:p=>p.evaluate(()=>__t.go(__t.C.find(c=>c.id==='paris'))),
꾸미기:p=>p.evaluate(()=>__t.setEdit(true))};
for(const at of[1,3.6,6])for(const[n,f]of Object.entries(ways)){if(at!==3.6&&n!=='걷기'&&n!=='도시')continue;const p=await solo();await open(p);const d=(await me(p))[2];await wishFor(p,'');await film(p,at);assert.equal(await p.evaluate(()=>__t.wish.held),true);await f(p);
await p.waitForFunction(()=>!__t.wish.held&&!document.body.classList.contains('film'),null,{timeout:10000});await p.waitForFunction(d=>Math.abs(__t.me.dist-d)<.05,d,{timeout:10000});await film(p,99);const s=await state(p);assert.ok(s.wish.last&&s.stars===1,n);assert.equal(p.errs.length,0,p.errs.join());await p.ctx.close()}
/* LOCK을 켜면 걷거나 끌어도 풀리지 않는다 */{const p=await solo();await p.route('**/wish.js*',async r=>{const x=await r.fetch(),t=await x.text();assert.ok(t.includes('LOCK = false'));await r.fulfill({response:x,body:t.replace('LOCK = false','LOCK = true')})});await open(p);await wishFor(p,'');await film(p,3.6);const was=await p.evaluate(()=>[...__t.me.p]);await p.keyboard.down('KeyW');await p.mouse.move(60,150);await p.mouse.down();await p.mouse.move(150,150,{steps:4});await p.waitForTimeout(1500);assert.equal(await p.evaluate(()=>__t.wish.held),true);assert.deepEqual(await p.evaluate(()=>[...__t.me.p]),was);await p.mouse.up();await p.keyboard.up('KeyW');await film(p,99);assert.equal(await p.evaluate(()=>__t.wish.held),false);await p.ctx.close()}
console.log('WS-6 걷기, 끌기, 탭 숨기기, 도시, 꾸미기에서 바로 풀리고 별은 남음')}

if(run('bare')){/* WS-9 파일을 못 받아도, 저장이 막혀도 */const p=await solo();await p.route('**/wish.js*',r=>r.abort());await open(p,'seoul',false);await p.waitForTimeout(500);assert.equal(await p.isVisible('#wishb'),false);await p.locator('#toys button').first().click();await p.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='me'));await p.keyboard.press('4');await p.waitForTimeout(500);assert.equal(p.errs.length,0,p.errs.join());await p.ctx.close();
const q=await solo({},()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('막힘')}})});await open(q);await wishFor(q);await film(q,99);assert.equal((await state(q)).stars,1);assert.equal(await q.evaluate(()=>document.querySelector('#wishb').textContent.trim()),'내 소원 보기');assert.equal(q.errs.length,0,q.errs.join());await q.ctx.close();
/* 이상한 저장 값 */for(const v of['{','null','[]','{"first":{"d":1,"c":99,"a":0,"e":1}}','{"last":{"d":"x"}}']){const r=await solo({},`localStorage.setItem('newyear-wish',${JSON.stringify(v)})`);await open(r);assert.equal((await state(r)).stars,0);assert.equal(r.errs.length,0,r.errs.join());await r.ctx.close()}
/* 움직임 줄이기 */const c=await solo({reducedMotion:'reduce'});await open(c);const was=await me(c);await wishFor(c,'');const L=await film(c,99);assert.ok(L.bloom<=6);near(await me(c),was,'움직임 줄이기');await c.ctx.close();
/* WS-12 열두 색 */const m=await import('../web/wish.js'),lab=h=>{const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,[r,g,b]=[h>>16,h>>8&255,h&255].map(f),k=t=>t>.008856?Math.cbrt(t):7.787*t+16/116,x=k((.4124*r+.3576*g+.1805*b)/.9505),y=k(.2126*r+.7152*g+.0722*b),z=k((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]},dE=(a,b)=>Math.hypot(...lab(a).map((v,i)=>v-lab(b)[i]));
assert.equal(m.LIGHTS.length,12);for(const l of m.LIGHTS){assert.ok(dE(l[4],l[5])>20&&dE(l[5],l[6])>12&&dE(l[4],l[6])>12,l[0]);for(const o of m.LIGHTS)assert.ok(o===l||dE(o[4],l[4])>10,l[0]+' '+o[0])}
console.log('WS-9 파일이나 저장이 없어도, 움직임 줄이기에서도 됨. WS-12 색이 서로 다름')}

if(run('two')){const mk=async city=>{const c=await b.newContext({viewport:{width:360,height:260}}),p=watch(await c.newPage());p.ctx=c;await open(p,city);return p},glow=(p,v)=>p.waitForFunction(v=>[...__t.others.values()].some(o=>!!o.glow)===v,v,{timeout:9000,polling:50});
const A=await mk('seoul'),B=await mk('seoul');await A.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});await B.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});const stars0=(await state(A)).theirs;
const write=async()=>{await B.evaluate(()=>__t.wish.state().mode||__t.wish.press());await B.waitForSelector('#wish input');await B.keyboard.type(TEXT)},off=async m=>{const t=Date.now();await glow(A,false);const d=Date.now()-t;assert.ok(d<4000,m+' '+d)};
await write();await glow(A,true);await A.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='other'&&a[1]===6));await A.screenshot({path:OUT+'/wish-glow.png'});
const C=await mk('seoul');await glow(C,true);await C.ctx.close();await B.evaluate(()=>document.querySelector('#wish .x').click());await off('닫기');
/* 금방 다시 써도 보인다 */await write();await glow(A,true);await B.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden});await off('탭 숨기기');
await write();await glow(A,true);await B.evaluate(()=>__t.go(__t.C.find(c=>c.id==='paris')));await off('도시');await B.evaluate(()=>__t.go(__t.C.find(c=>c.id==='seoul')));await A.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});await B.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});console.log('WS-10 닫기, 탭 숨기기, 도시 이동 뒤에 꺼지고, 늦게 온 사람에게도 보임');
await write();await glow(A,true);await B.keyboard.press('Enter');await A.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='other'&&a[1]===5),null,{timeout:9000,polling:50});await A.waitForFunction(n=>__t.wish.state().theirs===n+1,stars0,{timeout:5000});await A.waitForTimeout(1200);await A.screenshot({path:OUT+'/wish-other.png'});
const s=await state(A);assert.equal(s.film,null);assert.equal(s.wish.last,null);assert.ok(!await A.evaluate(()=>__t.wish.up.children.some(o=>o.visible&&o.renderOrder===5)));
await film(B,99);const D=await mk('seoul');assert.equal((await state(D)).theirs,stars0+1);assert.equal((await state(B)).theirs,stars0);await D.ctx.close();console.log('WS-3 상대에게는 빛과 별만 보이고, 늦게 온 사람에게도 별이 보임');
/* 다시 들어와도 내 별이 두 번 세지지 않는다 */await B.reload();await B.waitForFunction(()=>window.__t?.wish,null,{timeout:60000});if(await B.isVisible('#done'))await B.click('#done');await B.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});assert.equal((await state(B)).theirs,stars0);
for(const p of[A,B]){assert.ok(p.wire.length>3);assert.ok(!p.wire.some(m=>m.includes('비밀')||m.includes('가나다')||/\\u/.test(m)));assert.equal(p.errs.length,0,p.errs.join())}console.log('WS-4 주고받은 메시지에 소원 글이 없음')}
await b.close();
