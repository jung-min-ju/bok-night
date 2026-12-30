"""바닥 무늬. 상하좌우로 이어 붙는 512px 그림. 돌마다 결, 모서리의 빛과 그늘, 얼룩을 넣는다. python pave.py [도시...]"""
import sys, os, random
import numpy as np
from PIL import Image, ImageDraw
# 도시: (가로 칸, 세로 칸, 어긋남, 색들, 줄눈 색, 줄눈 두께, 얼룩)
P = dict(sydney=(4, 8, .5, ['#b9a595', '#c4b0a0', '#ad9a8b', '#bfa999', '#a89688', '#c8b7a4'], '#75675b', 3, 9),
         paris=(5, 8, .5, ['#a5a49f', '#adaca6', '#9b9a96', '#b4b2ab', '#a09f99', '#a8a294'], '#6d6b66', 3, 10),
         london=(4, 6, .5, ['#aaa492', '#b5ae9b', '#9d9786', '#b0a78f', '#a39b88', '#a5a59a'], '#645e52', 4, 14),
         newyork=(8, 16, .5, ['#6c6d70', '#747578', '#646568', '#7a7b7d', '#5d5e62', '#807d78'], '#3f4043', 3, 12))
S = 1024
def noise(seed, *sc):
    n = np.random.default_rng(seed).normal(0, 1, (S, S)); q = np.fft.fft2(n); f2 = np.fft.fftfreq(S)[:, None]**2+np.fft.fftfreq(S)[None]**2; o = []
    for s in sc: a = np.real(np.fft.ifft2(q*np.exp(-f2*s*s*20))); o.append(a/a.std())
    return o
def relief(h, k): return (np.roll(h, 1, 0)-np.roll(h, -1, 0)+np.roll(h, 1, 1)-np.roll(h, -1, 1))*k
def out(d, c, name, q=74, size=512):
    o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/assets', c); os.makedirs(o, exist_ok=True)
    Image.fromarray(d.clip(0, 255).astype('uint8')).resize((size, size), Image.LANCZOS).save(f'{o}/{name}.webp', quality=q, method=6); print(c, name, os.path.getsize(f'{o}/{name}.webp')//1024, 'KB')
def stones(seed, nx, ny, off, C, J, jw, no, r0=6):
    r = random.Random(seed); im = Image.new('RGB', (S, S), J); hg = Image.new('L', (S, S), 0); g = ImageDraw.Draw(im); gh = ImageDraw.Draw(hg); w, h = S/nx, S/ny
    for j in range(ny):
        for i in range(nx):
            x = (i+(off if j % 2 else 0))*w; col = r.choice(C); z = r.randint(195, 255); e = [r.uniform(0, jw*.7) for _ in range(4)]
            for q in (0, -S): b = [x+q+jw+e[0], j*h+jw+e[1], x+q+w-jw-e[2], j*h+h-jw-e[3]]; g.rounded_rectangle(b, r0, fill=col); gh.rounded_rectangle(b, r0, fill=z)
    a, b, c = noise(seed if isinstance(seed, int) else len(seed), 1.2, 6, 40); H = np.asarray(hg, float); H2 = np.real(np.fft.ifft2(np.fft.fft2(H)*np.exp(-(np.fft.fftfreq(S)[:, None]**2+np.fft.fftfreq(S)[None]**2)*1.5**2*20)))
    d = np.asarray(im, float)+(a*no*.5+b*no*.3+c*no*.6)[..., None]+relief(H2, -.34)[..., None]
    # 여기저기 어두운 얼룩과 껌 자국
    d *= (1-.16*np.clip(c*.8+b*.35-.9, 0, 1))[..., None]; return d
def make(c): nx, ny, off, C, J, jw, no = P[c]; out(stones(c, nx, ny, off, C, J, jw, no), c, 'pave')
def road(c):
    if c == 'paris': return out(stones(7, 16, 24, .5, ['#55555a', '#5e5e62', '#4d4e54', '#66655f', '#595a60', '#4a4a50'], '#2e2e32', 5, 7, 12), c, 'road', 60)   # 작은 돌을 깐 차도
    a, b, m, l = noise(11, .7, 2.2, 9, 45); d = np.full((S, S, 3), (74, 76, 80), float); d += (a*4.5+b*2.5+m*2+l*3.5)[..., None]; d += (np.clip(a-1.8, 0, 2)*14)[..., None]; im = Image.new('L', (S, S), 0); g = ImageDraw.Draw(im); r = random.Random(4)
    for _ in range(3):   # 갈라진 금을 메운 자국
        x, y = r.random()*S, r.random()*S
        for i in range(26): X, Y = x+r.uniform(-14, 22), y+r.uniform(6, 26); [g.line([(x+u, y+v), (X+u, Y+v)], fill=150, width=4) for u in (-S, 0, S) for v in (-S, 0, S)]; x, y = X, Y
    d *= 1-np.asarray(im, float)[..., None]/255*.55; out(d, c, 'road', 58)
if __name__ == '__main__':
    for c in sys.argv[1:] or P: make(c); road(c)
