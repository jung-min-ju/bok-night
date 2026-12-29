# 거리 모델 만드는 Blender 스크립트

`pip install bpy==5.3.1 pillow` (Python 3.13). 경로는 `/root/bl` 기준이라 고쳐 쓴다.

- `kit.py`: 모델링 도구, 빛 굽기, `.bin` 저장(`pack`). `bosingak.py`가 쓰는 예
- `facade.py 종류 day|night`: 외벽 그림. stone, glass, ribbon, brick, paris, shop. 가로 24m(8칸), 세로 27.2m(8층)가 이어진다
- `tree.py bare|leaf|palm`, `props.py [이름]`: 나무 그림과 거리 소품
- 보신각은 위키미디어 사진(Korea-Seoul-Bosingak-05.jpg, CC BY-SA 3.0)을 보고 모양과 비율을 새로 만들었다. 사진은 쓰지 않았다
