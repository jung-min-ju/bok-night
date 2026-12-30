/* 타임스스퀘어의 0시 색종이. 자리와 뒤집힘을 모두 그래픽 장치에서 계산하고, 카메라를 따라다니는 상자 안에서 되풀이해 적은 수로 하늘부터 거리까지 채운다.
   0초에 위에서 쏟아져 3초 안에 화면을 채우고, 75초까지 빽빽하게 내린 뒤 300초까지 옅게 이어진다. 스펙: specs/fireworks.md의 CF-1 */
export const END=300;
/* 지금 내리는 양 0~1 */
export const amount=t=>t<0||t>=END?0:t<75?1:t<90?1-(t-75)/15*.65:t<285?.35:.35*(END-t)/15;
/* 국기, 2027, HAPPY NEW YEAR가 떠 있는 때 */const SAY=[[1,5],[8.5,12.5],[15,21]];
export default function confetti({T,S,small,calm}){
const N=calm?(small?2000:4000):small?14000:30000,g=new T.InstancedBufferGeometry,a=new Float32Array(N*4),k=new Float32Array(N*2);let q=11;const rnd=()=>(q=q*16807%2147483647)/2147483647;
/* 먼 것부터 그린다: 0 먼 점, 1 가운데, 2 카메라 앞의 흐린 것, 3 바닥에 앉은 것 */
for(let i=0;i<N;i++){const u=i/N;for(let j=0;j<4;j++)a[i*4+j]=rnd();k[i*2]=u<.08?3:u<.62?0:u<.985?1:2;k[i*2+1]=rnd()}
g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.setAttribute('k',new T.InstancedBufferAttribute(k,2));g.instanceCount=N;
const U={t:{value:0},on:{value:0},say:{value:0},big:{value:1},H:{value:600},mv:{value:calm?0:1}},m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 a;attribute vec2 k;uniform float t,on,H,mv,say,big;varying vec3 c;varying vec2 u;varying float b,al;
const vec3 C[8]=vec3[8](vec3(.93,.10,.30),vec3(.95,.22,.52),vec3(.86,.08,.12),vec3(.60,.32,.92),vec3(.26,.44,.95),vec3(.95,.90,.96),vec3(.96,.72,.24),vec3(.98,.62,.76));
mat3 turn(vec3 n,float r){float s=sin(r),o=cos(r),q=1.-o;return mat3(q*n.x*n.x+o,q*n.x*n.y+n.z*s,q*n.x*n.z-n.y*s,q*n.x*n.y-n.z*s,q*n.y*n.y+o,q*n.y*n.z+n.x*s,q*n.x*n.z+n.y*s,q*n.y*n.z-n.x*s,q*n.z*n.z+o);}
void main(){u=position.xy;gl_Position=vec4(2.,2.,2.,1.);/* 바닥에 앉은 것은 양이 줄어도 남는다 */if(k.y>on&&k.x<2.5)return;vec3 cam=cameraPosition,P;float K=k.x,s,top;
if(K>2.5){/* 바닥에 쌓인다. 시간이 갈수록 는다 */if(k.y*34.>t)return;vec2 B=vec2(34.);vec2 h=mod(a.xy*B-cam.xz,B)-B*.5+cam.xz;P=vec3(h.x,.03+a.z*.03,h.y)+turn(vec3(0.,1.,0.),a.w*6.3)*vec3(position.x,0.,position.y*.75)*.075;b=.12;al=clamp((300.-t)/15.,0.,1.);c=C[int(a.z*7.99)]*.62;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);return;}
vec3 B=K<.5?vec3(72.,56.,72.):K<1.5?vec3(24.,22.,24.):vec3(7.,6.5,7.);float fall=(K>1.5?1.25:1.7)*(.75+.5*a.w)*mix(.5,1.,mv),w=a.w*6.283;
vec3 v=vec3(.35,-fall,.2)*t+vec3(sin(t*.9+w)*.5,0.,cos(t*.7+w*1.7)*.5)*mv;vec3 o=a.xyz*B+v;
/* 카메라 앞쪽에 놓은 상자 안으로 되돌린다. 뒤에 있어 안 보이는 종이를 줄인다 */vec3 mid=cam-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])*B*.44;P=mod(o-mid,B)-B*.5+mid;
/* 처음에는 지붕 높이에서 쏟아져 내려온다 */top=70.-26.*max(0.,t)+6.*a.x;if(P.y<max(.05,top))return;
vec4 e0=viewMatrix*vec4(P,1.);float d=-e0.z;if(d<(K>1.5?.8:2.4))return;/* 화면 밖이면 여기서 그친다 */{vec4 q=projectionMatrix*e0;if(max(abs(q.x),abs(q.y))>q.w+.3)return;}s=(K>1.5?.045:K>.5?.062:.075)*(.75+.5*k.y)*big;
/* 먼 것은 점으로 보일 만큼은 크게 */float px=s*H*projectionMatrix[1][1]*.5/d;s*=max(1.,.85/px);
vec3 n=normalize(vec3(sin(w),cos(w*2.3),sin(w*3.7)+.01));mat3 M=turn(n,w+t*(1.6+3.*a.x)*mv);vec3 r=M*vec3(position.x,position.y*.8,0.)*(s*1.);b=K>1.5?clamp(1.25-d*.2,.2,.9):.1;
r*=1.+b*.55;gl_Position=projectionMatrix*(e0+vec4(mat3(viewMatrix)*r,0.));/* 화면 앞쪽을 잘라 내는 때에도 가까운 종이는 남긴다 */gl_Position.z=max(gl_Position.z,-gl_Position.w*.999);
vec3 z=M*vec3(0.,0.,1.);float lit=.55+.45*abs(z.y)+.25*abs(z.x),low=1.-smoothstep(2.,34.,P.y);c=C[int(k.y*97.)%8]*lit*mix(.82,1.,low);/* 아래쪽은 거리의 분홍과 보랏빛을 받는다 */c=mix(c,c*vec3(1.05,.62,.9)+vec3(.16,.02,.11),low*.5*step(K,1.5));
al=(K>1.5?.8:.96)*smoothstep(.5,.44,max(abs(P.x-mid.x)/B.x,max(abs(P.y-mid.y)/B.y,abs(P.z-mid.z)/B.z)));
/* 하늘에 글자가 뜬 동안에는 글자 둘레의 종이 셋 중 둘을 옅게 지운다 */if(a.w<.67){vec2 q=gl_Position.xy/gl_Position.w-vec2(.05,.12);al*=1.-say*(1.-smoothstep(.3,.6,length(q*vec2(1.,1.15))));}}`,
fragmentShader:`varying vec3 c;varying vec2 u;varying float b,al;void main(){vec2 e=1.-abs(u);float o=smoothstep(0.,b,min(e.x,e.y))*al;if(o<.02)discard;gl_FragColor=vec4(c,o);
#include <colorspace_fragment>
}`});
const paper=new T.Mesh(g,m);paper.frustumCulled=false;paper.renderOrder=20;paper.name="confetti";paper.raycast=()=>{};paper.visible=false;paper.onBeforeRender=(R,_,cam)=>{const r=R.getRenderTarget();U.H.value=(r?r.height:R.domElement.height)*(cam.userData.tall||1);m.uniformsNeedUpdate=true};
/* 거리에 뿌옇게 깔리는 분홍과 보랏빛. 색은 12초에 걸쳐 천천히 오간다 */
const h=new T.CylinderGeometry(42,42,40,40,1,true).translate(0,20,0),V={t:{value:0},on:{value:0},mv:U.mv},z=new T.ShaderMaterial({uniforms:V,transparent:true,depthWrite:false,side:T.BackSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:'varying vec3 p;void main(){p=vec3(uv.x*6.2832,position.y,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t,on,mv;varying vec3 p;void main(){float y=p.y/40.,s=sin(p.x*2.+t*.12*mv)*.5+sin(p.x*3.-t*.09*mv)*.3,k=pow(1.-y,1.7)*(.42+.12*s)*on;vec3 c=mix(vec3(.72,.11,.34),vec3(.40,.13,.60),.5+.5*sin(p.x+t*.26*mv));gl_FragColor=vec4(c*k*.62,k*.62);
#include <colorspace_fragment>
}`}),haze=new T.Mesh(h,z);haze.renderOrder=19;haze.raycast=()=>{};haze.visible=false;S.add(haze,paper);
/* 0시 순간에 멈칫하지 않게, 받자마자 두 장면은 빈 채로 그려 셰이더와 자료를 미리 올린다 */let warm=2;/* 초당 25장보다 느리면 떠 있는 종이를 70%로 줄이고, 그만큼 키워 화면을 덮는 넓이는 지킨다. 0.4까지 줄이면 하늘이 비는데 빨라지지는 않았다 */let rich=1,want=1,last=0,sum=0,n=0;const slow=()=>{const p=performance.now(),d=p-last;last=p;if(d>250){sum=n=0;return}sum+=d;if(++n<40)return;if(sum/n>40)want=.7;sum=n=0};
return{paper,haze,get rich(){return rich},/* t 0시 뒤 초, on 이 도시인지 */frame(t,on,cam){const v=on?amount(t):0,w=!v&&warm>0;if(w)warm--;paper.visible=haze.visible=v>0||w;if(!v){U.t.value=U.on.value=V.on.value=0;return false}slow();rich+=(want-rich)*.03;U.t.value=t;U.on.value=v*rich;U.big.value=1/Math.sqrt(rich);U.say.value=SAY.reduce((q,[a,b])=>Math.max(q,Math.min(1,Math.max(0,(t%100-a+.6)/.6))*Math.min(1,Math.max(0,(b+.6-t%100)/.6))),0);V.t.value=t;V.on.value=Math.min(1,t/2.5,(END-t)/15)*(.35+.65*v);haze.position.set(cam.position.x,0,cam.position.z);return true}}}
