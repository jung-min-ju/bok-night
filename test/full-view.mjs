// 전체 보기 (ST-7~11): BASE=... node test/full-view.mjs (PREVIEW 빌드). ONLY=bar|pc|phone|nofull|edge|wish 로 한 가지만 돌린다
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const run=k=>!process.env.ONLY||process.env.ONLY===k;
const errs=[],PHONE={viewport:{width:390,height:844},isMobile:true,hasTouch:true},PC={viewport:{width:1280,height:800}};
const open=async(o,init)=>{const p=await(await b.newContext(o)).newPage();p.touch=!!o.hasTouch;p.on('pageerror',e=>errs.push(e.message));if(init)await p.addInitScript(init);await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t,null,{timeout:60000});await p.click('#done');await p.waitForSelector('#fs',{state:'visible'});await p.waitForSelector('#toys',{state:'visible'});await p.waitForTimeout(600);return p};
const seen=p=>p.evaluate(()=>['#left','#right','#toys','#low','#tags','#fire','#help','#tip','#view','#fshint'].filter(q=>{const e=document.querySelector(q),c=getComputedStyle(e);return!e.hidden&&c.display!=='none'&&c.visibility==='visible'&&+c.opacity>0&&e.getBoundingClientRect().width>1}));
/* 그리기가 느려도 사라지는 효과가 끝날 때까지 기다린다 */const only=async(p,want,msg)=>{let v;for(let i=0;i<30;i++){v=await seen(p);if(v.join()===want.join())return;await p.waitForTimeout(100)}assert.deepEqual(v,want,msg)};
const full=p=>p.evaluate(()=>[document.body.classList.contains('full'),!!document.fullscreenElement]);
const pos=p=>p.evaluate(()=>[...__t.me.p,__t.me.yaw]),at=(p,s)=>p.evaluate(s=>__t.at(s),s);
const until=(p,want,ms=6000)=>p.waitForFunction(w=>document.body.classList.contains('peep')===w,want,{timeout:ms}).then(()=>p.waitForTimeout(600));
/* 기다리지 않고 바로 누른다. 느린 기기에서 p.click은 3초보다 늦을 수 있다 */const hit=async(p,q)=>{const r=await(await p.$(q)).boundingBox();await(p.touch?p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2):p.mouse.click(r.x+r.width/2,r.y+r.height/2))};
const NOFULL=()=>{for(const k of['requestFullscreen','webkitRequestFullscreen'])delete Element.prototype[k];for(const k of['fullscreenEnabled','webkitFullscreenEnabled'])Object.defineProperty(document,k,{value:false})};

/* 폭이 좁아도 위쪽 바가 겹치지 않는다 (ST-7) */
if(run('bar')){const p=await open(PHONE);for(const own of[1,0]){if(!own)await p.evaluate(()=>document.querySelector('#own')?.remove());
for(const w of[320,350,360,375,390,412,430]){if(own&&w<375)continue;await p.setViewportSize({width:w,height:740});await p.waitForTimeout(150);const x=await p.evaluate(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),i=document.querySelector('#info');i.textContent='−12° 맑음 · 현지 23:59';const a=r('#left'),c=r('#right'),n=r('#cn'),o=r('#info'),e=r('#right .ic:last-child');return[a.right,c.left,c.right,innerWidth,Math.max(n.right,o.right),e.right]});assert.ok(x[0]<=x[1]&&x[2]<=x[3]&&x[4]+6<=x[0]&&x[5]<=x[2],(own?'운영자 ':'')+w+'px 겹침 '+x);if(!own&&(w===320||w===360||w===390))await p.screenshot({path:`${OUT}/full-bar-${w}.png`})}}
await p.context().close();console.log('위쪽 바 통과')}

for(const[k,name,o,init]of[['pc','PC',PC],['phone','휴대폰',PHONE],['nofull','전체 화면 없는 휴대폰',PHONE,NOFULL]]){if(!run(k))continue;const p=await open(o,init),phone=!!o.hasTouch,native=!init;
const tap=(x,y)=>phone?p.touchscreen.tap(x,y):p.mouse.click(x,y);
/* 들어가기: 안내만 3초 (ST-7, ST-8, ST-11) */
await p.click('#fs');await p.waitForTimeout(700);assert.deepEqual(await full(p),[true,native]);await only(p,['#fshint']);await p.screenshot({path:`${OUT}/full-in-${name}.png`});await p.waitForTimeout(3000);await only(p,[]);await p.screenshot({path:`${OUT}/full-on-${name}.png`});
const mid=await p.evaluate(()=>[innerWidth/2,innerHeight*.45]);
/* PC: 가운데에서 움직이면 그대로, 위쪽 끝으로 가면 나온다 */
if(!phone){await p.mouse.move(400,400);await p.mouse.move(500,420,{steps:4});await p.waitForTimeout(500);await only(p,[]);await p.mouse.move(500,30,{steps:4});await until(p,true);assert.ok((await seen(p)).includes('#right'));await p.mouse.move(500,400);await until(p,false);await only(p,[])}
/* 톡 누르면 나오고 3초 뒤 사라진다 */
const t0=Date.now();await tap(...mid);await until(p,true);{const v=await seen(p);assert.ok(['#left','#right','#toys','#low'].every(q=>v.includes(q)),v.join())}await p.screenshot({path:`${OUT}/full-peep-${name}.png`});await until(p,false);assert.ok(Date.now()-t0>2900);await only(p,[]);
/* 목록을 연 동안에는 거두지 않는다 */
await tap(...mid);await until(p,true);await hit(p,'#pick');await p.waitForTimeout(4000);assert.equal(await p.isVisible('#nav'),true);await p.keyboard.press('Escape');if(!(await full(p))[0])await p.click('#fs');await until(p,false);
/* 걷기, 둘러보기 (ST-10) */
const a=await pos(p);if(phone){const s=await(await p.$('#stick')).boundingBox();await p.mouse.move(s.x+44,s.y+44);await p.mouse.down();await p.mouse.move(s.x+44,s.y+10);await p.waitForTimeout(1500);await p.mouse.up()}else{await p.keyboard.down('KeyW');await p.waitForTimeout(1500);await p.keyboard.up('KeyW')}
await p.mouse.move(200,300);await p.mouse.down();await p.mouse.move(280,300,{steps:4});await p.mouse.up();await p.waitForTimeout(300);const c=await pos(p);assert.ok(Math.hypot(c[0]-a[0],c[1]-a[1])>.2,'걷기');assert.notEqual(c[2],a[2]);await only(p,[],'걷고 끌어도 버튼은 안 나온다');
/* 놀이 버튼 */
await tap(...mid);await until(p,true);await hit(p,'#toys button');await p.waitForFunction(()=>__t.play.state().acts.some(a=>a[0]==='me'),null,{timeout:2500});await until(p,false);
/* 캐릭터 꾸미기를 열고 닫아도 전체 보기가 이어진다 */
await tap(...mid);await until(p,true);await hit(p,'#edit');assert.equal(await p.isVisible('#me'),true);await p.click('#done');await until(p,false);assert.deepEqual(await full(p),[true,native]);await only(p,[]);
/* 0시: 두 단추, 불꽃, 시점 해제 (ST-10) */
await p.evaluate(()=>{const o=__t.FW.one;window.shots=0;__t.FW.one=(...a)=>{if(a[6])shots++;return o(...a)}});
await at(p,-12);await p.waitForTimeout(900);await only(p,['#view']);await p.click('#view [data-v=fix]');await p.waitForTimeout(600);await only(p,[]);await at(p,5);await p.waitForTimeout(900);await tap(200,250);await p.waitForTimeout(700);assert.ok(await p.evaluate(()=>shots)>0,'불꽃');await only(p,[],'불꽃을 쏠 때 버튼이 나오지 않는다');await p.screenshot({path:`${OUT}/full-zero-${name}.png`});
await p.mouse.move(200,300);await p.mouse.down();await p.mouse.move(280,300,{steps:4});await p.mouse.up();await until(p,true);{const v=await seen(p);assert.ok(v.includes('#right')&&v.includes('#view'),v.join())}await until(p,false);await only(p,[]);
await at(p,310);await p.waitForTimeout(900);await only(p,[]);
/* 나가기: 같은 버튼, F, Esc (ST-9) */
await tap(...mid);await until(p,true);await hit(p,'#fs');await p.waitForTimeout(700);assert.deepEqual(await full(p),[false,false]);assert.ok((await seen(p)).includes('#toys'));
if(!phone){await p.keyboard.press('KeyF');await p.waitForTimeout(500);assert.deepEqual(await full(p),[true,true]);await p.keyboard.press('KeyF');await p.waitForTimeout(500);assert.deepEqual(await full(p),[false,false])}
/* 브라우저가 먼저 끝낸 경우와, 전체 화면 없이 Esc */
await p.click('#fs');await p.waitForTimeout(500);if(native)await p.evaluate(()=>document.exitFullscreen());else await p.keyboard.press('Escape');await p.waitForTimeout(600);assert.deepEqual(await full(p),[false,false]);{const v=await seen(p);assert.ok(v.includes('#left')&&v.includes('#right')&&!v.includes('#fshint'),v.join())}
/* 들어가자마자 나가도 전체 화면이 남지 않는다 */
await p.evaluate(()=>{const f=document.querySelector('#fs');f.click();f.click()});await p.waitForTimeout(800);assert.deepEqual(await full(p),[false,false]);
console.log(name,'통과');await p.context().close()}
/* 리뷰에서 찾은 경우들. 전체 화면이 없는 PC라 Esc가 페이지로 온다 */
if(run('edge')){const p=await open({viewport:{width:800,height:500}},NOFULL),has=c=>p.evaluate(c=>document.body.classList.contains(c),c),mid=[400,330];
/* 목록을 연 채로 F: 목록이 닫힌다 */await hit(p,'#pick');await p.keyboard.press('KeyF');await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>document.querySelector('#nav').hidden),true);
/* 도움말이 열려 있으면 Esc는 도움말을, 다음 Esc는 전체 보기를 끝낸다 */await p.mouse.click(...mid);await until(p,true);assert.equal(await p.isVisible('#fshint'),false,'버튼이 나오면 안내는 사라진다');await hit(p,'#q');await p.waitForTimeout(3600);assert.equal(await p.isVisible('#help'),true);await p.keyboard.press('Escape');assert.equal(await p.evaluate(()=>document.querySelector('#help').hidden),true);assert.equal(await has('full'),true);await p.keyboard.press('Escape');assert.equal(await has('full'),false);
/* 마지막 1분에 가려진 도움말이 버튼을 붙잡지 않는다 */await p.keyboard.press('KeyF');await p.mouse.click(...mid);await until(p,true);await hit(p,'#q');await at(p,-50);await until(p,false,9000);await only(p,[]);await p.evaluate(()=>{document.querySelector('#helpx').click()});
/* 0시 뒤: W로 시점이 풀려도 버튼이 나온다. 이때 들어가면 끌라고 안내한다 */await at(p,5);await p.waitForTimeout(700);await p.keyboard.down('KeyW');await until(p,true);await p.keyboard.up('KeyW');
/* 불꽃 쏘기를 이어 누르는 동안 사라지지 않는다 */for(let i=0;i<6;i++){await hit(p,'#fire');await p.waitForTimeout(800)}assert.equal(await has('peep'),true);await p.keyboard.press('KeyF');await p.keyboard.press('KeyF');assert.match(await p.textContent('#fshint'),/끌면/);
/* 알림은 전체 보기에서도 보인다 */await p.evaluate(()=>{const n=document.querySelector('#note');n.textContent='시험';n.hidden=false});await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#note')).visibility),'visible');await p.context().close();
/* 조이스틱을 잡고 다른 손가락으로 톡 */const q=await open(PHONE,NOFULL),cdp=await q.context().newCDPSession(q),T=(type,l)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:l.map(([x,y,id])=>({x,y,id}))});await q.click('#fs');await q.waitForTimeout(700);const s=await(await q.$('#stick')).boundingBox(),st=[s.x+44,s.y+20,1];
await T('touchStart',[st]);await T('touchStart',[st,[250,350,2]]);await T('touchEnd',[[250,350,2]]);await until(q,true);await T('touchEnd',[]);await until(q,false,8000);
await at(q,5);await q.waitForTimeout(900);await T('touchStart',[st]);await until(q,true);await until(q,false,8000);await T('touchStart',[st,[250,250,2]]);await T('touchEnd',[[250,250,2]]);await q.waitForTimeout(500);assert.equal(await q.evaluate(()=>document.body.classList.contains('peep')),false,'걸으며 하늘을 눌러도 버튼은 안 나온다');await T('touchEnd',[]);console.log('리뷰에서 찾은 경우 통과');await q.context().close()}
/* 소원 빌기 (ST-10). 소원 버튼이 있는 빌드에서만 돈다 */
if(run('wish')){const p=await open(PHONE);if(!await p.$('#wishb'))console.log('소원 빌기: 이 빌드에 없어 건너뜀');else{await p.waitForFunction(()=>__t.wish);await p.click('#fs');await p.waitForTimeout(3500);await p.touchscreen.tap(195,380);await until(p,true);await hit(p,'#wishb');await p.waitForSelector('#wish input');
await p.keyboard.type('fff');await p.waitForTimeout(3600);assert.deepEqual(await full(p),[true,true],'글자 f는 단추가 아니다');assert.equal(await p.isVisible('#wish'),true);await p.keyboard.press('Enter');await p.waitForFunction(()=>__t.wish.state().film);await until(p,false);await only(p,[]);await p.screenshot({path:`${OUT}/full-wish.png`});
await p.evaluate(()=>{for(let i=0;i<600&&__t.wish.state().film;i++)__t.wish.step(.05,performance.now()/1000,false,false)});assert.equal(await p.isVisible('#wish'),true);await only(p,[]);await p.screenshot({path:`${OUT}/full-wish-end.png`});console.log('소원 빌기 통과')}await p.context().close()}
assert.deepEqual(errs,[]);await b.close();
