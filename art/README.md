# 거리 모델 만드는 Blender 스크립트

`pip install bpy==5.3.1 pillow` (Python 3.13). 경로는 `/root/bl` 기준이라 고쳐 쓴다.

- `kit.py`: 모델링 도구, 빛 굽기, `.bin` 저장(`pack`). `bosingak.py`가 쓰는 예
- `facade.py 종류 day|night`: 외벽 그림. stone, glass, ribbon, brick, paris, shop. 가로 24m(8칸), 세로 27.2m(8층)가 이어진다
- `tree.py bare|leaf|palm`, `props.py [이름]`: 나무 그림과 거리 소품
- 보신각은 위키미디어 사진(Korea-Seoul-Bosingak-05.jpg, CC BY-SA 3.0)을 보고 모양과 비율을 새로 만들었다. 사진은 쓰지 않았다

`assets.mjs`는 만든 결과를 `web/assets/`에 넣을 크기로 줄인다. 바닥 무늬(asphalt_04, rectangular_paving)는 [Poly Haven](https://polyhaven.com)의 CC0 자료다.

## 거리를 웹에 넣는 법
`web/streets.js`가 첫 화면 뒤에 `web/assets/도시/street.json`을 읽는다. 파일을 못 받으면 원래의 단순한 거리가 남는다. 새 도시는 `HAS`에 id를 적는다.

- 좌표는 x 동쪽, y 북쪽, 미터. `r`은 도
- `put`: `[{"m":"모델","tex":"무늬","at":[x,y],"r":0,"s":1,"z":0,"e":1.7}]`. 모델은 `모델.bin.gz`, 무늬는 `무늬.webp`
- `blocks`: 걸어서 못 들어가는 다각형. `drop`: 이 점을 품은 지도 건물을 뺀다. `keepLand`: 참이면 옛 명소를 남긴다
- `props`: 공용 소품 `["bus",x,y,r]` (lamp, bollard, signal, bus, bench, fence)
- `tower`: 몸통, 기둥, 떠 있는 꼭대기로 나뉜 건물
- `own`: 참이면 공용 외벽, 소품, 간판, 나무, 바닥을 넣지 않는다
- `district`: `web/district.js`의 `load(T, 이름, 'near'|'far', E)`를 부른다. 휴대폰은 near만 받는다. district.js도 `build.mjs`에서 복사해야 한다
- 간판의 상호는 모두 지어낸 일반 낱말이다. 실제 가게 이름과 상표는 쓰지 않는다
