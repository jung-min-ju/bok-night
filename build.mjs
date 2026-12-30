// web/ 원본을 public/ 배포본으로 만든다. 도시 지도는 하나씩 따로 받게 나눈다.
// PREVIEW=1 이면 시험용 도구(?preview)를 남긴다. 배포본에는 들어가지 않는다.
import fs from 'node:fs';import {createHash} from 'node:crypto';
import {NICK} from './src/rules.js';
const out=process.env.OUT||'public',nm='node_modules/';
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out+'/data',{recursive:true});fs.mkdirSync(out+'/fonts/files',{recursive:true});
const site=JSON.parse(fs.readFileSync('site.json','utf8')),esc=t=>t.replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`);
let html=fs.readFileSync('web/index.html','utf8').replaceAll('__NAME__',()=>esc(site.name)).replaceAll('__TAG__',()=>esc(site.tagline)).replaceAll('__URL__',()=>esc(site.url)).replace('__NICK__',()=>JSON.stringify(NICK));
if(!process.env.PREVIEW){const cut=(a,b)=>{if(html.split(a).length!==2)throw new Error('빌드: '+a.slice(0,40));html=html.replace(a,()=>b)};
cut("new URLSearchParams(location.search).has('preview')",'false');html=html.replace(/if\(PREVIEW\)window\.__t=\{.*?\};\n/s,'');if(html.includes('__t'))throw new Error('빌드: 시험용 도구가 남음')}
if(site.rehearsal){if(!/^[0-9a-f]{64}$/.test(site.rehearsal))throw new Error('빌드: rehearsal은 키의 SHA-256이어야 함');html=html.replace('if(REHEARSAL){','{').replaceAll('REHEARSAL',()=>JSON.stringify(site.rehearsal))}else html=html.replace(/if\(REHEARSAL\)\{.*\}\n/,'');if(html.includes('REHEARSAL'))throw new Error('빌드: 미리 보기 처리 실패');
fs.copyFileSync('web/og.jpg',out+'/og.jpg');fs.cpSync('web/music',out+'/music',{recursive:true});fs.cpSync('web/assets',out+'/assets',{recursive:true});
for(const f of['fireworks.js','sound.js','play.js','wish.js','luck.js','weather.js','quarter.js','streets.js','seoul.js','district.js','harbour.js'])fs.copyFileSync('web/'+f,out+'/'+f);
fs.copyFileSync('web/pace.js',out+'/pace.js');
fs.copyFileSync('web/confetti.js',out+'/confetti.js');
if(!site.url&&!process.env.PREVIEW)console.warn('site.json의 url이 비어 있어 공유 이미지가 나오지 않아요.');
fs.copyFileSync('web/full.js',out+'/full.js');
fs.copyFileSync(nm+'three/build/three.module.min.js',out+'/three.module.min.js');fs.copyFileSync(nm+'three/LICENSE',out+'/three.LICENSE.txt');
let css='';for(const f of['hahmlet','noto-sans-kr']){const d=nm+'@fontsource-variable/'+f;css+=fs.readFileSync(d+'/index.css','utf8');fs.cpSync(d+'/files',out+'/fonts/files',{recursive:true});fs.copyFileSync(d+'/LICENSE',`${out}/fonts/${f}.LICENSE.txt`)}
fs.writeFileSync(out+'/fonts/fonts.css',css);
for(const[k,v]of Object.entries(JSON.parse(fs.readFileSync('web/data.json'))))fs.writeFileSync(`${out}/data/${k}.json`,JSON.stringify(v));
for(const f of fs.readdirSync('web/fonts'))if(f.endsWith('.woff2'))fs.copyFileSync('web/fonts/'+f,out+'/fonts/files/'+f);
/* 주소에 붙일 배포본 표시(V): 받는 파일이 하나라도 바뀌면 달라진다. 그래서 아래 _headers에서 오래 저장하게 해도 옛 파일이 섞이지 않는다 */
const all=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?all(d+'/'+e.name):[d+'/'+e.name]).sort(),H=createHash('sha256');for(const f of all(out))H.update(f.slice(out.length)).update(fs.readFileSync(f));
const V=H.digest('hex').slice(0,10),THREE=JSON.parse(fs.readFileSync(nm+'three/package.json','utf8')).version,files={};
for(const c of fs.readdirSync(out+'/data').map(f=>f.slice(0,-5))){const d='assets/'+c;files[c]=[...(fs.existsSync(out+'/'+d)?all(out+'/'+d):[]),...(c==='seoul'?all(out+'/assets/kit'):[])].map(f=>f.slice(out.length+1))}
html=html.replace('__FONTS__',()=>fs.readFileSync('web/fonts/ui.css','utf8').replaceAll('__FONT__','./fonts/files').replaceAll('.woff2',`.woff2?v=${V}`)).replace('__FILES__',()=>JSON.stringify(files)).replaceAll('__THREE__',THREE).replaceAll('__V__',V);if(/__(V|FILES|FONTS|THREE)__/.test(html))throw new Error('빌드: 채우지 못한 자리');
fs.writeFileSync(out+'/index.html',html);
const js=html.match(/<script type="module">([\s\S]*?)<\/script>/)[1],hash=createHash('sha256').update(js).digest('base64');
fs.writeFileSync(out+'/_headers',`/*
  Content-Security-Policy: default-src 'none'; script-src 'self' 'sha256-${hash}'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
/fonts/files/*
  Cache-Control: public, max-age=31536000, immutable
${['/*.js','/assets/*','/data/*','/music/*','/fonts/fonts.css'].map(p=>p+'\n  Cache-Control: public, max-age=21600, stale-while-revalidate=172800\n').join('')}`);
// 지금 배포된 것이 어느 커밋인지 확인하는 파일
fs.writeFileSync(out+'/version.txt',(process.env.WORKERS_CI_COMMIT_SHA||'local')+'\n');
