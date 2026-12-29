// 접속 중에 다시 배포하면 몇 초 끊기는지: URL=https://... SECS=70 node test/reconnect.mjs
import WebSocket from 'ws';import {HttpsProxyAgent} from 'https-proxy-agent';import fs from 'node:fs';
const U=process.env.URL,SECS=+process.env.SECS||70,px=process.env.HTTPS_PROXY,opt={origin:U,...(px?{agent:new HttpsProxyAgent(px)}:{}),...(process.env.NODE_EXTRA_CA_CERTS?{ca:fs.readFileSync(process.env.NODE_EXTRA_CA_CERTS)}:{})},t0=Date.now(),s=()=>((Date.now()-t0)/1000).toFixed(1);
let bad=0,okN=0,ver='';const gaps=[];
const go=(i,down=0)=>{const w=new WebSocket(U.replace('https','wss')+'/api/live?c=seoul',opt);let iv,seen=0;w.on('open',()=>{w.send(JSON.stringify({t:'j',n:'시험',l:[0,0,0,0,0,0],x:i,y:1,h:0,k:Date.now()}));iv=setInterval(()=>w.readyState===1&&w.send('p'),5000)});
w.on('message',m=>{const d=m.toString();if(d[0]!=='{')return;const j=JSON.parse(d);if(j.t==='w'){if(down)gaps.push((Date.now()-down)/1000);console.log(s(),'#'+i,'입장',down?'(끊긴 뒤 '+((Date.now()-down)/1000).toFixed(1)+'초)':'','다른 사람',j.p.length)}});
w.on('error',e=>console.log(s(),'#'+i,'오류',e.message));w.on('close',c=>{clearInterval(iv);console.log(s(),'#'+i,'끊김',c);const at=down||Date.now();setTimeout(()=>go(i,at),2000*(.7+Math.random()*.6))})};
for(let i=0;i<3;i++)go(i);
setInterval(async()=>{try{const r=await fetch(U+'/',{cache:'no-store'}),v=await r.text();r.ok?okN++:bad++;if(r.ok&&v!==ver){console.log(s(),'첫 화면 바뀜',v.length);ver=v}}catch{bad++}},500);
setTimeout(()=>{console.log('재입장까지(초)',gaps.map(g=>g.toFixed(1)).join(', ')||'끊김 없음','| 파일 요청 정상',okN,'실패',bad);process.exit()},SECS*1000);
