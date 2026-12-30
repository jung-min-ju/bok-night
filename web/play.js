/* 기다리며 놀기: 손 흔들기, 춤추기, 불꽃 막대. 소원(wish.js)을 쓰고 빌 때의 몸짓도 여기서 한다.
   사람(나, 다른 사람, 행인)은 모두 {o: 모델, p: [x, y]}로 다룬다. 서버에는 놀이 번호만 보낸다.
   이 파일을 못 받아도 거리와 카운트다운은 그대로 돈다. */
const WAVE = 0, DANCE = 1, SPARKLER = 2, PRAY = 5, WRITE = 6, DUR = { [WAVE]: 2.6, [DANCE]: 6, [SPARKLER]: 18, [PRAY]: 3.9, [WRITE]: 180 };
const COOL = 1500, NEAR = 9;

export default function createPlay({ T, S, dot, calm, small, me, mobs, others, send, snd }) {
  const g = new T.Group(), acts = new Map(), later = [];
  S.add(g);

  /* 불티. 다 쓴 자리는 다시 쓴다 */
  const pool = (n, size, color, blending, fall) => {
    const p = new Float32Array(n * 3).fill(-999), v = new Float32Array(n * 3), life = new Float32Array(n), geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(p, 3));
    const o = new T.Points(geo, new T.PointsMaterial({ size, map: dot, color, transparent: true, depthWrite: false, blending }));
    o.frustumCulled = false; o.visible = false; g.add(o);
    let at = 0;
    return {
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
  const sparks = pool(small ? 260 : 500, .075, 0xffd98a, T.AdditiveBlending, 2.5);
  const rodG = new T.CylinderGeometry(.007, .007, .5, 5).translate(0, -.72, 0), rodM = new T.MeshLambertMaterial({ color: 0x8b8f98 });
  const glowM = new T.SpriteMaterial({ map: dot, color: 0xffe2a0, transparent: true, depthWrite: false, blending: T.AdditiveBlending });

  const here = a => a.o?.parent && a.o.visible, dist = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1]);
  const stop = (a, s) => {
    acts.delete(a);
    if (s.rod) g.remove(s.rod, s.glow);
    const u = a.o?.userData; if (!u) return;
    u.A[0].rotation.z = -.14; u.A[1].rotation.z = .14; u.hd.rotation.x = 0; a.o.rotation.z = 0;
  };
  const spun = (a, to) => { let d = (to - a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; return d; };
  function start(a, k) {
    if (!here(a) || !(k in DUR)) return;
    const old = acts.get(a);
    if (old) { if (old.k === PRAY && k !== PRAY) return; stop(a, old); }
    const s = { k, t: 0, r: a.o.rotation.y };
    if (k === SPARKLER) { s.rod = new T.Mesh(rodG, rodM); s.rod.matrixAutoUpdate = false; s.glow = new T.Sprite(glowM); s.glow.scale.setScalar(.34); g.add(s.rod, s.glow); }
    acts.set(a, s);
  }

  const tip = new T.Vector3();
  /* 행인은 내가 한 놀이를 따라 하거나 받아 준다 */
  const crowd = n => mobs().filter(m => here(m) && !acts.has(m) && dist(m, me) < NEAR).sort((a, b) => dist(a, me) - dist(b, me)).slice(0, n);
  const answer = (m, k, wait) => { m.go = false; m.w = wait + DUR[k] + .5; m.h = Math.atan2(me.p[0] - m.p[0], me.p[1] - m.p[1]); later.push({ t: wait, f: () => start(m, k) }); };

  let ready = 0;
  function mine(k) {
    const t = performance.now(); if (t < ready) return false;
    ready = t + COOL;
    start(me, k); send(k); if (k === WAVE) snd()?.wave(); if (k === DANCE) snd()?.dance();
    crowd([3, 4, 2][k]).forEach((m, i) => answer(m, k, .4 + i * .35 + Math.random() * .3));
    return true;
  }

  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  const mix2 = (A, x, z, w) => { for (const i of [0, 1]) { A[i].rotation.x += (x - A[i].rotation.x) * w; A[i].rotation.z += ((i ? -z : z) - A[i].rotation.z) * w; } };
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
      } else if (s.k === WRITE) { // 두 손을 모으고 고개를 살짝 숙인다. 걸으면 손을 푼다
        const w = e * (a.v > .6 ? 0 : 1); mix2(A, -1.78, .47, w); hd.rotation.x = .2 * w;
      } else if (s.k === PRAY) {
        /* 살짝 떠올라 한 바퀴 돌며 팔을 펼쳤다가, 두 손을 모아 빛을 하늘로 올린다 */
        const up = ease(t / .7) * (1 - ease((t - 2.9) / .8)), wide = ease(t / .6) * (1 - ease((t - 1.7) / .5)), join = Math.max(1 - ease(t / .45), ease((t - 1.8) / .5)) * (1 - ease((t - 3.4) / .5)), high = ease((t - 2.3) / .5);
        a.o.position.y += (calm ? .12 : .42) * up; for (const l of L) l.rotation.x *= 1 - up; L[0].rotation.x -= .3 * up; L[1].rotation.x += .12 * up;
        A[0].rotation.x += (-.35 - A[0].rotation.x) * wide; A[1].rotation.x += (-.35 - A[1].rotation.x) * wide; A[0].rotation.z = -.14 - 1.05 * wide; A[1].rotation.z = .14 + 1.05 * wide;
        mix2(A, -1.78 - .95 * high, .47, join); hd.rotation.x = .2 * join * (1 - high) - .42 * high * (1 - ease((t - 3.3) / .6));
        if (!calm) { const to = Math.PI - (a.head ?? a.h ?? 0); a.o.rotation.y = s.r + (spun(s.r, to) + 6.2832) * ease((t - .35) / 2.1); }
      }
    }
    snd()?.sizzle(acts.get(me)?.k === SPARKLER);
    sparks.step(dt);
  }
  const halt = (a, k) => { const s = acts.get(a); if (s?.k === k) stop(a, s); };
  /* 내 소원이 하늘에서 피면 가까운 행인이 손을 흔든다 */
  const cheer = () => crowd(3).forEach((m, i) => answer(m, WAVE, .3 + i * .3));
  return { g, mine, start, halt, cheer, step, cool: COOL, state: () => ({ acts: [...acts].map(([a, s]) => [a === me ? 'me' : mobs().includes(a) ? 'npc' : 'other', s.k]), }) };
}
