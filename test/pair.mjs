// 남자 캐릭터가 상대 화면에도 남자로 보이는지, 저장과 옛 화면의 옷차림까지: BASE=http://localhost:8790 node test/pair.mjs
import {chromium} from 'playwright';import WebSocket from 'ws';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',OUT=process.env.OUT||'/tmp';
const b=await chromium.launch({executablePath:process.env.CHROME||'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const mk=async(o,old)=>{const c=await b.newContext(o),p=await c.newPage();p.e=[];p.on('pageerror',e=>p.e.push(e.message));if(old)await p.addInitScript(v=>localStorage.getItem('newyear-me')||localStorage.setItem('newyear-me',v),JSON.stringify(old));await p.goto(BASE+'/?preview#seoul');await p.waitForFunction(()=>window.__t?.me.o,null,{timeout:60000});await p.waitForTimeout(2500);return p};
const pick=(p,k,v)=>p.click(`#opts [data-k="${k}"][data-v="${v}"]`),look=p=>p.evaluate(()=>({...__t.me.o.userData.look})),seen=p=>p.evaluate(()=>[...__t.others.values()].map(o=>o.o.userData.look));
const A=await mk({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}),B=await mk({viewport:{width:1280,height:720}},{hair:'long',hc:'#6b4630',skin:'#e8b995',top:'hanbok',tc:'#3d5fa8',acc:'muff',nick:7});
assert.deepEqual(await look(B),{body:'f',hair:'long',hc:'#6b4630',skin:'#e8b995',top:'hanbok',tc:'#3d5fa8',acc:'muff'});console.log('예전에 저장한 캐릭터가 그대로 열림');
assert.equal((await look(A)).hair,'bob');await A.screenshot({path:OUT+'/phone-f.png'});await pick(A,'body','m');assert.equal((await look(A)).hair,'part');await A.screenshot({path:OUT+'/phone-m.png'});
await pick(A,'body','f');assert.equal((await look(A)).hair,'bob');await pick(A,'hair','curl');await pick(A,'body','m');assert.equal((await look(A)).hair,'curl');
await pick(A,'hair','bob');await pick(A,'body','f');await pick(A,'body','m');assert.equal((await look(A)).hair,'bob');await pick(A,'hair','curl');console.log('직접 고른 머리는 그대로');
const w=await A.evaluate(()=>{const m=document.querySelector('#me');return[m.scrollWidth-m.clientWidth,document.documentElement.scrollWidth-innerWidth,Math.min(...[...m.querySelectorAll('#opts button')].map(b=>b.getBoundingClientRect().height))]});assert.ok(w[0]<=0&&w[1]<=0&&w[2]>=44,String(w));
await B.screenshot({path:OUT+'/pc-old.png'});for(const p of[A,B])if(await p.isVisible('#done'))await p.click('#done');await B.waitForFunction(()=>__t.others.size===1,null,{timeout:20000});
let s=(await seen(B))[0];assert.equal(s.body,'m');assert.equal(s.hair,'curl');s=(await seen(A))[0];assert.equal(s.body,'f');assert.equal(s.hair,'long');console.log('서로의 화면에 고른 모습대로 보임');
await A.reload();await A.waitForFunction(()=>window.__t?.me.o,null,{timeout:60000});assert.equal((await look(A)).body,'m');console.log('새로고침해도 남음');
const c=new WebSocket(BASE.replace('http','ws')+'/api/live?c=seoul',{origin:BASE});await new Promise(r=>c.on('open',r));const n=(await seen(B)).length;c.send(JSON.stringify({t:'j',n:1,l:[1,0,0,0,0,1],k:Date.now(),x:1,y:1,h:0}));await B.waitForFunction(()=>[...__t.others.values()].some(o=>o.o.userData.look.hair==='bob'&&o.o.userData.look.body==='f'),null,{timeout:15000});console.log('배포 전에 열어 둔 화면(여섯 칸)도 보임');
await B.waitForTimeout(1500);await B.screenshot({path:OUT+'/pc-street.png'});assert.deepEqual([...A.e,...B.e],[]);c.close();await b.close();
