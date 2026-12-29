// 배포 중 접속이 끊기는지 재는 스크립트: BASE=https://주소 node test/reconnect.mjs (Ctrl+C 또는 SIGTERM으로 멈춘다)
import WebSocket from 'ws';
const BASE = process.env.BASE;
if (!BASE) { console.error('BASE가 필요해요'); process.exit(1); }
const at = () => new Date().toISOString().slice(11, 23), log = (...a) => console.log(at(), ...a);
const N = 3, st = Array.from({ length: N }, () => ({ joins: 0, drops: 0, fails: 0, down: 0, gaps: [] }));
const http = { total: 0, bad: 0 };
let stop = false;

function connect(i) {
  if (stop) return;
  const s = st[i], ws = new WebSocket(BASE.replace(/^http/, 'ws') + '/api/live?c=seoul', { origin: BASE, handshakeTimeout: 10000 });
  let ping, joined = false;
  ws.on('open', () => {
    ws.send(JSON.stringify({ t: 'j', n: '시험', l: [0, 0, 0, 0, 0, 0], x: 1, y: 1, h: 0, k: Date.now() }));
    ping = setInterval(() => ws.send('p'), 5000);
  });
  ws.on('message', d => {
    if (joined || !String(d).startsWith('{"t":"w"')) return;
    joined = true; s.joins++;
    const gap = s.down ? Date.now() - s.down : 0;
    if (s.down) s.gaps.push(gap);
    s.down = 0;
    log(`#${i} 입장`, gap ? `(끊긴 뒤 ${gap}ms)` : '');
  });
  ws.on('error', e => log(`#${i} 오류`, e.message));
  ws.on('close', (code, why) => {
    clearInterval(ping);
    if (stop) return;
    if (joined) { s.drops++; s.down = Date.now(); } else { s.fails++; s.down ||= Date.now(); }
    log(`#${i} 끊김 code=${code} ${why}`);
    setTimeout(connect, 2000, i);
  });
  s.ws = ws;
}
for (let i = 0; i < N; i++) connect(i);

const poll = setInterval(async () => {
  http.total++;
  try {
    const r = await fetch(BASE + '/', { signal: AbortSignal.timeout(10000) });
    await r.arrayBuffer();
    if (r.status !== 200) { http.bad++; log('/ 상태', r.status); }
  } catch (e) { http.bad++; log('/ 실패', e.message, e.cause?.code || ''); }
}, 500);

function end() {
  if (stop) return;
  stop = true; clearInterval(poll);
  for (const s of st) s.ws.close();
  st.forEach((s, i) => console.log(`결과 #${i} 입장 ${s.joins} 끊김 ${s.drops} 재접속 실패 ${s.fails} 공백(ms) ${JSON.stringify(s.gaps)} 끝날 때 ${s.down ? '끊긴 상태' : '연결됨'}`));
  console.log(`결과 / 요청 ${http.total} 실패 ${http.bad}`);
  setTimeout(() => process.exit(0), 1500);
}
process.on('SIGTERM', end); process.on('SIGINT', end);
