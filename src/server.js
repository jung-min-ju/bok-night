import { DurableObject } from 'cloudflare:workers';
import { CITIES, LIMIT, cleanNick, cleanLook, cleanPos, cleanPlay, cleanLight, cityDay, WISH, GLOW, DIM, STARS, canFire, pickStreet, usage, cleanWeather } from './rules.js';

/* 구조
   Lobby 1개: 거리마다 몇 명인지 알고 새 접속을 배정한다. 쓴 돈을 추정해 예산에서 멈추고, 날씨도 10분마다 받는다.
   Block 여러 개: 거리 5개, 최대 200명을 맡는다. 같은 거리의 40명끼리만 위치와 불꽃을 주고받는다. */
const json = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...h } });
const lobby = env => env.LOBBY.get(env.LOBBY.idFromName('lobby'));

// 날씨는 서버 인스턴스마다 3분 기억해 Lobby까지 가는 횟수를 줄인다. 실패한 값은 1분만 기억한다.
// 전역에는 결과 값만 둔다. 진행 중인 요청(Promise)을 여러 방문자가 나눠 기다리면, 시작한 방문자가 나갈 때 함께 멈출 수 있다.
let wx = null, wxAt = 0, extra = 0; // extra: 아직 사용료에 넣지 않은 요청 수
const take = () => { const n = extra; extra = 0; return n; };
async function weather(env) {
  if (wx && Date.now() - wxAt < (wx.w ? 180e3 : 60e3)) return wx;
  const v = await lobby(env).weather(take());
  wx = v; wxAt = Date.now();
  return v;
}

export default {
  async fetch(req, env) {
    extra++;
    const u = new URL(req.url), ip = req.headers.get('cf-connecting-ip') || 'local';
    if (u.pathname === '/api/weather' && req.method === 'GET') { try { return json(await weather(env)); } catch { return json({ w: null }, 503); } }
    if (u.pathname === '/api/status' && env.STATUS_KEY && u.searchParams.get('k') === env.STATUS_KEY) return json(await lobby(env).status());
    if (u.pathname !== '/api/live') return json({ error: 'not found' }, 404);
    if (req.headers.get('upgrade') !== 'websocket') return json({ error: 'websocket only' }, 426);
    if (req.headers.get('origin') !== u.origin) return json({ error: 'origin' }, 403);
    const city = u.searchParams.get('c');
    if (!city || !Object.hasOwn(CITIES, city)) return json({ error: 'city' }, 400);
    if (env.LOAD_TEST !== '1' && env.JOIN_RATE && !(await env.JOIN_RATE.limit({ key: ip })).success) return json({ error: 'rate' }, 429);
    for (let i = 0; i < 6; i++) {
      const n = await lobby(env).assign(city, ip, take());
      if (n === null) return json({ error: 'full' }, 503);
      if (n === -1) return json({ error: 'too many' }, 429);
      const name = city + ':' + n, r = await env.BLOCK.get(env.BLOCK.idFromName(city + ':' + Math.floor(n / LIMIT.streets))).fetch(new Request(`https://street/?n=${name}`, req));
      if (r.status !== 409) return r;
    }
    return json({ error: 'busy' }, 503);
  },
};

const WX_MS = 10 * 60e3, WX_OLD = 3 * 3600e3, STALE = 90e3;
export class Lobby extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.rooms = Object.fromEntries(Object.keys(CITIES).map(c => [c, new Map()])); // 거리 번호 -> 인원
    this.seen = new Map();
    this.ips = new Map(); // Block -> IP별 접속 수. 저장하지 않는다
    this.spent = 0; this.saved = 0;
    ctx.blockConcurrencyWhile(async () => { this.spent = this.saved = (await ctx.storage.get('spent')) || 0; });
    this.wx = null; this.wxTry = 0; this.wxJob = null;
    // 인원표는 메모리에만 둔다. 다시 켜지면 거리들이 15초 안에 새로 알려 준다.
  }
  total(c) { let n = 0; for (const v of this.rooms[c].values()) n += v; return n; }
  prune(now) { for (const [k, t] of this.seen) if (now - t > STALE) { const [c, i] = k.split(':'); this.rooms[c].delete(+i); this.seen.delete(k); } }
  budget() { return Number(this.env.BUDGET_USD) || 0; }
  async pay(usd) {
    this.spent += usd;
    if (this.spent - this.saved > 0.001) { this.saved = this.spent; await this.ctx.storage.put('spent', this.spent); }
  }
  async assign(c, ip, extra = 0) {
    await this.pay(usage.join + extra * usage.request);
    if (this.spent >= this.budget()) return null;
    const now = Date.now();
    this.prune(now);
    let all = 0; for (const k in this.rooms) all += this.total(k);
    if (all >= LIMIT.world) return null;
    if (this.env.LOAD_TEST !== '1') { let same = 0; for (const b of this.ips.values()) same += b.get(ip) || 0; if (same >= LIMIT.perIp) return -1; }
    const m = this.rooms[c], i = pickStreet(m, LIMIT.street);
    m.set(i, (m.get(i) || 0) + 1);
    this.seen.set(c + ':' + i, now);
    return i;
  }
  // Block이 거리별 인원과 쓴 양을 알리고, 도시와 전체 인원을 받아 간다. 예산을 5% 넘기면 남은 접속도 끊는다.
  async report(city, block, counts, ips, seconds, messages) {
    const now = Date.now();
    let people = 0;
    for (const [i, n] of counts) {
      people += n;
      if (n) { this.rooms[city].set(i, n); this.seen.set(city + ':' + i, now); } else { this.rooms[city].delete(i); this.seen.delete(city + ':' + i); }
    }
    if (ips.length) this.ips.set(city + ':' + block, new Map(ips)); else this.ips.delete(city + ':' + block);
    await this.pay(usage.block(seconds, messages, people));
    let all = 0; for (const k in this.rooms) all += this.total(k);
    return { city: this.total(city), all, stop: this.spent >= this.budget() * 1.05 };
  }
  status() { let all = 0; for (const k in this.rooms) all += this.total(k); return { people: all, spentUsd: +this.spent.toFixed(4), budgetUsd: this.budget() }; }

  async weather(extra = 0) {
    await this.pay(usage.call + extra * usage.request);
    this.wx ??= (await this.ctx.storage.get('wx')) || null;
    const now = Date.now();
    if ((!this.wx || now - this.wx.at > WX_MS) && now - this.wxTry > 60e3) this.wxJob ??= this.pull().finally(() => (this.wxJob = null));
    if (this.wxJob && !this.wx) await this.wxJob;
    return { w: this.wx && Date.now() - this.wx.at < WX_OLD ? this.wx.w : null };
  }
  async pull() {
    this.wxTry = Date.now();
    try {
      const c = Object.values(CITIES), base = this.env.WEATHER_URL || 'https://api.open-meteo.com/v1/forecast';
      const r = await fetch(`${base}?latitude=${c.map(x => x.la)}&longitude=${c.map(x => x.lo)}&current=temperature_2m,weather_code,cloud_cover,wind_speed_10m,wind_direction_10m,wind_gusts_10m&wind_speed_unit=ms`, { signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('weather ' + r.status);
      const w = cleanWeather(await r.json());
      if (!w) throw new Error('weather value');
      this.wx = { at: Date.now(), w };
      await this.ctx.storage.put('wx', this.wx);
    } catch (e) { console.warn(String(e)); }
  }
}

const TICK = 200, REPORT = 15e3, DEAD = 90e3, JOIN = 30e3; // 30초 안에 입장하지 않으면 끊는다
export class Block extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.who = new Map(); // 소켓 -> 상태. 잠들었다 깨면 소켓에 붙여 둔 값으로 되살린다
    this.rooms = new Map(); // 거리 이름 -> 소켓 모음
    for (const ws of ctx.getWebSockets()) { const a = ws.deserializeAttachment(); if (a) this.enter(ws, a); }
    this.plays = new Map(); // 거리 이름 -> 이번 묶음에 실을 놀이
    this.stars = new Map(); // 거리 이름 -> {d: 그 도시의 날, c: 소원 별의 색 번호}. 누가 빌었는지는 남기지 않는다
    ctx.blockConcurrencyWhile(async () => { for (const [k, v] of await ctx.storage.list({ prefix: 'stars:' })) this.stars.set(k.slice(6), v); });
    this.dirty = new Set(); this.timer = null; this.rep = null; this.msgs = 0; this.since = Date.now(); this.gone = new Set();
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('p', 'q'));
  }
  enter(ws, a) { this.who.set(ws, a); if (!this.rooms.has(a.room)) this.rooms.set(a.room, new Set()); this.rooms.get(a.room).add(ws); }

  async fetch(req) {
    const room = new URL(req.url).searchParams.get('n'), ip = req.headers.get('cf-connecting-ip') || 'local', now = Date.now();
    this.sweep(now);
    const here = this.rooms.get(room);
    if (here?.size >= LIMIT.street) { this.report(300); return json({ error: 'full' }, 409); }
    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server);
    const a = { id: crypto.randomUUID().slice(0, 8), room, ip, t: now };
    server.serializeAttachment(a); this.enter(server, a);
    if (!this.armed) { this.armed = true; if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(now + REPORT); }
    return new Response(null, { status: 101, webSocket: client });
  }

  // 15초마다 끊긴 사람을 정리하고 인원과 사용량을 알린다. 아무도 없으면 멈춘다.
  async alarm() {
    this.sweep(Date.now());
    await this.report(0);
    this.armed = this.who.size > 0;
    if (this.armed) await this.ctx.storage.setAlarm(Date.now() + REPORT);
  }
  sweep(now) {
    for (const [ws, a] of this.who) if (a.l ? now - Math.max(+(this.ctx.getWebSocketAutoResponseTimestamp(ws) || 0), a.t) > DEAD : now - a.t > JOIN) { this.leave(ws); try { ws.close(1001, 'idle'); } catch {} }
  }
  async report(wait = 1500) {
    if (wait) { this.rep ??= setTimeout(() => { this.rep = null; this.report(0); }, wait); return; }
    const names = new Set([...this.rooms.keys(), ...this.gone]);
    if (!names.size) return;
    const now = Date.now(), city = [...names][0].split(':')[0], secs = (now - this.since) / 1000, msgs = this.msgs;
    this.since = now; this.msgs = 0; this.gone.clear();
    try {
      const ips = new Map(); for (const a of this.who.values()) ips.set(a.ip, (ips.get(a.ip) || 0) + 1);
      const r = await lobby(this.env).report(city, Math.floor([...names][0].split(':')[1] / LIMIT.streets), [...names].map(k => [+k.split(':')[1], this.rooms.get(k)?.size || 0]), [...ips], secs, msgs);
      if (r.stop) { for (const ws of [...this.who.keys()]) { this.leave(ws); try { ws.close(4000, 'budget'); } catch {} } return; }
      for (const k of this.rooms.keys()) this.cast(k, { t: 'n', c: r.city, w: r.all });
    } catch (e) { this.msgs += msgs; this.since = now - secs * 1000; console.warn(String(e)); }
  }

  sky(room, now) { const d = cityDay(room.split(':')[0], now), s = this.stars.get(room); return s?.d === d ? s : { d, c: [] }; }
  say(room, e) { if (!this.plays.has(room)) this.plays.set(room, []); this.plays.get(room).push(e); this.timer ??= setTimeout(() => this.flush(), TICK); }
  cast(room, o, except) { const s = JSON.stringify(o); for (const ws of this.rooms.get(room) || []) if (ws !== except && this.who.get(ws).l) try { ws.send(s); } catch {} }

  webSocketMessage(ws, raw) {
    this.msgs++;
    const now = Date.now(), a = this.who.get(ws);
    if (!a) return;
    if (now - (a.mt || 0) > 1000) { a.mt = now; a.mn = 0; }
    if (++a.mn > LIMIT.rate) { if (a.mn > LIMIT.rate * 5) { this.leave(ws); ws.close(1008, 'rate'); } return; }
    if (typeof raw !== 'string' || raw.length > LIMIT.bytes) { this.leave(ws); ws.close(1009, 'size'); return; }
    let d; try { d = JSON.parse(raw); } catch { return; }
    if (!d || typeof d !== 'object') return;
    const city = a.room.split(':')[0];
    if (d.t === 'j') {
      const l = cleanLook(d.l), p = cleanPos(city, d.x, d.y, d.h);
      if (!l || !p) return;
      Object.assign(a, { n: cleanNick(d.n), l, p, t: now }); ws.serializeAttachment(a);
      const o = [], g = []; for (const w of this.rooms.get(a.room)) { const b = this.who.get(w); if (w !== ws && b.l) { o.push([b.id, b.n, b.l, ...b.p]); if (b.g) g.push(b.id); } }
      ws.send(JSON.stringify({ t: 'w', id: a.id, n: a.n, now, k: typeof d.k === 'number' ? d.k : 0, p: o, g, z: this.sky(a.room, now).c }));
      this.cast(a.room, { t: 'a', p: [a.id, a.n, a.l, ...a.p] }, ws);
      this.report();
    } else if (!a.l) return;
    else if (d.t === 'm') {
      const p = cleanPos(city, d.x, d.y, d.h);
      if (!p) return;
      a.p = p; a.t = now; this.dirty.add(ws);
      this.timer ??= setTimeout(() => this.flush(), TICK);
    } else if (d.t === 'f' && canFire(city, now) && now - (a.f || 0) >= LIMIT.fireMs) {
      a.f = a.t = now;
      this.cast(a.room, { t: 'f', id: a.id }, ws);
    } else if (d.t === 'e' && cleanPlay(d.k) !== null && now - (a.e || 0) >= LIMIT.playMs) {
      a.e = a.t = now;
      this.say(a.room, [a.id, d.k]);
    } else if (d.t === 'e' && d.k === WISH && cleanLight(d.c) !== null && now - (a.z || 0) >= LIMIT.wishMs) {
      a.z = now; a.g = 0; a.t = now; ws.serializeAttachment(a);
      this.say(a.room, [a.id, WISH, d.c]);
      const s = this.sky(a.room, now);
      if (s.c.length < STARS) { s.c.push(d.c); this.stars.set(a.room, s); this.ctx.storage.put('stars:' + a.room, s); }
    } else if (d.t === 'g' && (d.v === 0 ? a.g : d.v === 1 && !a.g && now - (a.z || 0) >= LIMIT.wishMs && now - (a.gt || 0) >= LIMIT.glowMs)) {
      a.g = d.v; a.t = now; if (d.v) a.gt = now; ws.serializeAttachment(a);
      this.say(a.room, [a.id, d.v ? GLOW : DIM]);
    }
  }
  flush() {
    this.timer = null;
    const by = new Map();
    for (const w of this.dirty) { const b = this.who.get(w); if (!b) continue; if (!by.has(b.room)) by.set(b.room, []); by.get(b.room).push([b.id, ...b.p]); try { w.serializeAttachment(b); } catch {} }
    this.dirty.clear();
    const plays = this.plays; this.plays = new Map();
    for (const k of new Set([...by.keys(), ...plays.keys()])) this.cast(k, { t: 's', p: by.get(k) || [], e: plays.get(k) });
  }

  leave(ws) {
    const a = this.who.get(ws);
    if (!a) return;
    this.who.delete(ws); this.dirty.delete(ws);
    const r = this.rooms.get(a.room); r.delete(ws);
    if (!r.size) { this.rooms.delete(a.room); this.gone.add(a.room); }
    if (a.l) this.cast(a.room, { t: 'l', id: a.id });
    this.report();
  }
  webSocketClose(ws) { this.leave(ws); try { ws.close(); } catch {} }
  webSocketError(ws) { this.leave(ws); }
}
