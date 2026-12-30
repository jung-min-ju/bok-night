# 타이베이, 홍콩, 두바이 구역의 자료와 만드는 법

## 참고한 사진
눈으로 보고 비율, 색, 재료를 맞추는 데만 썼다. 사진 파일이나 사진에서 오려 낸 무늬는 저장소와 배포본에 없다. 구글 지도와 스트리트뷰는 쓰지 않았다. 저작자와 라이선스는 2026-12-30에 위키미디어 공용의 파일 정보로 확인했다.

| 도시 | 사진 (위키미디어 공용 파일 이름) | 저작자 | 라이선스 |
| --- | --- | --- | --- |
| 타이베이 | 2010 07 22500 6996 Xinyi District, Taipei, Buildings, Streets in Taipei, Taipei Metro, Taiwan.JPG | Lord Koxinga | CC BY-SA 3.0 |
| 타이베이 | 2010 07 22260 6950 Xinyi District, Taipei, Buildings in Taipei, Taipei 101, Observation, Streets in Taipei, Taiwan.JPG | Lord Koxinga | CC BY-SA 3.0 |
| 홍콩 | Tsim Sha Tsui, Clock Tower.JPG | HK Arun | CC BY-SA 3.0 |
| 홍콩 | Hong Kong Cultural Centre Outside View.jpg | WiNG | CC BY-SA 3.0 |
| 홍콩 | Tsim Sha Tsui Promenade with Victoria Harbour view.jpg | Ceeseven | CC BY-SA 3.0 |
| 홍콩 | Hong Kong, 1987 (6889100479).jpg | Nathan Hughes Hamilton | CC BY 2.0 |
| 두바이 | Souk Al Bahar @ Downtown Dubai (15691803028).jpg | Guilhem Vellut | CC BY 2.0 |
| 두바이 | Souk Al Bahar view from across bridge, May 2011 (5768833694).jpg | krebsmaus07 | CC BY 2.0 |
| 두바이 | Souq Al Bahar From Burj Khalifa, Dubai (7997597156).jpg | Fabio Achilli | CC BY 2.0 |

## 그 밖의 자료
- 건물과 길의 위치: `web/data.json`의 지도 자료 (OpenStreetMap 기여자, Overture Maps). 화면 아래 표시에 이미 들어 있다.
- 무늬: 외벽, 간판, 바닥을 모두 `tex.html`에서 코드로 그렸다. 간판은 약국, 국수, 안경처럼 업종 이름만 쓰고 실제 가게 이름과 로고는 넣지 않았다.
- 간판 글꼴: Noto Sans TC, Noto Serif TC, Noto Kufi Arabic (SIL Open Font License 1.1). 그림으로 그려 넣어 글꼴 파일은 배포하지 않는다.
- 두바이의 탑은 윤곽만 닮은 단순한 모양이다. 실제 도면이나 치수, 이름, 로고를 쓰지 않았다. `TOWER=old`를 붙여 굽고 `web/index.html`의 `OLD_TOWER`를 1로 바꾸면 이전의 가상 탑이 나온다.
- 잎, 돌바닥, 차도 무늬도 `tex.html`에서 코드로 그렸다. 등, 화분, 노점, 방석 자리, 먼 산은 모두 `lib.py`와 도시 파일이 만드는 모양이다. 산사(sansatemple.com)에서는 빛과 재질의 방향만 참고했고 그림, 모델, 코드는 가져오지 않았다.

## 밤 불빛
- 등과 가게 앞, 간판의 자리에 Blender 등을 놓고 Cycles로 벽과 소품의 꼭짓점, 시작점 둘레 바닥 한 장(`ground_l.webp`)에 굽는다. 실제 등 계산이 없어 휴대폰에서도 느려지지 않는다.
- `ground_m.webp`는 차도(R), 오솔길(G), 그늘과 얼룩(B)이다. 바닥 돌 무늬 위에 겹친다.
- `string()`으로 건 줄과 등은 0시 20초 전부터 불꽃이 끝날 때까지 화면에서 걷는다. 하늘의 숫자와 글자를 가리지 않게 하기 위해서다.
- 빨리 확인할 때는 `FAST=1`을 붙인다. 내보낼 때는 붙이지 않는다.

## 다시 만들기
Blender 5.3의 파이썬 모듈(bpy)과 numpy, pillow가 필요하다.

```sh
cd tools/streets
npm i --no-save --prefix /tmp/f @fontsource/noto-sans-tc @fontsource/noto-serif-tc @fontsource/noto-kufi-arabic
FONTS=/tmp/f/node_modules node tex.mjs            # out/ 에 무늬
python taipei.py ../../web/assets/taipei          # hongkong.py, dubai.py도 같다
```

결과는 도시마다 `near.bin.gz`(가까운 구역), `far.bin.gz`(먼 구역), 무늬 webp, `street.json`(시작점, 못 걷는 자리, 숨길 단순한 건물)이다. 읽는 쪽은 `web/district.js`, 확인은 `test/district.mjs`다.
