// 화면 글자 숨기기: BASE=... node test/quiet.mjs (PREVIEW 빌드)
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errs=[],open=async o=>{const p=await(await b.newContext(o)).newPage();p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t,null,{timeout:40000});await p.click('#done');await p.waitForTimeout(800);return p};
const seen=p=>p.evaluate(()=>['#left','#edit','#snd','#tip','#toys','#low','#tags','#fire','#hint'].filter(q=>{const e=document.querySelector(q);return e&&!e.hidden&&getComputedStyle(e).visibility==='visible'}));
/* 시간을 -20초, 290초로 옮긴다 */
const at=(p,s)=>p.evaluate(s=>__t.at(s),s);
for(const phone of[true,false]){const p=await open(phone?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:{width:1280,height:800}});
const box=await p.evaluate(()=>{const a=document.querySelector('#pick').getBoundingClientRect(),c=document.querySelector('#right').getBoundingClientRect();return[a.right,c.left,c.right,innerWidth]});assert.ok(box[0]<=box[1]&&box[2]<=box[3],'겹침 '+box);await p.screenshot({path:`${OUT}/quiet-${phone?'p':'d'}.png`});
await p.focus('#pick');await p.keyboard.press('Enter');assert.equal(await p.isVisible('#nav'),true);await p.keyboard.press('Escape');assert.equal(await p.isVisible('#nav'),false);assert.equal(await p.getAttribute('#edit','aria-label'),'내 캐릭터 꾸미기');
await at(p,-70);await p.waitForTimeout(500);assert.equal(await p.isVisible('#tip'),false);await at(p,-50);await p.waitForTimeout(500);assert.ok((await seen(p)).includes('#tip'));{const o=await p.evaluate(()=>{const t=document.querySelector('#tip').getBoundingClientRect(),h=document.querySelector('header').getBoundingClientRect();return[t.left,t.right,innerWidth,t.top,h.bottom]});assert.ok(o[0]>=0&&o[1]<=o[2],'안내가 화면 밖 '+o);await p.screenshot({path:`${OUT}/tip-${phone?'p':'d'}.png`})}
await p.click('#pick');await at(p,-17);await p.waitForTimeout(600);assert.ok((await seen(p)).includes('#left'));await p.waitForTimeout(3200);assert.deepEqual(await seen(p),[]);assert.equal(await p.isVisible('#nav'),false);
const pos=()=>p.evaluate(()=>[...__t.me.p,__t.me.yaw]);const a=await pos();
if(phone){const s=await(await p.$('#stick')).boundingBox();await p.mouse.move(s.x+58,s.y+58);await p.mouse.down();await p.mouse.move(s.x+58,s.y+15);await p.waitForTimeout(1500);await p.mouse.up()}else{await p.keyboard.down('KeyW');await p.waitForTimeout(1500);await p.keyboard.up('KeyW')}
await p.mouse.move(250,300);await p.mouse.down();await p.mouse.move(320,300,{steps:4});await p.mouse.up();const c=await pos();assert.ok(Math.hypot(c[0]-a[0],c[1]-a[1])>.2,'걷기');assert.notEqual(c[2],a[2]);assert.deepEqual(await seen(p),[]);
/* 0시에 하늘을 톡 누르면 내 불꽃 */await p.evaluate(()=>{const f=document.querySelector('#fire'),o=f.onclick;window.shots=0;f.onclick=()=>{shots++;o.call(f)}});await at(p,5);await p.waitForTimeout(1200);await p.mouse.click(200,250);await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>shots),1);await p.waitForTimeout(3400);
await at(p,298);await p.waitForTimeout(700);assert.deepEqual(await seen(p),[]);await p.waitForTimeout(3200);const v=await seen(p);assert.ok(v.includes('#left')&&v.includes('#fire'));console.log(phone?'휴대폰':'PC','통과, 다시 보인 것:',v.join())}
assert.deepEqual(errs,[]);await b.close();
