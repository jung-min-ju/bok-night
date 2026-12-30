import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import pacer,{ratio} from '../web/pace.js';
/* 가짜 기기: 그림자를 매번 그리면 full, 두 장면에 한 번이면 half ms가 든다. at(ms)로 도중에 바꾼다 */
const run=(full,half,{hz=60,sec=40,at,city}={})=>{let ms=0,flips=0,moved=false;const p=pacer(),v=1000/hz;while(ms<sec*1000){if(city&&!moved&&ms>=city){moved=true;p.again()}const[f,h]=at?.(ms)??[full,half],gap=Math.ceil((p.low?h:f)/v-1e-9)*v,was=p.low;ms+=gap;p.step(gap,false);if(p.low!==was)flips++}return{low:p.low,flips}};
test('빠른 기기는 건드리지 않는다',()=>assert.deepEqual(run(12,8),{low:false,flips:0}));
test('느리면 그림자를 두 장면에 한 번 그리고, 계속 느려도 그대로 둔다',()=>{assert.deepEqual(run(40,30),{low:true,flips:1});assert.deepEqual(run(400,300),{low:true,flips:1})});
test('여유가 생기면 되돌린다',()=>assert.deepEqual(run(0,0,{at:ms=>ms<4000?[40,30]:[10,6],sec:60}),{low:false,flips:2}));
test('다시 무거워지면 또 줄인다',()=>assert.equal(run(0,0,{at:ms=>ms<4000?[40,30]:ms<60000?[8,5]:[40,30],sec:80}).low,true));
test('줄였다 되돌리기를 자주 되풀이하지 않는다',()=>assert.ok(run(28,12,{sec:300}).flips<10));
test('무거운 도시 다음 가벼운 도시에서는 되돌린다',()=>assert.equal(run(0,0,{at:ms=>ms<40000?[45,30]:[8,5],city:40000,sec:80}).low,false));
test('한 번 멈춘 것으로는 줄이지 않는다',()=>assert.equal(run(0,0,{at:ms=>ms>5000&&ms<5030?[900,900]:[10,6]}).flips,0));
test('PF-6 해상도는 기기 종류로만 정하고 도중에 낮추지 않는다',()=>{assert.equal(ratio(1,false),1);assert.equal(ratio(2,false),1.75);assert.equal(ratio(3,true),1.5);const h=fs.readFileSync('web/index.html','utf8');assert.equal(h.split('setPixelRatio').length-1,1);assert.match(h,/setPixelRatio\(PC\.ratio\(devicePixelRatio,small\)\)/)});
