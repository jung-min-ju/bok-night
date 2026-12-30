/* 복주머니 모으기 (specs/tech/0004-luck.md): 거리에 놓인 복주머니를 이어 달리며 모으고, 0시 불꽃놀이의 피날레에 내 머리 위에서 터뜨린다.
   서버와는 아무것도 주고받지 않는다. 모은 수는 이 기기에만 저장한다. 못 받아도 나머지는 그대로 돈다. */
const TRAILS = 3, EACH = 5, GOLD = TRAILS * EACH, SLOTS = GOLD + 1; // 다섯 개씩 세 줄, 마지막 칸은 황금 복주머니
const COMBO = 3.5, MOST = 5, PULL = 2.4, FAR = 50, GOLD_FOR = 30, BURST = 21, ROUND = 100, KEY = 'newyear-luck';

/* 분마다 같은 난수: 같은 도시에 있는 모두에게 황금 복주머니가 같은 자리에 나온다 */
const seeded = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export default function createLuck({ T, S, dot, calm, small, me, free, start, now, city, off, snd, note, buzz, el }) {
  const g = new T.Group(), v = new T.Vector3(), q = new T.Object3D(), color = new T.Color();
  S.add(g);

  /* 저장: 모은 복, 황금 복주머니를 주운 도시 */
  const my = { n: 0, c: [] };
  /* 다른 탭에서 모은 것을 덮어쓰지 않게, 줍기 전에도 다시 읽는다 */
  const load = () => { try { const o = JSON.parse(localStorage.getItem(KEY)); if (Number.isSafeInteger(o?.n)) my.n = Math.max(my.n, o.n); if (Array.isArray(o?.c)) my.c = [...new Set([...my.c, ...o.c.filter(e => typeof e === 'string')])].slice(0, 8); } catch {} };
  load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(my)); } catch {} };

  /* 모양: 한복에 다는 주머니. 밝기를 미리 칠해 조명 계산 없이 그린다 */
  const bake = geo => { const n = geo.attributes.normal, a = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) a.fill(.6 + .4 * Math.max(0, n.getX(i) * .35 + n.getY(i) * .7 + n.getZ(i) * .6), i * 3, i * 3 + 3); geo.setAttribute('color', new T.BufferAttribute(a, 3)); return geo; };
  const lathe = p => bake(new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(r, y)), small ? 10 : 14));
  const paint = c => new T.MeshBasicMaterial({ color: c, vertexColors: true, side: T.DoubleSide });
  const many = (geo, m) => { const o = new T.InstancedMesh(geo, m, SLOTS); o.frustumCulled = false; g.add(o); return o; };
  const bag = many(lathe([[0, -.26], [.17, -.25], [.27, -.13], [.27, 0], [.19, .12], [.09, .19], [.15, .27], [.19, .33]]), paint(0xffffff));
  const cord = many(lathe([[.1, .155], [.125, .18], [.125, .2], [.1, .225]]), paint(0xffd66b));
  const HUE = [0xe0526e, 0x3fae93, 0x4a68c9, 0x9a5bc0, 0xf08a4b];
  for (let i = 0; i < SLOTS; i++) bag.setColorAt(i, color.set(i === GOLD ? 0xffc83d : HUE[i % EACH]));
  const points = (n, size, c) => { const p = new Float32Array(n * 3).fill(-999), geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(p, 3)); const o = new T.Points(geo, new T.PointsMaterial({ size, map: dot, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.frustumCulled = false; g.add(o); return { o, p, dirty() { geo.attributes.position.needsUpdate = true; } }; };
  const halo = points(SLOTS, 1.5, 0x8a6a30);
  const beam = new T.Mesh(new T.CylinderGeometry(.28, .5, 26, 10, 1, true).translate(0, 13, 0), new T.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: .26, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }));
  beam.visible = false; g.add(beam);

  /* 반짝이 */
  const N = small ? 220 : 360, spark = points(N, .13, 0xffd98a), sv = new Float32Array(N * 3), life = new Float32Array(N);
  let at = 0;
  spark.o.visible = false;
  const puff = (x, y, z, vx, vy, vz, secs) => { const i = at; at = (at + 1) % N; life[i] = secs; spark.p.set([x, y, z], i * 3); sv.set([vx, vy, vz], i * 3); };
  const pop = (x, y, z, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = .8 + Math.random() * 1.6; puff(x, y, z, Math.cos(a) * s, .6 + Math.random() * 2, Math.sin(a) * s, .35 + Math.random() * .35); } };
  function sparks(dt) {
    let on = false;
    for (let i = 0; i < N; i++) {
      if (life[i] <= 0) continue;
      on = true; const j = i * 3;
      if ((life[i] -= dt) <= 0) { spark.p[j + 1] = -999; continue; }
      sv[j + 1] -= 4 * dt; for (let k = 0; k < 3; k++) spark.p[j + k] += sv[j + k] * dt;
    }
    if (on || spark.o.visible) spark.dirty();
    spark.o.visible = on;
  }

  /* 놓을 자리: 지금 서 있는 곳에서 막히지 않고 이어지는 줄만 쓴다 */
  const clear = (x0, y0, x1, y1, skip = 0) => { const d = Math.hypot(x1 - x0, y1 - y0), n = Math.ceil(d / .6); for (let i = 1 + Math.ceil(skip / .6); i <= n; i++) if (!free(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)) return false; return true; };
  const slots = Array.from({ length: SLOTS }, () => null); // {x, y, t: 끌려오는 시간}
  const trail = k => slots.slice(k * EACH, k * EACH + EACH);
  let misses = 0, first = true, look = 0;
  function lay(k) {
    /* 첫 줄은 앞쪽에, 내 캐릭터에 가리지 않게 조금 비켜 놓는다 */
    const wide = misses > 60, a = first && misses < 160 ? me.yaw + (Math.random() < .5 ? -1 : 1) * (.25 + Math.random() * (wide ? .8 : .3)) : Math.random() * 6.283, d = first ? 3.5 + Math.random() * 2 : wide ? 3.3 + Math.random() * 12 : 8 + Math.random() * 14;
    let x = me.p[0] + Math.sin(a) * d, y = me.p[1] + Math.cos(a) * d, h = first ? a : Math.random() * 6.283;
    const gap = wide ? 2.2 : 3.2, bend = (Math.random() - .5) * .5, l = [{ x, y, t: 0 }];
    misses++;
    if (!free(x, y, .8) || slots.some((s, i) => s && i !== GOLD && Math.hypot(s.x - x, s.y - y) < 5) || !clear(...me.p, x, y)) return;
    while (l.length < EACH) { h += bend; const X = x + Math.sin(h) * gap, Y = y + Math.cos(h) * gap; if (Math.hypot(X - me.p[0], Y - me.p[1]) < 3.2 || !free(X, Y, .8) || !clear(x, y, X, Y)) return; x = X; y = Y; l.push({ x, y, t: 0 }); }
    l.forEach((s, i) => (slots[k * EACH + i] = s)); misses = 0; first = false;
  }

  /* 황금 복주머니: 매분 0초부터 30초 동안. 시작 자리에서 곧게 걸어갈 수 있는 곳에만 나온다.
     시작 자리는 자세한 거리를 받기 전에 정한 것이라 모두에게 같다 */
  let minute = -1, taken = '';
  function gold(t) {
    const m = Math.floor(t / 60e3), key = city().id + m, left = GOLD_FOR - (t / 1000 - m * 60);
    if (left <= 0 || taken === key) { if (slots[GOLD] && !slots[GOLD].t) slots[GOLD] = null; return; }
    if (minute === m) return;
    minute = m; slots[GOLD] = null;
    const home = start();
    const r = seeded(m * 31 + Math.round(city().lo * 100));
    for (let i = 0; i < 80; i++) {
      const a = r() * 6.283, d = 8 + r() * 26, x = home[0] + Math.sin(a) * d, y = home[1] + Math.cos(a) * d;
      if (!free(x, y, .8) || !clear(...home, x, y, 3)) continue;
      slots[GOLD] = { x, y, t: 0 }; if (Math.hypot(x - me.p[0], y - me.p[1]) < 70) snd()?.luck('gold');
      return;
    }
  }

  /* 숫자 칸 */
  const num = el.querySelector('b'), times = el.querySelector('.x'), cities = el.querySelector('small'), arrow = el.querySelector('.to'), bar = el.querySelector('i');
  let combo = 0, comboAt = -1e9, clock = 0, run = null, turned = null;
  const show = () => { num.textContent = my.n.toLocaleString(); times.textContent = combo > 1 ? '×' + combo : ''; cities.textContent = my.c.length ? `도시 ${my.c.length}/8` : ''; };
  function pick(i) {
    const s = slots[i], big = i === GOLD;
    slots[i] = null;
    combo = clock - comboAt < COMBO ? Math.min(MOST, combo + 1) : 1; comboAt = clock;
    load();
    if (!my.n) note('모은 복은 0시 불꽃놀이 때 내 머리 위에서 터져요');
    my.n += big ? 10 : combo;
    if (big) { const id = city().id; taken = id + minute; if (!my.c.includes(id)) my.c.push(id); }
    save(); show();
    pop(me.p[0], 1.3, -me.p[1], big ? 50 : 9 + combo * 2); snd()?.luck(big ? 'got' : combo); buzz(big ? 30 : 8);
    run?.cancel(); run = bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: COMBO * 1000, fill: 'forwards' });
    if (!calm) num.animate([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 220 });
  }

  /* 모은 만큼 금빛 반짝이가 머리 위로 솟는다. 국기, 2027, HAPPY NEW YEAR를 가리지 않게 피날레가 시작하는 21초에, 불꽃놀이가 되풀이될 때마다 한 번 */
  let before = null, left = 0, owed = 0;
  function midnight(dt, past) {
    const round = Math.floor((past - BURST) / ROUND);
    if (before !== null && round === before + 1 && round >= 0 && round < 3 && my.n) left = Math.min(calm ? 40 : small ? 160 : 300, 30 + my.n);
    before = round;
    if (left <= 0) return;
    owed += dt * (calm ? 20 : 110);
    while (owed >= 1 && left > 0) { owed--; left--; const a = Math.random() * 6.283, s = .3 + Math.random() * 1.3; puff(me.p[0], 2.2, -me.p[1], Math.cos(a) * s, 4 + Math.random() * 2.5, Math.sin(a) * s, 1 + Math.random() * .8); }
  }

  function step(dt, sec) {
    clock += dt;
    const t = now(), hide = off();
    midnight(dt, (t - city().at) / 1000); sparks(dt);
    bag.visible = cord.visible = halo.o.visible = !hide;
    if (el.hidden !== (hide || !my.n)) el.hidden = hide || !my.n;
    if (hide) { beam.visible = false; return; }
    if (combo && clock - comboAt >= COMBO) { combo = 0; show(); }
    gold(t);
    { const i = look = (look + 1) % SLOTS, s = slots[i]; if (s && !s.t && !free(s.x, s.y, .6)) { slots[i] = null; if (i === GOLD) minute = -1; } } // 뒤늦게 놓인 가게나 울타리에 덮인 것은 빼고, 황금은 다시 고른다
    for (let k = 0; k < TRAILS; k++) { const l = trail(k).filter(Boolean); if (l.length && l.every(s => Math.hypot(s.x - me.p[0], s.y - me.p[1]) > FAR)) for (let i = 0; i < EACH; i++) slots[k * EACH + i] = null; else if (!l.length) { for (let i = 0; i < 4 && !slots[k * EACH]; i++) lay(k); break; } }
    for (let i = 0; i < SLOTS; i++) {
      const s = slots[i], j = i * 3;
      let size = 0;
      if (s) {
        const d = Math.hypot(s.x - me.p[0], s.y - me.p[1]);
        if (s.t || d < PULL) s.t += dt;
        const u = Math.min(1, s.t / .2), y = .95 + (calm ? 0 : Math.sin(sec * 2.4 + i) * .09);
        if (u >= 1) pick(i);
        else { size = (i === GOLD ? 1.7 : 1) * (1 - u * .5); v.set(s.x + (me.p[0] - s.x) * u, y + (1.3 - y) * u, -(s.y + (me.p[1] - s.y) * u)); }
      }
      if (size) { q.position.copy(v); q.rotation.y = calm ? .5 : sec * 1.5 + i; halo.p.set([v.x, v.y, v.z], j); } else { q.position.set(0, -99, 0); halo.p[j + 1] = -999; }
      q.scale.setScalar(size || .001); q.updateMatrix(); bag.setMatrixAt(i, q.matrix); cord.setMatrixAt(i, q.matrix);
    }
    bag.instanceMatrix.needsUpdate = cord.instanceMatrix.needsUpdate = true; halo.dirty();
    const s = slots[GOLD]; beam.visible = !!s; arrow.toggleAttribute('hidden', !s);
    if (s) { beam.position.set(s.x, 0, -s.y); const a = Math.round((Math.atan2(s.x - me.p[0], s.y - me.p[1]) - me.yaw) * 20) / 20; if (a !== turned) { turned = a; arrow.style.transform = `rotate(${a}rad)`; } }
  }
  /* 도시에 들어올 때: 새로 놓는다 */
  function enter() { slots.fill(null); misses = 0; first = true; minute = -1; before = null; left = 0; }
  show(); enter();
  return { g, step, enter, my, slots, GOLD, get combo() { return combo; }, get left() { return left; } };
}
