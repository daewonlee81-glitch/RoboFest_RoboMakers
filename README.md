# Robofest 시뮬레이터 (RoboMakers)

Robofest 연습용 로봇 시뮬레이터입니다. 로보메이커스 캐드(mindstorms-cad)의 시뮬레이터에서 Robofest 부분만 떼어 낸 독립판으로, 크롬에서 블록 코딩으로 로봇을 움직여 봅니다.

## 들어 있는 것
- **Robofest 2027 Game · RoboPetCare** (주니어 · 시니어): 182×75cm 테이블, 점수판, 🎲 새 배치, 📖 단계별 설명(RF Robot 풀이와 Pybricks 코드)
- **BottleSumo 2027 · 타임 트라이얼**: 병 5개(2리터 · 모래 1kg)를 테이블 밖으로 밀어내는 시간. 🎲 새 배치(병 위치 · 로봇 위치와 방향), 출발 과제(3초), 떨어뜨린 병 수, 3초 생존, 완료·생존 시간을 규정의 순위 기준 순서로 표시, 📖 규정 요약. 대전(head-to-head)은 없음. 규정: BottleSumo 2027 V2
- **UMC 미지 미션 챌린지 5종** (주니어 · 시니어): 바코드 내비게이터 · 사다리 세기 · 컵 밀기 · 도형 탐정 · 10cm 앞에 서기
- **Vcc 2027 Deep Safari** (`vcc.html`, 머리말의 "Vcc · Deep Safari ↗")
- 블록 코딩(워드블록), 💾 코드 저장 · 📂 코드 열기, 🐍 파이썬 코드 보기, 실제 허브(Pybricks) 연결 · 다운로드
- 로봇: 처음 열면 RF Robot, **열기**로 내 `.ldr` 로봇, **📥 수업 도면**(이 저장소의 `classes/` 폴더), 포트 연결

## 뺀 것 (로보메이커스 캐드에는 그대로 있음)
조립(CAD) 화면 · 조립카드, AI 카메라 · 게임패드 · 허스키렌즈 · ESP32 블록, VLA 도우미 · 따라 하기 학습 · 신경망 보기 · 자동 튜닝 학습, 실제 로봇 연동(real2sim) · 천장 웹캠 보정, 다른 경기장(오셀로 · 라인 · 축구 · Botball 등).

캐드에서 저장한 코드 파일에 여기 없는 블록이 들어 있으면 열지 않고 안내만 띄웁니다(원래 블록은 그대로).

## 자동 저장
이 사이트의 자동 저장은 브라우저에 `rfsim:` 이름으로 따로 둡니다. 같은 `github.io` 주소의 로보메이커스 캐드에서 만들던 모델·프로그램과 섞이지 않습니다.

## 파일
| 파일 | 내용 |
|---|---|
| `index.html` | 캐드의 index.html 에서 스크립트 목록과 제목만 바꾼 것 (빌드 스크립트가 만듦 — 손으로 고치지 않음) |
| `bottlesumo.js` | **이 저장소에만 있는 파일.** BottleSumo 타임 트라이얼 경기장 |
| `robofest-pre.js` · `robofest.js` | **이 저장소에만 있는 파일.** 독립판의 차이(바로 시뮬레이터, 경기장·블록 걸러 내기, RF Robot 자동 열기, 자동 저장 분리)는 모두 여기 |
| `app.js` `data.js` `umc.js` `rfguide.js` `rfmodels.*` `wordblock-sync.js` `classes.js` `simports.js` `simsave.js` `simsplit.js` `fixes.js` `vendor/` `vcc.html` | 캐드에서 **그대로** 가져온 파일 (고치지 않음) |
| `classes/` | 수업 도면: `robofest27`(RF Robot), `UMC 예제` |
| `CAD_VERSION` | 가져온 캐드 저장소의 커밋 |
| `tools/sync_from_cad.py` | 캐드에서 다시 가져오는 빌드 스크립트 |
| `tests/run.py` | 자동 테스트 |

## 캐드가 바뀌었을 때 다시 가져오기
```bash
git clone https://github.com/daewonlee81-glitch/mindstorms-cad ../mindstorms-cad   # 처음 한 번
python3 tools/sync_from_cad.py ../mindstorms-cad --dry-run   # 무엇이 바뀌는지 보기
python3 tools/sync_from_cad.py ../mindstorms-cad             # 가져오기
python3 tests/run.py                                         # 확인 (약 10분)
```
빌드 스크립트의 안전 장치
- 스크립트 맨 위 목록에 적힌 파일만 다룹니다. `robofest.js`, `bottlesumo.js`, `README.md`, `tests/` 같은 이 저장소의 파일은 건드리지 않고, 아무것도 지우지 않습니다.
- 캐드 폴더는 읽기만 하고, 이 저장소 밖에는 쓰지 않습니다. 심볼릭 링크와 폴더 밖을 가리키는 경로는 거부합니다.
- 원본 파일이 하나라도 없거나, 캐드의 index.html 에 모르는 스크립트가 생겼거나, 쓸 자리가 이상하면 **아무것도 바꾸지 않고** 멈춥니다(종료 코드 2). 새 스크립트가 생겼다고 멈추면 스크립트의 `COPY`(가져오기) 또는 `DROP_SCRIPTS`(빼기) 목록에 넣으세요.
- 외부 명령(셸 · git 포함)을 하나도 실행하지 않고, 네트워크를 쓰지 않습니다.
- 아무것도 지우지 않으므로, 캐드에서 없어진 수업 도면은 여기 남습니다(필요하면 손으로 지움).
- 이 동작은 `python3 tests/run.py -k sync` 가 30가지 경우로 확인합니다.

## GitHub Pages 에 올리기
1. GitHub 에서 빈 저장소를 만듭니다 (예: `robofest-sim`).
2. 이 폴더 전체를 `main` 에 올립니다.
3. Settings → Pages → Branch: `main` / `(root)` → Save.
4. 1~2분 뒤 `https://<계정>.github.io/<저장소>/` 로 접속합니다.

"📥 수업 도면"은 올린 저장소의 `classes/` 폴더를 읽으므로, 도면을 추가하려면 그 폴더에 `.ldr` 을 올리면 됩니다.

## 테스트
```bash
pip install playwright && python -m playwright install chromium
python3 tests/run.py            # 전체
python3 tests/run.py -k sync    # 빌드 스크립트 안전성만
```

## 저작권 · 출처
부품 데이터: LDraw.org Parts Library (CC BY 4.0). 3D: three.js (MIT). 블록: Blockly (Apache-2.0). 물리엔진: Rapier (`vendor/RAPIER_LICENSE.txt`). mpy-cross (`vendor/MPYCROSS_LICENSE.txt`). Robofest 는 Lawrence Technological University 의 대회이며, 이 시뮬레이터는 공식 도구가 아닌 연습용입니다.
