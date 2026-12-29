// 입장하지 않는 연결 끊기, 날씨 반복 호출이 사용료에 잡히는지. BASE=http://localhost:8795
import WebSocket from 'ws';import assert from 'node:assert/strict';
const B=process.env.BASE||'http://localhost:8795',st=()=>fetch(B+'/api/status?k=local').then(r=>r.json()),wait=ms=>new Promise(r=>setTimeout(r,ms));
const a=await st(),t=Date.now();for(let i=0;i<20;i++)await Promise.all(Array.from({length:100},()=>fetch(B+'/api/weather').then(r=>r.text())));
const mk=()=>{const w=new WebSocket(B.replace('http','ws')+'/api/live?c=paris',{origin:B});w.on('close',c=>w.code=c);return new Promise(r=>w.on('open',()=>r(w)))};
const idle=await mk(),ok=await mk();const b=await st();console.log('날씨 2000번',Date.now()-t+'ms','사용료 +$'+(b.spentUsd-a.spentUsd).toFixed(5));assert.ok(b.spentUsd-a.spentUsd>=.0006);
ok.send(JSON.stringify({t:'j',n:'a',l:[0,0,0,0,0,0],x:1,y:1,h:0}));const iv=setInterval(()=>{for(const w of[idle,ok])if(w.readyState===1)w.send('p')},5000);await wait(50000);clearInterval(iv);
assert.equal(idle.code,1001);assert.equal(ok.code,undefined);console.log('입장 안 한 연결만 끊김');process.exit();
