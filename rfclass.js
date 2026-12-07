// rfclass.js — 수업용 도구 (이 저장소에만 있는 파일, bottlesumo.js 다음 · robofest.js 앞에 불러옵니다)
//   ① UMC 0 · 측정 연습 경기장(umc0_cal): 직진 거리 · 좌우 치우침 · 회전 각도 · 벽까지 거리를 재는 눈금 경기장.
//      "로봇 오차"를 켜면 실제 로봇처럼 바퀴 지름 · 바퀴 간격 · 휘어짐 오차가 들어가서, 재고 보정값을 찾는 연습을 할 수 있습니다.
//   ② ⏱ 모의 대회 타이머: 작업 시간(기본 60분) 카운트다운, 1/3 · 2/3 · 5분 전 · 끝 알림, 공식 런 기록표.
//   실제 UMC 의 작업 시간 · 런 횟수 · 채점은 당일 공개입니다 (UMC 2027 V1). 여기 값은 수업용 기본값입니다.
(() => {
  'use strict';
  const U = window.__umc; if (!U || !U.mats) return;
  const lang = () => { try { return String(window.__wb.lang() || 'ko').slice(0, 2); } catch (e) { return 'ko'; } };
  const TR = {
    "UMC 0 · Measuring practice": ["UMC 0 · 測定練習", "UMC 0 · 测量练习", "UMC 0 · Práctica de medición"],
    "Measure how far and how straight the robot really goes, then find the correction": ["ロボットが実際にどれだけ進み、曲がるかを測って補正値を見つける", "测量机器人实际走多远、转多少，找出修正值", "Mide cuánto avanza y gira de verdad el robot y halla la corrección"],
    "Distance along the start heading": ["スタート方向の移動距離", "沿出发方向的距离", "Distancia en la dirección de salida"],
    "Sideways drift (right +)": ["左右のずれ (右 +)", "左右偏移 (右 +)", "Desvío lateral (derecha +)"],
    "Turned (right +)": ["回転 (右 +)", "转角 (右 +)", "Giro (derecha +)"],
    "Wheel axle to wall": ["車軸から壁まで", "轮轴到墙", "Eje de ruedas a la pared"],
    "nearest mark {0}, off by {1}": ["近い目盛 {0}、差 {1}", "最近刻度 {0}，偏差 {1}", "marca más cercana {0}, diferencia {1}"],
    "Robot error ON": ["ロボット誤差 オン", "机器人误差 开", "Error del robot: sí"], "Robot error OFF": ["ロボット誤差 オフ", "机器人误差 关", "Error del robot: no"],
    "New error": ["新しい誤差", "新误差", "Nuevo error"], "Show answer": ["答えを見る", "看答案", "Ver respuesta"], "Hide answer": ["答えを隠す", "隐藏答案", "Ocultar"],
    "This robot has wheel-size, wheel-spacing and curving errors like a real one. Measure, then correct your numbers.": ["このロボットには実機のように車輪径・車輪間隔・曲がりの誤差があります。測って数値を補正しましょう。", "这台机器人像真实机器人一样有轮径、轮距和跑偏误差。先测量，再修正数值。", "Este robot tiene errores de rueda, separación y desvío como uno real. Mide y corrige tus números."],
    "The robot moves exactly as programmed.": ["ロボットはプログラムどおり正確に動きます。", "机器人完全按程序运动。", "El robot se mueve exactamente como se programa."],
    "Answer: distance × {0} · turn × {1} · curve {2}°/m": ["答え: 距離 × {0} · 回転 × {1} · 曲がり {2}°/m", "答案：距离 × {0} · 转角 × {1} · 跑偏 {2}°/m", "Respuesta: distancia × {0} · giro × {1} · curva {2}°/m"],
    "Mock contest": ["模擬大会", "模拟比赛", "Simulacro"], "Work time (min)": ["作業時間 (分)", "作业时间 (分)", "Tiempo de trabajo (min)"],
    "Start": ["スタート", "开始", "Empezar"], "Stop": ["ストップ", "停止", "Parar"], "Reset": ["リセット", "重置", "Reiniciar"],
    "Work time left": ["残り作業時間", "剩余作业时间", "Tiempo restante"], "Work time is over — hands off, impound the robot.": ["作業時間終了 — 手を離してロボットを預けます。", "作业时间结束 — 停手，封存机器人。", "Se acabó el tiempo: manos fuera y robot al depósito."],
    "{0} minutes left": ["残り{0}分", "还剩{0}分钟", "Quedan {0} minutos"],
    "Official runs": ["公式ラン", "正式运行", "Pruebas oficiales"], "Log this run": ["このランを記録", "记录本次运行", "Anotar esta prueba"], "Clear": ["消去", "清除", "Borrar"],
    "Team / note": ["チーム・メモ", "队伍·备注", "Equipo / nota"], "Field": ["フィールド", "场地", "Campo"], "Score": ["スコア", "得分", "Puntos"],
    "After the mission is released: no adult help, no internet, no phones (UMC 2027). Work time, runs and scoring are announced on the day — these are class defaults.": ["ミッション公開後は大人の手助け・インターネット・携帯電話は禁止 (UMC 2027)。作業時間・ラン回数・採点は当日発表で、ここは授業用の初期値です。", "任务公布后禁止成人帮助、上网和手机 (UMC 2027)。作业时间、运行次数和评分当天公布，这里是课堂默认值。", "Tras publicar la misión: sin ayuda de adultos, internet ni teléfonos (UMC 2027). Tiempo, pruebas y puntuación se anuncian ese día; estos son valores de clase."],
  };
  const LI = { ja: 0, zh: 1, es: 2 };
  const L = (ko, en) => { const g = lang(); if (g === 'ko') return ko; const t = g in LI ? TR[en] : null; return t ? t[LI[g]] : en; };
  const esc = U.esc || (s => String(s));
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };

  // ───── ① 측정 연습 경기장 ─────
  const KEY = 'umc0_cal', LABEL = 'UMC 0 · 측정 연습', W = 1820, H = 750, X0 = 250, WALL = 1250;   // 출발선(바퀴 축) x = 25cm, 벽 앞면 = 출발선에서 100cm
  if (U.i18n) U.i18n[LABEL] = ['UMC 0 · Measuring practice', TR["UMC 0 · Measuring practice"][0], TR["UMC 0 · Measuring practice"][1], TR["UMC 0 · Measuring practice"][2]];
  const ER = Object.assign({ on: true, ed: -0.016, et: 0.031, cv: 0.9, show: false }, store('cal.err') || {});   // 거리 배율 오차 · 회전 배율 오차 · 휘어짐(°/m, 오른쪽 +)
  const saveER = () => store('cal.err', ER);
  const rnd = (a, b) => a + Math.random() * (b - a), sgn = () => (Math.random() < 0.5 ? -1 : 1);
  let M = null, IDLE = null;
  const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  function track() {
    const t = U.time(), p = U.pose(), q = U.sim(), running = !!(q && q.running && !q.running.stopped);
    if (!M || t < M.t - 1e-6) M = { t, started: false, p0: null, pv: null, cum: 0 };
    M.t = t;
    if (running && !M.started) {
      // 출발 자세 = 실행 직전에 서 있던 자세 (첫 화면이 그려질 때는 이미 조금 움직인 뒤라서, 그때부터 재면 앞부분이 빠짐). 실행하면서 자리가 크게 바뀐 경우만 지금 자세.
      const a = IDLE && Math.hypot(IDLE.x - p.x, IDLE.z - p.z) < 150 && Math.abs(wrap(IDLE.th - p.th)) < 0.8 ? IDLE : p;
      M.started = true; M.p0 = { x: a.x, z: a.z, th: a.th }; M.pv = { x: a.x, z: a.z, th: a.th }; M.cum = 0;
    }
    if (!M.started) { IDLE = { x: p.x, z: p.z, th: p.th }; M.p0 = IDLE; return; }
    const pv = M.pv; let dth = wrap(p.th - pv.th); const dx = p.x - pv.x, dz = p.z - pv.z, dist = Math.hypot(dx, dz);
    if (ER.on && running && (dist > 1e-9 || Math.abs(dth) > 1e-9)) {
      dth = dth * (1 + ER.et) - dist / 1000 * ER.cv * Math.PI / 180;         // 오른쪽으로 휘면 th 가 줄어듦
      // 이동 방향을 그 사이에 더해진 방향 오차만큼 돌림 — 방향만 바꾸면 로봇이 옆으로 미끄러지는 것처럼 보임
      const off = wrap((pv.th + dth) - p.th), cs = Math.cos(-off), sn = Math.sin(-off), k = 1 + ER.ed;
      p.x = pv.x + (dx * cs - dz * sn) * k; p.z = pv.z + (dx * sn + dz * cs) * k; p.th = pv.th + dth;
    }
    M.cum += wrap(p.th - pv.th); M.pv = { x: p.x, z: p.z, th: p.th };
  }
  function measure() {
    const p = U.pose(), a = (M && M.p0) || p, sx = Math.sin(a.th), sz = Math.cos(a.th);
    return { fwd: (p.x - a.x) * sx + (p.z - a.z) * sz, side: (p.x - a.x) * -sz + (p.z - a.z) * sx, turn: -(M ? M.cum : 0) * 180 / Math.PI, wall: (WALL - W / 2) - p.x };
  }
  const near = (v, step) => Math.round(v / step) * step;
  const btn = (fn, text) => `<button class="small" style="margin-left:4px" onpointerdown="window.__rfClass.${fn}">${esc(text)}</button>`;
  function info() {
    try {
      track();
      const m = measure(), f1 = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1), nf = near(m.fwd, 100), nt = near(m.turn, 90);
      const off = (v, n, unit) => esc(L('가까운 눈금 {0}, 차이 {1}', 'nearest mark {0}, off by {1}').replace('{0}', n + unit).replace('{1}', f1(v - n) + unit));
      return `<div style="display:block;line-height:1.5;max-width:520px"><b>${esc(U.T(LABEL))}</b>` +
        btn('toggleErr()', ER.on ? L('로봇 오차 켜짐', 'Robot error ON') : L('로봇 오차 꺼짐', 'Robot error OFF')) + (ER.on ? btn('newErr()', '🎲 ' + L('새 오차', 'New error')) + btn('showErr()', ER.show ? L('정답 숨기기', 'Hide answer') : L('정답 보기', 'Show answer')) : '') + `<br>` +
        `<span style="font-weight:400">${esc(L('로봇이 실제로 얼마나 가고 도는지 재고, 보정값을 찾아보기', 'Measure how far and how straight the robot really goes, then find the correction'))}</span><br>` +
        `<span style="font-weight:400">${esc(L('출발 방향으로 간 거리', 'Distance along the start heading'))} <b>${m.fwd.toFixed(1)} mm</b> <span style="color:#8a94a3">(${off(m.fwd, nf, ' mm')})</span><br>` +
        `${esc(L('좌우 치우침 (오른쪽 +)', 'Sideways drift (right +)'))} <b>${f1(m.side)} mm</b><br>` +
        `${esc(L('회전한 각도 (오른쪽 +)', 'Turned (right +)'))} <b>${m.turn.toFixed(1)}°</b> <span style="color:#8a94a3">(${off(m.turn, nt, '°')})</span><br>` +
        `${esc(L('바퀴 축에서 벽까지', 'Wheel axle to wall'))} <b>${m.wall.toFixed(1)} mm</b></span><br>` +
        `<span style="font-weight:400;color:#8a94a3">${esc(ER.on ? L('이 로봇에는 실제 로봇처럼 바퀴 지름 · 바퀴 간격 · 휘어짐 오차가 있습니다. 재고 나서 숫자를 보정해 보세요.', 'This robot has wheel-size, wheel-spacing and curving errors like a real one. Measure, then correct your numbers.') : L('로봇이 프로그램대로 정확히 움직입니다.', 'The robot moves exactly as programmed.'))}</span>` +
        (ER.on && ER.show ? `<br><span style="font-weight:400;color:#c98a1a">${esc(L('정답: 거리 × {0} · 회전 × {1} · 휘어짐 {2}°/m', 'Answer: distance × {0} · turn × {1} · curve {2}°/m').replace('{0}', (1 + ER.ed).toFixed(3)).replace('{1}', (1 + ER.et).toFixed(3)).replace('{2}', ER.cv.toFixed(1)))}</span>` : '') + `</div>`;
    } catch (e) { return ''; }
  }
  const mat = {
    key: KEY, label: LABEL, w: W, h: H, raise: 45, side: 0x8d8f94, max: 0,
    start: { x: X0 - W / 2, z: 0, th: Math.PI / 2 },
    get walls() { return [[WALL - W / 2 + 100, 0, 200, 360, 200, 0xd9b98a]]; },
    task: () => L('직진 · 회전 · 벽 앞 정지를 재서 보정값 찾기', 'Measure straight runs, turns and stopping before the wall'),
    draw(c) {
      c.fillStyle = '#e9e9e6'; c.fillRect(0, 0, W, H);
      const cy = H / 2; c.strokeStyle = '#141418'; c.fillStyle = '#141418'; c.textAlign = 'center';
      c.lineWidth = 6; c.beginPath(); c.moveTo(X0, 60); c.lineTo(X0, H - 60); c.stroke();                 // 출발선 (바퀴 축을 맞춤)
      c.lineWidth = 2; c.beginPath(); c.moveTo(X0, cy); c.lineTo(WALL, cy); c.stroke();                    // 가운데 줄
      for (let d = 0; d <= WALL - X0; d += 10) {                                                         // 눈금: 1cm · 5cm · 10cm
        const x = X0 + d, len = d % 100 === 0 ? 46 : d % 50 === 0 ? 30 : 14;
        c.lineWidth = d % 100 === 0 ? 3 : 1; c.beginPath(); c.moveTo(x, cy - len); c.lineTo(x, cy + len); c.stroke();
        if (d % 100 === 0) { c.font = 'bold 30px sans-serif'; c.fillText(String(d / 10), x, cy - 58); }
      }
      c.font = '24px sans-serif'; c.fillText('cm', WALL - 40, cy + 84);
      c.strokeStyle = '#7a8496'; c.fillStyle = '#5b6472';                                                // 출발 자리의 각도 눈금 (15° 마다, 45° 마다 숫자 — 동쪽이 0°, 시계 방향 +)
      for (let a = 0; a < 360; a += 15) {
        const r0 = a % 45 === 0 ? 175 : 190, r1 = 215, ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
        c.lineWidth = a % 45 === 0 ? 3 : 1; c.beginPath(); c.moveTo(X0 + ca * r0, cy + sa * r0); c.lineTo(X0 + ca * r1, cy + sa * r1); c.stroke();
        if (a % 45 === 0 && a !== 0) { c.font = '22px sans-serif'; c.fillText(String(a) + '°', X0 + ca * 242, cy + sa * 242 + 8); }
      }
    },
    props: () => [],
    info,
  };
  U.mats[KEY] = mat;
  const sel = document.querySelector('#simMat');
  if (sel && !sel.querySelector(`[value="${KEY}"]`)) {
    const o = document.createElement('option'); o.value = KEY; o.dataset.ko = LABEL; o.textContent = U.T(LABEL);
    const first = sel.querySelector('option[value="umc1_jr"]');
    if (first && first.parentNode) first.parentNode.insertBefore(o, first); else sel.appendChild(o);
  }
  const redraw = () => { const m = U.mat && U.mat(); if (!m || m.key !== KEY || !sel || typeof sel.onchange !== 'function') return;
    try { const q = U.sim(), stop = document.querySelector('#simStop'); if (q && q.running && !q.running.stopped && stop) stop.click(); } catch (e) { }
    M = null; sel.value = KEY; sel.onchange({ target: sel }); };
  if (sel) sel.addEventListener('change', e => { if (e.target.value === KEY) M = null; }, true);

  // ───── ② 모의 대회 타이머 ─────
  const T = Object.assign({ min: 60, end: 0, left: 0, running: false, fired: {}, runs: [] }, store('mock') || {});
  const saveT = () => store('mock', T);
  let BOX = null, BTN = null, TOAST = null;
  const leftMs = () => (T.running ? Math.max(0, T.end - Date.now()) : T.left || T.min * 60000);
  const mmss = ms => { const s = Math.ceil(ms / 1000); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  function beep(n) { try { const A = window.AudioContext || window.webkitAudioContext, a = beep.a || (beep.a = new A()); for (let i = 0; i < n; i++) { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = 0.15; o.connect(g); g.connect(a.destination); o.start(a.currentTime + i * 0.35); o.stop(a.currentTime + i * 0.35 + 0.2); } } catch (e) { } }
  function toast(text, strong) {
    if (TOAST) TOAST.remove();
    TOAST = document.createElement('div'); TOAST.id = 'rfToast'; TOAST.textContent = '⏱ ' + text;
    TOAST.style.cssText = `position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:80;padding:${strong ? '18px 28px' : '10px 18px'};font-size:${strong ? 22 : 16}px;font-weight:700;border-radius:8px;color:#fff;background:${strong ? '#d22323' : '#1b2a4a'};box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center`;
    TOAST.onclick = () => { TOAST.remove(); TOAST = null; };
    document.body.appendChild(TOAST); if (!strong) setTimeout(() => { if (TOAST && TOAST.textContent.endsWith(text)) { TOAST.remove(); TOAST = null; } }, 8000);
  }
  function tick() {
    const ev = (window.__rfSim || {}).event;
    if (BTN) { BTN.hidden = !ev; BTN.textContent = '⏱ ' + (T.running || (T.left && T.left < T.min * 60000) ? mmss(leftMs()) : L('모의 대회', 'Mock contest')); BTN.style.background = T.running && leftMs() < 5 * 60000 ? '#d22323' : '#1b2a4a'; }
    if (!T.running) return;
    const left = leftMs(), total = T.min * 60000, el = total - left;
    const marks = [['a', total / 3], ['b', total * 2 / 3], ['c', total - 5 * 60000]];
    for (const [k, at] of marks) if (at > 0 && el >= at && !T.fired[k] && left > 0) { T.fired[k] = true; saveT(); beep(2); toast(L('{0}분 남았습니다', '{0} minutes left').replace('{0}', Math.round(left / 60000))); }
    if (left <= 0) { T.running = false; T.left = 0; T.fired.end = true; saveT(); beep(4); toast(L('작업 시간이 끝났습니다 — 손을 떼고 로봇을 맡기세요(임파운드).', 'Work time is over — hands off, impound the robot.'), true); }
    const c = BOX && BOX.querySelector('[data-r="clock"]'); if (c) c.textContent = mmss(leftMs());
    if (BOX && !T.running) render();
  }
  // 점수판에서 "점수 12 / 60" 같은 줄을 찾아 적음 (없으면 비워 둠 — 메모 칸에 직접 적기)
  const scoreNow = () => { const m = U.mat && U.mat(); let s = ''; try { const t = (document.querySelector('#simScoreBox') || {}).innerText || ''; const g = t.match(/(?:합계|총점|Total)\s*-?\d+\s*\/\s*\d+/i) || t.match(/-?\d+\s*\/\s*\d+\s*(?:점|pts)/); if (g) s = g[0]; } catch (e) { } return { field: m ? U.T(m.label) : '', score: s.trim().slice(0, 40) }; };
  function render() {
    if (!BOX) return;
    const inp = 'style="width:70px;padding:3px 5px"';
    BOX.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>⏱ ${esc(L('모의 대회', 'Mock contest'))}</b><button class="small" data-a="close">✕</button></div>` +
      `<div style="font-size:44px;font-weight:900;text-align:center;letter-spacing:.02em;margin:4px 0" data-r="clock">${mmss(leftMs())}</div>` +
      `<div style="text-align:center;color:#4a5163">${esc(L('남은 작업 시간', 'Work time left'))}</div>` +
      `<div style="display:flex;gap:6px;align-items:center;justify-content:center;margin:8px 0;flex-wrap:wrap"><label>${esc(L('작업 시간 (분)', 'Work time (min)'))} <input data-k="min" type="number" min="1" max="240" value="${T.min}" ${inp}${T.running ? ' disabled' : ''}></label>` +
      `<button class="small" data-a="${T.running ? 'stop' : 'start'}">${esc(T.running ? L('정지', 'Stop') : L('시작', 'Start'))}</button><button class="small" data-a="reset">${esc(L('처음으로', 'Reset'))}</button></div>` +
      `<div style="color:#767676;margin:6px 0">${esc(L('미션 공개 뒤에는 어른의 도움 · 인터넷 · 휴대폰 금지 (UMC 2027). 작업 시간 · 런 횟수 · 채점은 당일 공개이며, 여기 값은 수업용 기본값입니다.', 'After the mission is released: no adult help, no internet, no phones (UMC 2027). Work time, runs and scoring are announced on the day — these are class defaults.'))}</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><b>📋 ${esc(L('공식 런 기록', 'Official runs'))}</b><span><button class="small" data-a="csv"${T.runs.length ? '' : ' disabled'}>⬇ CSV</button> <button class="small" data-a="clear"${T.runs.length ? '' : ' disabled'}>${esc(L('지우기', 'Clear'))}</button></span></div>` +
      `<div style="display:flex;gap:6px;margin:6px 0"><input data-r="note" placeholder="${esc(L('팀 · 메모', 'Team / note'))}" style="flex:1;min-width:0;padding:3px 5px"><button class="small" data-a="log">${esc(L('이 런 기록하기', 'Log this run'))}</button></div>` +
      (T.runs.length ? `<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="text-align:left;border-bottom:1px solid #1b2a4a"><th>#</th><th>${esc(L('팀 · 메모', 'Team / note'))}</th><th>${esc(L('경기장', 'Field'))}</th><th>${esc(L('점수', 'Score'))}</th></tr></thead><tbody>` +
        T.runs.map((r, i) => `<tr style="border-bottom:1px solid #e3e6ec"><td>${i + 1}</td><td>${esc(r.note || '')}</td><td>${esc(r.field)}</td><td>${esc(r.score)}</td></tr>`).join('') + `</tbody></table>` : '');
  }
  function panel() {
    if (BOX) { BOX.remove(); BOX = null; return; }
    BOX = document.createElement('div'); BOX.id = 'rfMock';
    BOX.style.cssText = 'position:fixed;left:12px;bottom:52px;z-index:60;width:340px;max-width:calc(100vw - 24px);max-height:calc(100vh - 120px);overflow:auto;background:#fff;color:#1b1f27;border:1px solid #c9cfdb;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:12px 14px;font-size:13px;line-height:1.5';
    BOX.addEventListener('change', e => { if (e.target.dataset.k === 'min' && !T.running) { T.min = Math.max(1, Math.min(240, Math.round(Number(e.target.value) || 60))); T.left = 0; T.fired = {}; saveT(); render(); } });
    BOX.addEventListener('click', e => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'close') return panel();
      if (a === 'start') { const left = T.left > 0 ? T.left : T.min * 60000; T.end = Date.now() + left; T.running = true; if (!(T.left > 0)) T.fired = {}; beep(1); }
      else if (a === 'stop') { T.left = leftMs(); T.running = false; }
      else if (a === 'reset') { T.running = false; T.left = 0; T.fired = {}; }
      else if (a === 'log') { const n = BOX.querySelector('[data-r="note"]'); T.runs.push(Object.assign({ at: Date.now(), note: n ? n.value.slice(0, 40) : '' }, scoreNow())); while (T.runs.length > 60) T.runs.shift(); }
      else if (a === 'clear') T.runs = [];
      else if (a === 'csv') {
        const rows = [['no', 'date', 'team_note', 'field', 'score']].concat(T.runs.map((r, i) => [i + 1, new Date(r.at).toISOString(), r.note || '', r.field, r.score]));
        const el = document.createElement('a'); el.href = URL.createObjectURL(new Blob(['﻿' + rows.map(x => x.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' })); el.download = 'mock-contest-runs.csv'; document.body.appendChild(el); el.click(); el.remove(); return;
      }
      saveT(); render(); tick();
    });
    document.body.appendChild(BOX); render();
  }
  BTN = document.createElement('button'); BTN.id = 'rfMockBtn'; BTN.type = 'button'; BTN.hidden = true;
  BTN.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:60;padding:7px 12px;border:0;border-radius:6px;background:#1b2a4a;color:#fff;font-weight:700;font-size:13px;cursor:pointer';
  BTN.onclick = panel; document.body.appendChild(BTN);
  setInterval(tick, 500); tick();

  window.__rfClass = {
    key: KEY, measure: () => { track(); return measure(); }, err: () => Object.assign({}, ER),
    setErr(o) { Object.assign(ER, o); saveER(); redraw(); },
    toggleErr() { ER.on = !ER.on; saveER(); redraw(); },
    newErr() { ER.ed = sgn() * rnd(0.008, 0.03); ER.et = sgn() * rnd(0.015, 0.05); ER.cv = sgn() * rnd(0.4, 1.6); ER.show = false; saveER(); redraw(); },
    showErr() { ER.show = !ER.show; saveER(); },
    mock: { panel, state: () => JSON.parse(JSON.stringify(Object.assign({}, T, { leftMs: leftMs() }))), set(o) { Object.assign(T, o); saveT(); render(); tick(); } },
  };
})();
