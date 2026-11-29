// robofest.js — Robofest 시뮬레이터 전용 덧붙임 (모든 스크립트 다음에 불러옵니다)
//   로보메이커스 캐드의 엔진 파일은 그대로 두고, 이 파일이 화면을 "Robofest 전용"으로 바꿉니다.
//   · 첫 화면 = 종목 선택: Robofest 게임 · BottleSumo · UMC(예시) · VCC(예시). 고르면 그 종목으로 입장합니다.
//       주소에 ?event=game | bs | umc 를 붙이면 그 종목으로 바로 들어갑니다. 머리말의 "← 종목 선택"으로 돌아옵니다.
//   · 종목마다 경기장 목록과 기본 로봇이 다릅니다 (EVENTS).
//   · 조립 화면으로 가는 버튼, AI 카메라 칸 · 🎓 학습 버튼 숨김. 블록 상자에서 AI 카메라 · 게임패드 · 허스키렌즈 · ESP32 묶음 숨김.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  // 종목: mats = 경기장, mat = 기본 경기장, robot = 기본 로봇(수업 도면), vcc 는 다른 페이지로 감
  const EVENTS = {
    game: { mats: k => /^rf27_(jr|sr)$/.test(k), mat: 'rf27_jr', robot: 'classes/robofest27/RF Robot (5).ldr',
      ko: ['Robofest 게임', 'RoboPetCare 2027 — 주니어 · 시니어, 단계별 풀이'], en: ['Robofest Game', 'RoboPetCare 2027 — Junior · Senior, step-by-step solution'] },
    bs: { mats: k => k === 'bs27_tt', mat: 'bs27_tt', robot: 'classes/bottlesumo/BS Robot.ldr',
      ko: ['보틀스모', 'BottleSumo 2027 타임 트라이얼 — 병 5개 밀어내기'], en: ['BottleSumo', 'BottleSumo 2027 Time Trial — push 5 bottles off'] },
    umc: { mats: k => /^umc\d+_(jr|sr)$/.test(k), mat: 'umc3_jr', robot: 'classes/UMC 예제/3 컵 밀기 (주니어).ldr',
      ko: ['UMC (예시)', '미지 미션 챌린지 연습 5종 — 당일 공개 미션 예시'], en: ['UMC (examples)', 'Unknown Mission Challenge — 5 practice missions'] },
    vcc: { href: 'vcc.html',
      ko: ['VCC (예시)', 'Vcc 2027 Deep Safari — 동물 인식 슬라이드쇼 연습'], en: ['VCC (example)', 'Vcc 2027 Deep Safari — animal recognition practice'] },
  };
  const ALLOW = k => Object.values(EVENTS).some(e => e.mats && e.mats(k));       // 이 사이트에 있는 모든 경기장
  let EVENT = null;                                                                 // 지금 들어가 있는 종목 (null = 종목 선택 화면)
  const evAllow = k => (EVENT ? EVENTS[EVENT].mats(k) : ALLOW(k));
  // 블록 상자에서 숨기는 묶음 = 이 블록들로만 이루어진 묶음
  const HIDE_BLOCK = /^(rm_ai_|spike_ai_|rm_husky_|rm_esp_|rm_eio_|rm_es_|rm_pad_)/;
  const lang = () => { try { return window.__wb.lang(); } catch (e) { try { return (localStorage.getItem('mscad.lang') || 'ko'); } catch (e2) { return 'ko'; } } };
  const tx = ev => (EVENTS[ev][lang()] || (lang() === 'ko' ? EVENTS[ev].ko : EVENTS[ev].en));
  const TITLE = () => (lang() === 'ko' ? 'Robofest 시뮬레이터' : 'Robofest Simulator');

  const css = document.createElement('style');
  css.textContent = `header .modeseg,#btnNew,#btnExport,#btnCards,#aiBox,#simTrain,#simExtLink,#loadedPop{display:none!important}
#rfHome{white-space:nowrap}
#rfLanding{position:fixed;inset:0;z-index:1000;background:var(--bg,#eef1f4);color:var(--fg,#1c2530);overflow:auto;display:flex;flex-direction:column;align-items:center;padding:28px 16px 40px;font-family:inherit}
#rfLanding[hidden]{display:none}
#rfLanding .rfl-top{display:flex;align-items:center;gap:10px;margin:8px 0 4px}
#rfLanding .rfl-top img{width:40px;height:40px}
#rfLanding h2{margin:0;font-size:24px;font-weight:600}
#rfLanding .rfl-sub{margin:2px 0 22px;color:var(--muted,#5f6c7b);font-size:14px;text-align:center}
#rfLanding .rfl-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;width:100%;max-width:1040px}
#rfLanding .rfl-card{display:flex;flex-direction:column;gap:8px;text-align:left;background:var(--panel,#fff);border:1px solid var(--line,#d5dbe2);border-radius:12px;padding:16px;cursor:pointer;color:inherit;text-decoration:none;font:inherit;min-height:168px;transition:border-color .12s,box-shadow .12s,transform .12s}
#rfLanding .rfl-card:hover,#rfLanding .rfl-card:focus-visible{border-color:var(--accent,#0b7fab);box-shadow:0 6px 18px rgba(11,127,171,.16);transform:translateY(-2px);outline:none}
#rfLanding .rfl-ico{font-size:30px;line-height:1}
#rfLanding .rfl-name{font-size:18px;font-weight:600}
#rfLanding .rfl-desc{font-size:13px;color:var(--muted,#5f6c7b);line-height:1.45;flex:1}
#rfLanding .rfl-go{align-self:flex-start;background:var(--accent,#0b7fab);color:var(--accent-fg,#fff);border-radius:7px;padding:6px 14px;font-size:13px;font-weight:500}
#rfLanding .rfl-foot{margin-top:22px;font-size:12px;color:var(--muted,#5f6c7b);text-align:center;max-width:720px;line-height:1.5}
@media (max-width:900px){#rfLanding .rfl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:460px){#rfLanding{padding-top:16px}#rfLanding .rfl-card{min-height:150px;padding:12px}#rfLanding .rfl-name{font-size:16px}}`;
  document.head.appendChild(css);

  // ── 첫 화면: 종목 선택 ──
  const ICON = { game: '🐾', bs: '🧴', umc: '❓', vcc: '🦁' };
  function landing() {
    let el = $('#rfLanding');
    if (!el) { el = document.createElement('div'); el.id = 'rfLanding'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Robofest'); document.body.appendChild(el); }
    const ko = lang() === 'ko';
    el.innerHTML = `<div class="rfl-top"><img src="logo.png" alt=""><h2>${TITLE()}</h2></div>` +
      `<div class="rfl-sub">${ko ? '연습할 종목을 고르세요' : 'Choose an event to practise'}</div><div class="rfl-grid" role="tablist">` +
      Object.keys(EVENTS).map(ev => { const [n, d] = tx(ev), e = EVENTS[ev];
        const inner = `<span class="rfl-ico" aria-hidden="true">${ICON[ev]}</span><span class="rfl-name">${n}</span><span class="rfl-desc">${d}</span><span class="rfl-go">${ko ? '입장' : 'Enter'} →</span>`;
        return e.href ? `<a class="rfl-card" role="tab" data-ev="${ev}" href="${e.href}">${inner}</a>` : `<button type="button" class="rfl-card" role="tab" data-ev="${ev}">${inner}</button>`; }).join('') +
      `</div><div class="rfl-foot">${ko ? '크롬에서 블록 코딩으로 로봇을 움직여 보는 연습용 시뮬레이터입니다. Robofest 공식 도구가 아닙니다.' : 'A practice simulator: move the robot with block coding in Chrome. Not an official Robofest tool.'}</div>`;
    el.querySelectorAll('button[data-ev]').forEach(b => { b.onclick = () => enter(b.dataset.ev, true); });
    return el;
  }
  const urlEvent = () => { try { const v = new URLSearchParams(location.search).get('event'); return v && EVENTS[v] && !EVENTS[v].href ? v : null; } catch (e) { return null; } };
  function setUrl(ev, push) {
    try { const u = new URL(location.href); if (ev) u.searchParams.set('event', ev); else u.searchParams.delete('event');
      if (u.toString() !== location.href) history[push ? 'pushState' : 'replaceState']({ rfEvent: ev }, '', u.toString()); } catch (e) { }
  }
  let appReady = false, applying = null;
  function showLanding(push) {
    EVENT = null; window.__rfSim.event = null; if (push !== undefined) setUrl(null, push);
    landing().hidden = false; document.title = TITLE();
  }
  function enter(ev, push) {
    if (!EVENTS[ev] || EVENTS[ev].href) return;
    EVENT = ev; window.__rfSim.event = ev; window.__rfSim.ready = false; setUrl(ev, !!push);
    const el = $('#rfLanding'); if (el) el.hidden = true;
    if (appReady) applying = (applying || Promise.resolve()).then(() => applyEvent(ev)).catch(() => { });
  }
  window.addEventListener('popstate', () => { const ev = urlEvent(); if (ev) { if (ev !== EVENT) enter(ev, false); else { const el = $('#rfLanding'); if (el) el.hidden = true; } } else showLanding(); });

  // ── 머리말 ──
  function header() {
    const h = $('header h1'); if (!h) return;
    const a = TITLE(), b = EVENT ? tx(EVENT)[0] : '';
    if (h.dataset.rf !== a + '|' + b) { h.textContent = a; const s = document.createElement('small'); s.textContent = b; h.appendChild(s); h.dataset.rf = a + '|' + b; }
    document.title = b ? b + ' · ' + a : a;
    let hb = $('#rfHome');
    if (!hb) {
      hb = document.createElement('button'); hb.id = 'rfHome'; hb.type = 'button'; hb.onclick = () => showLanding(true);
      const st = $('#status'); if (st && st.parentNode) st.parentNode.insertBefore(hb, st); else h.parentNode.appendChild(hb);
    }
    const t = lang() === 'ko' ? '← 종목 선택' : '← Events'; if (hb.textContent !== t) hb.textContent = t;
  }

  // ── 경기장 목록 (종목에 맞는 것만) ──
  //   종목을 바꾸면 뺐던 경기장을 다시 넣어야 하므로, 처음 목록(묶음과 그 안의 경기장)을 기억해 두고 그때그때 다시 짭니다.
  let MASTER = null;
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
  function mats() {
    const sel = $('#simMat'); if (!sel) return [];
    if (!MASTER) {
      for (const o of [...sel.querySelectorAll('option')]) if (!ALLOW(o.value)) o.remove();
      const gs = [...sel.querySelectorAll('optgroup')].filter(g => g.querySelector('option'));
      const rank = g => { const v = g.querySelector('option').value; return v.startsWith('rf27_') ? 0 : v.startsWith('bs27_') ? 1 : 2; };   // Robofest 게임 → BottleSumo → UMC
      MASTER = gs.sort((x, y) => rank(x) - rank(y)).map(g => ({ g, opts: [...g.querySelectorAll('option')] }));
    }
    const known = new Set(MASTER.flatMap(m => m.opts));
    for (const o of [...sel.querySelectorAll('option')]) if (!known.has(o)) o.remove();          // 나중에 끼어든 다른 경기장
    const groups = [];
    for (const m of MASTER) {
      const want = m.opts.filter(o => evAllow(o.value));
      if (!same([...m.g.children], want)) m.g.replaceChildren(...want);
      if (want.length) groups.push(m.g);
    }
    if (!same([...sel.children], groups)) { const v = sel.value; sel.replaceChildren(...groups); if ([...sel.options].some(o => o.value === v)) sel.value = v; }
    return [...sel.options].map(o => o.value);
  }
  function pickDefault() {
    const sel = $('#simMat'); if (!sel || !sel.options.length) return;
    let cur = ''; try { cur = window.__cad.model.sim && window.__cad.model.sim.mat || ''; } catch (e) { }
    const want = evAllow(cur) ? cur : (EVENT ? EVENTS[EVENT].mat : sel.options[0].value);
    let now = ''; try { now = window.__umc.mat().key || ''; } catch (e) { }      // 지금 실제로 깔려 있는 경기장
    if (sel.value !== want || cur !== want || now !== want) { sel.value = want; sel.dispatchEvent(new Event('change', { bubbles: true })); }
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

  // ── 종목의 기본 로봇 ──
  //   로봇이 없거나, 지금 로봇이 "다른 종목에 들어갈 때 자동으로 열린 뒤 손대지 않은 것"이면 이 종목의 기본 로봇(프로그램 포함)을 엽니다.
  //   내 로봇을 열었거나 블록을 고쳤으면 그대로 둡니다 (기본 로봇은 📥 수업 도면에서 열 수 있음).
  const AUTO_KEY = 'rfsim.auto';
  const progSig = () => { try { window.__wb.save(); } catch (e) { } try { const M = window.__cad.model; return M.name + '|' + (M.parts || []).length + '|' + JSON.stringify(M.program || null).length; } catch (e) { return ''; } };
  const getAuto = () => { try { return JSON.parse(localStorage.getItem(AUTO_KEY) || 'null'); } catch (e) { return null; } };
  const setAuto = v => { try { localStorage.setItem(AUTO_KEY, JSON.stringify(v)); } catch (e) { } };
  async function robot(ev) {
    const file = EVENTS[ev] && EVENTS[ev].robot; if (!file) return false;
    let M; try { M = window.__cad.model; } catch (e) { return false; }
    if (!M) return false;
    const auto = getAuto(), empty = !(M.parts || []).length;
    if (!empty) {
      if (!auto || auto.sig !== progSig()) return false;      // 내 로봇 또는 고친 프로그램 → 그대로
      if (auto.file === file) return false;                   // 이미 이 종목의 기본 로봇
    }
    const inp = $('#fileIn'); if (!inp || typeof DataTransfer !== 'function') return false;
    try {
      const r = await fetch(file.split('/').map(encodeURIComponent).join('/'), { cache: 'no-cache' }); if (!r.ok) return false;
      const before = M, text = await r.text();
      let prog = null;                                        // 도면에 든 블록 프로그램 (0 !MSCAD program <base64 JSON>)
      try { const m = /^0 !MSCAD program (\S+)/m.exec(text); if (m) prog = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)))); } catch (e) { }
      const dt = new DataTransfer(); dt.items.add(new File([text], file.split('/').pop(), { type: 'text/plain' }));
      inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
      for (let i = 0; i < 200 && (window.__cad.model === before || !(window.__cad.model.parts || []).length); i++) await new Promise(f => setTimeout(f, 50));
      await new Promise(f => setTimeout(f, 600));
      return { prog };
    } catch (e) { return false; /* 오프라인 등 — 지금 로봇으로 계속 */ }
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
      mats(); if (EVENT) pickDefault(); toolbox();
    } finally { busy = false; }
  }

  // 종목에 들어가기: 경기장 목록 → 기본 로봇 → 시뮬레이터 로봇 다시 만들기 → 기본 경기장
  async function applyEvent(ev) {
    if (ev !== EVENT) return;
    header(); mats(); sim();
    const loaded = await robot(ev);
    seenModel = null; await watch();
    if (ev !== EVENT) return;
    sim(); mats();
    pickDefault(); toolbox();
    await new Promise(f => setTimeout(f, 300));
    // 도면의 프로그램을 블록 창에 확실히 넣음 (앱을 막 연 직후에는 앱이 기본 예제 블록으로 덮어쓰는 일이 있음)
    if (loaded && loaded.prog) { try { const B = window.Blockly, ws = window.__wb.ws(); B.Events.disable(); try { ws.clear(); B.serialization.workspaces.load(loaded.prog, ws); } finally { B.Events.enable(); }
      try { ws.clearUndo(); if (ws.zoomToFit) { ws.zoomToFit(); if (ws.scale > 1) { ws.setScale(1); ws.scrollCenter(); } } else ws.scrollCenter(); } catch (e) { } window.__wb.save(); } catch (e) { } }
    if (loaded) setAuto({ file: EVENTS[ev].robot, sig: progSig() });
    if (ev === EVENT) window.__rfSim.ready = true;
  }

  async function start() {
    header(); mats();
    const sel = $('#simMat'); if (sel) new MutationObserver(() => mats()).observe(sel, { childList: true, subtree: true });
    const h = $('header h1'); if (h) new MutationObserver(() => header()).observe(h, { childList: true, characterData: true, subtree: true });
    const ls = $('#langSel'); if (ls) ls.addEventListener('change', () => setTimeout(() => { header(); mats(); toolbox(); const el = $('#rfLanding'); if (el && !el.hidden) landing(); }, 0));
    sim(); toolbox(); guardBlocks();
    appReady = true; window.__rfSim.loaded = true;
    if (EVENT) await applyEvent(EVENT);
    setInterval(watch, 400);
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

  window.__rfSim = { ready: false, loaded: false, event: null, events: Object.keys(EVENTS), enter: ev => enter(ev, true), home: () => showLanding(true), allow: ALLOW, mats: () => [...($('#simMat') || { options: [] }).options].map(o => o.value), hiddenBlocks: () => [...hidden] };
  // 주소에 ?event= 가 있으면 바로 입장, 없으면 종목 선택 화면 (앱이 불러오는 동안에도 고를 수 있음)
  { const ev = urlEvent(); if (ev) enter(ev, false); else showLanding(); }
  const wait = () => { const l = $('#loading'); if (l && l.hidden && window.__wb && window.__wb.enterSim) start(); else setTimeout(wait, 100); };
  wait();
})();
