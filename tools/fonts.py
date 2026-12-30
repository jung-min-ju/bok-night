"""화면에 실제로 나오는 글자만 담은 글꼴을 만든다. 첫 화면에서 글꼴 조각 30여 개 대신 두 개만 받는다.
여기에 없는 글자(소원에 쓴 글자 등)는 원래의 글꼴 조각에서 받으므로, 문구를 바꾼 뒤 다시 돌리지 않아도 깨지지 않는다.
  pip install fonttools brotli
  python3 tools/fonts.py <NotoSansKR[wght].ttf> <Hahmlet[wght].ttf>
원본: https://github.com/google/fonts (ofl/notosanskr, ofl/hahmlet), SIL OFL 1.1
"""
import glob, json, re, subprocess, sys, tempfile, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
def text(f):
    s = open(f, encoding='utf8').read()
    return re.sub(r'(?<!:)//[^\n]*', '', re.sub(r'/\*.*?\*/|<!--.*?-->', '', s, flags=re.S))
src = [root + '/web/index.html', root + '/src/rules.js', root + '/site.json', *sorted(glob.glob(root + '/web/*.js'))]
chars = {c for f in src for c in text(f) if c.isprintable()} | {chr(c) for c in range(32, 127)}
# 거리 이름표에 나오는 길 이름
chars |= {c for v in json.load(open(root + '/web/data.json', encoding='utf8')).values() for n in v['n'] for c in n}
css = ''
def ranges(cs):
    cs, out = sorted(cs), []
    for c in cs:
        if out and out[-1][1] == c - 1: out[-1][1] = c
        else: out.append([c, c])
    return ','.join('U+%X' % a if a == b else 'U+%X-%X' % (a, b) for a, b in out)
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
ascii = {c for c in chars if ord(c) < 127}
for name, file, wght, ttf, chars in [('Noto Sans KR Variable', 'noto', (400, 900), sys.argv[1], chars), ('Hahmlet Variable', 'hahmlet', (500, 700), sys.argv[2], ascii), ('Hahmlet Variable', 'hahmlet-ko', (500, 700), sys.argv[2], chars - ascii)]:
    f = TTFont(ttf); have = {ord(c) for c in chars} & set(f.getBestCmap())
    f = instancer.instantiateVariableFont(f, {'wght': wght})
    with tempfile.TemporaryDirectory() as d:
        f.save(d + '/a.ttf'); open(d + '/u', 'w').write('\n'.join('%X' % c for c in sorted(have)))
        subprocess.check_call(['pyftsubset', d + '/a.ttf', '--unicodes-file=' + d + '/u', '--flavor=woff2', '--layout-features=kern,liga,tnum,mark,ccmp', '--output-file=' + root + f'/web/fonts/{file}.woff2'])
    css += f"@font-face{{font-family:'{name}';font-display:swap;font-weight:100 900;src:url(__FONT__/{file}.woff2) format('woff2');unicode-range:{ranges(have)}}}\n"
    print(name, len(have), '자', os.path.getsize(root + f'/web/fonts/{file}.woff2') // 1000, 'KB')
open(root + '/web/fonts/ui.css', 'w').write(css); print('ui.css', len(css))
