// 느린 기기에서 그림자와 물에 비친 모습을 두 장면에 한 번만 그린다(low). 장면 사이 시간만 보고 정한다.
// 해상도는 어떤 기기에서도 낮추지 않는다. 화질이 먼저라는 것이 사용자의 결정이다 (specs/performance.md).
export const SLOW=21,WAIT=20;
/* 화면의 선명도. 기기 종류로만 정하고 도중에 바꾸지 않는다 */
export const ratio=(dpr,small)=>Math.min(dpr,small?1.5:1.75);
/* wait: 되돌리기 전에 지켜볼 횟수(한 번이 0.6초쯤)이고, 되돌렸다가 다시 느려지면 세 배 */
export default function pacer(){
const p={low:false,t:0,n:0,skip:1000,long:0,bad:0,good:0,tried:false,wait:WAIT,
/* 도시를 바꾸면 새로 살핀다 */
again(){p.t=p.n=p.long=p.bad=p.good=0;p.tried=false;p.wait=WAIT/2;p.skip=1000},
step(gap,hidden){
/* 긴 틈 하나는 잠깐 멈춘 것이다. 세 번 이어지면 정말 느린 기기다 */if(hidden||gap>1500||gap>250&&++p.long<3){p.t=p.n=p.bad=0;p.skip=400;return}if(gap<=250)p.long=0;
if(p.skip>0){p.skip-=gap;return}p.t+=gap;p.n++;if(p.t<600||p.n<4)return;const avg=p.t/p.n;p.t=p.n=0;
if(avg<=SLOW){p.bad=0;if(p.low&&++p.good>=p.wait){p.good=0;p.low=false;p.tried=true}return}
/* 두 번 이어서 느려야 줄인다 */p.good=0;if(p.low||++p.bad<2)return;p.bad=0;p.low=true;if(p.tried){p.tried=false;p.wait*=3}}};return p}
