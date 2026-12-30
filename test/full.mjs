// 공개 전 확인. FULL=정원을 2명으로 낮춘 서버(src/rules.js의 world: 2), BASE=보통 서버
import {chromium} from 'playwright';import WebSocket from 'ws';import assert from 'node:assert/strict';
const FULL=process.env.FULL,BASE=process.env.BASE,OUT=process.env.OUT||'/tmp',wait=ms=>new Promise(r=>setTimeout(r,ms));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async(base,city)=>{const p=await(await b.newContext({viewport:{width:640,height:400}})).newPage();p.e=[];p.on('pageerror',e=>p.e.push(e.message));await p.goto(base+'/?preview#'+city);await p.waitForFunction(()=>window.__t,null,{timeout:40000});await p.click('#done');return p};
const con=(base,city)=>new Promise(r=>{const w=new WebSocket(base.replace('http','ws')+'/api/live?c='+city,{origin:base});w.on('open',()=>r(w));w.on('unexpected-response',(_,x)=>{r(x.statusCode);w.terminate()});w.on('error',()=>{})});
const hi=(w,l,n=1)=>w.send(JSON.stringify({t:'j',n,l,x:1,y:1,h:0,k:Date.now()}));
await Promise.all([
(async()=>{/* 1. 정원이 넘치면 혼자 보기 */
const a=await con(FULL,'seoul'),c=await con(FULL,'paris');hi(a,[0,0,0,0,0,0]);hi(c,[0,0,0,0,0,0]);await wait(500);assert.equal(await con(FULL,'seoul'),503);
const p=await open(FULL,'seoul');await p.waitForTimeout(2500);assert.match(await p.textContent('#who'),/자리가 나면/);assert.equal(await p.isVisible('#pop'),false);assert.equal(await p.locator('.tag').count()<=1,true);
await p.evaluate(()=>__t.at(-8));await p.waitForTimeout(1500);assert.match(await p.textContent('#ten'),/^\d+$/);await p.waitForTimeout(9000);assert.equal(await p.textContent('#cn'),'2027');await p.screenshot({path:OUT+'/full.png'});assert.deepEqual(p.e,[]);console.log('정원 넘침: 서버가 503, 화면은 혼자 보기, 카운트다운과 2027까지 나옴');
a.close();await p.waitForFunction(()=>!/자리가 나면/.test(document.querySelector('#who').textContent),null,{timeout:90000});console.log('자리가 나자 다시 이어짐');c.close()})(),
(async()=>{/* 2. 목록에 없는 옷 번호. 시드니(여름옷)와 서울(겨울옷) */
for(const city of['sydney','seoul']){const p=await open(BASE,city),n=()=>p.evaluate(()=>document.querySelectorAll('.tag').length);await p.waitForTimeout(2500);const n0=await n();
const w=await con(BASE,city);let sent=0;for(let i=0;i<6;i++)for(const v of[-1,6,99,1e9,.5,'0',null,'__proto__',{a:1},[0],true]){const l=[0,0,0,0,0,0];l[i]=v;hi(w,l);sent++;await wait(130)}
for(const l of[null,'x',{},[],[0,0,0,0,0],[0,0,0,0,0,0,0,0]]){hi(w,l);sent++;await wait(130)}await wait(600);assert.equal(await n(),n0,'이상한 옷이 보였다');
const ok=w.readyState===1?w:await con(BASE,city);for(const l of[[5,4,3,3,5,3,1],[3,4,3,3,5,3],[1,1,1,1,1,1],[2,2,2,2,2,2],[0,0,0,0,0,0]]){hi(ok,l);await wait(500);assert.equal(await n(),n0+1)}
await p.screenshot({path:`${OUT}/look-${city}.png`});assert.deepEqual(p.e,[]);console.log(city,'이상한 옷 번호',sent,'가지는 안 보이고, 맞는 번호는 보임. 오류 없음. 연결',w.readyState===1?'유지':'끊김');ok.close();w.close();await p.context().close()}})()]);
await b.close();
