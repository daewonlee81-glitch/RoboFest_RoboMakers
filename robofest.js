// robofest.js — Robofest 시뮬레이터 전용 덧붙임 (모든 스크립트 다음에 불러옵니다)
//   로보메이커스 캐드의 엔진 파일은 그대로 두고, 이 파일이 화면을 "Robofest 전용"으로 바꿉니다.
//   · 열면 바로 로봇 시뮬레이터 (조립 화면으로 가는 버튼은 숨김)
//   · 경기장 목록: Robofest 2027 Game · RoboPetCare + BottleSumo 타임 트라이얼(bottlesumo.js) + UMC 미지 미션 5종만
//   · 블록 상자에서 AI 카메라 · 게임패드 · 허스키렌즈 · ESP32 묶음 숨김, AI 카메라 칸 · 🎓 학습 버튼 숨김
//   · 처음 열 때(저장된 로봇이 없을 때) RF Robot 을 불러옵니다
//   · 머리말에 Vcc Deep Safari 연결
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const ALLOW = k => /^(rf27|umc\d+)_(jr|sr)$/.test(k) || k === 'bs27_tt';
  const DEFAULT_MAT = 'rf27_jr';
  const ROBOT = 'classes/robofest27/RF Robot (5).ldr';
  // 블록 상자에서 숨기는 묶음 = 이 블록들로만 이루어진 묶음
  const HIDE_BLOCK = /^(rm_ai_|spike_ai_|rm_husky_|rm_esp_|rm_eio_|rm_es_|rm_pad_)/;
  const lang = () => { try { return window.__wb.lang(); } catch (e) { return 'ko'; } };
  const TITLE = { ko: ['Robofest 시뮬레이터', 'RoboPetCare · UMC · Vcc'], en: ['Robofest Simulator', 'RoboPetCare · UMC · Vcc'] };

  const css = document.createElement('style');
  css.textContent = `header .modeseg,#btnNew,#btnExport,#btnCards,#aiBox,#simTrain,#simExtLink,#loadedPop{display:none!important}
#rfVcc{text-decoration:none;display:inline-flex;align-items:center;padding:4px 10px;border:1px solid var(--line,#d5dbe2);border-radius:6px;color:inherit;font-size:13px;background:var(--panel,#fff);white-space:nowrap}
#rfVcc:hover{border-color:var(--accent,#0b7fab)}`;
  document.head.appendChild(css);

  // ── 머리말 ──
  function header() {
    const h = $('header h1'); if (!h) return;
    const [a, b] = TITLE[lang()] || TITLE.en;
    if (h.dataset.rf !== a) { h.textContent = a; const s = document.createElement('small'); s.textContent = b; h.appendChild(s); h.dataset.rf = a; }
    document.title = TITLE.ko[0] === a ? 'Robofest 시뮬레이터' : 'Robofest Simulator';
    if (!$('#rfVcc')) {
      const l = document.createElement('a'); l.id = 'rfVcc'; l.href = 'vcc.html'; l.textContent = 'Vcc · Deep Safari ↗';
      l.title = 'Robofest 2027 Vcc (Vision Centric Challenge) 시뮬레이터';
      const st = $('#status'); if (st && st.parentNode) st.parentNode.insertBefore(l, st); else h.parentNode.appendChild(l);
    }
  }

  // ── 경기장 목록 ──
  function mats() {
    const sel = $('#simMat'); if (!sel) return [];
    for (const o of [...sel.querySelectorAll('option')]) if (!ALLOW(o.value)) o.remove();
    for (const g of [...sel.querySelectorAll('optgroup')]) if (!g.querySelector('option')) g.remove();
    // 순서: Robofest 게임 → BottleSumo → UMC
    const grp = q => { const o = sel.querySelector(q); return o && o.closest('optgroup'); };
    const want = [grp('option[value^="rf27_"]'), grp('option[value^="bs27_"]')].filter(Boolean);
    want.forEach((g, i) => { if (sel.children[i] !== g) sel.insertBefore(g, sel.children[i] || null); });
    return [...sel.options].map(o => o.value);
  }
  function pickDefault() {
    const sel = $('#simMat'); if (!sel || !sel.options.length) return;
    let cur = ''; try { cur = window.__cad.model.sim && window.__cad.model.sim.mat || ''; } catch (e) { }
    const want = ALLOW(cur) ? cur : DEFAULT_MAT;
    if (sel.value !== want || cur !== want) { sel.value = want; sel.dispatchEvent(new Event('change', { bubbles: true })); }
  }

  // ── 블록 상자 ──
  const hidden = new Set();
  function toolbox() {
    let ws; try { ws = window.__wb.ws(); } catch (e) { return; }
    const tb = ws && ws.getToolbox && ws.getToolbox(); if (!tb) return;
    if (!ws.__rfWrap) { // 언어를 바꾸면 앱이 블록 상자를 다시 만들므로 그때마다 다시 숨김
      const up = ws.updateToolbox.bind(ws);
      ws.updateToolbox = d => { const r = up(d); try { toolbox(); } catch (e) { } return r; };
      ws.__rfWrap = true;
    }
    for (const it of tb.getToolboxItems()) {
      if (!it.getContents || !it.hide) continue;
      const c = it.getContents(); if (!Array.isArray(c)) continue;
      const types = c.map(x => x && x.type).filter(Boolean);
      if (types.length && types.every(t => HIDE_BLOCK.test(t))) { it.hide(); types.forEach(t => hidden.add(t)); }
    }
    // 아래 묶음이 모두 숨겨져 혼자 남은 구분선도 숨김
    const items = tb.getToolboxItems();
    items.forEach((it, i) => { if (it.getContents || !it.getDiv) return;
      const rest = items.slice(i + 1).some(x => x.getContents && (!x.isVisible || x.isVisible()));
      const d = it.getDiv(); if (d) d.style.display = rest ? '' : 'none'; });
  }

  // ── 처음 열 때 RF Robot ──
  async function robot() {
    let M; try { M = window.__cad.model; } catch (e) { return; }
    if (!M || (M.parts || []).length) return; // 이미 로봇이 있음 (자동 저장된 내 로봇)
    const inp = $('#fileIn'); if (!inp || typeof DataTransfer !== 'function') return;
    try {
      const r = await fetch(ROBOT.split('/').map(encodeURIComponent).join('/'), { cache: 'no-cache' }); if (!r.ok) return;
      const dt = new DataTransfer(); dt.items.add(new File([await r.blob()], 'RF Robot.ldr', { type: 'text/plain' }));
      inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
      for (let i = 0; i < 200 && !(window.__cad.model.parts || []).length; i++) await new Promise(f => setTimeout(f, 50));
      await new Promise(f => setTimeout(f, 600));
    } catch (e) { /* 오프라인 등 — 기본 로봇으로 계속 */ }
  }

  function sim() { try { if (!document.body.classList.contains('sim')) window.__wb.enterSim(); } catch (e) { } }

  // ── 로봇 파일을 열면 시뮬레이터 로봇을 다시 만듦 ──
  //   캐드에서는 CAD ↔ 시뮬레이터를 오갈 때 로봇이 다시 만들어지지만, 여기에는 조립 화면이 없어서
  //   모델이 바뀐 것을 보고(열기 · 수업 도면 · ↶) 부품 그림이 다 만들어지면 시뮬레이터를 다시 엽니다.
  let seenModel = null, seenParts = -1, busy = false;
  async function watch() {
    if (busy) return;
    let cad; try { cad = window.__cad; } catch (e) { return; }
    const M = cad && cad.model; if (!M) return;
    const n = (M.parts || []).length;
    if (M === seenModel && n === seenParts) return;
    try { if (cad.ext.simRunning) return; } catch (e) { }
    busy = true;
    try {
      for (let i = 0; i < 150 && cad.objs && cad.objs.size < (cad.model.parts || []).length; i++) await new Promise(f => setTimeout(f, 40));
      seenModel = cad.model; seenParts = (cad.model.parts || []).length;
      try { window.__wb.enterSim(); } catch (e) { }
      await new Promise(f => setTimeout(f, 300));
      mats(); pickDefault(); toolbox();
    } finally { busy = false; }
  }

  async function start() {
    header(); mats();
    const sel = $('#simMat'); if (sel) new MutationObserver(() => mats()).observe(sel, { childList: true, subtree: true });
    const h = $('header h1'); if (h) new MutationObserver(() => header()).observe(h, { childList: true, characterData: true, subtree: true });
    const ls = $('#langSel'); if (ls) ls.addEventListener('change', () => setTimeout(() => { header(); mats(); toolbox(); }, 0));
    sim();
    await robot();
    await watch();
    sim(); mats(); pickDefault(); toolbox();
    guardBlocks();
    setInterval(watch, 400);
    window.__rfSim.ready = true;
  }

  // ── 캐드에서 저장한 코드·로봇 파일에 이 시뮬레이터에 없는 블록(VLA · 따라 하기 등)이 들어 있을 때 ──
  //   그대로 두면 블록 창이 비거나 반만 열린 채 조용히 실패합니다. 블록을 넣기 전에 먼저 살펴보고,
  //   없는 블록이 있으면 넣지 않고 직전 블록으로 되돌린 뒤 이유를 알려 줍니다.
  let lastGood = null, snapT = 0;
  function guardBlocks() {
    const B = window.Blockly, S = B && B.serialization && B.serialization.workspaces; if (!S || S.__rf) return;
    let ws; try { ws = window.__wb.ws(); } catch (e) { return; } if (!ws) return;
    const snap = () => { try { if (ws.getAllBlocks(false).length) lastGood = S.save(ws); } catch (e) { } };
    snap();
    ws.addChangeListener(() => { clearTimeout(snapT); snapT = setTimeout(snap, 150); });
    const missing = st => { const out = new Set();
      (function walk(o, d) { if (!o || typeof o !== 'object' || d > 400) return;
        if (Array.isArray(o)) { for (const x of o) walk(x, d + 1); return; }
        if (typeof o.type === 'string' && !B.Blocks[o.type]) out.add(o.type);
        for (const k in o) if (k !== 'fields' && k !== 'extraState' && k !== 'data') walk(o[k], d + 1); })(st && st.blocks, 0);
      return [...out]; };
    const load0 = S.load;
    S.load = function (state, target, opts) {
      const miss = target === ws ? missing(state) : [];
      if (!miss.length) return load0.apply(this, arguments);
      if (lastGood) { try { load0.call(this, lastGood, target, opts); } catch (e) { } }
      const msg = lang() === 'ko' ? `이 시뮬레이터에 없는 블록(${miss.slice(0, 3).join(', ')})이 들어 있어 프로그램을 열지 않았습니다 — 로보메이커스 캐드에서 여세요`
        : `This program uses blocks that are not in this simulator (${miss.slice(0, 3).join(', ')}) and was not opened — use RoboMakers CAD`;
      window.__rfSim.lastMsg = msg;
      setTimeout(() => { try { window.__cad.ext.status(msg); } catch (e) { } }, 50); // 앱의 "불러옴" 안내 뒤에 보이도록
    };
    S.__rf = true;
  }

  window.__rfSim = { ready: false, allow: ALLOW, mats: () => [...($('#simMat') || { options: [] }).options].map(o => o.value), hiddenBlocks: () => [...hidden] };
  const wait = () => { const l = $('#loading'); if (l && l.hidden && window.__wb && window.__wb.enterSim) start(); else setTimeout(wait, 100); };
  wait();
})();
