// 조작한 요청 시험. A=0시 전 서버, B=0시 지난 서버
import WebSocket from 'ws';import assert from 'node:assert/strict';
const A=process.env.A||'ws://localhost:8795',B=process.env.B||'ws://localhost:8796',L=[0,0,0,0,0,0],wait=ms=>new Promise(r=>setTimeout(r,ms));
const con=(b,q='?c=seoul',o=b.replace('ws','http'))=>new Promise(r=>{const w=new WebSocket(b+'/api/live'+q,{origin:o});w.in=[];w.on('message',m=>w.in.push(m.toString()));w.on('close',c=>w.code=c);w.on('open',()=>r(w));w.on('unexpected-response',(_,x)=>{r(x.statusCode);w.terminate()});w.on('error',()=>{})});
const join=async(b,n='a',c='seoul')=>{const w=await con(b,'?c='+c);w.send(JSON.stringify({t:'j',n,l:L,x:1,y:1,h:0,k:Date.now()}));await wait(200);return w};const has=(w,t)=>w.in.filter(s=>s[0]==='{'&&JSON.parse(s).t===t).length;
assert.equal(await con(A,'?c=seoul','https://evil.example'),403);assert.equal(await con(A,'?c=__proto__'),400);assert.equal(await con(A,''),400);console.log('다른 사이트와 없는 도시 거부');
const w=await join(A,'지킴이'),x=await join(A,'장난');assert.equal(has(x,'w'),1);assert.equal(has(w,'a'),1);const before=w.in.length;
for(const m of['{','null','[]','"x"','{"t":"m","x":1e999,"y":0,"h":0}','{"t":"m","x":99999,"y":0,"h":0}','{"t":"__proto__"}','{"t":"f"}'])x.send(m);await wait(700);assert.equal(w.in.slice(before).filter(s=>!s.includes('"t":"n"')).length,0);console.log('깨진 메시지와 0시 전 불꽃은 전달 안 됨');
x.send(JSON.stringify({t:'m',x:2,y:3,h:1,evil:'<script>'}));await wait(500);const s=w.in.find(s=>s.includes('"t":"s"'));assert.ok(s&&!s.includes('evil'));console.log('정상 이동은 검사한 값만 전달');
x.send('x'.repeat(2000));await wait(400);assert.equal(x.code,1009);assert.equal(has(w,'l'),1);const y=await join(A);for(let i=0;i<80;i++)y.send('{"t":"m","x":1,"y":1,"h":0}');await wait(500);assert.equal(y.code,1008);console.log('큰 메시지와 도배는 끊김');
const p=await join(B),q=await join(B);for(let i=0;i<5;i++)q.send('{"t":"f"}');await wait(600);q.send('{"t":"f"}');await wait(400);assert.equal(has(p,'f'),2);console.log('0시 뒤 불꽃 전달, 연타는 1번만');
const many=[];let no=0;for(let i=0;i<90;i++){const c=await con(A,'?c=paris');if(typeof c==='number'){no++}else{many.push(c);c.send(JSON.stringify({t:'j',n:'b',l:L,x:1,y:1,h:0}))}if(i%25===24)await wait(16000)}console.log('같은 IP 90번 접속: 허용',many.length,'거부',no);assert.ok(no>0);process.exit();
