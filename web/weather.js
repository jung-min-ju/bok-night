// 날씨 표현: 눈과 비, 영하의 입김, 바람에 흔들리는 옷과 머리카락과 나무, 바람 소리.
// 눈, 비, 흔들림은 그래픽 카드가 계산해서 매 프레임 바뀌는 것은 숫자 몇 개뿐이다.

/* 받은 날씨 코드의 세기. 0~1 */
const LEVEL={51:.3,53:.4,55:.5,56:.3,57:.5,61:.5,63:.75,65:1,66:.5,67:1,80:.5,81:.75,82:1,95:.9,96:1,97:1,99:1,71:.45,73:.7,75:1,77:.35,85:.5,86:1};
/* 서버가 주는 한 도시의 값 [기온, 코드, 구름, 풍속, 풍향, 돌풍]을 화면이 쓰는 모양으로. 바람을 모르면 불지 않는 것으로 본다 */
export const read=([t,c,,v,d,g])=>({c:t,lv:LEVEL[c]??.6,v:v??0,d:d??0,g:Math.max(v??0,g??0)});
/* 바람이 옷을 미는 세기. 2m/s까지는 0, 16m/s에서 1 */
export const push=v=>Math.max(0,Math.min(1,(v-2)/14));
/* 바람 소리 크기. 5m/s까지는 들리지 않는다 */
export const loud=v=>Math.max(0,Math.min(1,(v-5)/11));
/* 확인용. 실제 날씨를 기다리지 않고 골라 본다 */
export const TRY=[['함박눈',{k:'snow',c:-2,lv:1,v:1,d:300,g:2}],['강풍',{k:'cloud',c:6,lv:.6,v:12,d:280,g:19}],['영하 10도',{k:'clear',c:-10,lv:.6,v:1,d:300,g:2}],['눈보라',{k:'snow',c:-8,lv:1,v:12,d:300,g:18}],['비바람',{k:'rain',c:8,lv:1,v:9,d:250,g:15}]];

export function weather(T,{small,calm}){
const o=new T.Group(),W=28,H=14;
const U={off:{value:new T.Vector3},eye:{value:new T.Vector3},px:{value:600},st:{value:new T.Vector3},wind:{value:new T.Vector3},ph:{value:0}};
const SRGB='\n#include <colorspace_fragment>\n';

/* 눈과 비: 내 둘레의 상자 안에서 돌고 돈다. 조각마다 빠르기가 .75, 1, 1.25배라 상자 네 개마다 처음과 이어진다 */
const place='attribute vec3 seed;attribute float k;uniform vec3 off,eye;const vec3 B=vec3(28.,14.,28.);vec3 at(){vec3 q=mod(seed*B+off*k-vec3(eye.x,0.,eye.z),B);return vec3(q.x-14.+eye.x,q.y,q.z-14.+eye.z);}\n';
const field=(n,twice)=>{const g=new T.BufferGeometry,m=twice?2:1,p=new Float32Array(n*m*3),k=new Float32Array(n*m),e=new Float32Array(n*m);for(let i=0;i<n;i++){const a=[Math.random(),Math.random(),Math.random()],s=.75+(Math.random()*3|0)*.25;for(let j=0;j<m;j++){p.set(a,(i*m+j)*3);k[i*m+j]=s;e[i*m+j]=j}}
g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('seed',g.attributes.position);g.setAttribute('k',new T.BufferAttribute(k,1));g.setAttribute('e',new T.BufferAttribute(e,1));return g};
const NS=small?4000:6500,NR=small?700:1600;
const snow=new T.Points(field(NS),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...U,t:{value:0}},
vertexShader:place+'uniform float px,t;varying float a;void main(){vec3 w=at();w.x+=sin(t*.9+seed.x*40.)*.25;w.z+=cos(t*.7+seed.z*40.)*.25;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;float d=max(-m.z,.1);gl_PointSize=clamp((.07+.08*fract(seed.y*7.))*px/d,1.5,px*.016);a=smoothstep(.4,1.6,d)*(1.-smoothstep(10.,14.,d));}',
fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.96,.98,1.),a*smoothstep(.5,.1,r));'+SRGB+'}'}));
const rain=new T.LineSegments(field(NR,1),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
vertexShader:place+'attribute float e;uniform vec3 st;varying float a;void main(){vec3 w=at()+st*e;vec4 m=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*m;a=smoothstep(.5,2.,-m.z)*(1.-.6*e);}',
fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.75,.83,.9,a*.45);'+SRGB+'}'}));

/* 입김 */
const NB=small?90:200,bp=new Float32Array(NB*3).fill(-9999),ba=new Float32Array(NB*2),bv=new Float32Array(NB*3),bl=new Float32Array(NB),bg=new T.BufferGeometry;let bi=0,alive=false;
bg.setAttribute('position',new T.BufferAttribute(bp,3));bg.setAttribute('a',new T.BufferAttribute(ba,2));
const breath=new T.Points(bg,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:U,
vertexShader:'attribute vec2 a;uniform float px;varying float v;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(a.x*px/max(-m.z,.3),px*.3);v=a.y;}',
fragmentShader:'varying float v;void main(){float r=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(.9,.94,1.,v*pow(max(0.,1.-r),1.5));'+SRGB+'}'}));
for(const q of[snow,rain,breath]){q.frustumCulled=false;q.visible=false;o.add(q)}rain.renderOrder=snow.renderOrder=1;breath.renderOrder=2;

/* 바람에 흔들리는 재질. sway 속성이 큰 곳일수록 많이 움직인다. 나무는 높이로 정한다 */
const bend=(m,tree)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{wind:U.wind,ph:U.ph});s.vertexShader=(tree?'':'attribute float sway;')+'uniform vec3 wind;uniform float ph;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
{float f=length(wind.xz);if(f>.001){${tree?'mat4 M=modelMatrix*instanceMatrix;float w=max(0.,position.y-2.4)*.5,q=ph*.35+M[3].x*.35+M[3].z*.27;':'mat4 M=modelMatrix;float w=sway,q=ph+M[3].x*1.7+M[3].z*1.3-position.y*7.+position.x*3.;'}
vec3 u=wind*(.55+wind.y*(.35*sin(q)+.2*sin(q*2.3+1.)))+vec3(-wind.z,0.,wind.x)*wind.y*.3*sin(q*1.4);u.y=f*.25*wind.y*sin(q*1.7);
mat3 R=mat3(M);transformed+=(u*R)/dot(R[0],R[0])*w;}}`)};m.customProgramCacheKey=()=>tree?'wind-tree':'wind-cloth'};

/* 바람 소리: 잡음을 걸러 만든다. 누르기 전에는 브라우저가 막으므로 첫 누름에 준비해 두고, 바람이 셀 때만 켠다 */
let ac=null,gain,low,hum,muted=false,vol=0;try{muted=localStorage.getItem('newyear-mute')==='1'}catch{}
const start=()=>{if(muted||ac&&vol<=0)return;if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;try{if(navigator.audioSession)navigator.audioSession.type='ambient'}catch{}
ac=new A;const n=ac.sampleRate*3,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;const s=ac.createBufferSource();s.buffer=b;s.loop=true;
gain=ac.createGain();gain.gain.value=0;low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=300;low.Q.value=.4;hum=ac.createBiquadFilter();hum.type='bandpass';hum.frequency.value=600;hum.Q.value=7;const h=ac.createGain();h.gain.value=.5;s.connect(low).connect(gain);s.connect(hum).connect(h).connect(gain);gain.connect(ac.destination);s.start()}
if(ac.state!=='running'&&!document.hidden)ac.resume().catch(()=>{})};
for(const e of['pointerup','touchend','keydown'])addEventListener(e,start,{passive:true});
document.addEventListener('visibilitychange',()=>{if(ac)(document.hidden?ac.suspend():muted||vol<=0?Promise.resolve():ac.resume()).catch(()=>{})});
const sound={get muted(){return muted},get wanted(){return vol>0},/* 시험용 */state:()=>[ac?.state||'none',gain?+gain.gain.value.toFixed(4):0],toggle(){muted=!muted;try{localStorage.setItem('newyear-mute',muted?'1':'0')}catch{}if(muted)gain?.gain.setTargetAtTime(0,ac.currentTime,.08);else start();return muted}};

let w={k:'clear',c:10,lv:.6,v:0,d:0,g:0},sndAt=0;const size=new T.Vector2;
const wrap=(v,b)=>((v%b)+b)%b;
return{o,snow,rain,sound,bend,flutter:()=>U.wind.value.y,
/* 0.2초마다: 지금 도시의 날씨. 꾸미기 화면과 0시 앞뒤에는 소리 단추가 숨으니 바람 소리도 내지 않는다 */
set(x,edit,quiet){w=x;vol=edit||quiet?0:loud(x.g);snow.visible=x.k==='snow';rain.visible=x.k==='rain'&&!edit;snow.geometry.setDrawRange(0,NS*x.lv|0);rain.geometry.setDrawRange(0,(NR*x.lv|0)*2)},
/* 매 프레임. who: 보이는 사람들의 3D 그룹, run: 내가 달리는 중 */
step(dt,sec,cam,R,who,run){
const blow=Math.pow(.5+.5*Math.sin(sec*.41+Math.sin(sec*.17)*2),2)*(.8+.2*Math.sin(sec*1.9)),hear=w.v+(w.g-w.v)*blow,v=calm?w.v:hear,a=push(v),r=(w.d+180)*Math.PI/180,x=Math.sin(r),z=-Math.cos(r);
/* y에는 펄럭임 정도를 넣는다. 움직임 줄이기에서는 한쪽으로 밀리기만 한다 */
U.wind.value.set(x*a*.17,calm?0:1,z*a*.17);U.ph.value=(U.ph.value+dt*(4+7*a))%6283.185;
if(snow.visible||rain.visible){const s=snow.visible,f=s?(calm?.7:1.3+a*1.2):17,q=Math.min(s?8:9,v*(s?.65:.6))*(calm?.3:1),k=U.off.value;k.set(wrap(k.x+x*q*dt,W*4),wrap(k.y-f*dt,H*4),wrap(k.z+z*q*dt,W*4));U.st.value.set(-x*q,f,-z*q).multiplyScalar(.035);U.eye.value.copy(cam.position);snow.material.uniforms.t.value=calm?0:sec%6283.185}
R.getDrawingBufferSize(size);U.px.value=size.y*.5*cam.projectionMatrix.elements[5];
/* 입김: 가까운 몇 명만. 숨은 3.4초에 한 번, 달리면 1.5초에 한 번 */
const cold=w.c<0;if(cold||alive){alive=false;
for(let i=0;i<NB;i++){if(bl[i]<=0)continue;bl[i]-=dt;const j=i*3,l=Math.max(0,bl[i]/1.7);if(!l){bp[j+1]=-9999;continue}alive=true;const e=Math.exp(-1.6*dt);bv[j]*=e;bv[j+2]*=e;bp[j]+=(bv[j]+x*Math.min(v,6)*.3)*dt;bp[j+1]+=bv[j+1]*dt;bp[j+2]+=(bv[j+2]+z*Math.min(v,6)*.3)*dt;ba[i*2]=.12+(1-l)*.5;ba[i*2+1]=Math.min(1,(1-l)*8)*l*l*.8*Math.min(1,.7-w.c*.03)}
if(cold){let n=small?4:8;for(const g of who){if(!n)break;if(!g.visible||g.position.distanceToSquared(cam.position)>196)continue;n--;const b=g.userData,me=g===who[0],T0=me&&run?1.5:3.4;b.air=(b.air??Math.random()*3)+dt;if(b.air>T0)b.air%=T0;if(b.air>T0*.3)continue;b.puff=(b.puff||0)+dt*9;if(b.puff<1)continue;b.puff%=1;
const h=g.rotation.y,fx=Math.sin(h),fz=Math.cos(h),j=bi*3,s=()=>(Math.random()-.5)*.12;bp[j]=g.position.x+fx*.24;bp[j+1]=g.position.y+1.53;bp[j+2]=g.position.z+fz*.24;bv[j]=fx*.85+s();bv[j+1]=.12+Math.random()*.1;bv[j+2]=fz*.85+s();bl[bi]=1.7;ba[bi*2+1]=0;bi=(bi+1)%NB;alive=true}}
bg.attributes.position.needsUpdate=bg.attributes.a.needsUpdate=true}breath.visible=alive;
if(ac&&sec-sndAt>.1){sndAt=sec;const l=muted||vol<=0?0:loud(hear),c=ac.currentTime;gain.gain.setTargetAtTime(l*.16,c,muted?.05:.4);low.frequency.setTargetAtTime(220+520*l,c,.5);hum.frequency.setTargetAtTime(480+420*l,c,.7);if(vol<=0&&ac.state==='running'&&gain.gain.value<.001)ac.suspend().catch(()=>{});else if(vol>0&&!muted&&ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{})}
}}}
