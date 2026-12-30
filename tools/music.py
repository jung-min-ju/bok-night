# 불꽃놀이 음악을 만든다. 가져온 녹음이나 기존 곡의 가락은 없고, 모든 소리를 이 파일이 계산한다.
# 실행: python3 tools/music.py [도시 ...]  →  web/music/<도시>.mp3 (numpy, scipy, ffmpeg 필요)
# 120박, 한 마디 2초, 50마디 = 100초. 불꽃 한 회(web/fireworks.js의 CYCLE)와 길이와 마디가 같다.
#   0~24초 국기, 2027, HAPPY NEW YEAR   24~40 도시의 막   40~42 몰아치기   42~58 절정   58~94 잔잔하게   94~100 다시 고조
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; LEN = 100; N = SR * LEN; STEP = .125
rng = np.random.default_rng(2027)
def filt(x, kind, f, o=2): return sosfilt(butter(o, f, kind, fs=SR, output='sos'), x)
def T(d): return np.arange(int(SR * d)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def adsr(n, a, d, s, r):
    t = np.arange(n) / SR; e = np.minimum(1, t / a) * (s + (1 - s) * np.exp(-t / d)); k = min(n, int(r * SR)); e[-k:] *= np.linspace(1, 0, k) ** 1.5; return e
def saw(f, n, ph=0):  # f는 숫자나 배열. polyBLEP로 거친 배음을 줄인다
    inc = np.broadcast_to(np.asarray(f, float) / SR, n); p = (np.cumsum(inc) + ph) % 1; y = 2 * p - 1
    a = p < inc; b = p > 1 - inc; u = np.where(a, p / inc, 0); y -= np.where(a, 2 * u - u * u - 1, 0); u = np.where(b, (p - 1) / inc, 0); y -= np.where(b, u * u + 2 * u + 1, 0); return y
def sq(f, n, w=.5): return (saw(f, n) - saw(f, n, w)) * .5
def vib(f, n, hzv, depth, delay=.15): t = np.arange(n) / SR; return f * (1 + depth * np.clip((t - delay) / .2, 0, 1) * np.sin(2 * np.pi * hzv * t))

# ── 가락 악기: (음높이, 길이) → 소리 ──
def ks(m, d, bright=.5, decay=.996, pick=.13):  # 줄을 뜯는 소리
    n = int(SR * (d + .5)); P = SR / hz(m); L = int(P); x = rng.uniform(-1, 1, L); x = filt(np.tile(x, 3), 'low', 1500 + 9000 * bright, 1)[-L:]; x -= x.mean(); x -= np.roll(x, int(L * pick)) * .8
    y = np.empty(n); cur = x; i = 0
    while i < n: k = min(L, n - i); y[i:i + k] = cur[:k]; cur = decay * (.5 * cur + .5 * np.roll(cur, 1)); i += L
    y = np.interp(np.arange(n) * (L + .5) / P, np.arange(n), y, right=0); k = int(.12 * SR); y[-k:] *= np.linspace(1, 0, k); return y / (np.abs(y).max() + 1e-9)
def surf(m, d): y = ks(m, d, .9, .997, .1); t = np.arange(len(y)) / SR; return y * (1 - .35 * (.5 + .5 * np.sin(2 * np.pi * 8 * t)))
def marimba(m, d): n = int(SR * .7); t = np.arange(n) / SR; f = hz(m); return np.sin(2 * np.pi * f * t) * np.exp(-t * 6) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 18) + .12 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 40)
def oud(m, d): return ks(m, d, .55, .994, .22) + .5 * np.pad(ks(m - 12, d, .4, .994, .2), (220, 0))[:int(SR * (d + .5))]
def yueqin(m, d): return ks(m, d, 1, .99, .3)
def reed(m, d):  # 태평소: 쏘는 겹서, 넓은 떨림
    n = int(SR * (d + .06)); f = vib(hz(m), n, 6.2, .013, .1); t = np.arange(n) / SR; f = f * (1 - .035 * np.exp(-t * 28)); y = saw(f, n) + .5 * sq(f, n, .22); y = filt(y, 'band', [700, 5200]) + .5 * filt(y, 'band', [1900, 3100]); return y * adsr(n, .012, .2, .85, .05) * .7
def accordion(m, d): n = int(SR * (d + .05)); f = hz(m); y = sum(saw(f * q, n, p) for q, p in [(1, 0), (1.0065, .3), (.994, .7), (2.003, .1)]) * .3; return filt(y, 'low', 4200) * adsr(n, .03, .3, .85, .06)
def brass(m, d):
    n = int(SR * (d + .06)); f = vib(hz(m), n, 5.5, .005, .2); y = saw(f, n) + saw(f * 1.004, n, .4) + saw(f * .997, n, .7); e = adsr(n, .025, .15, .75, .06); lo = filt(y, 'low', 900); hi = filt(y, 'low', 4500); return (lo * .5 + hi * e * .6) * e * .45
def erhu(m, d):
    n = int(SR * (d + .08)); t = np.arange(n) / SR; f = vib(hz(m), n, 5.6, .011, .12) * (1 - .05 * np.exp(-t * 22)); y = saw(f, n); y = filt(y, 'band', [500, 3600]) + .8 * filt(y, 'band', [850, 1300]); return (y + .03 * rng.normal(size=n)) * adsr(n, .05, .3, .9, .08) * .75
def synth(m, d): n = int(SR * (d + .12)); f = vib(hz(m), n, 5, .004, .2); y = sum(saw(f * q, n, p) for q, p in [(1, 0), (1.008, .3), (.992, .6)]) * .35 + .3 * sq(f * .5, n); return filt(y, 'low', 5200) * adsr(n, .01, .25, .7, .12)
def guitar(m, d):  # 찌그러뜨린 록 기타, 근음과 5음과 8음
    y = sum(ks(m + k, d, .8, .9985, .15) * g for k, g in [(0, 1), (7, .7), (12, .6)]); y = np.tanh(y * 5); return filt(filt(y, 'low', 4200), 'high', 90) * .5
def lead_gtr(m, d): n = int(SR * (d + .5)); y = np.tanh(ks(m, d, .9, .999, .12) * 7 + .15 * np.sin(2 * np.pi * np.cumsum(vib(hz(m), n, 5.5, .006)) / SR)); return filt(y, 'low', 4800) * .5
def pad(m, d): n = int(SR * (d + .5)); f = hz(m); y = sum(saw(f * q, n, p) for q, p in [(1, 0), (1.005, .37), (.995, .71), (2.002, .2)]) * .25; return filt(y, 'low', 1900) * adsr(n, .18, 1, .9, .5)
def bass(m, d): n = int(SR * (d + .03)); f = hz(m); return np.tanh((filt(saw(f, n), 'low', 520) + .8 * np.sin(2 * np.pi * f * np.arange(n) / SR)) * 1.4) * adsr(n, .005, .25, .7, .03)
def bell(m, d): n = int(SR * 1.6); t = np.arange(n) / SR; f = hz(m); return sum(np.sin(2 * np.pi * f * q * t) * a * np.exp(-t * k) for q, a, k in [(1, .6, 2.5), (2, .3, 4), (3.01, .18, 6), (4.2, .1, 9)])

# ── 북과 쇠 ──
def hit(f0, f1, d, k=30, click=.2, noise=0, nb=(200, 6000)):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * k); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4.5 / d)
    if noise: y = y + filt(rng.normal(size=len(t)), 'band', nb) * np.exp(-t * 7 / d) * noise
    return y + click * rng.normal(size=len(t)) * np.exp(-t * 500)
def mix(*a): n = max(map(len, a)); return sum(np.pad(x, (0, n - len(x))) for x in a)
def metal(fs, d, a=1): t = T(d); return sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t * (4 + i) / d) for i, f in enumerate(fs)) / len(fs) * 2 * a
def nz(lo, hi, d, k=5): t = T(d); return filt(rng.normal(size=len(t)), 'band', [lo, hi]) * np.exp(-t * k / d)
def clap(): y = nz(900, 5000, .22, 6) * .6; return mix(*(np.pad(y, (int(s * SR), 0)) for s in (0, .011, .023)))
D = dict(kick=hit(160, 46, .34, 32, .35), snare=hit(230, 175, .2, 30, .3, .9, (700, 9000)), gate=hit(210, 160, .34, 20, .4, 1.3, (400, 8000)), hat=nz(7000, 16000, .05), open=nz(6500, 16000, .28, 4), clap=clap(), shaker=nz(5000, 12000, .09, 3) * .8, crash=mix(nz(3200, 16000, 2.6, 5) * .9, .25 * metal([3150, 4270, 5230, 6890], 2.4)), ride=mix(nz(6000, 14000, .3, 5) * .4, .3 * metal([3520, 4710, 6130], .4)), tom=hit(170, 85, .4, 14, .25),
  buk=hit(150, 72, .6, 16, .4, .35, (100, 900)), big=hit(110, 52, .9, 14, .5, .5, (80, 700)), rim=nz(1800, 5200, .05) * 1.2, kkwaeng=mix(metal([1180, 1905, 2730, 3890, 5100], .32, 1.1), nz(2500, 9000, .1) * .4), kkmute=metal([1210, 1950, 2790, 3950], .09, 1), jing=metal([228, 341, 465, 610, 905], 2.6, .8), gung=hit(130, 78, .34, 18, .2, .15, (100, 700)), deok=hit(620, 480, .09, 40, .8, .8, (1500, 7000)),
  dum=hit(150, 82, .32, 22, .2, .1), tek=hit(900, 760, .09, 40, .7, .7, (2500, 10000)), ka=hit(700, 640, .06, 40, .5, .5, (2500, 9000)) * .7, riq=nz(6000, 15000, .12) + metal([5200, 6900, 8300], .12, .4), block=metal([1250, 2080], .07, 1), cymb=nz(3000, 13000, .5, 5) * .7 + metal([890, 1420, 2230, 3310], .5, .5), gong=metal([140, 212, 305, 433, 590], 3.4, .9), steel=metal([1046, 2093, 3140], .3, .5))

# ── 도시 ── mel: 한 글자가 16분음표. 숫자와 a~e는 음계의 몇째 음, '.'는 이어짐, '-'는 쉼. 네 마디씩
MAJ = [0, 2, 4, 5, 7, 9, 11]; PEN = [0, 2, 4, 7, 9]
C = {
'seoul': dict(scale=PEN, root=72, ch=[(0, 7, 12), (7, 14, 19), (9, 12, 16), (5, 12, 14)], lead=reed, sub=yueqin, vol=.42,
  a=['4.5.6...6.5.4.3.', '4...3.2.1.......', '3.4.5...5.4.5.6.', '8...7.6.5...6.7.'], b=['8...8.7.6.7.8.9.', '8...7...6.5.6...', '6.7.8...8.7.6.5.', '6...5.4.6.......'], fin=['6.......5...4...', '6.......8.......', '9...8...7...6...', '8...............'],
  drums=dict(kick='x-------x-------', gung='x--x--x-x--x--x-', deok='--x-x-x---x-x-xx', kkwaeng='x---x---x-x-x---', kkmute='--xx--xx-x-x--xx', buk='x-----x-x-----x-', jing='x---------------/----------------', hat='--x---x---x---x-')),
'sydney': dict(scale=MAJ, root=72, ch=[(0, 4, 7), (7, 11, 14), (9, 12, 16), (5, 9, 12)], lead=surf, sub=marimba, vol=.62,
  a=['1.1.3..5..3.5...', '7.7.5..2..5.7...', '6.6.8..a..8.6...', '6.5.4..6..5.4.2.'], b=['a...9.8.a...8...', '9...8.7.9.......', 'a...9.8.c...a...', '8.9.a.9.8.......'], fin=['5.......8.......', '9.......7.......', 'a.......c...b...', 'a...9...8.......'],
  drums=dict(kick='x---x---x---x---', clap='----x-------x---', shaker='xxxxxxxxxxxxxxxx', open='--x---x---x---x-', steel='x--x--x---x-x---', tom='------------x-xx')),
'dubai': dict(scale=[0, 1, 4, 5, 7, 8, 10], root=60, ch=[(0, 4, 7), (1, 5, 8), (-2, 1, 5), (0, 4, 7)], lead=oud, sub=synth, vol=.7,
  a=['1.2.3...3.4.3.2.', '3.4.5...6.5.4.3.', '4.4.3.2.3...2.1.', '1..2..3.1.......'], b=['8...8.9.a...9.8.', '7.8.9...8.7.6...', '6.7.8...7.6.5.4.', '5..6..5.3.......'], fin=['5.......8.......', '9...8...6.......', '7...6...5...4...', '5...............'],
  drums=dict(kick='x---x---x---x---', dum='x-----x-x-------', tek='--x-x-----x-x---', ka='---x-x-x-x-x-xxx', riq='x-x-x-x-x-x-x-x-', clap='------------x---')),
'taipei': dict(scale=PEN, root=72, ch=[(0, 4, 7), (9, 12, 16), (2, 5, 9), (7, 11, 14)], lead=erhu, sub=yueqin, vol=.5,
  a=['3...5...6.5.3...', '5.......3.2.1...', '2...3...5...6...', '5.......2.3.5...'], b=['8.......7.6.5...', '6...8...6.5.3...', '5...6.5.3...2...', '3...2...1.......'], fin=['5.......6.......', '8.......6...5...', '7.......6...7...', '8...............'],
  drums=dict(kick='x---x---x---x---', big='x-----x---x-----', block='x-xx-xx-x-xx-xx-', clap='----x-------x---', hat='--x---x---x---x-', gong='x---------------/----------------', cymb='------------x-x-')),
'paris': dict(scale=MAJ, root=72, ch=[(0, 4, 7), (-8, 8, 11), (-3, 9, 12), (5, 9, 12)], lead=accordion, sub=bell, vol=.5,
  a=['5.6.5.3.5...8...', '7.8.7.#.7...3...', '8.9.8.6.8...a...', '9.8.6.4.6...5...'], b=['a.b.a.8.5...8...', '9...7...#.7.3...', 'a.a.9.8.9.8.6...', '8...7...8.......'], fin=['5.......a.......', '9...7...3.......', 'a...9...8.......', 'b...a...8.......'],
  drums=dict(kick='x-------x-------', snare='----x-------x--x', rim='--x---x---x---x-', hat='x-x-x-x-x-x-x-x-', clap='----x-------x---')),
'london': dict(scale=[0, 2, 4, 5, 7, 9, 10], root=72, ch=[(0, 4, 7), (-2, 2, 5), (5, 9, 12), (0, 4, 7)], lead=brass, sub=lead_gtr, rhythm=guitar, vol=.7,
  a=['1..1..5...5.6.5.', '4..4..2...4.5.4.', '6..6..8...8.6.4.', '5...3...5.......'], b=['8..8..a...a.9.8.', '9..9..7...7.9.7.', '8..8..6...6.8.a.', '8...............'], fin=['5.......8.......', '9.......7.......', 'b...a...8...6...', '8...............'],
  drums=dict(kick='x-----x-x-x-----', snare='----x-------x---', hat='x-x-x-x-x-x-x-x-', tom='------------x-xx', clap='----x-------x---')),
'newyork': dict(scale=MAJ, root=72, ch=[(0, 4, 9), (-3, 7, 13), (2, 9, 12), (-5, 5, 11)], lead=brass, sub=ks, swing=.045, walk=True, vol=.72,
  a=['5.--6.5.--8.----', '8.--6.5.--3.----', '4.--6.8.--9.8.--', '7...5.--4.2.----'], b=['a...--9.8.--a.--', 'a.9.8.--6...----', '9...--8.6.--9.--', '8.--7.--8.......'], fin=['5.......a.......', '9...8...6.......', '8...9...a...9...', '8...............'],
  drums=dict(kick='x-------x-----x-', ride='x---x-x-x---x-x-', snare='----x--x----x---', hat='----x-------x---', clap='----x-------x---')),
'hongkong': dict(scale=MAJ, root=72, ch=[(5, 9, 12), (7, 11, 14), (4, 7, 11), (9, 12, 16)], lead=synth, sub=bell, vol=.5,
  a=['1.1.3.5...6.5...', '5.5.6.7...9.7...', '7.7.5.3...5.7...', '8...6.5.6.......'], b=['8.8.a.c...a.8...', '9.9.b.9...7.5...', '7.8.9.7...5.3...', '6...8...a.......'], fin=['8.......a.......', '9.......b.......', 'b...a...9...7...', '8.......a.......'],
  drums=dict(kick='x---x---x---x---', gate='----x-------x---', hat='xxx-xxx-xxx-xxx-', big='x--x--x-x-x-----', cymb='x---x---x-x-x---', open='--------------x-'))}

def seq(bars, scale):  # 글자를 (시작 칸, 칸 수, 반음)으로
    s = ''.join(bars); out = []; i = 0
    while i < len(s):
        c = s[i]; j = i + 1
        while j < len(s) and s[j] == '.': j += 1
        if c not in '-.': k = None if c == '#' else int(c, 16) - 1; out.append((i, j - i, 8 if k is None else scale[k % len(scale)] + 12 * (k // len(scale))))
        i = j
    return out

def make(city):
    c = C[city]; dry = np.zeros((2, N + SR * 6)); wet = np.zeros_like(dry); duck = np.ones(N + SR * 6); cache = {}
    def add(y, t, v=1, pan=0, send=.2):
        i = int((t + (c.get('swing', 0) if round(t / STEP) % 4 == 2 else 0)) * SR); y = y * v; n = min(len(y), dry.shape[1] - i); L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for k, g in enumerate((L, R)): dry[k, i:i + n] += y[:n] * g; wet[k, i:i + n] += y[:n] * g * send
    def note(f, m, d, t, v, pan=0, send=.2):
        k = (f, m, round(d, 3)); y = cache.get(k); y = cache.setdefault(k, f(m, d)) if y is None else y; add(y, t, v * rng.uniform(.9, 1.05), pan, send)
    root = c['root']; low = 48
    def line(bars, t0, f, v, oct=0, pan=0, send=.3, gate=.92):
        for i, n, s in seq(bars, c['scale']): note(f, root + s + oct, n * STEP * gate, t0 + i * STEP, v, pan, send)
    def drums(t0, bars, v=1, only=None, fill=False):
        P = dict(hat=.16, open=.16, shaker=.13, ride=.2, kick=.95, snare=.5, gate=.5, clap=.42, tom=.4, buk=.6, big=.8, rim=.3, kkwaeng=.26, kkmute=.14, jing=.4, gung=.55, deok=.3, dum=.75, tek=.35, ka=.2, riq=.12, block=.2, cymb=.2, gong=.4, steel=.12); W = dict(hat=.3, open=-.3, shaker=.4, ride=.35, kkwaeng=-.35, kkmute=-.35, gung=-.15, deok=.3, tek=.3, ka=-.35, riq=.4, block=-.4, cymb=.35, steel=-.45, rim=-.3, tom=.2)
        for name, pat in c['drums'].items():
            if only and name not in only: continue
            ps = pat.split('/')
            for b in range(bars):
                for i, x in enumerate(ps[b % len(ps)]):
                    if x == 'x' and not (fill and b == bars - 1 and i >= 8 and name in ('snare', 'clap', 'gate')):
                        t = t0 + b * 2 + i * STEP; add(D[name], t, P[name] * v * (1 if i % 4 == 0 else .8) * rng.uniform(.92, 1.05), W.get(name, 0), .1 if name in ('kick', 'gung', 'dum') else .22)
                        if name in ('kick', 'big'): k = int(t * SR); m = int(.22 * SR); duck[k:k + m] = np.minimum(duck[k:k + m], .45 + .55 * np.linspace(0, 1, m) ** .7)
        if fill:
            for i in range(8): add(D['buk' if 'buk' in c['drums'] else 'big' if 'big' in c['drums'] else 'tom'], t0 + bars * 2 - 1 + i * STEP, .3 + .06 * i, i / 8 - .4)
    pads = np.zeros_like(dry)
    def chords(t0, bars, v, stab=0, arp=0, bassv=.5, long=1):
        nonlocal dry, wet
        for b in range(bars):
            ch = c['ch'][(b // long) % 4]; t = t0 + b * 2
            if v and b % long == 0:
                for i, m in enumerate(ch): y = pad(60 + m, 2 * long - .1); k = int(t * SR); [pads[s].__setitem__(slice(k, k + len(y)), pads[s][k:k + len(y)] + y * v * (.75 if (i + s) % 2 else 1.1)) for s in (0, 1)]
            if bassv:
                r = low - 12 + (ch[0] % 12 if ch[0] % 12 < 8 else ch[0] % 12 - 12)
                pat = [(0, 4, 0), (4, 4, ch[1] - ch[0]), (8, 4, ch[2] - ch[0]), (12, 4, 9 if ch[2] - ch[0] != 9 else 7)] if c.get('walk') else [(i, 2, 12 if i % 4 == 2 else 0) for i in range(0, 16, 2)]
                for i, n, k in pat: note(bass, r + (k % 12 if c.get('walk') else k), n * STEP * .85, t + i * STEP, bassv, 0, .03)
            if stab:
                f = c.get('rhythm')
                if f: [note(f, low + (ch[0] if ch[0] < 7 else ch[0] - 12), n * STEP * .9, t + i * STEP, stab * .9, -.35, .15) for i, n in [(0, 3), (3, 3), (6, 2), (8, 3), (11, 3), (14, 2)]]
                else: [note(c['sub'] if c['sub'] not in (synth,) else ks, 60 + m, .22, t + i * STEP, stab * .5, .4 - .25 * j, .25) for i in ((2, 6, 10, 14) if city in ('paris', 'sydney') else (0, 3, 6, 10, 12)) for j, m in enumerate(ch)]
            if arp:
                q = list(ch) + [ch[0] + 12]; [note(c['sub'] if c['sub'] not in (lead_gtr, ks) else bell, 72 + q[[0, 1, 2, 3, 2, 1, 2, 1][i % 8]], .3, t + i * .25, arp, .5 * np.sin(i * .8), .45) for i in range(8)]
    crash = lambda t, v=.45: (add(D['crash'], t, v, .15, .3), add(D['big'], t, .75 * v / .45, 0, .3))
    def riser(t, d, v): n = int(d * SR); x = np.linspace(0, 1, n); y = rng.normal(size=n); add(filt(y, 'high', 1500) * x ** 2.2 * v, t, 1, 0, .3); [add(D['snare'], t + s, .12 + .4 * (s / d) ** 1.3, 0, .2) for s in np.concatenate([np.arange(0, d / 2, .25), np.arange(d / 2, d - .01, .125)])]
    L, V = c['lead'], c['vol']
    # 국기 / 2027 / HAPPY NEW YEAR: 0초부터 모든 악기가 함께 시작한다
    for k, (m, o) in enumerate([(c['a'], 0), (c['b'], 0), (c['a'], 0)]):
        t = k * 8; crash(t); drums(t, 4, 1, fill=True); chords(t, 4, .1, .4, .12 if k else 0, .5); line(m, t, L, V, o); 
        if k == 2: line(c['b'], t, c['sub'], .22, 0, .35)
    for t in (4, 12, 16.5, 17, 20): crash(t, .28)
    # 도시의 막: 이 도시 북과 악기가 앞으로 나온다
    crash(24); drums(24, 4, 1.12); chords(24, 4, .06, .5, 0, .5); line(c['b'], 24, L, V * 1.05); crash(32, .35); drums(32, 4, 1.12, fill=True); chords(32, 4, .1, .5, .12, .5); line(c['a'], 32, L, V, 0, -.2); line(c['b'], 32, c['sub'], .28, 0, .35)
    # 몰아치기 → 절정: 가락이 길어지고 화음이 두껍게 깔린다
    chords(40, 1, .12, 0, 0, 0); riser(40, 2, .22)
    for t in np.arange(42, 54, 4): crash(t, .55 if t in (42, 50) else .35)
    drums(42, 4, 1.1); drums(50, 2, 1.15, fill=True); chords(42, 6, .2, .4, .2, .58)
    for t, m in ((42, c['fin']), (50, c['fin'][:2])): line(m, t, L, V, 0, -.15, .45); line(m, t, synth if L is not synth else brass, .26, 12 if t == 50 else 0, .2, .5); line(m, t, brass, .2, -12, .3, .4)
    line(c['b'][:2], 50, c['sub'], .24, 0, .45)
    # 54~58: 북이 멎고, 한 발이 솟는 동안 소리도 함께 올라간다. 58초에 크게 터진다
    line(c['fin'][2:], 54, c['sub'], .3, 0, 0, .7); n = int(4 * SR); x = np.linspace(0, 1, n); f = 180 * 2 ** (2.6 * x ** .8); add(np.sin(2 * np.pi * np.cumsum(f) / SR) * x ** 1.5 * (1 - x ** 40) * .1, 54, 1, 0, .5); add(filt(rng.normal(size=n), 'band', [900, 5000]) * x ** 3 * .12, 54, 1, 0, .4)
    for m in c['ch'][0]: add(pad(60 + m, 5), 58, .22, .2, .6); add(brass(60 + m, 2.5), 58, .2, -.2, .5)
    add(bass(36, 3), 58, .6)
    # 잔잔하게: 한 송이씩 바라보는 때
    crash(58, .8); chords(58, 18, .15, 0, .2, 0, 2); add(D.get('jing' if city == 'seoul' else 'gong'), 58, .25, 0, .4)
    line(c['fin'], 66, L, V * .5, 0, 0, .6); line(c['fin'], 82, c['sub'], .3, 0, 0, .6)
    drums(74, 10, .35, only=('hat', 'shaker', 'riq', 'block', 'ride', 'rim', 'gung', 'dum'))
    drums(94, 2, .75); chords(94, 2, .1, .3, 0, .45); riser(98, 2, .2)
    # 섞기: 킥이 칠 때 화음이 비켜서고, 홀의 울림을 더한다
    pads *= duck; dry += pads; wet += pads * .5; t = np.arange(int(SR * 2.4)) / SR
    for s in (0, 1): ir = filt(np.random.default_rng(s + 5).normal(size=len(t)), 'band', [250, 6500]) * np.exp(-t * 3.2); ir /= np.sqrt((ir ** 2).sum()); dry[s] += fftconvolve(wet[s], ir)[:dry.shape[1]] * .55
    y = dry[:, :N].copy(); y[:, :SR * 6] += dry[:, N:]  # 끝의 울림이 다음 회의 처음으로 이어진다
    y = np.stack([filt(s, 'high', 32) for s in y]); m = np.sqrt(np.mean(y[:, 42 * SR:58 * SR] ** 2)); y = np.tanh(y / m * .27) * .95
    return y

if __name__ == '__main__':
    for city in sys.argv[1:] or C:
        y = make(city); p = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '96k', f'web/music/{city}.mp3'], input=y.T.astype('<f4').tobytes(), check=True)
        r = lambda a, b: round(float(20 * np.log10(np.sqrt(np.mean(y[:, int(a * SR):int(b * SR)] ** 2)) + 1e-9)), 1); print(city, '크기 dB', [r(a, b) for a, b in [(0, 8), (8, 24), (24, 40), (42, 58), (62, 90)]], '최대', round(float(np.abs(y).max()), 2))
