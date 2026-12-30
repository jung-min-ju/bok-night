// 느린 기기에서 화면을 가볍게 한다. 장면 사이 시간만 보고 해상도(k)와 그림자·반사 주기(low)를 정한다.
// 모니터는 16.7, 33.3ms처럼 끊어서 보여 주므로, 한 번 낮춰 빨라지지 않았다고 멈추면 안 된다. 바닥까지 낮춰 보고 판단한다.
export const SLOW=21,FLOOR=.55,WAIT=20;
/* 큰 창에서는 처음부터 점의 수를 묶는다 */
export const ratio=(w,h,dpr,small)=>Math.min(dpr,small?1.5:1.75,small?9:Math.max(1,Math.sqrt(3.6e6/(w*h))));
/* back: 되올려 보는 중이면 실패했을 때 돌아갈 값. wait: 되올리기 전에 지켜볼 횟수(한 번이 0.6초쯤)이고 실패할 때마다 세 배. stuck: 낮춰도 소용없던 때의 시간 */
export default function pacer(set){
const p={k:1,low:false,t:0,n:0,skip:1000,long:0,bad:0,good:0,first:0,back:null,wait:WAIT,stuck:0,
/* 도시를 바꾸면 새로 살핀다. 해상도는 이어서 쓰고, 여유가 있으면 곧 되올린다 */
again(){p.t=p.n=p.long=p.bad=p.good=p.first=p.stuck=0;p.back=null;p.wait=WAIT/2;p.skip=1000},
step(gap,hidden){
/* 긴 틈 하나는 잠깐 멈춘 것이다. 세 번 이어지면 정말 느린 기기다 */if(hidden||gap>1500||gap>250&&++p.long<3){p.t=p.n=p.bad=0;p.skip=400;return}if(gap<=250)p.long=0;
if(p.skip>0){p.skip-=gap;return}p.t+=gap;p.n++;if(p.t<600||p.n<4)return;const avg=p.t/p.n;p.t=p.n=0;
if(avg<=SLOW){p.bad=p.first=p.stuck=0;p.back=null;if((p.k<1||p.low)&&++p.good>=p.wait){p.good=0;p.back=[p.k,p.low];if(p.k<1)p.go(Math.min(1,p.k/.75));else p.low=false}return}
p.good=0;if(p.back){const[k,l]=p.back;p.back=null;p.wait*=3;p.low=l;p.go(k);return}
if(p.stuck){/* 그래픽 탓이 아니었다. 훨씬 더 느려졌을 때만 다시 살핀다 */if(avg<p.stuck*1.4)return;p.stuck=0}
if(!p.first){if(++p.bad<2)return;/* 두 번 이어서 느려야 낮춘다 */p.first=avg;p.low=true}
if(p.k<=FLOOR+.001){if(p.fell&&avg>p.first*.92){p.stuck=avg;p.first=0;p.fell=false;p.go(1)}return}
p.fell=true;p.go(Math.max(FLOOR,p.k*Math.min(.85,Math.max(.7,Math.sqrt(15/avg)))))},
go(k){p.k=k;p.skip=150;set(k)}};return p}
