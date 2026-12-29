// 예산이 차서 서버가 접속을 거부할 때와, 지도 외 서버가 멈췄을 때: 혼자 보기 + NPC + 0시 불꽃
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE,OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await(await b.newContext({viewport:{width:900,height:600}})).newPage(),errs=[],ext=new Set;p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>/Content Security|Refused/.test(m.text())&&errs.push(m.text()));p.on('request',r=>{const h=new URL(r.url()).host;if(h!==new URL(BASE).host)ext.add(h)});
await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t,null,{timeout:40000});await p.click('#done');await p.waitForTimeout(3000);
console.log('안내:',await p.textContent('#who'));assert.match(await p.textContent('#who'),/자리가 나면/);
await p.evaluate(()=>document.querySelector('#jump').click());await p.waitForTimeout(5600);assert.match(await p.textContent('#ten'),/^\d+$/);await p.waitForTimeout(12500);
assert.equal(await p.textContent('#cn'),'2027');await p.screenshot({path:OUT+'/solo.png'});console.log('글꼴:',await p.evaluate(()=>[...document.fonts].filter(f=>f.status==='loaded').map(f=>f.family).filter((v,i,a)=>a.indexOf(v)===i).join()),'외부 요청:',[...ext].join()||'없음','오류:',errs.length?errs:'없음');assert.equal(errs.length,0);await b.close();
