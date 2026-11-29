# Robofest 시뮬레이터 독립판 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** mindstorms-cad 의 시뮬레이터에서 Robofest(RoboPetCare · UMC · Vcc)만 남긴 독립 배포용 정적 사이트를 만든다.

**Architecture:** 캐드의 엔진 파일(app.js 등)은 고치지 않고 그대로 복사한다. 독립판의 차이는 새 `index.html`(스크립트 목록·제목)과 `robofest.js`(시뮬레이터로 바로 시작, 경기장·블록·버튼 걸러 내기) 두 파일에만 둔다. `tools/sync_from_cad.py` 가 캐드 저장소에서 엔진 파일을 다시 가져온다.

**Tech Stack:** 정적 HTML/JS (three.js·Blockly 는 app.js/vendor 에 포함), 테스트는 Python + Playwright(Chromium), GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-11-29-robofest-sim-design.md`

## Global Constraints
- 가져온 파일(app.js, data.js, wordblock-sync.js, umc.js, rfmodels.js, rfmodels.json, rfguide.js, classes.js, fixes.js, simports.js, simsave.js, simsplit.js, vendor/blockly*, blockly_msgs.js, jszip.min.js, vcc.html, logo.png)은 한 글자도 고치지 않는다.
- 넣지 않는 파일: huskylens.js trainmodel.js line2.js nnviz.js vla.js bc.js vlaviz.js real.js overcam.js othelloai.js cadx.js cadmech.js axes.js, vendor/apriltag, vla-helper.
- 경기장 목록에는 `rf27_jr rf27_sr umc1..5_jr/sr` 12개만. 기본 = `rf27_jr`.
- 5개 언어 전환 유지. 콘솔 오류 0.
- 기존 mindstorms-cad 저장소는 바꾸지 않는다.

## Review Focus
- 캐드에서 저장해 둔 블록 파일(.json)에 뺀 블록(VLA·카메라·ESP32)이 들어 있을 때 → 열기가 죽지 않고 나머지 블록은 열려야 한다.
- 같은 github.io 출처라 캐드의 localStorage 자동 저장이 독립판에서 보일 때 → 독립판은 캐드에서 고른 다른 경기장(오셀로 등)으로 시작하지 않아야 한다.
- 좁은 화면(휴대폰 폭 400px) → 시뮬레이터와 블록 창이 모두 보여야 한다.
- 영어로 바꿨을 때 → 걸러 낸 경기장·버튼이 다시 나타나지 않아야 한다.
- 로봇이 없는 상태(자동 불러오기 실패, 오프라인) → 기본 로봇으로 실행돼야 한다.

---

### Task 1: 뼈대 — 파일 가져오기 + 동기화 스크립트
**Files:** Create `tools/sync_from_cad.py`, `.gitignore`; 가져온 파일 전부.
**Interfaces:** Produces `python3 tools/sync_from_cad.py <mindstorms-cad 경로> [--check]` — 위 목록을 복사, `--check` 는 다르면 종료 코드 1. `classes/robofest27`, `classes/UMC 예제`, `classes/README.md` 포함. 캐드 커밋 해시를 `CAD_VERSION` 파일에 적는다.
- [ ] 스크립트 작성 → 실행 → `--check` 통과 → 커밋

### Task 2: index.html + robofest.js
**Files:** Create `index.html`(캐드 index.html 에서 스크립트 목록·제목·머리말만 바꾼 것 — sync 스크립트가 `--html` 로 다시 만들 수 있게 변환 규칙을 스크립트에 둔다), `robofest.js`, `tests/run.py`.
**Interfaces:** Produces `window.__rfSim = { mats: string[], hiddenBlocks: string[] }`.
- [ ] 실패하는 테스트: `page-load`(시뮬레이터 모드 `body.sim`, 콘솔 오류 0, `#simMat` 값이 정확히 12개·선택 = rf27_jr), `no-excluded`(전역 `__vla __bc __husky __real __overcam __othelloAI __trainModel __nnviz __vlaviz` 없음, 도구 상자에 뺀 블록 없음, 뺀 버튼 안 보임), `mats-all`(12개 모두 골라 오류 없음), `lang-en`(영어 전환 뒤에도 12개)
- [ ] robofest.js 구현: 시작 시 `__wb.enterSim()`, 경기장 걸러 내기, 조립 화면으로 가는 버튼 숨김, 도구 상자에서 카메라·허스키·ESP32·VLA·따라 하기·신경망 블록 제거, 학습·AI 튜터 등 뺀 기능 버튼 숨김, 머리말에 Vcc 링크, RF Robot 자동 불러오기
- [ ] 테스트 통과 → 커밋

### Task 3: 캐드와 같은 결과 확인
**Files:** Modify `tests/run.py`.
- [ ] 테스트 `rf-solution`: RF Robot (5) 을 열고 rfguide 의 전체 블록을 넣어 주니어·시니어 실행 → 100점(캐드 메모와 같은 값). `umc-run`: UMC 예제 하나 실행해 점수판이 나옴. `simsave`: 블록 저장·열기, 뺀 블록이 든 파일 열기(Review Focus 1). `vcc`: 캐드 테스트 t_vcc 그대로. `narrow`: 400px.
- [ ] 통과 → 커밋

### Task 4: README · Actions · 묶음
**Files:** Create `README.md`, `.github/workflows/tests.yml`, `.nojekyll`.
- [ ] README(쓰는 법, 캐드에서 다시 가져오기, GitHub Pages 올리기) → 전체 테스트 → 커밋 → zip
