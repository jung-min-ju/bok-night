// 두 사람이 실제 브라우저로 만나는지 확인: BASE=http://localhost:8790 node test/together.mjs
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(name,o={})=>{const c=await b.newContext({viewport:{width:900,height:600},...o}),p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/fonts|ERR_|404/.test(m.text())&&p.errs.push(m.text()));p.ctx=c;await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t,null,{timeout:60000});await p.fill('#nm',name);await p.click('#done');return p};
const A=await mk('민주'),B=await mk('<img src=x>');await A.waitForFunction(()=>document.querySelectorAll('#tags .tag').length===1,null,{timeout:20000});
await A.waitForTimeout(3000);console.log('A:',await A.textContent('#who'),'| B sees:',await B.textContent('#tags'),'| 날씨:',await A.textContent('#loc'));
assert.equal(await A.textContent('#tags .tag'),'<img src=x>'.slice(0,10));
const pos=()=>A.evaluate(()=>document.querySelector('#tags .tag').style.transform);
await B.evaluate(()=>{const m=__t.me;m.yaw=m.yaw+Math.PI});const p0=await pos();await B.keyboard.down('KeyW');await B.waitForTimeout(3500);await B.keyboard.up('KeyW');await A.waitForTimeout(1500);assert.notEqual(await pos(),p0);
await A.screenshot({path:OUT+'/together.png'});
console.log('draw calls',await A.evaluate(()=>__t.info().calls));
await B.click('nav button[data-id=sydney]');await A.waitForFunction(()=>!document.querySelector('#tags .tag'),null,{timeout:20000});console.log('B left seoul, A sees nobody');
await B.waitForFunction(()=>/시드니/.test(document.querySelector('#city').textContent),null,{timeout:20000});
await B.click('nav button[data-id=seoul]');await A.waitForFunction(()=>document.querySelectorAll('#tags .tag').length===1,null,{timeout:20000});
await B.click('#edit');await B.fill('#nm','시발');await B.click('#done');await A.waitForFunction(()=>document.querySelector('#tags .tag')?.textContent==='손님',null,{timeout:15000});console.log('bad name shown as 손님; note to B:',await B.textContent('#note'));
await B.ctx.setOffline(true);await B.ctx.close();await A.waitForFunction(()=>!document.querySelector('#tags .tag'),null,{timeout:20000});
console.log('errors',A.errs,B.errs);assert.equal(A.errs.length+B.errs.length,0);await b.close();
