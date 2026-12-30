// 관람 구역(MV-V): 시작점에서 걸어 갈 수 있는 곳이 상징 건물에서 너무 멀지 않은지, 울타리를 밀고 나가지 못하는지. BASE=... node test/view.mjs (PREVIEW 빌드)
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const BASE=process.env.BASE||'http://localhost:8790',b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
// 가장 먼 거리(m), 울타리 앞에 세울 자리와 바깥 방향
const L={paris:[280,90,-37.6,2.0],london:[230,68,16,1.57],newyork:[330,20,116,.37],sydney:[800,425,-90,3.14]},errs=[];
for(const[id,[max,x,y,out]]of Object.entries(L)){const p=await(await b.newContext({viewport:{width:500,height:320}})).newPage();p.on('pageerror',e=>errs.push(id+' '+e.message));await p.goto(BASE+'/?preview#'+id);await p.waitForFunction(()=>window.__t?.LM.detail,null,{timeout:60000});await p.click('#done');
const r=await p.evaluate(()=>{const t=__t,me=t.me.p,lm=t.C.find(c=>c.id===location.hash.slice(1)).lm,k=new Set,q=[[Math.round(me[0]),Math.round(me[1])]];k.add(q[0].join());let far=0;while(q.length){const[x,y]=q.pop();far=Math.max(far,Math.hypot(x-lm[0],y-lm[1]));for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const s=(x+a)+','+(y+c);if(!k.has(s)&&t.free(x+a,y+c)){k.add(s);q.push([x+a,y+c])}}}return{시작:Math.round(Math.hypot(me[0]-lm[0],me[1]-lm[1])),가장먼:Math.round(far),넓이:k.size}});
assert.ok(r.가장먼<=max,id+' 너무 멀리 간다 '+r.가장먼);assert.ok(r.넓이>10000,id+' 갇힘 '+r.넓이);
await p.evaluate(([x,y,h])=>{const m=__t.me;m.p[0]=x;m.p[1]=y;m.yaw=m.head=h},[x,y,out]);await p.keyboard.down('ArrowUp');await p.waitForTimeout(7000);await p.keyboard.up('ArrowUp');
const e=await p.evaluate(()=>({d:Math.hypot(__t.me.p[0]-__t.C.find(c=>c.id===location.hash.slice(1)).lm[0],__t.me.p[1]-__t.C.find(c=>c.id===location.hash.slice(1)).lm[1]),ok:__t.free(...__t.me.p),p:__t.me.p.map(Math.round)}));
assert.ok(e.ok&&e.d<=max,id+' 울타리를 넘었다 '+JSON.stringify(e));console.log(id,JSON.stringify(r),'울타리를 밀고 선 자리',e.p.join());await p.close()}
assert.deepEqual(errs,[]);await b.close();
