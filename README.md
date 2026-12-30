# 복 터지는 밤

여덟 도시의 새해를 현지 시각에 맞춰 함께 보는 3D 웹. Cloudflare Workers와 Durable Objects에서 돈다.

- `web/weather.js`: 날씨 표현. 입김은 영하부터, 흔들림은 초속 2m, 바람 소리는 5m를 넘는 바람부터
- `site.json`: 이름, 주소. 여기만 바꾸면 화면, 제목, 공유 태그가 모두 바뀐다. `url`은 첫 배포 뒤 실제 주소로 채운다
- `web/`: 화면 원본과 도시 지도. `src/server.js`: 서버, `src/rules.js`: 입력 검사, 정원, 요금 계산
- `web/streets.js`, `web/assets/`: 첫 화면 뒤에 입히는 도시별 거리. 만드는 법은 `art/README.md`
- `tools/fix-walls.py`: 지도에서 겹친 건물 정리. `web/data.json`을 새로 만들면 다시 실행한다 (`npm test`가 겹친 벽을 찾아낸다)
- `npm install`, `npm run dev`(내 컴퓨터에서 실행), `npm test`, `npm run deploy`
- `main`에 올리면 Cloudflare가 시험과 빌드를 거쳐 배포한다 (Workers Builds). 지금 배포된 커밋은 사이트의 `/version.txt`에서 본다
- `HOW_I_USE_CLAUDE.md`: Claude를 어떻게 썼는지 적은 기록, `CLAUDE.md`: Claude가 따르는 작업 방식
- [`specs/`](specs/README.md): 기능마다 한 쪽짜리 명세(동작, 예외, 완료 기준). 바꾸기 전에 쓰는 테크 스펙은 `specs/tech/`, 명세와 구현의 순서 기록은 [`specs/HISTORY.md`](specs/HISTORY.md)
- `PREVIEW=1 node build.mjs`: 주소 뒤 `?preview`로 시간과 날씨를 바꾸는 시험판. 배포본에는 들어가지 않는다

## 시험
- `sh test/serve.sh`로 서버를 띄우고 `node test/load.mjs`(부하), `node test/attack.mjs`(조작한 요청)
- 시험판을 띄우고 `BASE=주소 node test/together.mjs`(두 사람), `test/solo.mjs`(예산 0일 때), `test/quiet.mjs`(0시에 글자 숨기기), `test/play.mjs`(기다리며 놀기), `test/wish.mjs`(소원 빌기), `test/luck.mjs`(복주머니 모으기), `test/npc.mjs`(NPC가 제자리에서 돌지 않는지), `test/weather.mjs`(눈, 비, 바람, 입김, 소리), `test/district.mjs`, `test/quarter.mjs`, `test/streets.mjs seoul [phone]`(도시별 거리). 같은 서버에서는 한 번에 하나씩 돌린다
- 불꽃: `CITY=seoul SHOTS=2,9.6,17 BASE=주소 node test/fireworks.mjs`(장면 찍기, 번쩍임 재기), `test/same.mjs`(두 화면의 불꽃이 같은지)

## 함께 보기만 끄기
Cloudflare 대시보드 > Workers > bok-night > Settings > Variables에서 `BUDGET_USD`를 `0`으로 바꾼다. 15초쯤 뒤 모두 혼자 보기로 넘어간다. 다음 배포 때는 wrangler.jsonc의 값으로 돌아간다.

## 불꽃 미리 보기 (운영자만)
주소 끝에 `#key=키`를 붙여 열면 "10초 카운트다운 보기"와 "날씨 바꿔 보기"(함박눈, 강풍, 영하 10도, 눈보라, 비바람)가 나온다. `site.json`의 `rehearsal`에는 키의 SHA-256만 둔다. `false`로 바꾸면 배포본에서 빠진다.
