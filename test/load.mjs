// 부하 시험: N=2000 SECS=40 BASE=ws://localhost:8790 node test/load.mjs
import WebSocket from 'ws';
const N=+process.env.N||1000,SECS=+process.env.SECS||30,RAMP=+process.env.RAMP||15,BASE=process.env.BASE||'ws://localhost:8790';
const C=['sydney','seoul','taipei','hongkong','dubai','paris','london','newyork'];let open=0,welcome=0,fail={},lost=0,sent=0,got=0,bytes=0,city=0,all=0,maxPeers=0,done=false;const lat=[],all_=[];
const go=i=>{const c=process.env.CITY||C[i%8],w=new WebSocket(`${BASE}/api/live?c=${c}`,{origin:BASE.replace('ws','http')});all_.push(w);let x=Math.random()*50,y=Math.random()*50,h=0,iv;
w.on('open',()=>{open++;w.send(JSON.stringify({t:'j',n:'부하'+i,l:[0,0,0,0,0,0],x,y,h,k:Date.now()}))});
w.on('message',(m)=>{got++;bytes+=m.length;const s=m.toString();if(s[0]!=='{')return;const d=JSON.parse(s);if(d.t==='w'){welcome++;lat.push(Date.now()-d.k);maxPeers=Math.max(maxPeers,d.p.length+1);iv=setInterval(()=>{if(Math.random()<+(process.env.WALK||.45)){x+=Math.random()-.5;y+=Math.random()-.5;w.send(JSON.stringify({t:'m',x,y,h}));sent++}},360);setInterval(()=>w.readyState===1&&w.send('p'),25000).unref()}else if(d.t==='n'){city=Math.max(city,d.c);all=Math.max(all,d.w)}});
w.on('unexpected-response',(q,r)=>{fail[r.statusCode]=(fail[r.statusCode]||0)+1;w.terminate()});w.on('error',e=>{if(!done)fail[e.code||e.message]=(fail[e.code||e.message]||0)+1});w.on('close',()=>{clearInterval(iv);if(!done)lost++})};
for(let i=0;i<N;i++)setTimeout(()=>go(i),i/N*RAMP*1000);
await new Promise(r=>setTimeout(r,RAMP*1000+5000));const s0=sent,g0=got,b0=bytes,t0=Date.now();await new Promise(r=>setTimeout(r,SECS*1000));const T=(Date.now()-t0)/1000;
lat.sort((a,b)=>a-b);console.log(JSON.stringify({N,open,welcome,fail,lost,maxPeers,reportedAll:all,joinMs:{p50:lat[lat.length>>1],p99:lat[lat.length*.99|0]},sentPerSec:Math.round((sent-s0)/T),sentPerPersonSec:+((sent-s0)/T/welcome).toFixed(2),gotPerSec:Math.round((got-g0)/T),KBperPersonSec:+((bytes-b0)/T/welcome/1024).toFixed(2)}));
done=true;all_.forEach(w=>w.close());setTimeout(()=>process.exit(),1500);
