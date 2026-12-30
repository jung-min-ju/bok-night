// 소리: 녹음 파일 없이 브라우저가 그때그때 만든다. 버튼, 카운트다운, 0시 종, 불꽃, 놀이. 0시 음악만 미리 계산해 둔 파일을 튼다.
// 이 파일을 못 받아도 나머지는 그대로 돈다. 소리 끄기는 바람 소리와 같은 단추(newyear-mute)를 쓴다.
export default function createSound() {
  let ac = null, out, end, noise, crack, muted = false, last = 0, busy = [], fizz = null;
  try { muted = localStorage.getItem('newyear-mute') === '1'; } catch {}
  const make = () => {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} // 휴대폰의 무음 스위치를 따른다
    ac = new A(); out = ac.createGain(); out.gain.value = muted ? 0 : .8;
    const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; /* 음악과 효과음이 한꺼번에 커져도 찌그러지지 않게 */ end = ac.createDynamicsCompressor(); end.threshold.value = -6; end.knee.value = 0; end.ratio.value = 20; end.attack.value = .001; end.release.value = .12; out.connect(c).connect(end).connect(ac.destination);
    const buf = (s, f) => { const n = ac.sampleRate * s | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); f(d, n); return b; };
    noise = buf(2, (d, n) => { for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; });
    /* 자글자글: 짧은 터짐을 점점 드물게 흩뿌린다 */
    crack = buf(1.8, (d, n) => { for (let k = 0; k < 150; k++) { const at = Math.pow(Math.random(), 1.5) * (n - 900) | 0, a = .25 + Math.random() * .75, l = 60 + Math.random() * 420; for (let i = 0; i < l; i++) d[at + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / l * 5) * (1 - at / n); } });
  };
  const wake = () => { if (muted) return; if (!ac) make(); if (ac && ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); };
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { if (ac) (document.hidden ? ac.suspend() : muted ? Promise.resolve() : ac.resume()).catch(() => {}); });

  const on = () => ac && !muted && ac.state === 'running';
  /* 크기가 순식간에 커졌다가 사라지는 소리 길 */
  const env = (t, a, v, d, pan = 0) => { const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, v), t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); if (pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.8, Math.min(.8, pan)); g.connect(p).connect(out); } else g.connect(out); return g; };
  const tone = (f0, f1, t, a, v, d, type = 'sine', pan = 0) => { const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + a + d); o.connect(env(t, a, v, d, pan)); o.start(t); o.stop(t + a + d + .05); };
  const hiss = (kind, f0, f1, q, t, a, v, d, pan = 0, b = noise, rate = 1) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = b === noise; s.playbackRate.value = rate; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + a + d); s.connect(f).connect(env(t, a, v, d, pan)); s.start(t, b === noise ? Math.random() : 0); s.stop(t + a + d + .05); };
  const log = [], mark = k => { log.push(k); if (log.length > 60) log.shift(); };
  const play = (k, f) => { if (!on()) return; mark(k); f(ac.currentTime + .005); };

  /* 도시마다 깔리는 소리. sea 파도, hum 먼 거리의 웅웅거림, fall 분수. 그 위에 가끔 하나씩: 갈매기, 참새, 지나가는 차, 풍경, 먼 배 고동 */
  const PLACE = {
    sydney: { sea: .11, hum: .02, day: ['gull', 'gull', 'sparrow'], night: ['cricket', 'cricket', 'horn'] }, hongkong: { sea: .08, hum: .05, day: ['gull', 'horn', 'car'], night: ['horn', 'car'] },
    dubai: { fall: .035, sea: .03, hum: .04, day: ['sparrow', 'car'], night: ['cricket', 'car'] }, seoul: { hum: .055, day: ['sparrow', 'chime', 'car'], night: ['chime', 'car'] },
    taipei: { hum: .06, day: ['sparrow', 'car', 'car'], night: ['cricket', 'car'] }, paris: { hum: .05, day: ['sparrow', 'sparrow', 'car'], night: ['car'] },
    london: { hum: .055, day: ['sparrow', 'car'], night: ['car', 'horn'] }, newyork: { hum: .08, day: ['car', 'car', 'sparrow'], night: ['car', 'car'] } };
  let bed = null, here = '', nextAt = 0;
  const lay = () => { const g = ac.createGain(); g.gain.value = 0; g.connect(out); const line = (type, f, q, rate) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; s.playbackRate.value = rate; b.type = type; b.frequency.value = f; b.Q.value = q; v.gain.value = 0; s.connect(b).connect(v).connect(g); s.start(); return v; };
    const swell = (v, hz, deep) => { const m = ac.createGain(), o = ac.createOscillator(), k = ac.createGain(); m.gain.value = 1 - deep; o.frequency.value = hz; k.gain.value = deep; o.connect(k).connect(m.gain); o.start(); v.disconnect(); v.connect(m).connect(g); };
    bed = { g, sea: line('lowpass', 520, .3, .7), wash: line('bandpass', 1500, .5, 1), hum: line('lowpass', 150, .5, .5), fall: line('highpass', 1700, .3, 1) }; swell(bed.sea, .105, .55); swell(bed.wash, .073, .8); };
  const CALL = {
    gull: (t, pan) => { for (let i = 0, n = 2 + Math.random() * 3 | 0; i < n; i++) { const a = t + i * .34; tone(1150, 1500, a, .05, .018, .06, 'sawtooth', pan); tone(1500, 900, a + .1, .02, .022, .17, 'triangle', pan); } },
    sparrow: (t, pan) => { for (let i = 0, n = 3 + Math.random() * 4 | 0; i < n; i++) { const f = 3300 + Math.random() * 1300; tone(f, f * (Math.random() < .5 ? 1.25 : .8), t + i * (.11 + Math.random() * .05), .012, .014, .045, 'sine', pan); } },
    cricket: (t, pan) => { for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) tone(4300, 4280, t + k * .5 + i * .045, .008, .006, .022, 'sine', pan); },
    chime: (t, pan) => { for (let i = 0; i < 2 + Math.random() * 2; i++) { const f = [1568, 1760, 2093, 2349][Math.random() * 4 | 0], a = t + i * (.3 + Math.random() * .5); tone(f, f, a, .003, .022, 2.2, 'sine', pan); tone(f * 2.76, f * 2.76, a, .002, .008, .9, 'sine', pan); } },
    car: (t, pan) => { hiss('bandpass', 320, 210, .7, t, 1.6, .05, 2.4, pan); hiss('bandpass', 900, 600, .6, t + .5, 1.1, .016, 1.6, -pan); },
    horn: (t, pan) => { for (const f of [147, 185]) tone(f, f * .995, t, .35, .02, 1.7, 'triangle', pan * .5); } };

  const TUNE = 100, LOUD = .5; let tune = {};
  const hush = () => { if (!tune.src) return; const { src, g } = tune; tune.src = null; try { g.gain.setTargetAtTime(0, ac.currentTime, .08); src.stop(ac.currentTime + .5); } catch {} };

  const api = {
    /* 0.2초마다. day 0~1, low 불꽃놀이처럼 다른 소리가 주인공일 때, off 꾸미기 화면 */
    place(id, day, low, off) { if (!on()) return; if (!bed) lay(); const t = ac.currentTime, p = PLACE[id] || {}, to = (v, x, s = 1.2) => v.gain.setTargetAtTime(x, t, s); to(bed.g, off ? 0 : low ? .35 : 1, .8); if (id !== here) { here = id; nextAt = t + 2 + Math.random() * 3; mark('place-' + id); } to(bed.sea, p.sea || 0); to(bed.wash, (p.sea || 0) * .3); to(bed.hum, (p.hum || 0) * (day > .4 ? 2.6 : 2)); to(bed.fall, p.fall || 0);
      if (off || low || t < nextAt) return; nextAt = t + 5 + Math.random() * 9; const l = day > .3 ? p.day : p.night; if (!l) return; const k = l[Math.random() * l.length | 0]; mark(k); CALL[k](t + .05, Math.random() * 1.4 - .7); },
    /* 걸음마다 사뿐한 발소리 */
    step(run, wet) { if (!on()) return; const t = ac.currentTime, p = .9 + Math.random() * .2; hiss('lowpass', (wet ? 2300 : 1500) * p, 420, .7, t, .004, run ? .2 : .14, wet ? .13 : .08); tone(120 * p, 62, t, .004, run ? .08 : .055, .06); },
    /* 0시 음악: tools/music.py가 만든 100초를 0시에 맞춰 되풀이한다. p는 0시에서 지난 초. 그래서 늦게 온 사람도 같은 곳을 듣는다.
       못 받으면 음악만 없다. off: 꾸미기 화면 */
    music(id, p, off) {
      const want = p > -120 && p < 296 && !muted; if (tune.id !== id) { hush(); tune = { id }; }
      if (!want) { hush(); return; }
      if (!tune.raw) { tune.raw = fetch(`./music/${id}.mp3` + new URL(import.meta.url).search, { priority: 'low' }).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(e => console.warn('music', e)); }
      if (!on()) return; const me = tune;
      if (!me.buf) { if (!me.dec) me.dec = me.raw.then(b => b && ac.decodeAudioData(b)).then(b => { me.buf = b; }).catch(e => console.warn('music', e)); return; }
      if (p < -1) { hush(); return; } const t = ac.currentTime, zero = t - p;
      if (me.src && Math.abs(zero - me.zero) > .2) hush(); // 화면이 멈췄거나 시계가 바뀌었다
      if (!me.src) { mark('music-' + id); const s = me.src = ac.createBufferSource(), g = me.g = ac.createGain(); s.buffer = me.buf; s.loop = true; /* 다른 길이의 음원으로 바꿔도 끝까지 튼 뒤 되풀이한다 */ s.loopEnd = Math.abs(me.buf.duration - TUNE) < 5 ? Math.min(TUNE, me.buf.duration) : me.buf.duration; me.zero = zero; g.gain.value = 0; s.connect(g).connect(end); if (p < 0) s.start(t - p); else s.start(t + .02, (p + .02) % s.loopEnd); g.gain.setTargetAtTime(off ? 0 : LOUD, p < 0 ? t : t + .02, p < 1 ? .01 : .4); me.v = off ? 0 : LOUD; }
      const v = off ? 0 : p > 292 ? 0 : LOUD; if (v !== me.v) { me.v = v; me.g.gain.setTargetAtTime(v, t, p > 292 ? 1.2 : .3); }
    },
    get muted() { return muted; },
    /* 시험용 */ state: () => [ac?.state || 'none', ...log],
    mute(v) { muted = v; if (v) hush(); if (ac) out.gain.setTargetAtTime(v ? 0 : .8, ac.currentTime, .05); if (!v) wake(); },
    /* 나무를 톡 두드리는 소리. 누를 때마다 높이가 조금씩 달라 지루하지 않다 */
    tok(v = 1) { play('tok', t => { const p = .94 + Math.random() * .12; tone(980 * p, 640 * p, t, .002, .3 * v, .08); tone(2350 * p, 1700 * p, t, .001, .06 * v, .03, 'triangle'); hiss('bandpass', 2600, 1600, 1.2, t, .001, .1 * v, .025); }); },
    /* 10, 9, 8: 한 음씩 올라간다 */
    count(n) { play('count' + n, t => { const f = 261.6 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][10 - n] / 12), v = n <= 3 ? .26 : .16; tone(f, f, t, .004, v, .75); tone(f * 2.01, f * 2, t, .003, v * .35, .4); tone(f * 3.98, f * 3.98, t, .002, v * .14, .16); hiss('lowpass', 240, 90, .7, t, .004, v * .7, .13); }); },
    /* 0시: 큰 종 한 번 */
    bell() { play('bell', t => { [[1, .34, 7], [1.006, .2, 6.4], [2, .2, 4.6], [2.41, .15, 3.6], [3.02, .1, 2.6], [4.17, .07, 1.7], [5.43, .045, 1.1], [6.8, .03, .7]].forEach(([m, v, d]) => tone(98 * m, 97.6 * m, t, .006, v, d)); hiss('lowpass', 1400, 120, .6, t, .002, .3, .22); }); },
    /* 솟는 소리와 터지는 소리. d: 거리(m), pan: 왼쪽 -1, 오른쪽 1. 먼 것은 작고 낮고 조금 늦다 */
    rise(d, pan, mine) { if (!on()) return; const t0 = ac.currentTime; if (!mine && t0 - last < .35) return; if (!mine) last = t0; play(mine ? 'rise-me' : 'rise', t => { const p = .85 + Math.random() * .4, v = mine ? .045 : .016; tone(620 * p, 1750 * p, t, .12, v, 1, 'sine', pan); hiss('bandpass', 900, 3200, 2.5, t, .1, v * 1.5, .9, pan); }); },
    boom(kind, r, d, pan, mine) {
      if (!on()) return; const now = ac.currentTime; busy = busy.filter(t => now - t < .3); if (!mine && busy.length >= 3) return; busy.push(now);
      const far = Math.min(1, d / 330), v = (mine ? .5 : .3) * Math.min(1.25, .55 + r / 150) * (1 - far * .35), wait = Math.min(.4, d / 850);
      play(mine ? 'boom-me' : 'boom', t0 => { const t = t0 + wait, p = .85 + Math.random() * .35, top = 2600 - far * 1700;
        tone(105 * p, 34, t, .004, v, .55 + r / 260); hiss('lowpass', top, 85, .5, t, .003, v * .95, .75 + r / 200, pan); hiss('lowpass', 420, 60, .4, t + .16, .1, v * .28, 1.5, -pan * .5); // 건물에 부딪혀 돌아오는 울림
        if (/glitter|crossette|kamuro|willow|thousand|chrys/.test(kind)) hiss('highpass', 1900, 3200, .5, t + .35, .12, v * (mine ? .5 : .32), 1.4, pan, crack, .85 + Math.random() * .4); });
    },
    /* 놀이 */
    wave() { play('wave', t => { tone(784, 784, t, .004, .1, .22, 'triangle'); tone(1047, 1047, t + .11, .004, .1, .34, 'triangle'); }); },
    /* 춤: 몸이 흔들리는 박자(0.483초)에 맞춘 짧은 가락 */
    dance() { play('dance', t => { const b = Math.PI / 6.5; [0, 4, 7, 9, 7, 4, 2, 4, 7, 12, 9, 7].forEach((n, i) => { const a = t + i * b; tone(130, 48, a, .003, i % 2 ? .12 : .24, .13); hiss('highpass', 6500, 6000, .6, a + b / 2, .002, .045, .05); const f = 392 * 2 ** (n / 12); tone(f, f, a, .004, .085, .26, 'triangle'); if (i % 4 === 3) tone(f * 1.5, f * 1.5, a + b / 2, .004, .05, .2, 'triangle'); }); }); },
    /* 복주머니: 이어 모을수록 음이 올라간다. gold 황금 복주머니가 나타남, got 그것을 주움 */
    luck(k) { play('luck', t => { const up = k === 'got' ? [0, 4, 7, 12, 16] : k === 'gold' ? [7, 12] : [[0, 2, 4, 7, 9][k - 1] || 0]; up.forEach((n, i) => { const f = 784 * 2 ** (n / 12), v = k === 'gold' ? .05 : .11; tone(f, f, t + i * .08, .004, v, .22); tone(f * 2, f * 2, t + i * .08, .002, v * .3, .12); }); }); },
    /* 소원: turn 변신하는 동안 차오르는 하프, rise 오르는 빛, bloom 하늘에서 피는 순간, star 별이 될 때 */
    wish(k) { play('wish-' + k, t => { const ting = (f, a, v, d) => { tone(f, f, a, .004, v, d, 'sine', Math.random() - .5); tone(f * 2.76, f * 2.76, a, .002, v * .22, d * .4); };
      if (k === 'turn') { [0, 4, 7, 11, 12, 16, 19, 23, 24, 28, 31, 35].forEach((n, i) => ting(261.6 * 2 ** (n / 12), t + .1 + i * .2, .05 + i * .004, 1.4)); hiss('bandpass', 2400, 7000, 1.4, t, 2.3, .03, .7); }
      else if (k === 'rise') { tone(520, 1760, t, .3, .05, 1.3); hiss('bandpass', 1200, 5200, 2, t, .5, .05, 1.1); }
      else if (k === 'bloom') { tone(92, 38, t, .006, .5, 1.1); hiss('lowpass', 1900, 90, .5, t, .004, .4, 1.3); [0, 4, 7, 11, 14].forEach((n, i) => ting(523.3 * 2 ** (n / 12), t + .05 + i * .05, .07, 3.2)); hiss('highpass', 3000, 5200, .5, t + .5, .5, .16, 2, 0, crack, .8); }
      else [12, 19, 24].forEach((n, i) => ting(523.3 * 2 ** (n / 12), t + i * .14, .06, 2.2)); }); },
    /* 불꽃 막대: 들고 있는 동안 치직거린다. 끝나면 스르르 멎는다 */
    sizzle(v) { if (v && on() && !fizz) { mark('sizzle'); const s = ac.createBufferSource(), c = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; c.buffer = crack; s.loop = c.loop = true; c.loopEnd = .9; f.type = 'highpass'; f.frequency.value = 3800; g.gain.value = .0001; const k = ac.createGain(); k.gain.value = .16; s.connect(k).connect(f); c.connect(f); f.connect(g).connect(out); g.gain.setTargetAtTime(.11, ac.currentTime, .15); s.start(); c.start(); fizz = { g, s, c }; } else if (!v && fizz) { const { g, s, c } = fizz, t = ac.currentTime; fizz = null; g.gain.setTargetAtTime(.0001, t, .12); s.stop(t + .8); c.stop(t + .8); } },
  };
  return api;
}
