// 소리의 크기: 하나씩, 그리고 피날레처럼 겹쳤을 때 찌그러지지 않는지. node test/sound.mjs
import {chromium} from 'playwright';import fs from 'node:fs';import assert from 'node:assert/strict';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await b.newPage();const src=fs.readFileSync('web/sound.js','utf8');
await p.route('http://t.test/**',r=>r.fulfill(/sound/.test(r.request().url())?{contentType:'text/javascript',body:src}:{contentType:'text/html',body:'<p>'}));await p.goto('http://t.test/');
const run=(name,secs,muted)=>p.evaluate(async([name,secs,muted])=>{let O;let clock=0;window.AudioContext=function(){O=new OfflineAudioContext(2,secs*44100,44100);Object.defineProperty(O,'state',{value:'running'});Object.defineProperty(O,'currentTime',{get:()=>clock});return O};localStorage.setItem('newyear-mute',muted?'1':'0');const s=(await import('/sound.js?'+Math.random())).default();dispatchEvent(new PointerEvent('pointerdown'));
const at=(t,f)=>{clock=t;f()};
({tok:()=>s.tok(),count:()=>s.count(1),bell:()=>s.bell(),mine:()=>{s.rise(80,0,1);at(1.2,()=>s.boom('kamuro',26,80,0,1))},far:()=>s.boom('peony',100,310,.5),dance:()=>s.dance(),turn:()=>s.wish('turn'),rise:()=>s.wish('rise'),bloom:()=>s.wish('bloom'),star:()=>s.wish('star'),step:()=>s.step(0,0),sizzle:()=>s.sizzle(1),sea:()=>s.place('sydney',1,0,0),street:()=>s.place('newyork',1,0,0),
all:()=>{s.place('sydney',0,1,0);s.bell();for(let i=0;i<60;i++)at(i*.08,()=>{s.boom(['kamuro','peony','thousand'][i%3],140,280,Math.sin(i));if(i%10===0)s.boom('glitter',26,80,0,1);s.rise(300,0)})}})[name]();
if(!O)return[0,0];const r=await O.startRendering();let k=0,e=0;for(let c=0;c<2;c++)for(const v of r.getChannelData(c)){k=Math.max(k,Math.abs(v));e+=v*v}return[+k.toFixed(3),+Math.sqrt(e/r.length/2).toFixed(4)]},[name,secs,muted]);
const all={};for(const n of['tok','count','bell','mine','far','dance','turn','rise','bloom','star','step','sizzle','sea','street','all'])all[n]=await run(n,n==='dance'||n==='all'||n==='sea'||n==='street'?6:3);
console.log('[가장 큰 값, 평균 크기]',JSON.stringify(all));for(const k in all){assert.ok(all[k][0]>.004,k+' 안 들림');assert.ok(all[k][0]<.98,k+' 찌그러짐')}
assert.ok(all.sea[1]<all.mine[1]);assert.deepEqual(await run('all',2,true),[0,0]);console.log('끄면 아무 소리도 만들지 않음');await b.close();
