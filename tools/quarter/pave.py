"""바닥 무늬. 상하좌우로 이어 붙는 512px 그림. python pave.py [도시...]"""
import sys, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
# 도시: (가로 칸, 세로 칸, 어긋남, 색들, 줄눈 색, 줄눈 두께, 얼룩)
P = dict(sydney=(4, 8, .5, ['#b9a595', '#c4b0a0', '#ad9a8b', '#bfa999', '#a89688'], '#8a7a6d', 2, 9),
         paris=(5, 8, .5, ['#a5a49f', '#adaca6', '#9b9a96', '#b4b2ab', '#a09f99'], '#7f7d78', 2, 10),
         london=(4, 6, .5, ['#aaa492', '#b5ae9b', '#9d9786', '#b0a78f', '#a39b88'], '#756f62', 3, 14),
         newyork=(8, 16, .5, ['#6c6d70', '#747578', '#646568', '#7a7b7d', '#5d5e62'], '#4a4b4e', 2, 12))
def make(c):
    nx, ny, off, C, J, jw, no = P[c]; S = 1024; r = random.Random(c); im = Image.new('RGB', (S, S), J); g = ImageDraw.Draw(im); w, h = S/nx, S/ny
    for j in range(ny):
        for i in range(nx):
            x = (i+(off if j % 2 else 0))*w; col = r.choice(C)
            for q in (0, -S): g.rectangle([x+q+jw, j*h+jw, x+q+w-jw, j*h+h-jw], fill=col)
    n = np.random.default_rng(3).normal(0, 1, (S, S)); f = lambda s: np.real(np.fft.ifft2(np.fft.fft2(n)*np.exp(-(np.fft.fftfreq(S)[:, None]**2+np.fft.fftfreq(S)[None]**2)*s*s*20))); a = f(1.2); b = f(40)
    d = np.asarray(im, float)+(a/a.std()*no*.45+b/b.std()*no*.55)[..., None]; o = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../web/assets', c); os.makedirs(o, exist_ok=True)
    Image.fromarray(d.clip(0, 255).astype('uint8')).resize((512, 512), Image.LANCZOS).save(o+'/pave.webp', quality=72, method=6); print(c, os.path.getsize(o+'/pave.webp')//1024, 'KB')
for c in sys.argv[1:] or P: make(c)
