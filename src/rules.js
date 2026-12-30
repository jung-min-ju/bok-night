// 서버와 테스트가 함께 쓰는 규칙. 외부 입력은 모두 여기서 거른다.
export const CITIES = {
  sydney: { la: -33.858, lo: 151.2095, r: 650, at: Date.UTC(2026, 11, 31, 13) },
  seoul: { la: 37.5698, lo: 126.9836, r: 480, at: Date.UTC(2026, 11, 31, 15) },
  taipei: { la: 25.0337, lo: 121.5637, r: 520, at: Date.UTC(2026, 11, 31, 16) },
  hongkong: { la: 22.2936, lo: 114.1705, r: 450, at: Date.UTC(2026, 11, 31, 16) },
  dubai: { la: 25.1955, lo: 55.276, r: 650, at: Date.UTC(2026, 11, 31, 20) },
  paris: { la: 48.8731, lo: 2.297, r: 500, at: Date.UTC(2026, 11, 31, 23) },
  london: { la: 51.5007, lo: -0.1225, r: 650, at: Date.UTC(2027, 0, 1, 0) },
  newyork: { la: 40.758, lo: -73.9855, r: 450, at: Date.UTC(2027, 0, 1, 5) },
};
export const LIMIT = {
  world: 10000, // 전체 동시 접속
  street: 40, // 한 거리에서 서로 보이는 사람. 넘치면 같은 도시의 다른 거리로 간다
  streets: 5, // 서버 한 칸(Block)이 맡는 거리 수. 칸 수가 요금을 정한다
  perIp: 60, // 같은 IP의 동시 접속. 통신사와 학교는 여럿이 한 IP를 쓴다
  bytes: 400,
  rate: 10, // 초당 메시지
  fireMs: 400,
  playMs: 1200, // 놀이. 화면은 1.5초에 한 번으로 막는다
  wishMs: 6e5, // 한 접속에서 소원. 하루 한 번은 화면이 막고, 0시를 넘겨 계속 있는 사람은 다시 빌 수 있어야 한다
  glowMs: 3000, // 소원 쓰는 중 켜기
};
const LOOK_SIZES = [6, 5, 4, 4, 6, 4, 2]; // hair, hc, skin, top, tc, acc, body

// 다른 사람에게 보이는 별명: 앞말 + 동물. 브라우저는 번호만 보내서 글자를 보낼 길이 없다.
// 어떤 조합도 놀리는 말이 되지 않게 고른다. 화면(web/index.html)에는 build.mjs가 넣어 준다.
export const NICK = [
  ['졸린', '신난', '설레는', '포근한', '반짝이는', '느긋한', '씩씩한', '다정한', '용감한', '노래하는', '춤추는', '산책하는', '별 보는', '떡국 먹는', '꿈꾸는', '웃는', '달리는', '여행하는', '행복한', '명랑한', '상냥한', '손 흔드는', '목도리 두른', '소원 비는'],
  ['고양이', '펭귄', '토끼', '다람쥐', '수달', '여우', '부엉이', '고슴도치', '판다', '코알라', '사슴', '참새', '거북이', '돌고래', '햄스터', '알파카', '기린', '너구리', '병아리', '아기 양', '두루미', '해달', '나무늘보', '쿼카'],
];
export const cleanNick = v => (Number.isInteger(v) && v >= 0 && v < NICK[0].length * NICK[1].length ? v : null);
export function cleanLook(v) {
  if (Array.isArray(v) && v.length === 6) v = [...v, 0]; // 남자 캐릭터가 생기기 전에 열어 둔 화면
  if (!Array.isArray(v) || v.length !== LOOK_SIZES.length) return null;
  return v.every((n, i) => Number.isInteger(n) && n >= 0 && n < LOOK_SIZES[i]) ? v : null;
}
const num = (v, lim) => (typeof v === 'number' && Number.isFinite(v) && Math.abs(v) <= lim ? Math.round(v * 100) / 100 : null);
export function cleanPos(city, x, y, h) {
  const r = CITIES[city].r, a = num(x, r), b = num(y, r), c = num(h, 1000);
  return a === null || b === null || c === null ? null : [a, b, Math.round((c % (Math.PI * 2)) * 100) / 100];
}
// 기다리며 놀기: 0 손 흔들기, 1 춤추기, 2 불꽃 막대. 번호만 오간다 (3과 4는 없앤 눈 뭉치가 쓰던 번호라 비워 둔다)
export const cleanPlay = k => (Number.isInteger(k) && k >= 0 && k < 3 ? k : null);
// 소원 빌기: 빌었음 5, 쓰는 중 6, 그만둠 7. 소원 글은 받지 않는다. 별은 색 번호 12가지만 오간다
export const WISH = 5, GLOW = 6, DIM = 7, STARS = 60;
export const cleanLight = c => (Number.isInteger(c) && c >= 0 && c < 12 ? c : null);
// 그 도시의 며칠째인지. 도시의 0시마다 별을 새로 센다
export const cityDay = (city, now) => Math.floor((now - CITIES[city].at) / 864e5);
export const canFire = (city, now) => now >= CITIES[city].at;

// 거리 배정: 자리가 있는 거리 중 사람이 가장 많은 곳부터 채운다. 그래야 빈 거리에 혼자 남지 않는다.
export function pickStreet(counts, limit) {
  let best = -1, most = -1;
  for (const [i, n] of counts) if (n < limit && n > most) { best = i; most = n; }
  if (best >= 0) return best;
  let i = 0; while (counts.has(i)) i++;
  return i;
}

// Cloudflare 유료 요금(2026-12-29 확인). 기본 제공량은 빼지 않아 실제보다 조금 높게 잡힌다.
const REQ = 0.15e-6, GBS = 12.5e-6;
export const usage = {
  block: (seconds, messages, people) => seconds * 0.128 * GBS + (messages + (people * seconds) / 25) / 20 * REQ + 3 * REQ,
  request: 0.3e-6, // Worker 호출
  call: REQ, // Lobby 호출
  join: 4 * REQ,
};

export function cleanWeather(a) {
  if (!Array.isArray(a) || a.length !== Object.keys(CITIES).length) return null;
  const ok = (v, lo, hi) => Number.isFinite(v) && v >= lo && v <= hi;
  // 바람(m/s, 불어오는 방향)은 없어도 되는 값이라, 이상하면 그 값만 비우고 기온과 날씨는 쓴다
  const or = (v, lo, hi) => (ok(v, lo, hi) ? v : null);
  const w = a.map(x => x?.current).map(c => [c?.temperature_2m, c?.weather_code, c?.cloud_cover, or(c?.wind_speed_10m, 0, 90), or(c?.wind_direction_10m, 0, 360), or(c?.wind_gusts_10m, 0, 120)]);
  return w.every(([t, c, k]) => ok(t, -70, 60) && ok(c, 0, 99) && ok(k, 0, 100)) ? w : null;
}
