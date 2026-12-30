/* 기다리며 놀기: 손 흔들기, 춤추기, 불꽃 막대, 눈 뭉치(여름 도시에서는 물풍선).
   사람(나, 다른 사람, 행인)은 모두 {o: 모델, p: [x, y]}로 다룬다. 서버에는 놀이 번호만 보낸다.
   이 파일을 못 받아도 거리와 카운트다운은 그대로 돈다. */
const DUR = [2.6, 6, 18, .8, .5], WAVE = 0, DANCE = 1, SPARKLER = 2, BALL = 3, HIT = 4;
const COOL = 1500, TOSS = .3, NEAR = 9;

export default function createPlay({ T, S, dot, calm, small, me, mobs, others, send, snd }) {
  const g = new T.Group(), acts = new Map(), balls = [], later = [];
  S.add(g);

  /* 불티와 눈가루. 다 쓴 자리는 다시 쓴다 */
  const pool = (n, size, color, blending, fall) => {
    const p = new Float32Array(n * 3).fill(-999), v = new Float32Array(n * 3), life = new Float32Array(n), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(p, 3));
    const o = new T.Points(geo, new T.PointsMaterial({ size, map: dot, color, transparent: true, depthWrite: false, blending }));
    o.frustumCulled = false; o.visible = false; g.add(o);
    let at = 0;
    return {
      tint(c) { o.material.color.setHex(c); },
      add(q, speed, secs) {
        const a = Math.random() * 6.283, u = Math.random() * 2 - 1, s = Math.sqrt(1 - u * u) * speed, i = at;
        at = (at + 1) % n; life[i] = secs * (.5 + Math.random() * .5);
        p.set([q.x, q.y, q.z], i * 3); v.set([Math.cos(a) * s, u * speed, Math.sin(a) * s], i * 3);
      },
      step(dt) {
        let on = false;
        for (let i = 0; i < n; i++) {
          if (life[i] <= 0) continue;
          on = true; life[i] -= dt; const j = i * 3;
          if (life[i] <= 0) { p[j + 1] = -999; continue; }
          v[j + 1] -= fall * dt; for (let k = 0; k < 3; k++) p[j + k] += v[j + k] * dt;
        }
        if (on || o.visible) geo.attributes.position.needsUpdate = true;
        o.visible = on;
      },
    };
  };
  const sparks = pool(small ? 260 : 500, .075, 0xffd98a, T.AdditiveBlending, 2.5), flakes = pool(240, .13, 0xffffff, T.NormalBlending, 6);
  const ballG = new T.SphereGeometry(.085, 10, 8), ballM = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x556070 });
  const rodG = new T.CylinderGeometry(.007, .007, .5, 5).translate(0, -.72, 0), rodM = new T.MeshLambertMaterial({ color: 0x8b8f98 });
  const glowM = new T.SpriteMaterial({ map: dot, color: 0xffe2a0, transparent: true, depthWrite: false, blending: T.AdditiveBlending });

  const here = a => a.o?.parent && a.o.visible, dist = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]);
  const stop = (a, s) => {
    acts.delete(a);
    if (s.rod) g.remove(s.rod, s.glow);
    const u = a.o?.userData; if (!u) return;
    u.A[0].rotation.z = -.14; u.A[1].rotation.z = .14; u.hd.rotation.x = 0; a.o.rotation.z = 0;
  };
  function start(a, k, to = null) {
    if (!here(a) || !(k in DUR)) return;
    const old = acts.get(a);
    if (old) { if (k === HIT) return; stop(a, old); }
    const s = { k, t: 0, to };
    if (k === SPARKLER) { s.rod = new T.Mesh(rodG, rodM); s.rod.matrixAutoUpdate = false; s.glow = new T.Sprite(glowM); s.glow.scale.setScalar(.34); g.add(s.rod, s.glow); }
    acts.set(a, s);
  }

  const tip = new T.Vector3();
  function throwBall(a, to) {
    const o = new T.Mesh(ballG, ballM), from = a.o.localToWorld(new T.Vector3(.2, 1.65, .25)), r = a.o.rotation.y;
    const end = to && here(to) ? null : new T.Vector3(from.x + Math.sin(r) * 13, .05, from.z + Math.cos(r) * 13);
    const d = end ? 13 : dist(a, to);
    o.position.copy(from); g.add(o); balls.push({ o, from, to: end ? null : to, end: end || new T.Vector3(), t: 0, d: .25 + d / 15, up: .25 + d * .07, by: a });
  }
  const chest = (v, a) => v.set(a.p[0], 1.35, -a.p[1]);

  /* 행인은 내가 한 놀이를 따라 하거나 받아 준다 */
  const crowd = n => mobs().filter(m => here(m) && !acts.has(m) && dist(m, me) < NEAR).sort((a, b) => dist(a, me) - dist(b, me)).slice(0, n);
  const answer = (m, k, wait) => { m.go = false; m.w = wait + DUR[k] + .5; m.h = Math.atan2(me.p[0] - m.p[0], me.p[1] - m.p[1]); later.push({ t: wait, f: () => start(m, k, k === BALL ? me : null) }); };

  /* 눈 뭉치는 화면 앞쪽 16m 안에서 가장 겨누기 쉬운 사람에게 날아간다 */
  function aim() {
    let best = null, low = 1e9;
    for (const a of [...others.values(), ...mobs()]) {
      const d = dist(a, me); if (!here(a) || d < 1 || d > 16) continue;
      let w = Math.abs(Math.atan2(a.p[0] - me.p[0], a.p[1] - me.p[1]) - me.yaw) % 6.2832; if (w > Math.PI) w = 6.2832 - w;
      if (w < .75 && d + w * 12 < low) { low = d + w * 12; best = a; }
    }
    return best;
  }
  let ready = 0, wet = false;
  function mine(k) {
    const t = performance.now(); if (t < ready) return false;
    ready = t + COOL;
    let to = null, id;
    if (k === BALL) {
      to = aim(); me.head = to ? Math.atan2(to.p[0] - me.p[0], to.p[1] - me.p[1]) : me.yaw;
      for (const [i, o] of others) if (o === to) id = i;
    }
    start(me, k, to); send(k, id); if (k === WAVE) snd()?.wave(); if (k === DANCE) snd()?.dance(); if (k === BALL) snd()?.toss();
    if (k === BALL) acts.get(me).h = me.head;
    if (k !== BALL) crowd([3, 4, 2][k]).forEach((m, i) => answer(m, k, .4 + i * .35 + Math.random() * .3));
    return true;
  }

  function step(dt) {
    for (let i = later.length; i--;) if ((later[i].t -= dt) <= 0) later.splice(i, 1)[0].f();
    for (const [a, s] of acts) {
      s.t += dt;
      if (!a.o?.parent || s.t > DUR[s.k] || (s.k === DANCE && a.v > 1)) { stop(a, s); continue; }
      const { A, L, hd } = a.o.userData, t = s.t, e = Math.min(1, t / .2, (DUR[s.k] - t) / .25), mix = (r, x) => { r.x += (x - r.x) * e; };
      if (s.k === WAVE) { mix(A[1].rotation, -2.85); A[1].rotation.z = .14 + (.12 + Math.sin(t * 10) * .38) * e; }
      else if (s.k === DANCE) {
        const w = Math.sin(t * 6.5);
        mix(A[0].rotation, -1.7 - w * 1.05); mix(A[1].rotation, -1.7 + w * 1.05); A[0].rotation.z = -.14 - .35 * e; A[1].rotation.z = .14 + .35 * e;
        L[0].rotation.x = -Math.max(0, w) * .6 * e; L[1].rotation.x = -Math.max(0, -w) * .6 * e;
        a.o.rotation.z = w * .07 * e; hd.rotation.z = w * .13 * e; if (!calm) a.o.position.y = Math.abs(w) * .07 * e;
      } else if (s.k === SPARKLER) {
        mix(A[1].rotation, -2 + Math.sin(t * 2.6) * .22); A[1].rotation.z = .14 + (.2 + Math.sin(t * 1.9) * .3) * e;
        s.rod.visible = s.glow.visible = a.o.visible && dist(a, me) < (small ? 18 : 30); // 멀면 보이지 않으니 그리지 않는다
        if (s.rod.visible) {
          a.o.updateWorldMatrix(true, false); A[1].updateWorldMatrix(false, false); s.rod.matrix.copy(A[1].matrixWorld);
          s.glow.position.copy(tip.set(0, -.97, 0).applyMatrix4(A[1].matrixWorld));
          s.n = (s.n || 0) + dt * (calm ? 12 : small ? 40 : 70); while (s.n > 1) { s.n--; sparks.add(tip, 1.3, .38); }
        }
      } else if (s.k === BALL) {
        if (s.h !== undefined) a.o.rotation.y = Math.PI - s.h; // 걷고 있어도 던지는 쪽을 본다
        const u = t / TOSS; mix(A[1].rotation, u < 1 ? -3 * Math.min(1, u * 1.6) : -3 + Math.min(1, (t - TOSS) / .2) * 2.3);
        if (u >= 1 && !s.out) { s.out = 1; throwBall(a, s.to); }
      } else hd.rotation.x = -.35 * e;
    }
    for (let i = balls.length; i--;) {
      const b = balls[i], u = Math.min(1, (b.t += dt) / b.d);
      if (b.to && here(b.to)) chest(b.end, b.to);
      b.o.position.lerpVectors(b.from, b.end, u); b.o.position.y += Math.sin(u * Math.PI) * b.up;
      if (u < 1) continue;
      for (let k = 0; k < 26; k++) flakes.add(b.end, 1.7, .7);
      snd()?.splat(Math.hypot(b.end.x - me.p[0], b.end.z + me.p[1]), wet);
      g.remove(b.o); balls.splice(i, 1);
      if (!b.to || !here(b.to)) continue;
      start(b.to, HIT);
      if (b.by === me && mobs().includes(b.to)) answer(b.to, BALL, .8 + Math.random() * .6);
    }
    snd()?.sizzle(acts.get(me)?.k === SPARKLER);
    sparks.step(dt); flakes.step(dt);
  }
  /* 여름 도시: 눈 뭉치 대신 물풍선 */
  const warm = h => { wet = h; ballM.color.setHex(h ? 0x3aa8ff : 0xffffff); ballM.emissive.setHex(h ? 0x123a66 : 0x556070); flakes.tint(h ? 0x9fdcff : 0xffffff); };
  return { g, warm, mine, start, step, cool: COOL, state: () => ({ acts: [...acts].map(([a, s]) => [a === me ? 'me' : mobs().includes(a) ? 'npc' : 'other', s.k]), balls: balls.length }) };
}
