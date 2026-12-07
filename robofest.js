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
      ko: ['Robofest 게임', 'RoboPetCare 2027 — 주니어 · 시니어, 단계별 풀이'], en: ['Robofest Game', 'RoboPetCare 2027 — Junior · Senior, step-by-step solution'],
      ja: ['Robofest ゲーム', 'RoboPetCare 2027 — ジュニア・シニア、ステップ解説'], zh: ['Robofest 比赛', 'RoboPetCare 2027 — 初级 · 高级，分步讲解'], es: ['Juego Robofest', 'RoboPetCare 2027 — Júnior · Sénior, solución paso a paso'] },
    bs: { mats: k => /^bs27_(tt|h2h)$/.test(k), mat: 'bs27_tt', robot: 'classes/bottlesumo/BS Robot.ldr',
      ko: ['보틀스모', 'BottleSumo 2027 타임 트라이얼 — 병 5개 밀어내기'], en: ['BottleSumo', 'BottleSumo 2027 Time Trial — push 5 bottles off'],
      ja: ['ボトル相撲', 'BottleSumo 2027 タイムトライアル — ボトル5本を押し出す'], zh: ['瓶子相扑', 'BottleSumo 2027 计时赛 — 推下5个瓶子'], es: ['BottleSumo', 'BottleSumo 2027 contrarreloj — empuja 5 botellas'] },
    umc: { mats: k => /^umc\d+_(jr|sr|cal)$/.test(k), mat: 'umc2_jr', robot: 'classes/umc/UMC Robot.ldr',   // 보틀스모와 같은 로봇(사용자 지정) + 사다리 세기(주니어) 프로그램
      ko: ['UMC (예시)', '미지 미션 챌린지 연습 5종 — 당일 공개 미션 예시'], en: ['UMC (examples)', 'Unknown Mission Challenge — 5 practice missions'],
      ja: ['UMC (例)', '未知ミッションチャレンジ練習5種 — 当日発表ミッションの例'], zh: ['UMC (示例)', '未知任务挑战练习5种 — 当天公布任务的示例'], es: ['UMC (ejemplos)', 'Desafío de misión desconocida — 5 misiones de práctica'] },
    vcc: { href: 'vcc.html',
      ko: ['VCC (예시)', 'Vcc 2027 Deep Safari — 동물 인식 슬라이드쇼 연습'], en: ['VCC (example)', 'Vcc 2027 Deep Safari — animal recognition practice'],
      ja: ['VCC (例)', 'Vcc 2027 Deep Safari — 動物認識スライドショー練習'], zh: ['VCC (示例)', 'Vcc 2027 Deep Safari — 动物识别幻灯片练习'], es: ['VCC (ejemplo)', 'Vcc 2027 Deep Safari — práctica de reconocimiento de animales'] },
  };
  const ALLOW = k => Object.values(EVENTS).some(e => e.mats && e.mats(k));       // 이 사이트에 있는 모든 경기장
  let EVENT = null;                                                                 // 지금 들어가 있는 종목 (null = 종목 선택 화면)
  const evAllow = k => (EVENT ? EVENTS[EVENT].mats(k) : ALLOW(k));
  // 블록 상자에서 숨기는 묶음 = 이 블록들로만 이루어진 묶음
  const HIDE_BLOCK = /^(rm_ai_|spike_ai_|rm_husky_|rm_esp_|rm_eio_|rm_es_|rm_pad_)/;
  // 5개 언어: ko · en · ja · zh · es (앱의 언어 설정을 따름. 앱이 아직 안 떴으면 저장된 설정 → 브라우저 언어)
  const LANGS = ['ko', 'en', 'ja', 'zh', 'es'];
  const MAIL = 'robot-league@naver.com';
  const lang = () => { let v = ''; try { v = window.__wb.lang(); } catch (e) { try { v = localStorage.getItem('mscad.lang') || navigator.language || ''; } catch (e2) { } }
    v = String(v || 'ko').slice(0, 2).toLowerCase(); return LANGS.includes(v) ? v : 'en'; };
  const pick = o => o[lang()] || o.en;
  const tx = ev => pick(EVENTS[ev]);
  const UI = {
    title: { ko: 'Robofest 시뮬레이터', en: 'Robofest Simulator', ja: 'Robofest シミュレーター', zh: 'Robofest 模拟器', es: 'Simulador Robofest' },
    choose: { ko: '연습할 종목을 고르세요', en: 'Choose an event to practise', ja: '練習する種目を選んでください', zh: '请选择要练习的项目', es: 'Elige la prueba que quieres practicar' },
    enter: { ko: '입장', en: 'Enter', ja: '入場', zh: '进入', es: 'Entrar' },
    foot: { ko: '크롬에서 블록 코딩으로 로봇을 움직여 보는 연습용 시뮬레이터입니다. Robofest 공식 도구가 아닙니다.', en: 'A practice simulator: move the robot with block coding in Chrome. Not an official Robofest tool.',
      ja: 'Chromeでブロックコーディングによりロボットを動かす練習用シミュレーターです。Robofest公式ツールではありません。', zh: '在Chrome中用积木编程让机器人动起来的练习用模拟器。并非Robofest官方工具。', es: 'Simulador de práctica: mueve el robot con programación por bloques en Chrome. No es una herramienta oficial de Robofest.' },
    // 안내 문구 (사용자 지정): 물리엔진은 실제와 다름 + 문의 메일
    notice: { ko: '시뮬레이터의 물리엔진은 실제와 다릅니다. 사용상의 문제가 있는 경우 {mail} 으로 연락 바랍니다.', en: "The simulator's physics engine differs from the real world. If you run into a problem using it, please contact {mail}.",
      ja: 'シミュレーターの物理エンジンは実際とは異なります。ご利用上の問題がある場合は {mail} までご連絡ください。', zh: '模拟器的物理引擎与实际情况不同。如在使用中遇到问题，请联系 {mail}。', es: 'El motor de física del simulador no es igual a la realidad. Si tienes algún problema de uso, escribe a {mail}.' },
    credit: { ko: '시뮬레이터는 SSMaker의 이준기 대표님의 의뢰로 제작하였습니다.', en: 'This simulator was made at the request of Mr. Lee Jun-gi (이준기), CEO of SSMaker.',
      ja: 'このシミュレーターはSSMakerのイ・ジュンギ(이준기)代表のご依頼で制作しました。', zh: '本模拟器受SSMaker的李俊基(이준기)代表委托制作。', es: 'Este simulador se ha desarrollado por encargo de Lee Jun-gi (이준기), director de SSMaker.' },
    // 내 로봇(.ldr) 불러오기
    open: { ko: '🤖 내 로봇 불러오기', en: '🤖 Import my robot', ja: '🤖 自分のロボットを読み込む', zh: '🤖 导入我的机器人', es: '🤖 Importar mi robot' },
    openTip: { ko: '직접 만든 .ldr / .mpd / .zip 로봇 파일을 불러옵니다 (창에 끌어다 놓아도 됩니다). 파일에 블록 프로그램이 들어 있으면 함께 열리고, 없으면 지금 블록을 그대로 씁니다.', en: 'Import a robot you built (.ldr / .mpd / .zip — you can also drop the file on the window). A block program in the file is opened too; otherwise your current blocks are kept.',
      ja: '自分で作った .ldr / .mpd / .zip のロボットファイルを読み込みます(ウィンドウにドロップしてもかまいません)。ファイルにブロックプログラムがあれば一緒に開き、なければ今のブロックをそのまま使います。', zh: '导入自己制作的 .ldr / .mpd / .zip 机器人文件(也可以拖放到窗口)。文件中有积木程序时会一并打开，没有则保留当前积木。', es: 'Importa un robot hecho por ti (.ldr / .mpd / .zip; también puedes soltar el archivo en la ventana). Si el archivo trae un programa de bloques se abre también; si no, se conservan los bloques actuales.' },
    // 안내 문구 (사용자 지정): PC 에 따라 로딩이 오래 걸릴 수 있음
    slow: { ko: '⏳ PC 성능에 따라 처음 불러오기와 종목 입장(로봇 불러오기)에 시간이 오래 걸릴 수 있습니다. 잠시 기다려 주세요.', en: '⏳ Depending on your computer, the first load and entering an event (loading the robot) can take a while. Please wait a moment.',
      ja: '⏳ お使いのPCによっては、最初の読み込みや種目への入場(ロボットの読み込み)に時間がかかることがあります。しばらくお待ちください。', zh: '⏳ 根据电脑性能，首次加载和进入项目(加载机器人)可能需要较长时间，请稍候。', es: '⏳ Según tu ordenador, la primera carga y la entrada a una prueba (carga del robot) pueden tardar un poco. Espera un momento, por favor.' },
    importHint: { ko: '직접 만든 로봇(.ldr)은 종목에 입장한 뒤 "🤖 내 로봇 불러오기"로 불러옵니다.', en: 'To use a robot you built (.ldr), enter an event and press "🤖 Import my robot".', ja: '自分で作ったロボット(.ldr)は、種目に入場してから「🤖 自分のロボットを読み込む」で読み込みます。', zh: '自己制作的机器人(.ldr)请在进入项目后用“🤖 导入我的机器人”导入。', es: 'Para usar un robot hecho por ti (.ldr), entra en una prueba y pulsa «🤖 Importar mi robot».' },
    imported: { ko: '내 로봇 "{0}"을(를) 불러왔습니다 (부품 {1}개) — 포트는 오른쪽 "포트 연결"에서 확인하세요', en: 'Imported your robot "{0}" ({1} parts) — check the ports under "Port connections" on the right', ja: '自分のロボット「{0}」を読み込みました(部品{1}個) — ポートは右側の「ポート接続」で確認してください', zh: '已导入你的机器人“{0}”(零件{1}个) — 请在右侧的“端口连接”中确认端口', es: 'Robot «{0}» importado ({1} piezas): revisa los puertos en «Conexión de puertos», a la derecha' },
    progOnly: { ko: '프로그램 파일 "{0}"을(를) 열었습니다 — 로봇 모형이 없어 기본 로봇으로 움직입니다', en: 'Opened the program file "{0}" — it has no robot model, so the default robot is used', ja: 'プログラムファイル「{0}」を開きました — ロボットモデルがないため既定のロボットで動きます', zh: '已打开程序文件“{0}” — 其中没有机器人模型，将使用默认机器人', es: 'Archivo de programa «{0}» abierto: no trae modelo de robot, así que se usa el robot por defecto' },
    noWheels: { ko: ' ⚠ 바퀴 모터 2개를 찾지 못해 기본 로봇으로 움직입니다.', en: ' ⚠ Two wheel motors were not found, so the default robot is used.', ja: ' ⚠ 車輪モーター2個が見つからないため、既定のロボットで動きます。', zh: ' ⚠ 未找到两个车轮电机，将使用默认机器人。', es: ' ⚠ No se han encontrado dos motores de rueda; se usa el robot por defecto.' },
    badFile: { ko: '로봇 파일이 아닙니다 — LDraw 부품도 블록 프로그램도 없어 열지 않았습니다 (.ldr · .mpd · .zip). 지금 로봇과 블록은 그대로입니다.', en: 'That is not a robot file — it has no LDraw parts, so it was not opened (.ldr · .mpd · .zip). Your current robot and blocks are unchanged.', ja: 'ロボットファイルではありません — LDraw部品がないため開きませんでした(.ldr · .mpd · .zip)。今のロボットとブロックはそのままです。', zh: '这不是机器人文件 — 其中没有LDraw零件，因此未打开(.ldr · .mpd · .zip)。当前的机器人和积木保持不变。', es: 'Ese archivo no es un robot: no contiene piezas LDraw y no se ha abierto (.ldr · .mpd · .zip). El robot y los bloques actuales no cambian.' },
    home: { ko: '← 종목 선택', en: '← Events', ja: '← 種目選択', zh: '← 选择项目', es: '← Pruebas' },
    langLabel: { ko: '언어', en: 'Language', ja: '言語', zh: '语言', es: 'Idioma' },
    noBlock: { ko: '이 시뮬레이터에 없는 블록({0})이 들어 있어 프로그램을 열지 않았습니다 — 로보메이커스 캐드에서 여세요', en: 'This program uses blocks that are not in this simulator ({0}) and was not opened — use RoboMakers CAD',
      ja: 'このシミュレーターにないブロック({0})が含まれているため、プログラムを開きませんでした — RoboMakers CADで開いてください', zh: '程序中包含本模拟器没有的积木({0})，因此未打开 — 请在RoboMakers CAD中打开', es: 'Este programa usa bloques que no existen en este simulador ({0}) y no se ha abierto — ábrelo en RoboMakers CAD' },
  };
  const TITLE = () => pick(UI.title);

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
#rfLanding .rfl-lang{margin-top:14px;min-height:30px}
#rfLanding .rfl-lang select{font:inherit;font-size:13px;padding:4px 8px;border:1px solid var(--line,#d5dbe2);border-radius:6px;background:var(--panel,#fff);color:inherit}
#rfLanding .rfl-notice,#rfLanding .rfl-import,#rfLanding .rfl-credit{margin-top:6px}
#rfLanding .rfl-slow{margin-top:18px;max-width:1040px;width:100%;box-sizing:border-box;text-align:center;font-size:13.5px;line-height:1.5;color:var(--warn,#b26a00);background:var(--warn-soft,#fff0d6);border-radius:8px;padding:8px 12px}
#rfLanding .rfl-notice a{color:var(--accent,#0b7fab)}
#rfLanding .rfl-foot{margin-top:12px;font-size:12px;color:var(--muted,#5f6c7b);text-align:center;max-width:720px;line-height:1.5}
@media (max-width:900px){#rfLanding .rfl-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:460px){#rfLanding{padding-top:16px}#rfLanding .rfl-card{min-height:150px;padding:12px}#rfLanding .rfl-name{font-size:16px}}`;
  document.head.appendChild(css);

  // ── 첫 화면: 종목 선택 ──
  const ICON = { game: '🐾', bs: '🧴', umc: '❓', vcc: '🦁' };
  function landing() {
    let el = $('#rfLanding');
    if (!el) { el = document.createElement('div'); el.id = 'rfLanding'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Robofest'); document.body.appendChild(el); }
    el.lang = lang();
    el.innerHTML = `<div class="rfl-top"><img src="logo.png" alt=""><h2>${TITLE()}</h2></div>` +
      `<div class="rfl-sub">${pick(UI.choose)}</div><div class="rfl-grid" role="tablist">` +
      Object.keys(EVENTS).map(ev => { const [n, d] = tx(ev), e = EVENTS[ev];
        const inner = `<span class="rfl-ico" aria-hidden="true">${ICON[ev]}</span><span class="rfl-name">${n}</span><span class="rfl-desc">${d}</span><span class="rfl-go">${pick(UI.enter)} →</span>`;
        return e.href ? `<a class="rfl-card" role="tab" data-ev="${ev}" href="${e.href}">${inner}</a>` : `<button type="button" class="rfl-card" role="tab" data-ev="${ev}">${inner}</button>`; }).join('') +
      `</div><div class="rfl-slow">${pick(UI.slow)}</div><div class="rfl-lang"></div><div class="rfl-foot">${pick(UI.foot)}</div>` +
      `<div class="rfl-foot rfl-import">${pick(UI.importHint)}</div>` +
      `<div class="rfl-foot rfl-notice">${pick(UI.notice).replace('{mail}', `<a href="mailto:${MAIL}">${MAIL}</a>`)}</div>` +
      `<div class="rfl-foot rfl-credit">${pick(UI.credit)}</div>`;
    // 첫 화면의 언어 고르기 = 앱의 언어 고르기(#langSel)와 같은 것 (앱이 뜬 뒤에 나타남)
    const ls = $('#langSel'), box = el.querySelector('.rfl-lang');
    if (ls && ls.options.length && appReady) {
      const sel = document.createElement('select'); sel.id = 'rfLang'; sel.setAttribute('aria-label', pick(UI.langLabel));
      for (const o of ls.options) { const c = document.createElement('option'); c.value = o.value; c.textContent = o.textContent; sel.appendChild(c); }
      sel.value = ls.value; sel.onchange = () => { ls.value = sel.value; ls.dispatchEvent(new Event('change', { bubbles: true })); };
      box.appendChild(sel);
    }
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
    saveProg();
    EVENT = null; window.__rfSim.event = null; if (push !== undefined) setUrl(null, push);
    landing().hidden = false; document.title = TITLE();
  }
  function enter(ev, push) {
    if (!EVENTS[ev] || EVENTS[ev].href) return;
    if (EVENT && EVENT !== ev) saveProg();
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
    const t = pick(UI.home); if (hb.textContent !== t) hb.textContent = t;
    const ob = $('#btnOpen'); // "열기" → "🤖 내 로봇 불러오기"
    if (ob) { const a = pick(UI.open), tip = pick(UI.openTip); if (ob.textContent !== a) ob.textContent = a; if (ob.title !== tip) ob.title = tip;
      if (!ob.__rf) { ob.__rf = true; new MutationObserver(() => header()).observe(ob, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ['title'] }); } }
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
  // ── 종목마다 따로 기억하는 로봇과 블록 ──
  //   'rfsim.ev.<종목>' = { ldr: 그 종목에서 불러온 내 로봇의 LDraw 글 | null(= 그 종목의 기본 로봇), name, prog: 블록 }
  //   'rfsim.cur'      = 지금 앱에 열려 있는(자동 저장된) 로봇이 어느 종목의 어떤 로봇인지 — 새로 고침 뒤 같은 로봇이면 다시 불러오지 않음
  //   종목에 들어가면 늘 그 종목의 로봇(기본 또는 내 로봇)과 그 종목에서 쓰던 블록이 열립니다. (예전: 블록을 고쳤으면 로봇을 바꾸지 않아
  //   보틀스모를 눌러도 게임 로봇이 남았음)
  const EVK = ev => 'rfsim.ev.' + ev, CURK = 'rfsim.cur';
  const getJ = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const setJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  const evRec = ev => getJ(EVK(ev)) || { ldr: null, name: '', prog: null };
  const hashText = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + t.length; };
  const robotKey = (ev, rec) => (rec && rec.ldr ? 'custom:' + ev + ':' + hashText(rec.ldr) : 'default:' + ev);
  try { localStorage.removeItem('rfsim.auto'); } catch (e) { }                     // 예전 방식의 표시는 버림
  function saveProg(ev) {
    ev = ev || EVENT; if (!ev || !window.__rfSim.ready) return;                      // 종목에 들어가는 중(로봇을 바꾸는 중)에는 저장하지 않음
    try { const ws = window.__wb.ws(); if (!ws.getAllBlocks(false).length) return; const r = evRec(ev); r.prog = window.Blockly.serialization.workspaces.save(ws); setJ(EVK(ev), r); } catch (e) { }
  }
  // 지금 모델을 LDraw 글로 (앱의 ".ldr 텍스트" 창과 같은 글 — 버튼은 숨겨 두었지만 눌러서 읽음)
  function modelText() {
    const b = $('#btnExport'), ta = $('#dlgText'), dlg = $('#exportDlg'); if (!b || !ta) return null;
    try { const ws = window.__wb.ws(); if (ws.getAllBlocks(false).length) window.__cad.model.program = window.Blockly.serialization.workspaces.save(ws); } catch (e) { }
    try { b.click(); const t = ta.value; if (dlg) dlg.hidden = true; return t && t.length ? t : null; } catch (e) { return null; }
  }
  // 내 로봇을 불러왔을 때: 이 종목의 로봇으로 기억
  function rememberMine() {
    if (!EVENT) return;
    const t = modelText(); if (!t) return;
    const r = evRec(EVENT); r.ldr = t; r.name = window.__cad.model.name || '';
    try { r.prog = window.Blockly.serialization.workspaces.save(window.__wb.ws()); } catch (e) { }
    if (!setJ(EVK(EVENT), r)) { r.ldr = null; setJ(EVK(EVENT), r); }                // 저장 공간이 모자라면 로봇은 이번에만 (블록은 기억)
    else setJ(CURK, { ev: EVENT, key: robotKey(EVENT, r) });
  }
  // 종목에 들어갈 때: 이 종목의 로봇을 엶. 이미 열려 있으면(새로 고침 등) 다시 열지 않음. 돌려주는 값: { prog: 넣을 블록 | null } 또는 false(그대로)
  async function robot(ev) {
    const def = EVENTS[ev] && EVENTS[ev].robot; if (!def) return false;
    let M; try { M = window.__cad.model; } catch (e) { return false; }
    if (!M) return false;
    const rec = evRec(ev), want = robotKey(ev, rec), cur = getJ(CURK);
    if (cur && cur.key === want && ((M.parts || []).length || M.program)) return { prog: rec.prog || null, same: true };
    const inp = $('#fileIn'); if (!inp || typeof DataTransfer !== 'function') return false;
    try {
      let text = rec.ldr, fname = (rec.name || 'my robot') + '.ldr';
      if (!text) { const r = await fetch(def.split('/').map(encodeURIComponent).join('/'), { cache: 'no-cache' }); if (!r.ok) return false; text = await r.text(); fname = def.split('/').pop(); }
      const before = M;
      expectParts = countParts(text);
      const prog = rec.prog || progOf(text);                // 이 종목에서 쓰던 블록, 없으면 도면에 든 프로그램
      const dt = new DataTransfer(); dt.items.add(new File([text], fname, { type: 'text/plain' }));
      autoLoading = true;
      inp.files = dt.files; { const e = new Event('change', { bubbles: true }); e.__rfOK = true; inp.dispatchEvent(e); }
      for (let i = 0; i < 200 && window.__cad.model === before; i++) await sleep(50);   // 프로그램만 든 예제 도면은 부품이 0개
      await sleep(600);
      setJ(CURK, { ev, key: want });
      return { prog };
    } catch (e) { return false; /* 오프라인 등 — 지금 로봇으로 계속 */ }
  }


  function sim() { try { if (!document.body.classList.contains('sim')) window.__wb.enterSim(); } catch (e) { } }

  // ── 로봇 파일을 열면 시뮬레이터 로봇을 다시 만듦 ──
  //   캐드에서는 CAD ↔ 시뮬레이터를 오갈 때 로봇이 다시 만들어지지만, 여기에는 조립 화면이 없어서
  //   모델이 바뀐 것을 보고(열기 · 수업 도면 · ↶) 부품 그림이 다 만들어지면 시뮬레이터를 다시 엽니다.
  let seenModel = null, seenParts = -1, busy = false, autoLoading = false, builtObjs = -1;
  const sleep = ms => new Promise(f => setTimeout(f, ms));
  // 부품 그림(3D)이 다 만들어질 때까지 기다림. 시뮬레이터 로봇은 이 그림들로 만들어지므로, 덜 만들어졌을 때 시뮬레이터를 열면
  // 바퀴·센서를 못 찾아 "기본 로봇"이 되어 버립니다(첫 화면에서 종목을 눌러 들어올 때 그랬음). 그림 수 = 부품 수가 될 때까지,
  // 또는 3초 동안 더 늘지 않을 때까지(라이브러리에 없는 부품이 있는 경우) 기다립니다. 이전 로봇의 그림이 남아 수가 더 많은 동안도 기다립니다.
  //   파일을 여는 동안에는 부품 수 자체가 0 → N 으로 늘어나므로(그때 '그림 수 = 부품 수'가 잠깐 맞아 보임), 부품 수가 0.6초 동안
  //   그대로이고, 파일에서 세어 둔 부품 수(expect)를 알면 그 수가 될 때까지 기다립니다.
  let expectParts = null;                                            // 방금 연 파일의 부품 줄 수 (모르면 null)
  const countParts = text => (/^0 FILE /m.test(text) ? null : (text.match(new RegExp(PART_LINE.source, 'gm')) || []).length);   // 하위 모델이 든 .mpd 는 세지 않음
  async function meshesReady(cad) {
    const expect = expectParts; expectParts = null;
    const t0 = Date.now(); let lastW = -1, lastH = -1, tW = t0, tAny = t0;       // tW = 부품 수가 마지막으로 바뀐 때, tAny = 무엇이든 마지막으로 바뀐 때
    for (;;) {
      const now = Date.now(), want = (cad.model.parts || []).length, have = cad.objs ? cad.objs.size : want;
      if (want !== lastW) tW = now;
      if (want !== lastW || have !== lastH) tAny = now;
      lastW = want; lastH = have;
      const known = expect == null || want === expect || now - t0 > 15000;        // 15초가 지나면 세어 둔 수와 달라도 넘어감
      if (known && have === want && now - tW >= 500) return true;
      // 그대로 멈춰 있으면 포기(라이브러리에 없는 부품 등): 부품 수를 아는 파일은 45초, 모르면 20초. 그 뒤에 마저 만들어지면 watch 가 다시 만듦.
      // (RF Robot 은 느린 컴퓨터에서 118/146 에서 10초 넘게 멈췄다가 이어지는 일이 있었음 — 그때 로봇을 만들면 팔·받침판·센서 포트가 틀림)
      if (known && now - tAny >= (expect != null && want === expect ? 45000 : 20000)) return false;
      if (now - t0 > 120000) return false;
      await sleep(40);
    }
  }


  // 안내: 앱이 "N개 부품 불러옴" 같은 글을 조금 뒤에 다시 쓰므로 두 번 씀
  const say = msg => { window.__rfSim.lastMsg = msg; for (const ms of [60, 1800]) setTimeout(() => { try { if (window.__rfSim.lastMsg === msg) window.__cad.ext.status(msg); } catch (e) { } }, ms); };

  // ── 내 로봇(.ldr) 불러오기: 앱에 넘기기 전에 파일을 먼저 살펴봄 ──
  //   로봇 파일이 아닌 것(부품 줄이 하나도 없는 글 파일)을 열면 앱이 지금 로봇과 블록을 빈 모델로 바꿔 버리므로, 그런 파일은 넘기지 않고 알려 줍니다.
  //   프로그램만 든 파일(UMC 예제 도면처럼 부품 없이 블록만 있는 .ldr)은 넘깁니다 — 앱이 기본 로봇 + 그 프로그램으로 엽니다.
  //   부품 줄 = LDraw 의 "1 색 x y z (행렬 9개) 부품.dat". .zip 은 그대로 넘깁니다.
  const PART_LINE = /^\s*1\s+\S+(\s+-?[0-9.eE+-]+){12}\s+\S+/m;
  //   블록: 파일에 프로그램(0 !MSCAD program)이 있으면 그것을, 없으면 지금 블록을 그대로 씁니다. 앱에만 맡기면 때에 따라
  //   기본 예제 블록으로 바뀌므로, 여기서 읽어 두었다가 로봇이 다 열린 뒤(watch) 블록 창에 직접 넣습니다.
  let pending = null;                                             // { prog: 파일의 프로그램 | null, keep: 열기 전 블록 | null }
  // 블록 창에 프로그램을 넣고, 모델에 든 프로그램(model.program)도 같은 것으로 맞춤.
  //   맞추지 않으면 모델에는 예전(기본 예제) 프로그램이 남아, 나중에 시뮬레이터를 다시 열 때(로봇을 다시 만들 때) 블록이 그것으로 돌아가 버림.
  const putBlocks = st => { const B = window.Blockly, S = B.serialization.workspaces, ws = window.__wb.ws();
    B.Events.disable(); try { ws.clear(); S.load(st, ws); } finally { B.Events.enable(); }
    try { ws.clearUndo(); if (ws.zoomToFit) { ws.zoomToFit(); if (ws.scale > 1) { ws.setScale(1); ws.scrollCenter(); } } } catch (e) { }
    try { if (ws.getAllBlocks(false).length) window.__cad.model.program = S.save(ws); } catch (e) { }
    try { window.__wb.save(); } catch (e) { } };
  const progOf = text => { try { const m = /^0 !MSCAD program (\S+)/m.exec(text); return m ? JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1]), c => c.charCodeAt(0)))) : null; } catch (e) { return null; } };
  async function looksLikeRobot(files) {
    const fs = [...(files || [])]; if (!fs.length) return false;
    let ok = false, prog = null, zip = false;
    for (const f of fs) {
      if (/\.zip$/i.test(f.name)) { ok = zip = true; continue; }
      if (f.size > 64 * 1024 * 1024) continue;
      try { const t = await f.text(), pr = progOf(t); if (PART_LINE.test(t) || pr) { ok = true; prog = prog || pr; expectParts = fs.length === 1 ? countParts(t) : null; } } catch (e) { }   // 부품이 있거나, 프로그램만 든 파일(예제 도면)
    }
    if (ok && !zip) { let keep = null; try { const ws = window.__wb.ws(); if (ws.getAllBlocks(false).length) keep = window.Blockly.serialization.workspaces.save(ws); } catch (e) { } pending = { prog, keep }; }
    else pending = null;
    return ok;
  }
  function passOn(files) {
    const inp = $('#fileIn'); if (!inp) return;
    try { if (inp.files !== files) { const dt = new DataTransfer(); for (const f of files) dt.items.add(f); inp.files = dt.files; } } catch (e) { }
    const ev = new Event('change', { bubbles: true }); ev.__rfOK = true; inp.dispatchEvent(ev);
  }
  document.addEventListener('change', e => {
    const inp = e.target; if (!inp || inp.id !== 'fileIn' || e.__rfOK) return;
    e.stopImmediatePropagation();
    const files = [...(inp.files || [])];
    looksLikeRobot(files).then(ok => { if (ok) passOn(files); else { try { inp.value = ''; } catch (e2) { } if (files.length) say(pick(UI.badFile)); } });
  }, true);
  document.addEventListener('drop', e => {
    const files = e.dataTransfer && [...(e.dataTransfer.files || [])]; if (!files || !files.length) return;
    const el = $('#rfLanding'); if (el && !el.hidden) { e.preventDefault(); e.stopImmediatePropagation(); return; }     // 종목 선택 화면에서는 받지 않음
    e.preventDefault(); e.stopImmediatePropagation();
    looksLikeRobot(files).then(ok => { if (ok) passOn(files); else say(pick(UI.badFile)); });
  }, true);

  async function watch() {
    if (busy) return;
    let cad; try { cad = window.__cad; } catch (e) { return; }
    const M = cad && cad.model; if (!M) return;
    const n = (M.parts || []).length;
    if (M === seenModel && n === seenParts) {
      // 느린 기기: 시뮬레이터 로봇을 만든 뒤에야 부품 그림이 마저 만들어졌으면(그림 수 = 부품 수가 됨) 로봇을 한 번 다시 만듦.
      // 다시 열 때 앱이 model.program 을 블록 창에 넣으므로, 먼저 지금 블록을 model.program 에 맞춰 둠(블록이 예전 것으로 돌아가지 않게).
      const have = cad.objs ? cad.objs.size : 0;
      if (n > 0 && have === n && builtObjs !== n) {
        let run = false; try { run = !!cad.ext.simRunning; } catch (e) { }
        if (!run) { builtObjs = n;
          try { const ws = window.__wb.ws(); if (ws.getAllBlocks(false).length) M.program = window.Blockly.serialization.workspaces.save(ws); } catch (e) { }
          try { window.__wb.enterSim(); } catch (e) { } mats(); if (EVENT) pickDefault(); toolbox(); }
      }
      return;
    }
    try { if (cad.ext.simRunning) return; } catch (e) { }
    busy = true;
    try {
      const mine = !autoLoading && seenModel !== null && (n > 0 || !!(pending && pending.prog));      // 사용자가 직접 연 파일 (열기 · 끌어다 놓기 · 수업 도면)
      autoLoading = false;
      await meshesReady(cad);
      seenModel = cad.model; seenParts = (cad.model.parts || []).length;
      try { window.__wb.enterSim(); } catch (e) { }
      builtObjs = cad.objs ? cad.objs.size : 0;
      await new Promise(f => setTimeout(f, 300));
      mats(); if (EVENT) pickDefault(); toolbox();
      if (mine && pending) { const st = pending.prog || pending.keep; pending = null; if (st) { try { putBlocks(st); } catch (e) { } } }
      if (mine && EVENT && window.__rfSim.ready) rememberMine();
      if (mine && !seenParts) say(pick(UI.progOnly).replace('{0}', cad.model.name || ''));
      else if (mine) { let warn = ''; try { const q = window.__umc.robot(); if (!q || !q.fromCad || !q.left || !q.right) warn = pick(UI.noWheels); } catch (e) { }
        say(pick(UI.imported).replace('{0}', cad.model.name || '').replace('{1}', seenParts) + warn); }
    } finally { busy = false; }
  }

  // 종목에 들어가기: 경기장 목록 → 기본 로봇 → 시뮬레이터 로봇 다시 만들기 → 기본 경기장
  async function applyEvent(ev) {
    if (ev !== EVENT) return;
    header(); mats(); sim();
    const loaded = await robot(ev);
    // 0.4초마다 도는 watch 가 마침 돌고 있으면(첫 화면에서 들어올 때) 끝나기를 기다렸다가, 새 로봇으로 한 번 더 확실히 만듦.
    // (기다리지 않으면 watch() 가 '바쁨'으로 그냥 돌아와, 로봇이 덜 만들어진 채 준비 끝으로 넘어갔음)
    for (let i = 0; i < 3000 && busy; i++) await sleep(50);
    if (ev !== EVENT) return;
    { let done = false; try { const c = window.__cad; done = seenModel === c.model && seenParts === (c.model.parts || []).length && builtObjs === seenParts && c.objs.size === seenParts; } catch (e) { }
      if (!done) { seenModel = null; await watch(); } }                          // 이미 이 로봇으로 만들어져 있으면 다시 만들지 않음
    for (let i = 0; i < 3000 && busy; i++) await sleep(50);
    if (ev !== EVENT) return;
    sim(); mats();
    pickDefault(); toolbox();
    await new Promise(f => setTimeout(f, 300));
    // 도면의 프로그램을 블록 창에 확실히 넣음 (앱을 막 연 직후에는 앱이 기본 예제 블록으로 덮어쓰는 일이 있음)
    if (loaded && loaded.prog) { try { putBlocks(loaded.prog); } catch (e) { } }
    if (ev === EVENT) { window.__rfSim.ready = true; if (!loaded || !loaded.same) saveProg(ev); }
  }

  async function start() {
    header(); mats();
    const sel = $('#simMat'); if (sel) new MutationObserver(() => mats()).observe(sel, { childList: true, subtree: true });
    const h = $('header h1'); if (h) new MutationObserver(() => header()).observe(h, { childList: true, characterData: true, subtree: true });
    const ls = $('#langSel'); if (ls) ls.addEventListener('change', () => setTimeout(() => { header(); mats(); toolbox(); const el = $('#rfLanding'); if (el && !el.hidden) landing(); }, 0));
    sim(); toolbox(); guardBlocks();
    { let t = 0; try { window.__wb.ws().addChangeListener(e => { if (e && e.isUiEvent) return; clearTimeout(t); t = setTimeout(() => saveProg(), 800); }); } catch (e) { } }
    window.addEventListener('pagehide', () => saveProg());
    appReady = true; { const el = $('#rfLanding'); if (el && !el.hidden) landing(); }
    window.__rfSim.loaded = true;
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
      let cur = ws; try { cur = window.__wb.ws() || ws; } catch (e) { }
      const miss = (target === ws || target === cur) ? missing(state) : [];
      if (!miss.length) return load0.apply(this, arguments);
      if (lastGood) { try { load0.call(this, lastGood, target, opts); } catch (e) { } }
      const msg = pick(UI.noBlock).replace('{0}', miss.slice(0, 3).join(', '));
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
