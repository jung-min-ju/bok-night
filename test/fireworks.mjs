// 시계를 한 장면씩 넘기며 0시 불꽃을 찍고, 화면이 1초에 몇 번 번쩍이는지 잰다: BASE=... CITY=seoul PHONE=1 FROM=-12 TO=60 SHOTS=-5,1,3
import {chromium} from 'playwright';import assert from 'node:assert/strict';
const E=process.env,BASE=E.BASE,ph=!!E.PHONE,city=E.CITY||'seoul',from=+(E.FROM??-12),to=+(E.TO??60),FPS=+(E.FPS||30),OUT=E.OUT||'/tmp',shots=(E.SHOTS||'').split(',').filter(Boolean).map(Number);
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({...(ph?{viewport:{width:390,height:844},isMobile:true,hasTouch:true}:{viewport:E.SIZE?{width:+E.SIZE,height:Math.round(E.SIZE*9/16)}:{width:1280,height:720}}),reducedMotion:E.CALM?'reduce':'no-preference'}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load resource|WebSocket/.test(m.text())&&errs.push(m.text()));
/* 서버 시각이 돌려놓지 않게 막는다 */await p.route('**/version.txt',r=>r.abort());await p.addInitScript(()=>{window.WebSocket=class{send(){}close(){}}});await p.goto(BASE+'/?preview#'+city);await p.waitForFunction(()=>window.__t,null,{timeout:60000});await p.click('#done');await p.waitForTimeout(500);await p.addStyleTag({content:'#lab{visibility:hidden!important}'});
const at=await p.evaluate(()=>__t.C.find(c=>'#'+c.id===location.hash).at);
await p.clock.install({time:at+from*1000-60000});await p.clock.pauseAt(at+from*1000+100);
// 화면을 32x18칸으로 줄여 상대 밝기와 붉은 정도를 남긴다
await p.evaluate(()=>{const k=document.createElement('canvas');k.width=320;k.height=180;const g=k.getContext('2d',{willReadFrequently:true}),r=__t.R,old=r.render.bind(r);window.__log=[];const f=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4;
r.render=(s,m)=>{old(s,m);if(r.getRenderTarget())return;const t=performance.now();g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,320,180);const d=g.getImageData(0,0,320,180).data,L=Array(576).fill(0),Q=Array(576).fill(0);for(let i=0;i<d.length;i+=4){const n=i/4,c=(n/3200|0)*32+(n%320/10|0),R=f(d[i]),G=f(d[i+1]),B=f(d[i+2]);L[c]+=(.2126*R+.7152*G+.0722*B)/100;Q[c]+=(R/(R+G+B+1e-6)>=.8?Math.max(0,R-G-B)*320:0)/100}__log.push([L,Q,r.info.render.calls,t])}});
/* 올려다보는 동안은 화면 전체가 움직이므로 WARM초 뒤부터 잰다 */const warm=+(E.WARM??4.5);
let i=0;const total=Math.round((to-from)*FPS);const t0=Date.now();for(;i<total;i++){await p.clock.runFor(1000/FPS);if(i===Math.round(warm*FPS))await p.evaluate(()=>{__log=[]});const now=from+.1+(i+1)/FPS;if(shots.length&&now>=shots[0]){await p.screenshot({path:`${OUT}/fw-${ph?'p':'d'}-${city}-${shots.shift()}.png`,timeout:120000})}}
const log=await p.evaluate(()=>__log);
/* WCAG 2.3.1: 상대 밝기가 0.1 넘게 올랐다 내리는 것이 한 쌍. 화면의 어느 칸이든 센 뒤, 1초 안에 3번 넘은 칸이 시야 10도 창(가로 약 9칸, 세로 6칸)의 25%를 넘는지 본다 */
const flashes=(seq,th,dark)=>{const T=[];let lo=seq[0],hi=seq[0],dir=0,at=[];seq.forEach((v,i)=>{if(dir>=0){hi=Math.max(hi,v);if(hi-v>=th&&(dark?v<.8:1)){if(dir>0||hi-seq[0]>=th)at.push(i);dir=-1;lo=v}}if(dir<=0){lo=Math.min(lo,v);if(v-lo>=th&&(dark?lo<.8:1)){at.push(i);dir=1;hi=v}}});return at};
const perSec=log.length/(to-from-warm);let worst=0,wAt=0,worstRed=0;const cells=log[0][0].length;const A=[],B=[];for(let c=0;c<cells;c++){A.push(flashes(log.map(l=>l[0][c]),.1,1));B.push(flashes(log.map(l=>l[1][c]),20))}
const over=(set,s)=>{const bad=set.map(a=>a.filter(i=>i>=s&&i<s+perSec).length>6);let m=0;for(let y=0;y<=12;y++)for(let x=0;x<=23;x++){let n=0;for(let j=0;j<6;j++)for(let i=0;i<9;i++)n+=bad[(y+j)*32+x+i];m=Math.max(m,n/54)}return m};
for(let s=0;s<log.length;s+=Math.max(1,perSec/6|0)){const o=over(A,s),q=over(B,s);if(o>worst){worst=o;wAt=s}worstRed=Math.max(worstRed,q)}
const whole=log.map(l=>l[0].reduce((a,b)=>a+b)/cells),W=flashes(whole,.05,1);let most=0;for(let s=0;s<log.length;s++)most=Math.max(most,W.filter(i=>i>=s&&i<s+perSec).length/2);
console.log(city,from+'~'+to+'초',ph?'휴대폰':'PC','장면',log.length,`(${((Date.now()-t0)/log.length).toFixed(0)}ms씩)`,'그리기 최대',Math.max(...log.map(l=>l[2])),'평균 밝기 최대',Math.max(...whole).toFixed(3),'화면 전체 번쩍임(1초 최대)',most,'1초 3번 넘은 칸(10도 창에서 최대)',(worst*100).toFixed(1)+'%','@'+(from+warm+wAt/perSec).toFixed(1),'붉은',(worstRed*100).toFixed(1)+'%','오류',errs.length?errs:'없음');
await b.close();assert.equal(errs.length,0);assert.ok(worst<.25&&worstRed<.25,'번쩍임이 많아요');assert.ok(most<=3);
