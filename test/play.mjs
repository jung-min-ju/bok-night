// 놀이 버튼과 세 가지 동작(소원 빌기는 wish.mjs), 행인의 반응, 두 사람 사이 전달: PREVIEW=1 서버를 띄우고 BASE=http://localhost:8790 node test/play.mjs
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(o={})=>{const p=await(await b.newContext({viewport:{width:640,height:420},...o})).newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|404/.test(m.text())&&p.errs.push(m.text()));await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t?.play,null,{timeout:60000});await p.click('#done');return p};
const has=(p,who,k)=>p.waitForFunction(([w,k])=>__t.play.state().acts.some(a=>a[0]===w&&a[1]===k),[who,k],{timeout:20000,polling:50});
// 소프트웨어 렌더링에서는 18초짜리 불꽃 막대가 몇 분 걸리므로 놀이 시간만 앞당긴다
const quiet=async p=>{await p.evaluate(()=>{for(let i=0;i<4;i++)__t.play.step(20)});return p.waitForFunction(()=>{const s=__t.play.state();return!s.acts.length},null,{timeout:30000})};
// 화면이 느린 시험 환경에서도 같게: 행인을 앞에 세운다
const line=p=>p.evaluate(()=>{const m=__t.me;__t.mobs.slice(0,3).forEach((e,i)=>{const a=m.yaw+(i-1)*.45;e.p=[m.p[0]+Math.sin(a)*4,m.p[1]+Math.cos(a)*4];e.go=false;e.w=99})});
const A=await mk();await A.waitForSelector('#toys');await line(A);assert.equal(await A.locator('#toys button').count(),4);
const toy=(p,k)=>p.locator('#toys button').nth(k).click();
for(const k of[0,1,2]){await line(A);await toy(A,k);await has(A,'me',k);await has(A,'npc',k);await A.waitForTimeout(1500);await A.screenshot({path:`${OUT}/play-${k}.png`});await quiet(A)}
console.log('혼자: 세 가지 동작을 하고 행인이 따라 함');
/* 앞의 놀이 뒤 다시 누를 수 있을 때까지(1.5초) */await A.waitForTimeout(1600);await A.evaluate(()=>{const b=document.querySelectorAll('#toys button');b[0].click();b[1].click()});assert.deepEqual((await A.evaluate(()=>__t.play.state().acts)).filter(a=>a[0]==='me'),[['me',0]]);await quiet(A);console.log('연달아 누르면 한 번만');
const B=await mk({viewport:{width:390,height:780},hasTouch:true,isMobile:true});await A.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});await B.waitForSelector('#toys');
/* 운영자 단추는 방문자에게 없다 */{const r=await B.evaluate(()=>{document.querySelector('#own')?.remove();return[...document.querySelectorAll('#toys button,#fire,#stick,#q,#snd,#fs,#edit,#pick')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom,e.id]})});for(const x of r){assert.ok(x[0]>=0&&x[2]<=390&&(x[4]==='pick'||x[2]-x[0]>=44&&x[3]-x[1]>=44),JSON.stringify(x));for(const y of r)assert.ok(x===y||x[2]<=y[0]||y[2]<=x[0]||x[3]<=y[1]||y[3]<=x[1],'겹침 '+JSON.stringify([x,y]))}}
for(const k of[0,1,2]){/* 짧은 동작을 놓치지 않게 누르기 전부터 지켜본다 */await Promise.all([has(A,'other',k),toy(B,k)]);await B.waitForTimeout(1600)}await B.screenshot({path:OUT+'/play-phone.png'});
console.log('둘이: 세 가지 모두 보임');await quiet(A);await B.context().close();await A.waitForFunction(()=>!__t.others.size,null,{timeout:20000});
await A.evaluate(()=>document.querySelector('#jump').click());await A.waitForSelector('#toys',{state:'hidden'});assert.equal(await A.isVisible('#toys'),false);await quiet(A);await A.keyboard.press('2');assert.equal((await A.evaluate(()=>__t.play.state())).acts.length,0);await A.evaluate(()=>document.querySelector('#now').click());await A.waitForSelector('#toys');console.log('카운트다운과 불꽃 동안에는 놀이 버튼이 숨음');
console.log('errors',A.errs,B.errs);assert.equal(A.errs.length+B.errs.length,0);await b.close();
