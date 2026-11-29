// bottlesumo.js — Robofest 2027 BottleSumo · 타임 트라이얼 경기장 (이 저장소에만 있는 파일, umc.js 다음에 불러옵니다)
//   규정: BottleSumo 2027 V2 (robofest.net/images/2627/BottleSumo2027_V2.pdf) 의 5 Bottles · 6 Start Task · 8 Time Trial Rules
//   · 테이블: 약 75 × 182 cm, 밝은 색, 선 없음 (RoboPetCare · UMC 와 같은 테이블). 바닥은 어두운 색.
//   · 병 5개: 2리터 병 + 빨간 종이, 모래 1kg. 위치는 당일 공개 → 🎲 새 배치로 무작위.
//   · 로봇 위치·방향도 당일 공개(그 대회의 모든 타임 트라이얼에서 같음) → 배치와 함께 무작위.
//   · 출발 과제: 시작하고 3초 동안 움직이지 않기.
//   · 기록: 병 5개가 모두 떨어진 시각(완료 시간) · 로봇이 떨어진 시각(생존 시간) · 2분까지 남아 있으면 120초.
//   · 병을 떨어뜨린 뒤 3초 안에 로봇이 떨어지면 감점(순위 기준 ③). 이 3초는 기록에 넣지 않음.
//   · 순위(시드) 기준: ① 출발 과제 ② 떨어뜨린 병 수 ③ 3초 생존 ④ 완료·생존 시간 — 점수 합계는 없습니다.
//   · 대전(head-to-head)은 들어 있지 않습니다.
(() => {
  'use strict';
  const U = window.__umc; if (!U || !U.mats) return;
  const KEY = 'bs27_tt', W = 1820, H = 750, LIMIT = 120, DELAY = 3, NB = 5;
  const BOTTLE = { r: 54, hgt: 310, mass: 1 };           // 2리터 병: 지름 약 10.8cm, 높이 약 31cm, 모래 1kg
  const lang = () => { try { return window.__wb.lang(); } catch (e) { return 'ko'; } };
  const L = (ko, en) => (lang() === 'ko' ? ko : en);
  const esc = U.esc || (s => String(s));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const LABEL = 'BottleSumo 2027 · 타임 트라이얼', GROUP = 'Robofest 2027 BottleSumo';
  if (U.i18n) {
    U.i18n[LABEL] = ['BottleSumo 2027 · Time Trial', 'BottleSumo 2027 · タイムトライアル', 'BottleSumo 2027 · 计时赛', 'BottleSumo 2027 · Contrarreloj'];
    U.i18n[GROUP] = [GROUP, GROUP, GROUP, GROUP];
  }
  const DIRS = [['북', 'north'], ['북동', 'north-east'], ['동', 'east'], ['남동', 'south-east'], ['남', 'south'], ['남서', 'south-west'], ['서', 'west'], ['북서', 'north-west']];

  // ───── 배치 (경기장 좌표 mm: 가운데가 0, x = 동쪽 +, z = 남쪽 +) ─────
  //   로봇: 가장자리에서 22cm 이상 안쪽, 방향은 45° 단위. 병: 가장자리에서 12cm 이상 안쪽, 서로 25cm 이상, 로봇에서 32cm 이상.
  function gen() {
    for (let k = 0; k < 400; k++) {
      const rob = { x: ri(-W / 2 + 220, W / 2 - 220), z: ri(-H / 2 + 220, H / 2 - 220), d: ri(0, 7) };
      const b = [];
      for (let t = 0; t < 600 && b.length < NB; t++) {
        const p = [ri(-W / 2 + 120, W / 2 - 120), ri(-H / 2 + 120, H / 2 - 120)];
        if (Math.hypot(p[0] - rob.x, p[1] - rob.z) < 320) continue;
        if (b.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 250)) continue;
        b.push(p);
      }
      if (b.length === NB) return { rob, b };
    }
    return { rob: { x: 0, z: 0, d: 2 }, b: [[-700, -200], [-350, 220], [400, -230], [700, 200], [0, 250]] };
  }
  let LAY = null;
  const lay = () => LAY || (LAY = gen());
  const thOf = d => Math.PI - d * Math.PI / 4;              // d: 0 = 북 … 2 = 동 … 4 = 남 (app 의 th: π = 북, π/2 = 동, 0 = 남)

  // ───── 런 기록 ─────
  let S = null, GUIDE = false;
  const fresh = () => ({ t: -1, started: false, t0: 0, el: 0, p0: null, moved: null, out: [], fell: null, done: null, end: null, time: null, frozen: null });
  const isMine = () => { const m = U.mat && U.mat(); return !!(m && m.key === KEY); };
  function track() {
    const t = U.time(), p = U.pose(), q = U.sim();
    if (!S || t < S.t - 1e-6) S = fresh();
    const running = !!(q && q.running && !q.running.stopped);
    if (running && S.end && S.end.byStop) S = fresh();            // 끝난 뒤 다시 ▶ = 새 런
    S.t = t;
    if (S.end) return;
    // 시뮬레이터 시계는 ▶ 실행 때 0 으로 돌아가므로 0 부터 잼 (배속에서는 첫 화면이 0.1~0.2초 뒤에 오는데, 그만큼 늦게 재면 정확히 3초 기다린 로봇이 2.9초에 출발한 것으로 보임)
    if (running && !S.started) { S.started = true; S.t0 = t < 1 ? 0 : t; S.p0 = { x: p.x, z: p.z, th: p.th }; }
    if (!S.started) return;
    const el = S.el = t - S.t0;
    if (S.moved == null && (Math.hypot(p.x - S.p0.x, p.z - S.p0.z) > 2 || Math.abs(p.th - S.p0.th) > 0.01)) S.moved = el;
    for (const o of U.props()) if (o.kind === 'bottle' && o.fallen && !o._bsOut) { o._bsOut = true; S.out.push(Math.min(el, LIMIT)); }
    if (S.fell == null && q && q.fell) S.fell = el;
    if (S.out.length >= NB && S.done == null) S.done = S.out[NB - 1];
    // 끝나는 경우 (8.1 I): 다섯 번째 병이 떨어짐 → 완료 시간 / 로봇이 떨어짐 → 생존 시간 / 120초 → 120초 생존
    if (S.fell != null) S.end = S.done != null ? { kind: 'done', time: S.done } : { kind: 'fell', time: Math.min(S.fell, LIMIT) };
    else if (S.done != null) { if (el >= S.done + DELAY) S.end = { kind: 'done', time: S.done }; }   // 완료 뒤 3초 생존을 확인하고 확정
    else if (el >= LIMIT) S.end = { kind: 'limit', time: LIMIT };
    else if (!running) S.end = { kind: 'stop', time: LIMIT, byStop: true, at: el };                 // 프로그램이 끝남 = 테이블 위에 그대로 → 120초 생존으로 기록
  }
  // 순위 기준 값
  function result() {
    const startOK = S.moved == null ? (S.started && S.el >= DELAY ? true : null) : S.moved >= DELAY - 0.05;
    const last = S.out.length ? S.out[S.out.length - 1] : null;
    let surv = null;                                             // 병을 떨어뜨린 뒤 3초 생존 (병이 하나도 없으면 해당 없음)
    if (S.out.length) {
      if (S.fell != null) surv = !S.out.some(tb => S.fell - tb < DELAY && S.fell >= tb);
      else surv = S.el >= last + DELAY || (S.end && S.end.kind !== 'done' && S.end.kind !== 'fell') ? true : null;
    }
    return { startOK, bottles: Math.min(NB, S.out.length), surv, end: S.end, time: S.end ? S.end.time : null, el: S.el, moved: S.moved, fell: S.fell };
  }

  // ───── 점수판 ─────
  const sec = v => (Math.round(v * 100) / 100).toFixed(2);
  const btns = () => `<button class="small" style="margin-left:6px" onpointerdown="window.__bs.newLayout()">🎲 ${esc(L('새 배치', 'New layout'))}</button>` +
    `<button class="small" style="margin-left:4px" onpointerdown="window.__bs.guide()">📖 ${esc(GUIDE ? L('닫기', 'Close') : L('규정 요약', 'Rules'))}</button>`;
  function robotNote() {
    try {
      const h = U.robot().half; if (!h) return '';
      const w = (h.x1 - h.x0) / 10, d = (h.z1 - h.z0) / 10, big = Math.max(w, d);
      const cls = big <= 21 ? L('주니어 클래식(21cm) 이내', 'within Junior Classic (21 cm)') : big <= 30 ? L('21cm 초과 — 주니어 클래식 불가, 다른 부문(30cm) 이내', 'over 21 cm — not Junior Classic, within the other divisions (30 cm)') : L('30cm 초과 — 모든 부문에서 불가', 'over 30 cm — not allowed in any division');
      return `${L('로봇 바닥 크기', 'Robot footprint')} ${w.toFixed(1)} × ${d.toFixed(1)} cm · ${cls}`;
    } catch (e) { return ''; }
  }
  function guideHTML() {
    const li = a => '<ul style="margin:2px 0 4px 16px;padding:0">' + a.map(s => `<li>${esc(s)}</li>`).join('') + '</ul>';
    return `<div style="display:block;line-height:1.45;max-width:520px"><b>📖 ${esc(U.T(LABEL))}</b>${btns()}<br><span style="font-weight:400">` +
      `<b>${esc(L('경기', 'The run'))}</b>` + li([
        L('로봇 한 대가 병 5개를 테이블 밖으로 밀어 떨어뜨리는 시간을 잽니다 (최대 2분, 1/100초까지).', 'One robot pushes 5 bottles off the table; the time is measured (2 minutes at most, to 1/100 s).'),
        L('병: 빨간 종이를 두른 2리터 병, 모래 1kg. 위치는 로봇을 맡긴 뒤 공개되고 모든 팀이 같습니다.', 'Bottles: 2-litre bottles wrapped in red paper with 1 kg of sand. Their places are announced after impound and are the same for every team.'),
        L('로봇 위치와 방향은 심판이 알려 주며, 그 대회의 모든 타임 트라이얼에서 같습니다.', 'The judge announces the robot place and direction, the same for all Time Trials of the event.'),
        L('테이블: 약 75 × 182 cm, 밝은 색, 바닥은 어두운 색. 정확한 크기·색·밝기·모서리 모양은 당일 공개.', 'Table: about 75 × 182 cm, light colour, dark floor. Exact size, colour, brightness and edge shape are unknown until the day.')]) +
      `<b>${esc(L('출발', 'Start'))}</b>` + li([
        L('시작 버튼을 누르고 3초 동안 움직이지 않아야 합니다 (출발 과제).', 'After the start button the robot must not move for 3 seconds (Start Task).'),
        L('값은 모두 미리 프로그램에 넣어 둡니다. 테이블 위에서는 시작 버튼 하나만 누릅니다.', 'All values are pre-programmed. Only one button press on the table.')]) +
      `<b>${esc(L('기록이 멈추는 때', 'When timing stops'))}</b>` + li([
        L('다섯 번째 병이 떨어짐 → 완료 시간', 'The fifth bottle falls → Completion Time'),
        L('로봇이 떨어짐 → 생존 시간 (떨어뜨린 병 수도 기록)', 'The robot falls → Survival Time (bottle count is recorded too)'),
        L('2분이 될 때까지 테이블 위에 있음 → 120초 생존', 'Still on the table at 2 minutes → 120 s Survival Time'),
        L('병을 떨어뜨린 뒤 3초 동안 로봇이 테이블 위에 온전히 남아야 합니다 (이 3초는 기록에 넣지 않음).', 'After any bottle is pushed off the robot must stay intact on the table for 3 seconds (not counted in the time).')]) +
      `<b>${esc(L('순위(시드) 기준 — 위에서부터', 'Seeding order — top first'))}</b>` + li([
        L('① 출발 과제 완료  ② 떨어뜨린 병 수  ③ 병을 떨어뜨린 뒤 3초 생존  ④ 완료 시간 또는 생존 시간', '① Start Task  ② number of bottles  ③ staying 3 s after a bottle  ④ Completion or Survival Time')]) +
      `<span style="color:#8a94a3">${esc(L('시뮬레이터: 병은 밀어서 옮기는 근사입니다. 대전(head-to-head)은 들어 있지 않습니다.', 'Simulator: bottles are pushed in a simplified way. Head-to-head games are not included.'))}</span></span></div>`;
  }
  function info() {
    try {
      if (GUIDE) return guideHTML();
      track();
      if (S.frozen) return S.frozen;
      const r = result(), l = lay(), row = (ok, text) => `<span style="color:${ok === true ? '#12805c' : ok === false ? '#d22323' : '#8a94a3'}">${ok === true ? '✔' : ok === false ? '✖' : '·'} ${text}</span>`;
      const rows = [
        row(r.startOK, esc(L('① 출발 과제 — 3초 동안 움직이지 않기', '① Start Task — no movement for 3 s')) + (r.moved != null ? ` <b>${sec(r.moved)}${L('초에 출발', ' s')}</b>` : '')),
        row(r.bottles === NB ? true : null, esc(L('② 떨어뜨린 병', '② Bottles off the table')) + ` <b>${r.bottles} / ${NB}</b>`),
        row(r.surv, esc(L('③ 병을 떨어뜨린 뒤 3초 생존', '③ On the table 3 s after a bottle'))),
      ];
      let rec, state = '';
      if (!r.end) rec = row(null, esc(L('④ 시간', '④ Time')) + ` <b>${sec(Math.min(r.el, LIMIT))}</b> / 120.00` + (S.done != null ? ' · ' + esc(L('3초 생존 확인 중…', 'checking 3 s survival…')) : ''));
      else if (r.end.kind === 'done') { rec = row(true, esc(L('④ 완료 시간', '④ Completion Time')) + ` <b>${sec(r.time)}${L('초', ' s')}</b>`); state = r.surv === false ? L('병 5개를 모두 떨어뜨렸지만 3초 안에 로봇이 떨어졌습니다 (감점).', 'All 5 bottles are off, but the robot fell within 3 s (penalised).') : L('완료! 병 5개를 모두 떨어뜨렸습니다.', 'Complete! All 5 bottles are off.'); }
      else if (r.end.kind === 'fell') { rec = row(false, esc(L('④ 생존 시간', '④ Survival Time')) + ` <b>${sec(r.time)}${L('초', ' s')}</b>`); state = L('로봇이 테이블에서 떨어졌습니다 — 런 종료.', 'The robot fell off the table — run over.'); }
      else if (r.end.kind === 'limit') { rec = row(null, esc(L('④ 생존 시간', '④ Survival Time')) + ` <b>120.00${L('초', ' s')}</b>`); state = L('2분이 지났습니다.', 'Two minutes are up.'); }
      else { rec = row(null, esc(L('④ 생존 시간', '④ Survival Time')) + ` <b>120.00${L('초', ' s')}</b>`); state = L(`프로그램이 ${sec(r.end.at)}초에 끝났습니다 — 로봇이 테이블에 남아 있으므로 120초 생존으로 기록됩니다.`, `The program ended at ${sec(r.end.at)} s — the robot stays on the table, so 120 s Survival Time is recorded.`); }
      const d = DIRS[l.rob.d], pos = `${L('로봇', 'Robot')} x ${((l.rob.x + W / 2) / 10).toFixed(0)}cm · y ${((l.rob.z + H / 2) / 10).toFixed(0)}cm · ${L(d[0] + '쪽을 봄', 'facing ' + d[1])}`;
      const note = robotNote();
      const html = `<div style="display:block;line-height:1.45;max-width:470px"><b>${esc(U.T(LABEL))}</b>${btns()}<br>` +
        `<span style="font-weight:400">${esc(L('병 5개를 가장 빨리 테이블 밖으로 밀어내고, 로봇은 떨어지지 않기 (최대 2분)', 'Push the 5 bottles off the table as fast as you can without falling (2 min max)'))}</span><br>` +
        `<span style="font-weight:400;color:#3d8bfd">${esc(pos)}</span><br>` +
        `<span style="font-weight:400">${rows.join('<br>')}<br>${rec}</span>` +
        (state ? `<br><span style="font-weight:400;color:#c98a1a">${esc(state)}</span>` : '') +
        (note ? `<br><span style="font-weight:400;color:#8a94a3">${esc(note)}</span>` : '') + `</div>`;
      if (r.end) S.frozen = html;
      return html;
    } catch (e) { return ''; }
  }

  // ───── 경기장 ─────
  const mat = {
    key: KEY, label: LABEL, bs: true, w: W, h: H, raise: 45, side: 0x8d8f94, max: NB,
    get start() { const r = lay().rob; return { x: r.x, z: r.z, th: thOf(r.d) }; },
    task: () => L('병 5개를 가장 빨리 테이블 밖으로 밀어내기', 'Push the 5 bottles off the table as fast as possible'),
    draw(c) { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, W, H); },   // 밝은 색 테이블 — 선·표시 없음 (가장자리는 바닥과의 밝기 차로 찾음)
    props() { return lay().b.map(([x, z], i) => ({ kind: 'bottle', shape: 'cyl', r: BOTTLE.r, hgt: BOTTLE.hgt, mass: BOTTLE.mass, color: 0xd22323, band: 0xf2f2f2, x, z, tag: String(i + 1) })); },
    info,
  };
  U.mats[KEY] = mat;

  const sel = document.querySelector('#simMat');
  if (sel && !sel.querySelector(`[value="${KEY}"]`)) {
    const og = document.createElement('optgroup'); og.dataset.ko = GROUP; og.label = U.T(GROUP);
    const o = document.createElement('option'); o.value = KEY; o.dataset.ko = LABEL; o.textContent = U.T(LABEL); og.appendChild(o);
    const ref = sel.querySelector('option[value="image"]'); sel.insertBefore(og, ref ? (ref.closest('optgroup') || ref) : null);
  }
  // 다시 그리기 (🎲 새 배치 · 📖 · set). 프로그램이 돌고 있으면 먼저 ■ 정지 — 그대로 두면 화면에는 멈춘 것으로 나오는데 로봇은 새 배치에서 계속 움직임.
  const redraw = () => {
    if (!isMine() || !sel || typeof sel.onchange !== 'function') return;
    try { const q = U.sim(), stop = document.querySelector('#simStop'); if (q && q.running && !q.running.stopped && stop) stop.click(); } catch (e) { }
    S = null; sel.value = KEY; sel.onchange({ target: sel });
  };
  // 경기장을 고를 때마다 새 배치 (🎲 · 📖 · set 은 sel.onchange 를 바로 불러 이 길을 지나지 않음)
  if (sel) sel.addEventListener('change', e => { if (e.target.value === KEY) LAY = null; GUIDE = false; S = null; }, true);
  // 점수판이 경기장을 가리지 않도록 화면을 점수판 높이만큼 아래로 (umc.js 가 UMC·Robofest 경기장에 하는 것과 같음)
  const lower = () => {
    try {
      const k = U.ctl && U.ctl(), q = U.sim(), box = document.querySelector('#simScoreBox'), cv = document.querySelector('#simCanvas');
      if (!isMine() || !k || !box || box.hidden || !cv || (q && q.cam === 'follow') || typeof k._pan !== 'function') return;
      const b = box.getBoundingClientRect(), c = cv.getBoundingClientRect(), cover = Math.max(0, Math.min(b.bottom, c.bottom) - c.top);
      if (cover < 40) return;
      k.enablePan = true; k.screenSpacePanning = true; k._pan(0, Math.min(cover * 0.55, c.height * 0.35)); k.update();
    } catch (e) { }
  };
  if (sel) sel.addEventListener('change', e => { if (e.target.value === KEY) setTimeout(lower, 300); });

  window.__bs = {
    key: KEY,
    lay: () => JSON.parse(JSON.stringify(lay())),
    set(l) { LAY = JSON.parse(JSON.stringify(l)); GUIDE = false; redraw(); },   // 정해진 배치로 연습 · 테스트
    newLayout() { LAY = null; GUIDE = false; redraw(); },
    guide() { GUIDE = !GUIDE; redraw(); },
    result: () => (S ? result() : null),
  };
})();
