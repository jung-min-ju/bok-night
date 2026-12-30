import test from 'node:test';import assert from 'node:assert/strict';import pacer,{ratio,FLOOR} from '../web/pace.js';
/* 가짜 기기: 화면에 드는 시간은 점의 수에 비례하는 부분(gpu)과 아닌 부분(cpu). 모니터는 hz에 맞춰 끊는다 */
const run=(gpu,cpu,{hz=60,sec=40,at}={})=>{let ms=0,sets=[],settled=0;const p=pacer(k=>{sets.push([ms,k])});while(ms<sec*1000){const g=at?at(ms):gpu,w=Math.max(cpu,g*p.k*p.k),v=1000/hz,gap=Math.ceil(w/v-1e-9)*v;ms+=gap;p.step(gap,false)}const w=Math.max(cpu,gpu*p.k*p.k);return{k:p.k,low:p.low,sets,ms:Math.ceil(w/(1000/hz)-1e-9)*1000/hz}};
test('빠른 기기는 건드리지 않는다',()=>{const r=run(12,4);assert.equal(r.k,1);assert.equal(r.low,false);assert.equal(r.sets.length,0)});
test('모니터 주기에 묶여 한 번에 빨라지지 않아도 끝까지 낮춰 60장을 만든다',()=>{for(const g of[20,28,33,40,50]){const r=run(g,5);assert.ok(r.ms<17,`gpu ${g}: ${r.ms} k ${r.k}`)}});
test('4초 안에 자리를 잡는다',()=>{const r=run(40,5,{sec:10});assert.ok(r.sets.at(-1)[0]<5000,String(r.sets))});
test('그래픽 탓이 아니면 선명하게 되돌린다',()=>{const r=run(5,40);assert.equal(r.k,1);assert.equal(r.low,true)});
test('잠깐 느렸으면 되올린다',()=>{const r=run(10,5,{at:ms=>ms<4000?40:10,sec:60});assert.ok(r.k>.99||r.k>.7,String(r.k))});
test('아주 느려도 바닥 아래로 내려가지 않는다',()=>{const r=run(300,5);assert.ok(r.k>=FLOOR)});
test('큰 창에서만 점의 수를 묶는다',()=>{assert.equal(ratio(1200,700,2,false),1.75);assert.ok(ratio(1920,1200,2,false)<1.3);assert.equal(ratio(2560,1440,1,false),1);assert.equal(ratio(390,844,3,true),1.5)});
test('한 장면에 0.3초가 넘게 걸리는 기기도 낮춘다',()=>{const r=run(400,5,{sec:20});assert.ok(r.k<.75&&r.low,JSON.stringify(r))});
test('한 번 멈춘 것으로는 낮추지 않는다',()=>{const r=run(10,5,{at:ms=>ms>5000&&ms<5010?900:10});assert.equal(r.sets.length,0)});
