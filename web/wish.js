/* 소원 빌기: 하루 한 번 소원을 적으면 캐릭터가 빛나며 돌고, 빛이 하늘로 올라 홀씨처럼 핀 뒤 별이 된다.
   큰 불꽃은 빈 사람에게만 보이고, 다른 사람에게는 빛 하나와 별 하나만 보인다.
   소원 글은 이 기기에만 저장한다. 서버에는 쓰는 중, 그만둠, 빌었음과 색 번호만 보낸다.
   이 파일을 못 받으면 버튼이 나오지 않고 나머지는 그대로 돈다. */

/* 끝날 때까지 시점을 고정할지. false면 걷거나 화면을 돌리는 순간 풀린다 */
export const LOCK = false;

/* 오늘의 빛: 이름, 뜻, 한 줄, 안쪽·가운데·끝·별가루 색. 여기만 고치면 불꽃, 별, 문구가 함께 바뀐다. 나쁜 말은 넣지 않는다 */
export const LIGHTS = [
  ['샴페인 골드', '재물', '차곡차곡 쌓아 온 노력이 반짝반짝 빛날 차례예요!', 0xfff6e2, 0xf2cc86, 0xc0b0f4, 0xffd9c4],
  ['벚꽃 분홍', '사랑', '당신은 충분히 사랑스러워요. 마음껏 사랑하고 사랑받아요!', 0xfff0f4, 0xff8fb4, 0xffe2b4, 0xd3b0f5],
  ['장미 노을', '열정', '좋아하는 일에 마음껏 빠져들어요. 그 마음이 가장 큰 힘이에요!', 0xffe6dc, 0xdc5c82, 0xffb26c, 0xc490dc],
  ['살구빛', '용기', '망설이던 그 한 걸음, 이제 내디뎌도 괜찮아요!', 0xfff0e2, 0xffa06a, 0xffe9a4, 0xff9db4],
  ['꿀빛', '웃음', '당신이 웃으면 주변까지 환해져요. 크게 한번 웃어 봐요!', 0xfff6dc, 0xf5c64e, 0xff9470, 0xfff0b8],
  ['새싹빛', '새 시작', '무엇이든 새로 시작할 수 있어요. 시작한 것만으로도 멋져요!', 0xfbffe6, 0xacd873, 0xfff0a0, 0x72d2c0],
  ['옥빛', '건강', '잘 먹고 잘 자고 씩씩하게! 당신 안에는 힘이 가득해요!', 0xeafff6, 0x66c8a6, 0x86aef2, 0xf6f0b8],
  ['새벽하늘', '여유', '천천히 가도 괜찮아요. 당신의 속도로 잘하고 있어요!', 0xf2faff, 0x86c6f6, 0xffa9c4, 0xffe4b0],
  ['달밤 파랑', '집중', '마음먹은 일을 끝까지 해낼 힘이 당신에게 있어요!', 0xe8f2ff, 0x5a84e6, 0x9cebe4, 0xfff0bc],
  ['푸른 수국', '지혜', '스스로를 믿어 봐요. 답은 이미 당신 안에 있어요!', 0xeeeaff, 0x6c66de, 0xe496dc, 0x92d2fa],
  ['라벤더', '뜻밖의 행운', '기대해도 좋아요. 반가운 일이 당신을 향해 오고 있어요!', 0xfbf0ff, 0xb088f0, 0xffbe9c, 0xfad8f4],
  ['진주빛', '평온', '여기까지 참 잘 왔어요. 숨 한번 고르고 다시 힘내요!', 0xffffff, 0xf0eaee, 0xa6ccfa, 0xffc4da],
];
const WRITING = [0xffe0a0, 0xc9a8ff]; // 쓰는 동안: 금색과 연보라

const PRAY = 5, WRITE = 6, KEY = 'newyear-wish', MOST = 40;
/* 빈 뒤의 시각(초): 빛이 손을 떠남, 하늘에서 핌, 별이 됨, 시점이 돌아가기 시작함 */
const LAUNCH = 2.8, BLOOM = 4.5, STAR = 7.6, HOME = 10.4, BACK = 1.1, AURA = 3.8, FAR = 150, MAXP = 12, MAXO = 8, MAXS = 62;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
/* 이 기기의 날짜. 하루 한 번은 모든 도시를 합쳐 센다 */
export const today = t => { const d = new Date(t); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };

export default function createWish({ T, S, cam, calm, small, me, others, play, net, snd, now, city, past, hfov, sky, edit, note, night, button, level = () => 0 }) {
  const g = new T.Group(), up = new T.Group(); S.add(g, up); // g 거리의 빛, up 하늘(물에 비친다)
  const col = h => new T.Color(h), V3 = () => new T.Vector3(), OUT = '#include <colorspace_fragment>';
  const mat = (uniforms, vertexShader, fragmentShader) => new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending });
  const mesh = (geo, m, to, order = 3) => { const o = new T.Mesh(geo, m); o.frustumCulled = false; o.visible = false; o.renderOrder = order; to.add(o); return o; };
  const quad = (n, attrs, base = [-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], ix = [0, 1, 2, 0, 2, 3]) => { const q = new T.InstancedBufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(base, 3)); q.setIndex(ix); for (const [k, a, s] of attrs) q.setAttribute(k, new T.InstancedBufferAttribute(a, s)); q.instanceCount = n; return q; };
  const fill = (n, s, f) => { const a = new Float32Array(n * s); for (let i = 0; i < n; i++) a.set(f(i), i * s); return a; };
  const R = Math.random;

  /* ── 몸을 감싸는 빛: 별가루, 발밑 고리, 리본. 모든 사람 것을 한 번씩에 그린다 ── */
  const AU = { t: { value: 0 }, P: { value: [...Array(MAXP)].map(() => new T.Vector4()) }, K: { value: [...Array(MAXP)].map(() => new T.Vector4(0, -1, 0, 1)) }, C: { value: [...Array(MAXP)].map(() => col(0)) }, D: { value: [...Array(MAXP)].map(() => col(0)) } };
  /* P: 발 자리와 크기. K: 쓰는 빛 0~1, 변신이 시작된 뒤 초(-1 없음), 씨앗, 밝기 */
  const head = `uniform float t;uniform vec4 P[${MAXP}],K[${MAXP}];uniform vec3 C[${MAXP}],D[${MAXP}];`;
  const turnK = 'float f=k.y<0.?0.:smoothstep(0.,.5,k.y)*(1.-smoothstep(2.9,3.7,k.y)),on=max(k.x,f);if(on<.004){gl_Position=vec4(2.,2.,2.,1.);return;}';
  const ND = small ? 40 : 64;
  const dust = mesh(quad(MAXP * ND, [['s', fill(MAXP * ND, 4, i => [i / ND | 0, R(), R(), R()]), 4]]), mat(AU, `${head}attribute vec4 s;varying vec2 u;varying vec3 v;void main(){u=position.xy;v=vec3(0.);int i=int(s.x+.5);vec4 p=P[i],k=K[i];${turnK}
float y=max(k.y,0.),h=fract(s.w+t*(.07+.05*s.z)+y*.1*f),a=s.y*6.2832+k.z+t*(.35+.5*s.z)+y*y*.75*f,r=(.5+.16*sin(s.z*40.+t))*mix(1.,1.3-.35*h,f);
vec3 q=p.xyz+vec3(cos(a)*r,.05+h*1.95,sin(a)*r)*p.w;float tw=.35+.65*pow(.5+.5*sin(t*(2.+4.*s.y)+s.w*50.),2.);
vec4 o=modelViewMatrix*vec4(q,1.);o.xy+=position.xy*(.028+.038*s.z*s.z)*(1.+.5*f)*p.w*(.6+.4*tw);v=mix(C[i],D[i],s.y)*on*mix(.6,.8,f)*tw*k.w*smoothstep(0.,.1,h)*(1.-smoothstep(.8,1.,h));gl_Position=projectionMatrix*o;}`,
  `varying vec2 u;varying vec3 v;void main(){float d=length(u);if(d>1.)discard;float c=max(0.,1.-abs(u.x*u.y)*26.)*(1.-d);gl_FragColor=vec4(v*(exp(-d*d*9.)*.55+exp(-d*d*90.)*1.1+c*c*.55),1.);${'\n' + OUT}\n}`), g);
  const halo = mesh(quad(MAXP, [['s', fill(MAXP, 1, i => [i]), 1]], [-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, 1]), mat(AU, `${head}attribute float s;varying vec2 u;varying vec3 c,d;varying vec4 k0;void main(){u=position.xz;int i=int(s+.5);vec4 p=P[i],k=K[i];c=d=vec3(0.);k0=vec4(0.);${turnK}
float y=max(k.y,0.),w=1.05*p.w*(1.+.35*smoothstep(0.,.5,y)*f+.9*smoothstep(2.6,3.6,y));c=C[i];d=D[i];k0=vec4(on*k.w*mix(.5,.7,f),t*.25+k.z+y*.9*f,f,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x+u.x*w,.045,p.z+u.y*w,1.);}`,
  `varying vec2 u;varying vec3 c,d;varying vec4 k0;void main(){float r=length(u);if(r>1.)discard;float a=atan(u.y,u.x)+k0.y,w=.5+.5*sin(a*2.),R1=exp(-pow((r-.74)*48.,2.))*(.2+.8*w*w)+exp(-pow((r-.74)*9.,2.))*.16;
gl_FragColor=vec4((mix(c,d,w)*R1+c*exp(-r*r*4.)*.3*(1.-r))*k0.x,1.);${'\n' + OUT}\n}`), g);
  /* 몸 앞에 얹는 옅은 빛. 밤에도 얼굴이 밝아 보이고 몸이 스스로 빛나는 듯하다 */
  const veil = mesh(quad(MAXP, [['s', fill(MAXP, 1, i => [i]), 1]]), mat(AU, `${head}attribute float s;varying vec2 u;varying vec3 c,d;void main(){u=position.xy;int i=int(s+.5);vec4 p=P[i],k=K[i];c=d=vec3(0.);${turnK}
c=C[i]*on*k.w*mix(.8,1.,f)*(.9+.1*sin(t*2.6+k.z));d=D[i]*on*k.w;vec4 o=modelViewMatrix*vec4(p.xyz+vec3(0.,1.05*p.w,0.),1.);o.xyz*=1.-.6/max(1.5,-o.z);o.xy+=u*vec2(1.15,1.6)*p.w;gl_Position=projectionMatrix*o;}`,
  `varying vec2 u;varying vec3 c,d;void main(){float r=length(u);if(r>1.)discard;float h=length((u-vec2(0.,.36))*vec2(1.,1.35));gl_FragColor=vec4((mix(c,vec3(1.,.8,.6),.35)*exp(-h*h*14.)*.3+c*exp(-r*r*4.5)*.13+d*exp(-pow((r-.55)*5.,2.))*.05)*(1.-r),1.);${'\n' + OUT}\n}`), g);
  const SEG = small ? 56 : 96, strip = () => { const v = [], ix = []; for (let i = 0; i <= SEG; i++) { v.push(i / SEG, -1, 0, i / SEG, 1, 0); if (i) { const k = i * 2; ix.push(k - 2, k - 1, k, k, k - 1, k + 1); } } return [v, ix]; };
  const ribbon = mesh(quad(MAXP * 2, [['s', fill(MAXP * 2, 2, i => [i >> 1, i & 1]), 2]], ...strip()), mat(AU, `${head}attribute vec2 s;varying float e,l;varying vec3 v;void main(){e=position.y;l=0.;v=vec3(0.);int i=int(s.x+.5);vec4 p=P[i],k=K[i];if(k.y<0.||k.y>3.6){gl_Position=vec4(2.,2.,2.,1.);return;}
float x=position.x,H=smoothstep(.1,2.5,k.y)*1.5,b=H-x;l=x;float a=x*3.1*6.2832+s.y*3.1416+k.z+k.y*1.3,r=.62-.27*x+.05*sin(x*9.+t*3.),show=b<0.?0.:smoothstep(0.,.04,b)*exp(-b*2.1);
vec2 w=normalize(cameraPosition.xz-p.xz);float n=mix(.08,1.,smoothstep(0.,.75,abs(dot(w,vec2(cos(a),sin(a))))));/* 옆으로 돌아가는 곳에서는 리본이 얇아진다 */
vec3 q=p.xyz+vec3(cos(a)*r,.04+x*2.02+position.y*n*(.085*sin(min(1.,b*5.+.12)*1.57)*(1.-.5*x)),sin(a)*r)*p.w;v=mix(C[i],D[i],.5+.5*sin(x*8.+s.y*3.))*show*k.w*smoothstep(0.,.1,x)*(1.-smoothstep(.86,1.,x));gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
  `varying float e,l;varying vec3 v;void main(){gl_FragColor=vec4(v*(exp(-e*e*2.6)*.5+exp(-e*e*60.)*.45)*(1.-smoothstep(.94,1.,abs(e))),1.);${'\n' + OUT}\n}`), g);

  /* ── 하늘로 오르는 빛. from에서 to까지 꼬리를 끌며 돌아 오른다. w에 떠난 때, 걸리는 시간 ── */
  const NO = small ? 30 : 46, OU = { t: { value: 0 }, A: { value: [...Array(MAXO)].map(() => new T.Vector4(0, 0, 0, -99)) }, B: { value: [...Array(MAXO)].map(() => new T.Vector4(0, 0, 0, 1)) }, C: { value: [...Array(MAXO)].map(() => col(0)) } };
  const orbs = mesh(quad(MAXO * NO, [['s', fill(MAXO * NO, 4, i => [i / NO | 0, i % NO / NO, R(), R()]), 4]]), mat(OU, `uniform float t;uniform vec4 A[${MAXO}],B[${MAXO}];uniform vec3 C[${MAXO}];attribute vec4 s;varying vec2 u;varying vec3 v;void main(){u=position.xy;v=vec3(0.);int i=int(s.x+.5);vec4 a=A[i],b=B[i];float y=t-a.w-s.y*.55,q=y/b.w;
if(q<0.||t-a.w>b.w+.9){gl_Position=vec4(2.,2.,2.,1.);return;}q=min(q,1.);float e=q*q*(1.8-.8*q),h=length(b.xyz-a.xyz)*.012*sin(q*3.1416);vec3 p=mix(a.xyz,b.xyz,e)+vec3(cos(q*13.),0.,sin(q*13.))*h+(vec3(s.z,s.w,fract(s.z*7.3+s.w))-.5)*s.y*(.12+e*length(b.xyz-a.xyz)*.03);
vec4 o=modelViewMatrix*vec4(p,1.);float z=-o.z;o.xy+=position.xy*(z*.0045+.05)*(s.y<.001?3.4:(1.-.6*s.y)*(.5+.8*s.z));v=C[i]*(s.y<.001?1.4:.55*(1.-s.y)*(.4+.6*sin(t*20.+s.w*30.)*sin(t*20.+s.w*30.)))*(1.-smoothstep(b.w,b.w+.7,t-a.w));gl_Position=projectionMatrix*o;}`,
  `varying vec2 u;varying vec3 v;void main(){float d=length(u);if(d>1.)discard;gl_FragColor=vec4(v*(exp(-d*d*7.)*.55+exp(-d*d*60.))*(1.-d),1.);${'\n' + OUT}\n}`), up, 4);

  /* ── 내 불꽃: 민들레 홀씨. 활짝 핀 뒤 솜털이 저마다 작은 반짝이 가루로 부서져, 퍼지던 쪽으로 조금 더 나가다 잔잔히 내려앉는다 ── */
  const NS = calm ? 120 : small ? 170 : 240, BU = { T: { value: -1 }, R: { value: 40 }, w: { value: V3() }, A: { value: col(0) }, B: { value: col(0) }, C: { value: col(0) }, D: { value: col(0) } };
  const seeds = fill(NS, 4, i => { const y = 1 - 2 * (i + .5) / NS, s = Math.sqrt(1 - y * y), a = i * 2.39996; return [Math.cos(a) * s, y, Math.sin(a) * s, .86 + .14 * R()]; }), rnds = fill(NS, 4, () => [R(), R(), R(), R()]);
  const part = tuft => mesh(quad(NS, [['q', seeds, 4], ['k', rnds, 4]], [0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0]), mat(BU, `uniform float T,R;uniform vec3 w;attribute vec4 q,k;varying vec2 u;varying float r,z,a,g;varying vec2 h;void main(){float open=1.-exp(-2.7*T),off=2.3+k.w,s=max(T-off,0.),l=R*q.w*open*(1.+.012*sin(T*2.+k.x*9.));vec3 d=q.xyz;r=length((modelViewMatrix*vec4(d,0.)).xy);h=k.xz;g=smoothstep(-.6,.9,T-off);
${tuft ? `u=vec2(position.x*2.-1.,position.y);vec3 c=d*l*(1.+.05*s);vec4 o=modelViewMatrix*vec4(c,1.);o.xy+=mat2(cos(s*k.y),sin(s*k.y),-sin(s*k.y),cos(s*k.y))*u*R*(.085+.05*k.x)*(.3+.7*open);
a=smoothstep(0.,.25,T)*mix(.25,1.,open)*(1.-smoothstep(off+.05,off+.6,T))*mix(1.,.45+.9*pow(.5+.5*sin(T*(4.+4.*k.x)+k.y*30.),2.),smoothstep(1.6,2.8,T));z=k.y;` : `u=position.xy;vec4 o=modelViewMatrix*vec4(d*l*mix(.05,.97,position.x),1.);vec2 e=normalize((modelViewMatrix*vec4(d,0.)).xy+1e-4);o.xy+=vec2(-e.y,e.x)*position.y*R*.0062;a=smoothstep(0.,.12,T)*(1.-smoothstep(off-.5,off+.2,T-(position.x-.5)*.6))*(.45+.55*open);z=0.;`}gl_Position=a<.004?vec4(2.,2.,2.,1.):projectionMatrix*o;}`,
  `uniform vec3 A,B,C,D;varying vec2 u;varying float r,z,a,g;varying vec2 h;void main(){${tuft ? `float d=length(u);if(d>1.)discard;float n=atan(u.y,u.x)+z*6.28,ray=pow(.5+.5*cos(n*9.),7.)*smoothstep(1.,.1,d)*smoothstep(0.,.18,d),v=(exp(-d*d*60.)*.85+exp(-d*d*6.)*.04+ray*.15)*mix(.38,1.,r*r)*(.4+.75*h.y);vec3 c=mix(mix(B,C,smoothstep(.3,.62,r+(h.x-.5)*.2)),D,max(step(.74,fract(h.x*5.3)),g*.8));c=mix(c,A,exp(-d*d*70.)*.45);` : `float v=exp(-u.y*u.y*4.)*smoothstep(0.,.3,u.x)*mix(.085,.035,u.x)*(.5+.8*h.y);vec3 c=mix(mix(A,B,smoothstep(0.,.3,u.x)),C,smoothstep(.55,.95,u.x));`}gl_FragColor=vec4(c*v*a,1.);${'\n' + OUT}\n}`), up, 5);
  const stems = part(false), tufts = part(true);
  /* 반짝이 가루. 흐려지지 않고 또렷한 알갱이가 저마다 깜박이다 하나씩 꺼진다. 넷 중 하나는 줄기가 있던 안쪽에서 나온다 */
  const NG = calm ? 6 : small ? 10 : 18, gi = i => i / NG | 0, grit = mesh(quad(NS * NG, [['q', fill(NS * NG, 4, i => seeds.slice(gi(i) * 4, gi(i) * 4 + 4)), 4], ['k', fill(NS * NG, 4, i => rnds.slice(gi(i) * 4, gi(i) * 4 + 4)), 4], ['m', fill(NS * NG, 4, () => { const y = R() * 2 - 1, a = R() * TAU, s = Math.sqrt(1 - y * y), l = .25 + .75 * R(); return [Math.cos(a) * s * l, y * l, Math.sin(a) * s * l, R()]; }), 4]]), mat(BU, `uniform float T,R;uniform vec3 w,A,B,C,D;attribute vec4 q,k,m;varying vec2 u;varying vec3 v;varying float g;void main(){u=position.xy;v=vec3(0.);g=0.;float n=fract(m.w*17.3),h=fract(m.w*53.7),s=T-(2.3+k.w)-n*.35+.1,life=1.3+1.9*h*h+.5*n;if(s<0.||s>life){gl_Position=vec4(2.,2.,2.,1.);return;}
float in0=m.w<.25?.25+2.6*m.w:1.,ex=1.-exp(-1.5*s),y=s/life;vec3 c=q.xyz*R*(q.w*in0+.14*ex)+m.xyz*R*(.03+.2*ex)+w*.035*s*R;c.y-=R*(.035*s+.028*s*s);c.x+=sin(s*1.7+n*20.)*.012*R*s;vec4 o=modelViewMatrix*vec4(c,1.);
g=pow(.5+.5*sin(s*(5.+7.*n)+h*40.),5.);float on=smoothstep(0.,.18,s)*(1.-step(1.-.3*n,y)*step(g,.35))*(1.-smoothstep(.88,1.,y));v=h<.3?B:h<.6?C:D;v=mix(v*mix(v,vec3(1.),.25),A,.22*g*g)*on*(.3+.8*g);o.xy+=u*R*(.0085+.009*n*n+.013*g);gl_Position=projectionMatrix*o;}`,
  `varying vec2 u;varying vec3 v;varying float g;void main(){float d=length(u);if(d>1.)discard;float x=max(0.,1.-abs(u.x*u.y)*30.)*(1.-d);gl_FragColor=vec4(v*(smoothstep(.42,.2,d)+x*x*.7*g),1.);${'\n' + OUT}\n}`), up, 5);
  const bloom = v => { stems.visible = tufts.visible = core.visible = grit.visible = v; };
  const core = mesh(new T.PlaneGeometry(2, 2), mat(BU, `uniform float R;varying vec2 u;void main(){u=position.xy;vec4 o=modelViewMatrix*vec4(0.,0.,0.,1.);o.xy+=u*R*1.5;gl_Position=projectionMatrix*o;}`,
  `uniform vec3 A,B;uniform float T;varying vec2 u;void main(){float d=length(u);if(d>1.)discard;float s=smoothstep(0.,.15,T);gl_FragColor=vec4(s*(B*exp(-d*d*5.)*(.06+.13*exp(-T*2.2))+A*exp(-d*d*1900.)*.8+B*exp(-d*d*110.)*(.1+.4*exp(-T*4.)))*(1.-smoothstep(1.9,3.1,T))*(1.-d),1.);${'\n' + OUT}\n}`), up, 5);

  /* ── 소원 별. 방향만 정해 두고 하늘 끝에 찍는다. b: 0시가 지난 초(-1이면 평소) ── */
  const SU = { t: { value: 0 }, b: { value: -1 }, dim: { value: 0 }, px: { value: new T.Vector2() } }, sp = new Float32Array(MAXS * 4), sc = new Float32Array(MAXS * 4), sg = quad(0, [['p', sp, 4], ['c', sc, 4]]);
  const stars = mesh(sg, mat(SU, `uniform float t,b,dim;uniform vec2 px;attribute vec4 p,c;varying vec2 u;varying vec3 v;varying float o,m;void main(){u=position.xy;float n=c.w,q=fract(p.w*3.7),e=b<0.?-1.:b-q*1.3;m=n;o=e<0.?0.:1.-exp(-e*2.6);float born=smoothstep(0.,1.2,t-p.w),tw=n>0.?.8+.2*sin(t*1.6):.62+.38*sin(t*(.8+1.5*q)+q*40.);
v=c.rgb*born*tw*mix(dim,1.,n>0.?.3+.7*dim:0.)*(e<0.?1.:1.-smoothstep(1.1,2.6,e));vec4 g=projectionMatrix*modelViewMatrix*vec4(p.xyz*5600.+vec3(cameraPosition.x,0.,cameraPosition.z),1.);if(g.w<=0.||t<p.w)g=vec4(2.,2.,2.,1.);else g.xy+=u*px*(n>0.?n*(1.+.9*exp(-(t-p.w)*1.2))+o*(50.+1.78*n):(9.+5.*q)*(1.+o*5.))*g.w;gl_Position=g;}`,
  `varying vec2 u;varying vec3 v;varying float o,m;float dots(float d,float a,float r,float n){float s=6.28319/n,q=mod(a+r*9.,s)-.5*s;return exp(-((d-r)*(d-r)+q*q*r*r)*1100.);}
void main(){float d=length(u);if(d>1.)discard;float x=max(0.,1.-abs(u.x)*18.)*exp(-abs(u.y)*3.6)+max(0.,1.-abs(u.y)*18.)*exp(-abs(u.x)*3.6),s=(exp(-d*d*70.)*1.6+exp(-d*d*9.)*.22+x*(m>0.?.75:.35))*(1.-d);
/* 내 별은 점으로 된 동그란 꽃으로 핀다. 가운데서 뻗는 굵은 빛살은 욱일기로 보일 수 있어 쓰지 않는다 */
float a=atan(u.y,u.x),k=m>0.?1.9*(dots(d,a,.82,20.)+dots(d,a,.62,14.)+(m>45.?dots(d,a,.43,10.):0.)+(m>55.?dots(d,a,.25,6.):0.)):pow(.5+.5*cos(a*8.),10.)*smoothstep(1.,.75,d)*(.25+exp(-pow((d-.72)*9.,2.)));gl_FragColor=vec4(v*mix(s,k*.55,o)+vec3(1.)*exp(-d*d*240.)*(1.-o)*.5*v,1.);${'\n' + OUT}\n}`), up, 1);

  /* ── 저장 ── first: 이 기기의 첫 소원("2027년 나의 빛"), last: 가장 최근 소원 */
  let mem = null;
  const ok = w => w && typeof w === 'object' && Number.isInteger(w.d) && Number.isInteger(w.c) && LIGHTS[w.c] && Number.isFinite(w.a) && Number.isFinite(w.e) ? { d: w.d, c: w.c, a: w.a, e: clamp(w.e, .3, 1.3), t: String(w.t ?? '').slice(0, MOST), p: String(w.p ?? '') } : null;
  const read = () => { let v = mem; try { v = JSON.parse(localStorage.getItem(KEY)) || mem; } catch {} return { first: ok(v?.first), last: ok(v?.last) }; };
  const save = v => { mem = v; try { localStorage.setItem(KEY, JSON.stringify(v)); } catch {} };
  const done = () => { const w = read(); return !!w.last && w.last.d === today(now()); };
  const mine = () => { const { first, last } = read(); return [first, last && last.d !== first?.d ? last : null].filter(Boolean); };

  /* ── 카드 ── */
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const card = el('section', 'bar'); card.id = 'wish'; card.hidden = true; document.body.append(card);
  const label = el('div', 'tag', '내 소원'); label.id = 'mywish'; label.hidden = true; document.body.append(label);
  const btn = (text, f, cls = '') => { const b = el('button', cls, text); b.type = 'button'; b.onclick = f; return b; };
  const x = () => { const b = btn('', () => close(), 'x'); b.setAttribute('aria-label', '닫기'); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'; return b; };
  let mode = '', glow = false, timer = 0;
  const show = (m, ...kids) => { clearTimeout(timer); mode = m; card.replaceChildren(...kids); card.hidden = false; card.className = 'bar ' + m; document.body.classList.toggle('wishing', m !== 'result'); };
  /* 서버는 3초에 한 번만 켜 준다. 금방 껐다 켜면 그만큼 기다렸다 알린다 */
  let lit = -1e9, later = 0;
  const setGlow = v => { if (glow === v) return; glow = v; me.glow = v; clearTimeout(later); if (!v) net.glow(false); else later = setTimeout(() => { lit = performance.now(); net.glow(true); }, Math.max(0, lit + 3200 - performance.now())); if (v) play()?.start(me, WRITE); else play()?.halt(me, WRITE); };
  const close = focus => { clearTimeout(timer); mode = ''; card.hidden = true; document.body.classList.remove('wishing'); setGlow(false); if (view) { view = null; } if (focus !== false) document.getElementById('c').focus({ preventScroll: true }); };
  const nameOf = w => (w === read().first || w.d === read().first?.d ? '2027년 나의 빛' : '오늘의 빛');
  const css = c => '#' + c.toString(16).padStart(6, '0');
  const light = w => { const [n, m, line, , b, c] = LIGHTS[w.c], h = el('h2'), i = el('i', 'lamp'); i.style.background = `radial-gradient(circle,#fff,${css(b)} 45%,${css(c)})`; h.append(i, `${nameOf(w)} · ${n}`); return [h, el('p', 'mean', m), el('p', 'line', line)]; };
  function write() {
    const f = el('form'), i = el('input'), old = mine(), h = el('h2', '', '소원을 빌어 보세요');
    i.type = 'text'; i.maxLength = MOST; i.autocomplete = 'off'; i.enterKeyHint = 'send'; i.placeholder = '마음속으로만 빌어도 돼요'; i.setAttribute('aria-label', '소원');
    /* 글을 적기 시작한 때부터 빛난다 */
    i.oninput = () => { if (i.value) setGlow(true); };
    f.onsubmit = e => { e.preventDefault(); if (mode === 'write') cast(i.value.trim()); };
    const go = el('button', 'go', '빌기'); go.type = 'submit'; const row = el('div', 'row'); row.append(i, go); f.append(row);
    show('write', h, f, el('p', 'small', '하루 한 번 빌 수 있어요. 소원은 이 기기에만 남고 아무에게도 보이지 않아요.'), ...(old.length ? [btn('지난 소원 보기', () => look(old.length - 1), 'link')] : []), x());
    me.to = null; me.head = me.yaw + Math.PI; // 화면 쪽을 보고 선다
    i.focus({ preventScroll: true });
  }

  /* ── 별 ── */
  let theirs = [], shownStars = -1, stamp = '', gone = false; const hash = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const dirOf = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)];
  const spot = i => { const k = [...city()].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7) % 997 + i * 3.7; return [i * 2.39996 + hash(k) * 1.2, .42 + hash(k + 9) * .75]; };
  let moved = {}, bornMine = -9;
  function layStars() {
    let n = 0; const put = (d, c, size, born) => { if (n >= MAXS) return; sp.set([...d, born], n * 4); const q = col(c); sc.set([q.r, q.g, q.b, size], n++ * 4); };
    theirs.forEach(({ c, at }, i) => put(dirOf(...spot(i)), LIGHTS[c][4], 0, at));
    mine().forEach((w, i, l) => { const m = moved[w.d] || w; put(dirOf(m.a, m.e), LIGHTS[w.c][4], 36 * (1 + .15 * level()), i === l.length - 1 ? bornMine + i * .001 : -9 + i * .37); });
    sg.instanceCount = n; sg.attributes.p.needsUpdate = sg.attributes.c.needsUpdate = true; stars.visible = n > 0;
  }

  /* ── 빌기 ── */
  let film = null, view = null, dusk = 0, sec = 0, orbAt = 0, thunder = 0;
  const fire = (from, to, c, dur, wait = 0) => { const i = orbAt++ % MAXO; OU.A.value[i].set(from.x, from.y, from.z, sec + wait); OU.B.value[i].set(to.x, to.y, to.z, dur); OU.C.value[i].set(LIGHTS[c][4]).lerp(col(LIGHTS[c][3]), .35); };
  /* 트인 하늘에서 불꽃이 들어갈 자리. 트인 곳이 너무 좁으면 건물 앞에 그린다 */
  const place = () => { const k = sky(), s = k || { e: .3, top: 1.6, a: me.yaw, w: 9 }, hf = hfov(), want = Math.min(hf * .4, .33), r = clamp(Math.min(want, s.w * .55, (Math.min(s.top, 1.5) - s.e) * .5), want * .8, want), e = clamp(s.e + r * .95, .44, 1.1); return { a: s.w > 0 ? s.a : me.yaw, e, r, front: !k || s.w < .22 || s.top - s.e < .24 }; };
  function cast(text) {
    if (done() || film || blocked()) return close();
    const c = Math.random() * LIGHTS.length | 0, w = { d: today(now()), c, a: me.yaw, e: .8, t: text.slice(0, MOST), p: city() }, old = read();
    save({ first: old.first || w, last: w }); setGlow(false); close(); label.hidden = true;
    net.wish(c); film = { t: 0, w, from: { yaw: me.yaw, pitch: me.pitch, dist: me.dist }, turned: 0, wall: performance.now() }; document.body.classList.add('film');
    me.to = null; me.light = c; me.lit = sec; play()?.start(me, PRAY); me.head = me.yaw; snd()?.wish('turn'); button(done());
  }
  /* 시점을 놓아준다. back: 원래 시점으로 돌아가기, 아니면 보던 방향 그대로 */
  /* back이 'dist'면 새 거리의 방향은 그대로 두고 거리만 되돌린다 */
  const free = back => { if (!film || film.free) return; film.free = true; document.body.classList.remove('film'); const f = film.from; if (back) { if (back !== 'dist') { me.yaw = f.yaw; me.pitch = f.pitch; } me.dist = f.dist; } else film.dz = .6; };
  /* 도중에 무슨 일이 생겨도 소원과 별은 남는다 */
  const finish = (back = true) => { if (!film) return; free(back); if (!film.star) { film.star = 1; bornMine = -9; layStars(); } if (!film.told) tell(film.w); film = null; bloom(false); };
  const tell = w => { if (film) film.told = 1; show('result', ...light(w), x()); timer = setTimeout(() => mode === 'result' && close(false), 9000); };
  function follow(dt) {
    const f = film, t = f.t += dt, w = f.w, over = performance.now() - f.wall > 25000;
    if (over) return finish();
    if (t >= LAUNCH && !f.spot) {
      const s = f.spot = place(), d = FAR, [dx, dy, dz] = dirOf(s.a, s.e), at = f.at = V3().set(cam.position.x + dx * d, cam.position.y + dy * d, cam.position.z + dz * d);
      fire(V3().set(me.p[0], me.o.position.y + 1.95, -me.p[1]), at, w.c, BLOOM - LAUNCH); snd()?.wish('rise');
      const L = LIGHTS[w.c]; BU.A.value.set(L[3]); BU.B.value.set(L[4]); BU.C.value.set(L[5]); BU.D.value.set(L[6]); BU.R.value = Math.tan(s.r) * d; BU.w.value.set(Math.cos(s.a), .55, Math.sin(s.a)).multiplyScalar(calm ? 0 : 1);
      for (const o of [stems, tufts, core, grit]) { o.position.copy(at); o.rotation.set(.3, -s.a + .4, 0); o.material.depthTest = !s.front; }
      w.a = s.a; w.e = clamp(s.e + s.r * .6, .3, 1.3); const v = read(); save({ first: v.first?.d === w.d ? w : v.first, last: w }); moved = {}; bornMine = 1e6; layStars();
    }
    BU.T.value = t - BLOOM; bloom(t > BLOOM && t < BLOOM + 6.9); { const T0 = t - BLOOM; core.visible &&= T0 < 3.1; stems.visible &&= T0 < 3.9; tufts.visible &&= T0 < 4; grit.visible &&= T0 > 2.2; } // 다 꺼진 것은 그리지 않는다
    if (t > BLOOM && !f.boom) { f.boom = 1; snd()?.wish('bloom'); play()?.cheer(); try { navigator.vibrate?.([20, 60, 40]); } catch {} }
    if (t > STAR && !f.star) { f.star = 1; bornMine = sec; layStars(); snd()?.wish('star'); }
    if (t > STAR + .5 && !f.told) tell(w);
    if (!f.free) { // 카메라
      const s = f.spot, F = f.from;
      if (!s) { const k = calm ? 1 : ease(t / 1.1); me.dist = F.dist + (Math.min(F.dist, 3.7) - F.dist) * k; me.pitch = F.pitch + (.04 - F.pitch) * k; f.p0 = me.pitch; f.d0 = me.dist; }
      else { let m = (s.a - F.yaw) % TAU; if (m > Math.PI) m -= TAU; if (m < -Math.PI) m += TAU; const k = calm ? (t > LAUNCH + .4 ? 1 : 0) : ease((t - LAUNCH) / 1.7), b = calm ? (t > HOME ? 1 : 0) : ease((t - HOME) / BACK), P = f.p0 + (-(s.e - .05) - f.p0) * k; me.yaw = F.yaw + m * k * (1 - b); me.pitch = P + (F.pitch - P) * b; const D = f.d0 + (F.dist - f.d0) * k; me.dist = D; if (t >= HOME + BACK) free(true); }
    }
    /* 손으로 풀었으면 카메라 거리만 원래대로 돌린다 */
    if (f.dz > 0) { me.dist += (f.from.dist - me.dist) * Math.min(1, dt / f.dz); f.dz -= dt; if (f.dz <= 0) me.dist = f.from.dist; }
    if (t > BLOOM + 7 && f.free) film = null;
  }
  /* 내 소원 보기: 별 쪽으로 돌아본다. 별이 건물에 가리면 가까운 트인 하늘로 옮긴다 */
  function look(i) {
    const l = mine(), w = l[i]; if (!w) return; setGlow(false); if (film) film.told = 1;
    view = { w, t: 0, free: false }; me.to = null;
    show('view', ...light(w), el('p', 'text', w.t ? `“${w.t}”` : '마음속으로 빈 소원이에요.'), ...(l.length > 1 ? [btn(i ? '2027년 나의 빛 보기' : '가장 최근 소원 보기', () => look(i ? 0 : 1), 'link')] : []), x()); snd()?.wish('star');
  }
  function gaze(dt) {
    const v = view; v.t += dt; const m = moved[v.w.d] || v.w; let d = (m.a - me.yaw) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
    if (!v.free) { const k = calm ? 1 : Math.min(1, dt * 3.2), P = -clamp(m.e - .1, .1, 1); me.yaw += d * k; me.pitch += (P - me.pitch) * k; }
    if (Math.abs(d) < .06 && !v.put && v.t > 1.2) { const s = sky(); if (s) { v.put = 1; const [lo, hi] = [s.a - s.w * .4, s.a + s.w * .4]; if (s.w > 0) { const e = clamp(m.e, s.e + .06, Math.min(s.top, 1.25)); let q = (m.a - s.a) % TAU; if (q > Math.PI) q -= TAU; if (q < -Math.PI) q += TAU; moved[v.w.d] = { a: s.a + clamp(q, lo - s.a, hi - s.a), e: Math.max(e, s.e + .06) }; layStars(); } } }
  }
  const blocked = () => { const p = past(); return p > -35 && p < 300; };

  function press() {
    if (edit() || film && !film.free) return;
    if (mode === 'write' || mode === 'view') return close();
    if (done()) return look(mine().length - 1);
    if (blocked()) return note(past() < 0 ? '곧 새해예요. 불꽃놀이가 끝나면 빌 수 있어요.' : '불꽃놀이가 끝나면 빌 수 있어요.');
    write();
  }
  /* 다른 사람이 빌었다: 몸이 빛나며 돌고, 작은 빛이 올라가 별이 된다 */
  function other(o, c) { if (!LIGHTS[c]) return; o.glow = false; o.light = c; o.lit = sec; play()?.start(o, PRAY); const i = theirs.length, at = sec + LAUNCH + 2.6; o.up = { c, at: sec + LAUNCH, i }; if (i < MAXS - 2) { theirs.push({ c, at }); layStars(); } }
  /* 입장할 때 받은 별. 오늘 이 도시에서 빈 내 별은 이미 따로 있으니 하나 뺀다 */
  function skyful(list) { const l = (Array.isArray(list) ? list : []).filter(c => LIGHTS[c]).slice(0, MAXS - 2), w = read().last; if (w && w.d === today(now()) && w.p === city()) { const i = l.indexOf(w.c); if (i >= 0) l.splice(i, 1); } theirs = l.map((c, i) => ({ c, at: sec - 9 + hash(i) })); layStars(); }

  const near = [], v2 = V3(), size = new T.Vector2();
  function step(dt, now0, moving, dragging) {
    sec = now0; AU.t.value = OU.t.value = SU.t.value = sec;
    if (edit()) { if (mode) close(false); finish(); }
    if (film) { if (!LOCK && !film.free && (moving || dragging)) free(false); follow(dt); }
    if (view) { if (moving || dragging) view.free = true; gaze(dt); if (moving && view?.t > 1) close(false); }
    if (blocked()) { if (mode === 'write' || mode === 'view') close(false); if (film && past() > -20) { finish(); close(false); } } // 0시 화면을 가리거나 시점을 붙잡지 않는다
    /* 낮에는 내 화면만 잠깐 밤이 된다 */
    const want = view || film && film.t < HOME ? 1 : 0; dusk = clamp(dusk + Math.sign(want - dusk) * Math.min(Math.abs(want - dusk), dt / 1.5), 0, 1);
    /* 몸의 빛 */
    near.length = 0; for (const a of [me, ...others.values()]) { a.gk = clamp((a.gk || 0) + (a.glow ? dt : -dt) * 1.6, 0, 1); const tr = a.lit === undefined ? -1 : sec - a.lit; if (tr > AURA) a.lit = undefined; if (a.up && sec > a.up.at) { const [az, e] = spot(a.up.i), d = dirOf(az, e); if (a.o) { v2.copy(a.o.position); v2.y += 1.6; fire(v2, V3().set(v2.x + d[0] * FAR, v2.y + d[1] * FAR, v2.z + d[2] * FAR), a.up.c, 2.7); } a.up = null; } if ((a.gk > 0 || tr >= 0) && a.o?.visible) near.push([a === me ? -1 : Math.hypot(a.p[0] - me.p[0], a.p[1] - me.p[1]), a, tr]); }
    near.sort((p, q) => p[0] - q[0]); const n = Math.min(MAXP, near.length);
    for (let i = 0; i < MAXP; i++) { const k = AU.K.value[i]; if (i >= n) { k.set(0, -1, 0, 1); continue; } const [, a, tr] = near[i], m = a === me ? 1 : .72; AU.P.value[i].set(a.o.position.x, a.o.position.y, a.o.position.z, 1); a.seed ??= R() * TAU; k.set(a.gk, tr >= 0 && tr < AURA ? tr : -1, a.seed, m);
      const L = LIGHTS[a.light], q = L && tr >= 0 ? Math.min(1, tr / .5) : 0; AU.C.value[i].set(WRITING[0]); AU.D.value[i].set(WRITING[1]); if (q) { AU.C.value[i].lerp(col(L[4]), q); AU.D.value[i].lerp(col(L[5]), q); } }
    dust.visible = halo.visible = veil.visible = n > 0; ribbon.visible = near.some(e => e[2] >= 0); orbs.visible = OU.A.value.some((a, i) => sec > a.w && sec < a.w + OU.B.value[i].w + 1);
    /* 별: 0시에 함께 피고, 다른 사람의 별은 새로 센다 */
    const p = past(); SU.b.value = p >= 0 && p < 5 ? p : -1; if (p >= 5 && p < 300 && theirs.length && !gone) { gone = true; theirs = []; layStars(); } if (p < 0) gone = false;
    SU.dim.value = Math.pow(night(), 1.5); SU.px.value.set(2 / innerWidth, 2 / innerHeight);
    const lab = view && (moved[view.w.d] || view.w); if (lab) { const d = dirOf(lab.a, lab.e); v2.set(cam.position.x + d[0] * 5600, d[1] * 5600, cam.position.z + d[2] * 5600).project(cam); label.hidden = v2.z > 1 || Math.abs(v2.x) > 1 || Math.abs(v2.y) > 1; label.style.transform = `translate(${(v2.x + 1) / 2 * innerWidth}px,${(1 - v2.y) / 2 * innerHeight + 24}px) translate(-50%,0)`; } else label.hidden = true;
    const day = today(now()); if (day !== stamp) { stamp = day; button(done()); }
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && mode) { e.stopPropagation(); close(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { finish(); if (mode === 'write') close(false); } });
  /* 도시를 옮기면 */
  const enter = () => { finish('dist'); if (mode) close(false); theirs = []; moved = {}; for (const a of OU.A.value) a.w = -99; layStars(); };
  layStars();
  return { g, up, grow: layStars, press, step, other, skyful, enter, done, state: () => ({ mode, film: film && { t: film.t, free: !!film.free, spot: film.spot }, view: !!view, theirs: theirs.length, stars: sg.instanceCount, glow, wish: read() }), test: { fire, place, theirs: n => { theirs = [...Array(n)].map((_, i) => ({ c: i % 12, at: -9 + hash(i) })); layStars(); } },
    get busy() { return mode === 'write' || !!view || !!film && !film.spot; }, get held() { return !!film && !film.free; }, get locked() { return LOCK && !!film && !film.free; }, get writing() { return glow; }, get dusk() { return ease(dusk); } };
}
