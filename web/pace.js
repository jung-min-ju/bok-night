// 느린 기기에서 화면을 가볍게 한다. 장면 사이 시간만 보고 해상도(k)와 그림자·반사 주기(low)를 정한다.
// 모니터는 16.7, 33.3ms처럼 끊어서 보여 주므로, 한 번 낮춰 빨라지지 않았다고 멈추면 안 된다. 바닥까지 낮춰 보고 판단한다.
export const SLOW=21,FLOOR=.55;
/* 큰 창에서는 처음부터 점의 수를 묶는다 */
export const ratio=(w,h,dpr,small)=>Math.min(dpr,small?1.5:1.75,small?9:Math.max(1,Math.sqrt(3.6e6/(w*h))));
export default function pacer(set){
const p={k:1,low:false,done:false,t:0,n:0,skip:1000,long:0,bad:0,first:0,good:0,tried:false,
/* 도시를 바꾸면 다시 살핀다 */
again(){p.done=false;p.t=p.n=p.bad=p.good=p.first=0;p.skip=1000},
step(gap,hidden){if(p.done)return;/* 긴 틈 하나는 잠깐 멈춘 것이다. 세 번 이어지면 정말 느린 기기다 */if(hidden||gap>1500||gap>250&&++p.long<3){p.t=p.n=p.bad=0;p.skip=400;return}if(gap<=250)p.long=0;
if(p.skip>0){p.skip-=gap;return}
p.t+=gap;p.n++;if(p.t<600||p.n<4)return;const avg=p.t/p.n;p.t=p.n=0;
if(avg<=SLOW){p.bad=0;if(p.probe){p.probe=0;p.done=p.k>=1;return}
/* 잠깐 느렸던 것일 수 있다. 12초 동안 괜찮으면 한 번만 되올려 본다 */
if(p.k<1&&!p.tried&&++p.good>=20){p.tried=true;p.probe=p.k;p.go(Math.min(1,p.k/.75))}return}
p.good=0;if(p.probe){p.go(p.probe);p.probe=0;p.done=true;return}
if(!p.first&&++p.bad<2)return;/* 두 번 이어서 느려야 낮춘다 */
if(!p.first){p.first=avg;p.from=p.k;p.low=true}
if(p.k<=FLOOR+.001){/* 바닥까지 낮춰도 그대로면 그래픽 탓이 아니다. 선명하게 되돌린다 */if(avg>p.first*.92)p.go(p.from);p.done=true;return}
p.go(Math.max(FLOOR,p.k*Math.min(.85,Math.max(.7,Math.sqrt(15/avg)))))},
go(k){p.k=k;p.skip=150;set(k)}};return p}
