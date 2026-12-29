// 외벽, 간판, 바닥 무늬를 그려 out/ 에 PNG로 저장한다. 사용법은 SOURCES.md
import {chromium} from 'playwright';import fs from 'node:fs';import http from 'node:http';import path from 'node:path';
const dir=import.meta.dirname,out=process.env.TEX||dir+'/out',fonts=path.resolve(process.env.FONTS||dir+'/node_modules');fs.mkdirSync(out,{recursive:true});
const sv=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=u.startsWith('/npm/node_modules/')?path.join(fonts,path.normalize(u.slice(17))):dir+'/tex.html';fs.readFile(f,(e,b)=>{r.writeHead(e?404:200,{'content-type':f.endsWith('.css')?'text/css':f.endsWith('.html')?'text/html':'application/octet-stream'});r.end(b)})});await new Promise(f=>sv.listen(0,'127.0.0.1',f));
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome'}),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:'+sv.address().port+'/tex.html');
// 첫 그리기에서 필요한 글꼴을 부르고, 다 받은 뒤 다시 그린다
for(let i=0;i<4;i++){await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(500)}
await p.evaluate(async()=>{const t='牙醫診所牛肉麵珍珠奶茶藥局眼鏡髮廊早餐店文具書火鍋咖啡包水果補習班洗衣當舖中豆漿蛋餅小籠便自助花機車行信義路五段公站二〇七新年快樂夜市吃雞排腐剉冰超廳海鮮酒家燒臘飯參茸麻雀館珠寶金粥專大押雲吞找換裁縫涼梳士巴利道彌敦的尖沙咀維多亞港鐘錶唱片';for(const f of['"Noto Sans TC"','"Noto Serif TC"'])await document.fonts.load('700 40px '+f,t);await document.fonts.load('700 40px "Noto Kufi Arabic"','مقهى عطور سجاد ذهب تمور مصابيح السوق ٢٠٢٧')});
const src=fs.readFileSync(dir+'/tex.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
await p.evaluate(s=>{(0,eval)('(()=>{'+s+'})()')},src);
for(const n of await p.evaluate(()=>Object.keys(window.OUT)))for(const k of[0,1]){const d=await p.evaluate(([n,k])=>window.OUT[n][k].toDataURL('image/png'),[n,k]);fs.writeFileSync(`${out}/${n}${k?'_e':''}.png`,Buffer.from(d.split(',')[1],'base64'))}
await b.close();sv.close();
