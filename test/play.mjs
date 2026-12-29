// 놀이 버튼과 네 가지 동작, 행인의 반응, 두 사람 사이 전달: PREVIEW=1 서버를 띄우고 BASE=http://localhost:8790 node test/play.mjs
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(o={})=>{const p=await(await b.newContext({viewport:{width:640,height:420},...o})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|404/.test(m.text())&&p.errs.push(m.text()));await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t?.play,null,{timeout:60000});await p.click('#done');return p};
const has=(p,who,k)=>p.waitForFunction(([w,k])=>__t.play.state().acts.some(a=>a[0]===w&&a[1]===k),[who,k],{timeout:20000,polling:50});
// 소프트웨어 렌더링에서는 18초짜리 불꽃 막대가 몇 분 걸리므로 놀이 시간만 앞당긴다
const quiet=async p=>{await p.evaluate(()=>{for(let i=0;i<4;i++)__t.play.step(20)});return p.waitForFunction(()=>{const s=__t.play.state();return!s.acts.length&&!s.balls},null,{timeout:30000})};
// 화면이 느린 시험 환경에서도 같게: 행인을 앞에 세운다
const line=p=>p.evaluate(()=>{const m=__t.me;__t.mobs.slice(0,3).forEach((e,i)=>{const a=m.yaw+(i-1)*.45;e.p=[m.p[0]+Math.sin(a)*4,m.p[1]+Math.cos(a)*4];e.go=false;e.w=99})});
const A=await mk();assert.equal(await A.isVisible('#toys'),false);await line(A);await A.click('#play');assert.equal(await A.locator('#toys button').count(),4);
const toy=(p,k)=>p.locator('#toys button').nth(k).click();
for(const k of[0,1,2]){await line(A);await toy(A,k);await has(A,'me',k);await has(A,'npc',k);await A.waitForTimeout(1500);await A.screenshot({path:`${OUT}/play-${k}.png`});await quiet(A)}
await line(A);await toy(A,3);await has(A,'npc',4);await has(A,'me',4);await quiet(A);{const d=await A.evaluate(async()=>{const m=__t.me;for(const e of __t.mobs)e.p=[m.p[0]-Math.sin(m.yaw)*20,m.p[1]-Math.cos(m.yaw)*20];dispatchEvent(new KeyboardEvent('keydown',{code:'KeyS'}));await new Promise(r=>setTimeout(r,900));__t.play.mine(3);let v=9;for(let i=0;i<200;i++){await new Promise(r=>setTimeout(r,10));if(__t.play.state().balls){v=m.o.rotation.y-(Math.PI-m.yaw);break}}dispatchEvent(new KeyboardEvent('keyup',{code:'KeyS'}));return Math.cos(v)});assert.ok(d>.99,'던지는 방향 '+d);await quiet(A)}console.log('혼자: 뒤로 걸으며 던져도 보는 쪽으로 날아감. 행인이 따라 하고, 눈 뭉치를 맞으면 되던짐');
await toy(A,0);await toy(A,1);assert.deepEqual((await A.evaluate(()=>__t.play.state().acts)).filter(a=>a[0]==='me'),[['me',0]]);await quiet(A);console.log('연달아 누르면 한 번만');
const B=await mk({viewport:{width:390,height:780},hasTouch:true,isMobile:true});await A.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});await B.click('#play');
{const r=await B.evaluate(()=>[...document.querySelectorAll('#toys button,#play,#fire,#stick')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom,e.id]}));for(const x of r){assert.ok(x[0]>=0&&x[2]<=390&&x[2]-x[0]>=44&&x[3]-x[1]>=44,JSON.stringify(x));for(const y of r)assert.ok(x===y||x[2]<=y[0]||y[2]<=x[0]||x[3]<=y[1]||y[3]<=x[1],'겹침 '+JSON.stringify([x,y]))}}
for(const k of[0,1,2]){await toy(B,k);await has(A,'other',k);await B.waitForTimeout(1600)}await B.screenshot({path:OUT+'/play-phone.png'});
await A.evaluate(()=>{const o=[...__t.others.values()][0],m=__t.me;for(const e of __t.mobs)e.p=[m.p[0]-Math.sin(m.yaw)*20,m.p[1]-Math.cos(m.yaw)*20];if(Math.hypot(o.x-m.p[0],o.y-m.p[1])<2)m.p=[m.p[0]-Math.sin(m.yaw)*5,m.p[1]-Math.cos(m.yaw)*5];m.yaw=Math.atan2(o.x-m.p[0],o.y-m.p[1])});
await quiet(A);await quiet(B);await A.waitForTimeout(800);await toy(A,3);await has(B,'other',3);await has(B,'me',4);console.log('둘이: 네 가지 모두 보이고, 눈 뭉치가 상대에게 맞음');
await A.waitForTimeout(1600);await toy(A,3);await B.context().close();await A.waitForFunction(()=>!__t.others.size,null,{timeout:20000});await A.waitForTimeout(2500);
await A.evaluate(()=>document.querySelector('#jump').click());await A.waitForSelector('#play',{state:'hidden'});assert.equal(await A.isVisible('#toys'),false);await quiet(A);await A.keyboard.press('2');assert.equal((await A.evaluate(()=>__t.play.state())).acts.length,0);await A.evaluate(()=>document.querySelector('#now').click());await A.waitForSelector('#play');console.log('카운트다운과 불꽃 동안에는 놀이 버튼이 숨음');
console.log('errors',A.errs,B.errs);assert.equal(A.errs.length+B.errs.length,0);await b.close();
