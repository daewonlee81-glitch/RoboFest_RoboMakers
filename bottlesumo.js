// bottlesumo.js — Robofest 2027 BottleSumo · 타임 트라이얼 경기장 (이 저장소에만 있는 파일, umc.js 다음에 불러옵니다)
//   규정: BottleSumo 2027 V2 (robofest.net/images/2627/BottleSumo2027_V2.pdf) 의 5 Bottles · 6 Start Task · 8 Time Trial Rules
//   · 테이블: 약 75 × 182 cm, 밝은 색, 선 없음 (RoboPetCare · UMC 와 같은 테이블). 바닥은 어두운 색.
//   · 병 5개: 2리터 병 + 빨간 종이, 모래 1kg. 위치는 당일 공개 → 🎲 새 배치로 무작위.
//   · 로봇 위치·방향도 당일 공개(그 대회의 모든 타임 트라이얼에서 같음) → 배치와 함께 무작위.
//   · 출발 과제: 시작하고 3초 동안 움직이지 않기.
//   · 기록: 병 5개가 모두 떨어진 시각(완료 시간) · 로봇이 떨어진 시각(생존 시간) · 2분까지 남아 있으면 120초.
//   · 병을 떨어뜨린 뒤 3초 안에 로봇이 떨어지면 감점(순위 기준 ③). 이 3초는 기록에 넣지 않음.
//   · 순위(시드) 기준: ① 출발 과제 ② 떨어뜨린 병 수 ③ 3초 생존 ④ 완료·생존 시간 — 점수 합계는 없습니다.
//   · 대전(head-to-head) 연습 경기장(bs27_h2h)과 부문·제원 모형·런 기록표는 아래 "부문 · 제원" · "대전 연습" 에 있습니다.
(() => {
  'use strict';
  const U = window.__umc; if (!U || !U.mats) return;
  const KEY = 'bs27_tt', W = 1820, H = 750, LIMIT = 120, DELAY = 3, NB = 5;
  const BOTTLE = { r: 54, hgt: 310, mass: 1, fr: 0.3 };  // 2리터 병: 지름 약 10.8cm, 높이 약 31cm, 전체 약 1kg(모래 포함) · 플라스틱 테이블 위 미끄럼 마찰계수 약 0.3
  const lang = () => { try { return window.__wb.lang(); } catch (e) { return 'ko'; } };
  // 번역: 한국어 · 영어는 L(ko, en) 에 바로 쓰고, 일본어 · 중국어 · 스페인어는 영어 문장을 열쇠로 이 표에서 찾습니다 (없으면 영어).
  const TR = {
    "New layout": ["新しい配置", "新布局", "Nueva disposición"],
    "Close": ["閉じる", "关闭", "Cerrar"],
    "Rules": ["ルール要約", "规则摘要", "Reglas"],
    "within Junior Classic (21 cm)": ["ジュニア・クラシック(21cm)以内", "在初级经典组(21cm)以内", "dentro de Junior Classic (21 cm)"],
    "over 21 cm — not Junior Classic, within the other divisions (30 cm)": ["21cm超 — ジュニア・クラシック不可、他の部門(30cm)以内", "超过21cm — 不能参加初级经典组，在其他组别(30cm)以内", "más de 21 cm — no vale para Junior Classic, dentro de las demás divisiones (30 cm)"],
    "over 30 cm — not allowed in any division": ["30cm超 — どの部門でも不可", "超过30cm — 任何组别都不允许", "más de 30 cm — no permitido en ninguna división"],
    "Robot footprint": ["ロボットの底面サイズ", "机器人底面尺寸", "Base del robot"],
    "The run": ["競技", "比赛", "La prueba"],
    "One robot pushes 5 bottles off the table; the time is measured (2 minutes at most, to 1/100 s).": ["ロボット1台がボトル5本をテーブルの外へ押し出す時間を計ります(最大2分、1/100秒まで)。", "一台机器人把5个瓶子推出桌面并计时(最长2分钟，精确到1/100秒)。", "Un robot empuja 5 botellas fuera de la mesa y se mide el tiempo (2 minutos como máximo, hasta 1/100 s)."],
    "Bottles: 2-litre bottles wrapped in red paper with 1 kg of sand. Their places are announced after impound and are the same for every team.": ["ボトル: 赤い紙を巻いた2リットルボトル、砂1kg。位置はロボット預かりの後に発表され、全チーム同じです。", "瓶子：包着红纸的2升瓶，装1kg沙子。位置在机器人封存后公布，所有队伍相同。", "Botellas: botellas de 2 litros envueltas en papel rojo con 1 kg de arena. Su posición se anuncia después del depósito de los robots y es la misma para todos los equipos."],
    "The judge announces the robot place and direction, the same for all Time Trials of the event.": ["ロボットの位置と向きは審判が発表し、その大会のすべてのタイムトライアルで同じです。", "机器人的位置和方向由裁判公布，在该赛事的所有计时赛中相同。", "El juez anuncia la posición y la orientación del robot, iguales en todas las contrarreloj del evento."],
    "Table: about 75 × 182 cm and 4.5 cm thick, light colour; its top is about 12.75 cm above a dark floor, so bottles and robots fall off the edge. Exact size, colour, brightness and edge shape are unknown until the day.": ["テーブル: 約75 × 182 cm、厚さ約4.5 cm、明るい色。天板は暗い床より約12.75 cm高く、ボトルもロボットも端から落ちます。正確なサイズ・色・明るさ・角の形は当日発表。", "桌子：约75 × 182 cm，厚约4.5 cm，浅色；桌面比深色地面高约12.75 cm，瓶子和机器人都会从边缘掉下去。准确的尺寸、颜色、亮度和边角形状当天公布。", "Mesa: unos 75 × 182 cm y 4,5 cm de grosor, color claro; su superficie está unos 12,75 cm sobre un suelo oscuro, así que botellas y robots caen por el borde. El tamaño, el color, el brillo y la forma del borde exactos se conocen el día de la competición."],
    "Start": ["スタート", "出发", "Salida"],
    "After the start button the robot must not move for 3 seconds (Start Task).": ["スタートボタンを押してから3秒間は動いてはいけません(スタート課題)。", "按下开始按钮后3秒内不得移动(出发任务)。", "Tras pulsar el botón de inicio, el robot no debe moverse durante 3 segundos (tarea de salida)."],
    "All values are pre-programmed. Only one button press on the table.": ["値はすべて事前にプログラムに入れておきます。テーブルの上ではスタートボタンを1回押すだけです。", "所有数值都要事先写进程序。在桌面上只能按一次开始按钮。", "Todos los valores se programan de antemano. Sobre la mesa solo se pulsa un botón para empezar."],
    "When timing stops": ["計時が止まるとき", "计时停止的时刻", "Cuándo se detiene el tiempo"],
    "The fifth bottle falls → Completion Time": ["5本目のボトルが落ちる → 完了タイム", "第5个瓶子落下 → 完成时间", "Cae la quinta botella → tiempo de finalización"],
    "The robot falls → Survival Time (bottle count is recorded too)": ["ロボットが落ちる → 生存タイム(落としたボトル数も記録)", "机器人掉落 → 生存时间(同时记录推下的瓶数)", "Cae el robot → tiempo de supervivencia (también se anota el número de botellas)"],
    "Still on the table at 2 minutes → 120 s Survival Time": ["2分までテーブルの上にいる → 生存タイム120秒", "到2分钟时仍在桌上 → 生存时间120秒", "Sigue en la mesa a los 2 minutos → 120 s de supervivencia"],
    "After any bottle is pushed off the robot must stay intact on the table for 3 seconds (not counted in the time).": ["ボトルを落とした後、ロボットは3秒間テーブルの上に壊れずに残らなければなりません(この3秒は記録に含めません)。", "推下瓶子后，机器人必须完好地留在桌上3秒(这3秒不计入成绩)。", "Después de tirar una botella, el robot debe permanecer intacto sobre la mesa 3 segundos (no cuentan en el tiempo)."],
    "Seeding order — top first": ["順位(シード)の基準 — 上から順に", "排名(种子)依据 — 从上到下", "Orden de clasificación — de arriba abajo"],
    "① Start Task  ② number of bottles  ③ staying 3 s after a bottle  ④ Completion or Survival Time": ["① スタート課題の達成  ② 落としたボトル数  ③ ボトルを落とした後3秒の生存  ④ 完了タイムまたは生存タイム", "① 完成出发任务  ② 推下的瓶数  ③ 推下瓶子后生存3秒  ④ 完成时间或生存时间", "① Tarea de salida  ② número de botellas  ③ permanecer 3 s tras una botella  ④ tiempo de finalización o de supervivencia"],
    "Simulator: bottles are pushed in a simplified way. Practise head-to-head on the \"Head-to-head practice\" field.": ["シミュレーター: ボトルは押して動かす簡易モデルです。対戦は「対戦練習」フィールドで練習します。", "模拟器：瓶子按简化方式被推动。对战请在“对战练习”场地练习。", "Simulador: las botellas se empujan de forma simplificada. El duelo se practica en el campo «Práctica de duelo»."],
    "① Start Task — no movement for 3 s": ["① スタート課題 — 3秒間動かない", "① 出发任务 — 3秒内不移动", "① Tarea de salida — sin moverse 3 s"],
    " s": ["秒", "秒", " s"],
    "② Bottles off the table": ["② 落としたボトル", "② 推下的瓶子", "② Botellas fuera de la mesa"],
    "③ On the table 3 s after a bottle": ["③ ボトルを落とした後3秒生存", "③ 推下瓶子后生存3秒", "③ En la mesa 3 s tras una botella"],
    "④ Time": ["④ タイム", "④ 时间", "④ Tiempo"],
    "checking 3 s survival…": ["3秒生存を確認中…", "正在确认3秒生存…", "comprobando los 3 s…"],
    "④ Completion Time": ["④ 完了タイム", "④ 完成时间", "④ Tiempo de finalización"],
    "All 5 bottles are off, but the robot fell within 3 s (penalised).": ["ボトル5本をすべて落としましたが、3秒以内にロボットが落ちました(減点)。", "5个瓶子都推下了，但机器人在3秒内掉落(扣分)。", "Las 5 botellas están fuera, pero el robot cayó antes de 3 s (penalización)."],
    "Complete! All 5 bottles are off.": ["完了！ボトル5本をすべて落としました。", "完成！5个瓶子全部推下。", "¡Completado! Las 5 botellas están fuera."],
    "④ Survival Time": ["④ 生存タイム", "④ 生存时间", "④ Tiempo de supervivencia"],
    "The robot fell off the table — run over.": ["ロボットがテーブルから落ちました — ラン終了。", "机器人从桌上掉落 — 本轮结束。", "El robot cayó de la mesa — fin de la prueba."],
    "Two minutes are up.": ["2分が経過しました。", "2分钟已到。", "Se acabaron los dos minutos."],
    "The program ended at {0} s — the robot stays on the table, so 120 s Survival Time is recorded.": ["プログラムが{0}秒で終了しました — ロボットはテーブルに残っているので、生存タイム120秒として記録されます。", "程序在{0}秒结束 — 机器人仍在桌上，因此记为生存时间120秒。", "El programa terminó a los {0} s — el robot sigue en la mesa, así que se anotan 120 s de supervivencia."],
    "Robot": ["ロボット", "机器人", "Robot"],
    "facing {0}": ["{0}向き", "朝{0}", "mirando al {0}"],
    "Push the 5 bottles off the table as fast as you can without falling (2 min max)": ["ボトル5本をできるだけ速くテーブルの外へ押し出し、ロボットは落ちないこと(最大2分)", "尽快把5个瓶子推出桌面，机器人不能掉落(最长2分钟)", "Empuja las 5 botellas fuera de la mesa lo más rápido posible sin caerte (máx. 2 min)"],
    "Push the 5 bottles off the table as fast as possible": ["ボトル5本をできるだけ速くテーブルの外へ押し出す", "尽快把5个瓶子推出桌面", "Empuja las 5 botellas fuera de la mesa lo más rápido posible"],
  };
  const LI = { ja: 0, zh: 1, es: 2 };
  const L = (ko, en) => { const g = String(lang() || 'ko').slice(0, 2); if (g === 'ko') return ko; const t = g in LI ? TR[en] : null; return t ? t[LI[g]] : en; };
  const esc = U.esc || (s => String(s));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const LABEL = 'BottleSumo 2027 · 타임 트라이얼', GROUP = 'Robofest 2027 BottleSumo';
  if (U.i18n) {
    U.i18n[LABEL] = ['BottleSumo 2027 · Time Trial', 'BottleSumo 2027 · タイムトライアル', 'BottleSumo 2027 · 计时赛', 'BottleSumo 2027 · Contrarreloj'];
    U.i18n[GROUP] = [GROUP, GROUP, GROUP, GROUP];
  }
  const DIRS = [['북', 'north', '北', '北', 'norte'], ['북동', 'north-east', '北東', '东北', 'noreste'], ['동', 'east', '東', '东', 'este'], ['남동', 'south-east', '南東', '东南', 'sureste'], ['남', 'south', '南', '南', 'sur'], ['남서', 'south-west', '南西', '西南', 'suroeste'], ['서', 'west', '西', '西', 'oeste'], ['북서', 'north-west', '北西', '西北', 'noroeste']];   // ko · en · ja · zh · es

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

  // ───── 단차 — 테이블 윗면은 어두운 바닥보다 약 12.75cm 높음 (규정 4: 다리를 접은 테이블을 포장 테이프 롤 3개 위에 올림, 테이블 두께 약 4.5cm) ─────
  //   엔진은 raise 만큼 솟은 덩어리를 그리고, 떨어진 병·로봇을 그 자리에서 똑바로 선 채 바닥 높이로만 내립니다.
  //   여기서는 그리기 직전(scene.onBeforeRender)에 ① 덩어리를 4.5cm 두께의 상판 + 받침 3개로 바꾸고 바닥을 어둡게 하고,
  //   ② 떨어진 병은 가장자리 너머로 넘어져 바닥에 눕고, ③ 떨어진 로봇은 가장자리에서 앞으로 고꾸라져 뒤집힌 채 바닥에 놓이게 합니다 (보이는 모습만 — 판정은 그대로).
  const DROP = 127.5, SLAB = 45;
  const FX = { scene: null, mn: null, sup: [], robot: null };
  const edgeN = (x, z) => (Math.abs(x) - W / 2 > Math.abs(z) - H / 2 ? { x: Math.sign(x) || 1, z: 0 } : { x: 0, z: Math.sign(z) || 1 });   // 넘어간 가장자리의 바깥 방향
  // 로봇 바닥(네모)의 가운데가 테이블 밖이면 떨어진 것 — 엔진은 바퀴 축 가운데만 보고, 그것도 스스로 움직일 때만 봄 (밀려서 나간 경우는 모름)
  const offTable = p => {
    if (Math.abs(p.x) > W / 2 || Math.abs(p.z) > H / 2) return true;
    try { const h = U.robot().half, lx = (h.x0 + h.x1) / 2, lz = (h.z0 + h.z1) / 2, c = Math.cos(p.th), sn = Math.sin(p.th), x = p.x + lx * c + lz * sn, z = p.z - lx * sn + lz * c; return Math.abs(x) > W / 2 || Math.abs(z) > H / 2; } catch (e) { return false; }
  };
  // 물체의 자세 = (가장자리와 나란한 축으로 phi 만큼 바깥쪽으로 넘어짐) × (제자리 방향 th)
  const setTilt = (obj, n, phi, th) => { const s = Math.sin(phi / 2), c = Math.cos(phi / 2), ax = n.z * s, az = -n.x * s, sy = Math.sin(th / 2), cy = Math.cos(th / 2); obj.quaternion.set(ax * cy - az * sy, c * sy, az * cy + ax * sy, c * cy); };
  function robotTop(root) {                                      // 로봇 높이 (뒤집혀 놓일 때 바닥에서 얼마나 올라오는지) — 똑바로 서 있을 때 한 번 잼
    if (root.userData.bsTop) return root.userData.bsTop;
    let top = 0; const y0 = root.matrixWorld.elements[13];
    root.traverse(o => { const g = o.isMesh && o.geometry; if (!g) return; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox, e = o.matrixWorld.elements;
      for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) top = Math.max(top, e[1] * x + e[5] * y + e[9] * z + e[13] - y0); });
    return (root.userData.bsTop = top > 20 && top < 450 ? top : 120);
  }
  // 떨어져 놓일 자리: 가장자리에서 d 만큼 바깥. 먼저 떨어진 병·로봇과 겹치면 가장자리를 따라 옆으로 비켜 놓음 (길쭉한 것은 선분 + 반지름으로 근사)
  const landed = except => { const a = []; for (const o of U.props()) if (o._bsF && o._bsF !== except) a.push(o._bsF.cap); if (FX.robot && FX.robot !== except) a.push(FX.robot.cap); return a.filter(Boolean); };
  const capGap = (a, b) => { let m = 1e9; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 4; j++) m = Math.min(m, Math.hypot(a.x0 + (a.x1 - a.x0) * i / 4 - b.x0 - (b.x1 - b.x0) * j / 4, a.z0 + (a.z1 - a.z0) * i / 4 - b.z0 - (b.z1 - b.z0) * j / 4)); return m - a.r - b.r; };
  function landing(x, z, n, d, half, rad, except) {
    const others = landed(except); let first = null;
    for (const k of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8]) {
      const cx = x + n.x * d - n.z * k * 60, cz = z + n.z * d + n.x * k * 60, cap = { x0: cx - n.x * half, z0: cz - n.z * half, x1: cx + n.x * half, z1: cz + n.z * half, r: rad }, spot = { x: cx, z: cz, cap };
      if (!first) first = spot;
      if (others.every(o => capGap(cap, o) > 15)) return spot;
    }
    return first;
  }
  function dressTable(mine) {
    const drop = () => { for (const m of FX.sup) { try { if (m.parent) m.parent.remove(m); m.material.dispose(); } catch (e) { } } FX.sup = []; };
    if (!mine) { if (FX.sup.length) drop(); return; }
    const isSide = c => c.isMesh && c.geometry && c.geometry.type === 'ExtrudeGeometry' && !c.userData.bsSup;
    if (!FX.mn || !FX.mn.children.some(isSide)) { FX.mn = null; FX.scene.traverse(c => { if (!FX.mn && isSide(c) && c.parent) FX.mn = c.parent; }); if (!FX.mn) return; }
    const side = FX.mn.children.find(isSide);
    if (side && !side.userData.bsDone) {
      drop();
      const full = DROP - 0.5;
      for (const x of [-600, 0, 600]) {                          // 받침 (테이프 롤 3개 대신 네모 받침 3개)
        const m = side.clone(); m.material = side.material.clone(); m.material.color.setHex(0xb08d57); m.userData = { bsSup: true };
        m.scale.set(120 / W, 120 / H, (DROP - SLAB) / full); m.position.set(x, -DROP, 0); FX.mn.add(m); FX.sup.push(m);
      }
      side.scale.z = (SLAB - 0.5) / full; side.position.y = -SLAB; side.userData.bsDone = true;     // 상판만 남김
    }
    const floor = FX.mn.children.find(c => c.isMesh && c.geometry && c.geometry.type === 'BoxGeometry' && c.position.y < -DROP && !c.userData.bsDone);
    if (floor) { floor.material.color.setHex(0x2a2c31); floor.userData.bsDone = true; }             // 어두운 바닥
  }
  // 물리엔진 모드: 병 바닥과 테이블 사이 마찰을 0.3 으로. 엔진은 두 물체 마찰계수의 평균을 써서 테이블(0.8)과 섞이면 0.55~0.65 가 되어
  //   1kg 병이 실제보다 2배쯤 무겁게 밀림(0.5kg 로봇은 전혀 못 밂) → 병 쪽은 "둘 중 작은 값"(Rapier CoefficientCombineRule.Min = 1)을 쓰게 함.
  function physFix() {
    for (const o of U.props()) {
      if (!o.body || o.body._bsFr || !(o.kind === 'bottle' || o.kind === 'opp')) continue;
      try { for (let i = 0; i < o.body.numColliders(); i++) { const c = o.body.collider(i); c.setFriction(o.fr != null ? o.fr : BOTTLE.fr); c.setFrictionCombineRule(1); } o.body._bsFr = true; } catch (e) { }
    }
  }
  function fx() {
    const m = U.mat && U.mat(), mine = !!(m && m.bs), now = performance.now();
    dressTable(mine);
    if (!mine) { FX.robot = null; return; }
    physFix();
    const R = U.robot(), root = R && R.root, q = U.sim(), p = U.pose(), ease = s => (1 - Math.cos(Math.PI * s)) / 2, out = s => 1 - (1 - s) * (1 - s);
    if (root && q && q.fell) {
      if (!FX.robot) {
        const n = edgeN(p.x, p.z); let far = 100;
        try { const h = R.half, c = Math.cos(p.th), sn = Math.sin(p.th); far = Math.max(...[[h.x0, h.z0], [h.x0, h.z1], [h.x1, h.z0], [h.x1, h.z1]].map(([lx, lz]) => (lx * c + lz * sn) * n.x + (-lx * sn + lz * c) * n.z)); } catch (e) { }
        let rad = 100; try { const h = R.half; rad = Math.max(h.x1 - h.x0, h.z1 - h.z0) / 2; } catch (e) { }
        FX.robot = { t0: now, x: p.x, z: p.z, th: p.th, n, top: robotTop(root) };
        Object.assign(FX.robot, { to: landing(p.x, p.z, n, Math.max(40, far) + 40, 0, rad, FX.robot) }); FX.robot.cap = FX.robot.to.cap;
      }
      const f = FX.robot, s = Math.min(1, (now - f.t0) / 900), k = out(s);
      root.position.set(f.x + (f.to.x - f.x) * k, (f.top - DROP) * s * s, f.z + (f.to.z - f.z) * k); setTilt(root, f.n, Math.PI * ease(s), f.th); root.updateMatrixWorld(true);
    } else FX.robot = null;
    for (const o of U.props()) {
      if (!o.mesh) continue;
      if (!o.fallen) { o._bsF = null; continue; }
      const rad = o.shape === 'box' ? Math.max(o.w, o.d) / 2 : (o.r || 50), hh = (o.hgt || 100) / 2, y0 = o.y0 || 0;
      if (!o._bsF) { o._bsF = { t0: now, x: o.x, z: o.z, th: o.th || 0, n: edgeN(o.x, o.z) }; o._bsF.to = landing(o.x, o.z, o._bsF.n, hh + 30, Math.max(0, hh - rad), rad, o._bsF); o._bsF.cap = o._bsF.to.cap; }
      const f = o._bsF, s = Math.min(1, (now - f.t0) / 700), k = out(s);
      o.mesh.position.set(f.x + (f.to.x - f.x) * k, y0 + (rad - DROP - y0) * s * s, f.z + (f.to.z - f.z) * k); setTilt(o.mesh, f.n, Math.PI / 2 * ease(s), f.th); o.mesh.updateMatrixWorld(true);
    }
  }
  function fxInit() {
    try {
      let sc = U.robot().root; while (sc && sc.parent) sc = sc.parent;
      if (!sc || !sc.isScene || sc === FX.scene) return;
      FX.scene = sc; FX.mn = null; const old = sc.onBeforeRender;
      sc.onBeforeRender = function () { try { if (old) old.apply(this, arguments); } catch (e) { } try { fx(); } catch (e) { } };
    } catch (e) { }
  }

  // ───── 부문 · 제원 (수업용 간단 모형) ─────
  //   규정(BottleSumo 2027 V2)의 부문 제한으로 로봇을 검사하고, 무게·모터로 "미는 힘"과 "최고 속도"를 계산해 간단 모드의 움직임에 반영합니다.
  //   · 모터 한계 = 주행 모터 수 × 정지 토크 × (전압 ÷ 9 V) ÷ 바퀴 반지름      · 접지력 한계 = 마찰계수 0.9 × 무게 × 9.8
  //   · 미는 힘 = 둘 중 작은 쪽. 병 하나를 미는 데 약 2.9 N (병 약 1 kg, 플라스틱 테이블 위 마찰계수 0.3 으로 가정) — 힘이 모자라면 로봇이 멈추고 바퀴만 헛돕니다.
  //   · 최고 속도 = 무부하 회전수 × (전압 ÷ 9 V) × 바퀴 둘레. 프로그램이 이보다 빠르게 시키면 점수판에 알려 줍니다(움직임은 바꾸지 않음).
  //   모터 수치: philohome.com/motors/motorcomp.htm (9 V 실측), VEX IQ 는 제조사 사양. 실제 로봇과 다를 수 있는 추정입니다.
  const KEY2 = 'bs27_h2h', LABEL2 = 'BottleSumo 2027 · 대전 연습';
  if (U.i18n) U.i18n[LABEL2] = ['BottleSumo 2027 · Head-to-head practice', 'BottleSumo 2027 · 対戦練習', 'BottleSumo 2027 · 对战练习', 'BottleSumo 2027 · Práctica de duelo'];
  Object.assign(TR, {
    "Division · specs · log": ["部門・諸元・記録", "组别·参数·记录", "División · datos · registro"],
    "Division": ["部門", "组别", "División"], "Robot mass (kg)": ["ロボットの重さ (kg)", "机器人质量 (kg)", "Masa del robot (kg)"],
    "Drive motors": ["走行モーター", "驱动电机", "Motores de tracción"], "Custom (Unlimited)": ["カスタム (Unlimited)", "自定义 (Unlimited)", "Personalizado (Unlimited)"],
    "Stall torque (N·cm)": ["ストールトルク (N·cm)", "堵转扭矩 (N·cm)", "Par de bloqueo (N·cm)"], "No-load speed (rpm)": ["無負荷回転数 (rpm)", "空载转速 (rpm)", "Velocidad sin carga (rpm)"],
    "Apply to the robot's motion": ["ロボットの動きに反映する", "应用到机器人的运动", "Aplicar al movimiento del robot"],
    "Motor limit": ["モーターの限界", "电机极限", "Límite del motor"], "Traction limit": ["グリップの限界", "抓地力极限", "Límite de tracción"],
    "Pushing force": ["押す力", "推力", "Fuerza de empuje"], "Top speed": ["最高速度", "最高速度", "Velocidad máxima"],
    "limited by traction — add weight over the drive wheels": ["グリップが限界 — 駆動輪の上に重さを足す", "受抓地力限制 — 在驱动轮上方加重", "limitada por la tracción — añade peso sobre las ruedas motrices"],
    "limited by the motors": ["モーターが限界", "受电机限制", "limitada por los motores"],
    "Inspection": ["検査", "检查", "Inspección"], "Size": ["サイズ", "尺寸", "Tamaño"], "Mass": ["重さ", "质量", "Masa"], "Motors": ["モーター", "电机", "Motores"], "Sensors": ["センサー", "传感器", "Sensores"],
    "not allowed in Classic": ["Classic では使用不可", "Classic 组不允许", "no permitido en Classic"], "max": ["最大", "最多", "máx."],
    "Run log": ["ラン記録", "运行记录", "Registro"], "Clear": ["消去", "清除", "Borrar"], "No runs yet. A run is logged when it ends.": ["まだ記録がありません。ランが終わると記録されます。", "还没有记录。运行结束后自动记录。", "Aún no hay registros. Cada prueba se anota al terminar."],
    "Last {0}: completed {1} · average completion {2} s · average bottles {3}": ["直近{0}回: 完了{1}回 · 平均完了タイム{2}秒 · 平均ボトル{3}本", "最近{0}次：完成{1}次 · 平均完成时间{2}秒 · 平均{3}瓶", "Últimas {0}: completadas {1} · media {2} s · botellas {3}"],
    "Start": ["スタート", "出发", "Salida"], "Bottles": ["ボトル", "瓶子", "Botellas"], "3 s": ["3秒", "3秒", "3 s"], "Time": ["タイム", "时间", "Tiempo"], "Setup": ["設定", "设置", "Ajuste"],
    "A simplified classroom model — measure the real robot. Bottle: about 2.9 N each.": ["授業用の簡易モデルです。実機で測って確かめてください。ボトル1本: 約2.9 N。", "课堂用简化模型，请用真实机器人测量确认。每个瓶子约2.9 N。", "Modelo simplificado para clase: mide el robot real. Botella: unos 2,9 N."],
    "The programmed speed ({0} cm/s) is above this motor's top speed ({1} cm/s) — the real robot will be slower.": ["プログラムの速度({0} cm/s)がこのモーターの最高速度({1} cm/s)を超えています — 実機はもっと遅くなります。", "程序速度({0} cm/s)超过该电机的最高速度({1} cm/s) — 真实机器人会更慢。", "La velocidad programada ({0} cm/s) supera la máxima de este motor ({1} cm/s): el robot real irá más lento."],
    "In physics-engine mode the wheels slip far more than real ones, so robots can hardly push the 1 kg bottles. Turn the physics engine off for BottleSumo.": ["物理エンジンモードでは車輪が実機よりずっと滑りやすく、1kgのボトルをほとんど押せません。ボトルスモは物理エンジンをオフにして練習してください。", "物理引擎模式下车轮比真实情况更容易打滑，几乎推不动1kg的瓶子。BottleSumo 请关闭物理引擎练习。", "En el modo de motor físico las ruedas patinan mucho más que las reales y apenas empujan las botellas de 1 kg. Para BottleSumo, desactiva el motor físico."],
    "inspection ✔": ["検査 ✔", "检查 ✔", "inspección ✔"], "inspection ✖ {0}": ["検査 ✖ {0}件", "检查 ✖ {0}项", "inspección ✖ {0}"],
    "Head-to-head practice — push the opponent off the table (2 min, best of 3)": ["対戦練習 — 相手をテーブルの外へ押し出す (2分、3ゲーム中2勝)", "对战练习 — 把对手推出桌面 (2分钟，三局两胜)", "Práctica de duelo — saca al rival de la mesa (2 min, al mejor de 3)"],
    "Game {0}": ["第{0}ゲーム", "第{0}局", "Juego {0}"], "right sides facing": ["右側を向け合う", "右侧相对", "lados derechos enfrentados"], "left sides facing": ["左側を向け合う", "左侧相对", "lados izquierdos enfrentados"], "back to back": ["背中合わせ", "背靠背", "espalda con espalda"],
    "Me": ["自分", "我方", "Yo"], "Opponent": ["相手", "对手", "Rival"], "Opponent level": ["相手の強さ", "对手强度", "Nivel del rival"],
    "Standing box": ["動かない箱", "不动的箱子", "Caja inmóvil"], "Normal": ["ふつう", "普通", "Normal"], "Strong": ["強い", "强", "Fuerte"],
    "Start Task — no movement for 3 s": ["スタート課題 — 3秒間動かない", "出发任务 — 3秒内不移动", "Tarea de salida — sin moverse 3 s"],
    "You win — the opponent is off the table.": ["勝ち — 相手がテーブルから落ちました。", "获胜 — 对手掉出桌面。", "Ganas: el rival cayó de la mesa."],
    "You lose — your robot fell off the table.": ["負け — ロボットがテーブルから落ちました。", "失败 — 机器人掉出桌面。", "Pierdes: tu robot cayó de la mesa."],
    "Two minutes are up — no winner (replay).": ["2分経過 — 勝者なし (再試合)。", "2分钟到 — 无胜者 (重赛)。", "Dos minutos: sin ganador (se repite)."],
    "The program ended — press ▶ to try again.": ["プログラムが終了しました — ▶ でもう一度。", "程序结束 — 按 ▶ 重试。", "El programa terminó: pulsa ▶ para repetir."],
    "Tie — your robot also fell within 3 s of the opponent (replay).": ["引き分け — 相手が落ちてから3秒以内に自分のロボットも落ちました (再試合)。", "平局 — 对手掉落后3秒内我方机器人也掉落 (重赛)。", "Empate: tu robot también cayó en los 3 s siguientes (se repite)."],
    "The opponent is off — stay on the table for 3 s to win.": ["相手が落ちました — 3秒間テーブルに残れば勝ちです。", "对手已掉落 — 在桌面上再停留3秒即获胜。", "El rival cayó: quédate 3 s en la mesa para ganar."],
    "Next game": ["次のゲーム", "下一局", "Siguiente juego"], "New match": ["新しいマッチ", "新比赛", "Nuevo duelo"], "Match won!": ["マッチ勝利！", "赢得比赛！", "¡Duelo ganado!"], "Match lost.": ["マッチ負け。", "输掉比赛。", "Duelo perdido."],
    "Opponent push {0} N · my push {1} N": ["相手の押す力 {0} N · 自分の押す力 {1} N", "对手推力 {0} N · 我方推力 {1} N", "Empuje rival {0} N · mi empuje {1} N"],
    "Simulator: a simplified force model, not the real physics. Real games are decided on the real table.": ["シミュレーター: 簡易な力のモデルで、実際の物理ではありません。", "模拟器：简化的力模型，不是真实物理。", "Simulador: modelo de fuerzas simplificado, no la física real."],
  });
  const DIVS = { jc: ['Junior Classic', 1.2, 21, true], sc: ['Senior Classic', 1.5, 30, true], ju: ['Junior Unlimited', 2.5, 30, false], su: ['Senior Unlimited', 3, 30, false] };   // 이름 · 최대 kg · 최대 cm · Classic
  // 모터: [한국어, 영어, 정지 토크 N·cm(9 V), 무부하 rpm(9 V), 쓰는 전압 V, Classic 허용]
  const MOTORS = {
    spL: ['SPIKE 라지 (허브 7.3 V)', 'SPIKE Large (hub 7.3 V)', 33.5, 213, 7.3, true],
    spM: ['SPIKE 미디엄 (허브 7.3 V)', 'SPIKE Medium (hub 7.3 V)', 13.5, 228, 7.3, true],
    ev3L: ['EV3 라지 (충전지 7.4 V)', 'EV3 Large (rechargeable 7.4 V)', 43, 175, 7.4, true],
    ev3L9: ['EV3 라지 (AA 6개 9 V)', 'EV3 Large (6 × AA, 9 V)', 43, 175, 9, true],
    nxt: ['NXT (AA 6개 9 V)', 'NXT (6 × AA, 9 V)', 50, 170, 9, true],
    vex: ['VEX IQ 스마트 모터', 'VEX IQ Smart Motor', 41.4, 120, 9, true],
    ev3M: ['EV3 미디엄 (충전지 7.4 V)', 'EV3 Medium (rechargeable 7.4 V)', 15, 260, 7.4, false],
    custom: ['사용자 지정 (Unlimited)', 'Custom (Unlimited)', 0, 0, 9, false],
  };
  const MU = 0.9, BOTTLE_N = BOTTLE.fr * BOTTLE.mass * 9.8;   // 바퀴 마찰계수(가정) · 병 하나를 미는 힘 ≈ 2.9 N
  const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
  const SP = Object.assign({ div: 'sc', kg: null, motor: 'spL', n: 2, ct: 100, crpm: 200, on: true }, store('bs.spec') || {});
  if (!DIVS[SP.div]) SP.div = 'sc'; if (!MOTORS[SP.motor]) SP.motor = 'spL';
  const saveSpec = () => store('bs.spec', SP);
  const RUNS = store('bs.runs') || [];
  const saveRuns = () => { while (RUNS.length > 40) RUNS.shift(); store('bs.runs', RUNS); };
  const robotKg = () => { if (SP.kg > 0) return SP.kg; try { const m = Number(document.querySelector('#simMass').value); if (m >= 50) return Math.round(m / 10) / 100; } catch (e) { } return 0.6; };
  const wheelD = () => { try { const d = Number(U.robot().d); if (d > 10) return d; } catch (e) { } return 56; };
  function calc() {
    const m = MOTORS[SP.motor], cus = SP.motor === 'custom', f = (cus ? 9 : m[4]) / 9, kg = robotKg(), d = wheelD();
    const tq = (cus ? Number(SP.ct) || 0 : m[2]) * f, rpm = (cus ? Number(SP.crpm) || 0 : m[3]) * f;
    const motorN = SP.n * tq / (d / 20), tractionN = MU * kg * 9.8;
    return { kg, d, motorN, tractionN, push: Math.min(motorN, tractionN), by: motorN <= tractionN ? 'motor' : 'traction', vmax: rpm / 60 * Math.PI * d };   // vmax: mm/s
  }
  function checks() {
    const dv = DIVS[SP.div], out = [];
    let big = null, nm = null, ns = null;
    try { const h = U.robot().half; big = Math.max(h.x1 - h.x0, h.z1 - h.z0) / 10; } catch (e) { }
    try { const r = U.robot(); nm = Object.values(r.ports || {}).filter(x => x && x.type === 'motor').length; ns = (r.sensors || []).length; } catch (e) { }
    const kg = robotKg();
    if (big != null) out.push({ k: 'size', ok: big <= dv[2] + 1e-6, text: `${L('크기', 'Size')} ${big.toFixed(1)} cm (${L('최대', 'max')} ${dv[2]} cm)` });
    out.push({ k: 'mass', ok: kg <= dv[1] + 1e-9, text: `${L('무게', 'Mass')} ${kg.toFixed(2)} kg (${L('최대', 'max')} ${dv[1]} kg)` });
    if (dv[3]) {
      out.push({ k: 'motor', ok: MOTORS[SP.motor][5] && SP.n <= 2 && (nm == null || nm <= 3), text: `${L('모터', 'Motors')} ${L(MOTORS[SP.motor][0], MOTORS[SP.motor][1])} × ${SP.n}` + (MOTORS[SP.motor][5] ? '' : ' — ' + L('Classic 에서는 쓸 수 없음', 'not allowed in Classic')) + (nm != null ? ` · ${nm} (${L('최대', 'max')} 3)` : '') });
      if (ns != null) out.push({ k: 'sensor', ok: ns <= 4, text: `${L('센서', 'Sensors')} ${ns} (${L('최대', 'max')} 4)` });
    }
    return out;
  }
  // 물리엔진 모드 안내: 그 엔진에서는 바퀴가 실제보다 훨씬 쉽게 미끄러져(로봇 무게의 40% 정도의 힘에서 헛돎) 0.5kg 로봇이 1kg 병을 밀지 못함
  //   (바퀴 마찰계수 · 모터 세기를 바꿔도 같음 — 엔진 쪽 한계). 수업은 기본(간단) 모드 + 아래 제원 모형으로.
  function physNote() {
    let on = false; try { on = !!U.sim().physics; } catch (e) { }
    return on ? `<br><span style="font-weight:400;color:#c98a1a">${esc(L('물리엔진 모드에서는 바퀴가 실제보다 쉽게 미끄러져 1kg 병을 잘 밀지 못합니다. 보틀스모는 물리엔진을 끄고 연습하세요.', 'In physics-engine mode the wheels slip far more than real ones, so robots can hardly push the 1 kg bottles. Turn the physics engine off for BottleSumo.'))}</span>` : '';
  }
  function specLine() {
    const c = calc(), bad = checks().filter(x => !x.ok).length;
    return esc(`${DIVS[SP.div][0]} · ${c.kg.toFixed(2)} kg · ${L(MOTORS[SP.motor][0], MOTORS[SP.motor][1])} × ${SP.n} · ${L('미는 힘', 'Pushing force')} ${c.push.toFixed(1)} N · ` +
      (bad ? L('검사 ✖ {0}건', 'inspection ✖ {0}').replace('{0}', bad) : L('검사 ✔', 'inspection ✔')));
  }
  // 간단 모드의 움직임에 반영: 미는 힘이 병을 미는 데 드는 힘보다 작으면 그 자리에서 멈춤(바퀴만 헛돎). 힘이 충분하면 그대로.
  //   속도는 바꾸지 않음 — 실제로 모터가 느려져도 바퀴가 돈 만큼은 가므로, 여기서 이동을 줄이면 "거리로 움직이기"가 틀린 거리에서 끝남.
  //   대신 프로그램이 시킨 속도가 이 모터의 최고 속도를 넘으면 점수판에 알려 줌 (S.over).
  let PV = null;
  function model(t, p) {
    const bs = U.props().filter(o => o.kind === 'bottle' && !o.fallen);
    const snap = () => { PV = { t, x: p.x, z: p.z, b: bs.map(o => [o, o.x, o.z]) }; };
    if (!SP.on || !PV || t <= PV.t || t - PV.t > 1.5) return snap();
    const dt = t - PV.t, dx = p.x - PV.x, dz = p.z - PV.z, dist = Math.hypot(dx, dz), c = calc();
    if (dist / dt > c.vmax * 1.05 && S) S.over = Math.max(S.over || 0, dist / dt);
    const moved = PV.b.filter(([o, x, z]) => !o.fallen && Math.hypot(o.x - x, o.z - z) > 0.3);
    if (moved.length && dist > 1e-6 && moved.length * BOTTLE_N >= c.push) {
      p.x = PV.x; p.z = PV.z;
      for (const [o, x, z] of moved) { o.x = x; o.z = z; }
    }
    snap();
  }
  // 기록표
  function addRun(r) {
    RUNS.push({ at: Date.now(), div: SP.div, kg: robotKg(), motor: SP.motor, n: SP.n, on: !!SP.on, start: r.startOK, bottles: r.bottles, surv: r.surv, kind: r.end.kind, time: Math.round(r.time * 100) / 100 });
    saveRuns(); renderPanel();
  }
  function runsCSV() {
    const rows = [['no', 'date', 'division', 'mass_kg', 'motor', 'drive_motors', 'model', 'start_task', 'bottles', 'survive_3s', 'result', 'time_s']];
    RUNS.forEach((r, i) => rows.push([i + 1, new Date(r.at).toISOString(), DIVS[r.div] ? DIVS[r.div][0] : r.div, r.kg, MOTORS[r.motor] ? MOTORS[r.motor][1] : r.motor, r.n, r.on ? 'on' : 'off', r.start === true ? 'ok' : r.start === false ? 'fail' : '', r.bottles, r.surv === true ? 'ok' : r.surv === false ? 'fail' : '', r.kind, r.time]));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(x => x.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' }));
    a.download = 'bottlesumo-runs.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  // 패널 (점수판은 화면마다 다시 그려지므로 입력 칸은 따로 둔 상자에)
  let PANEL = null;
  function panel() {
    if (PANEL) { PANEL.remove(); PANEL = null; return; }
    PANEL = document.createElement('div'); PANEL.id = 'bsPanel';
    PANEL.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:60;width:360px;max-width:calc(100vw - 24px);max-height:calc(100vh - 90px);overflow:auto;background:#fff;color:#1b1f27;border:1px solid #c9cfdb;border-radius:8px;box-shadow:0 6px 24px rgba(0,0,0,.18);padding:12px 14px;font-size:13px;line-height:1.5';
    PANEL.addEventListener('change', e => {
      const k = e.target.dataset.k; if (!k) return;
      if (k === 'on') SP.on = e.target.checked; else if (k === 'div' || k === 'motor') SP[k] = e.target.value; else SP[k] = Number(e.target.value) || (k === 'kg' ? null : 0);
      if (k === 'kg' && SP.kg) { try { const m = document.querySelector('#simMass'); m.value = Math.round(SP.kg * 1000); m.dispatchEvent(new Event('change', { bubbles: true })); } catch (e2) { } }
      if (k === 'n') SP.n = Math.max(1, Math.min(4, Math.round(SP.n)));
      saveSpec(); renderPanel(); if (S) S.frozen = null;
    });
    PANEL.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'close') panel(); else if (a === 'csv') runsCSV(); else if (a === 'clear') { RUNS.length = 0; saveRuns(); renderPanel(); } });
    document.body.appendChild(PANEL); renderPanel();
  }
  function renderPanel() {
    if (!PANEL) return;
    const c = calc(), ck = checks(), opt = (o, cur, f) => Object.keys(o).map(k => `<option value="${k}"${k === cur ? ' selected' : ''}>${esc(f(o[k]))}</option>`).join('');
    const row = (lab, html) => `<div style="display:flex;gap:8px;align-items:center;margin:3px 0"><label style="flex:0 0 118px;color:#4a5163">${esc(lab)}</label><div style="flex:1;min-width:0">${html}</div></div>`;
    const inp = 'style="width:100%;box-sizing:border-box;padding:3px 5px"';
    const last = RUNS.slice(-5), done = last.filter(r => r.kind === 'done');
    const sum = last.length ? L('최근 {0}회: 완료 {1}회 · 평균 완료 시간 {2}초 · 평균 병 {3}개', 'Last {0}: completed {1} · average completion {2} s · average bottles {3}').replace('{0}', last.length).replace('{1}', done.length)
      .replace('{2}', done.length ? (done.reduce((a, r) => a + r.time, 0) / done.length).toFixed(2) : '—').replace('{3}', (last.reduce((a, r) => a + r.bottles, 0) / last.length).toFixed(1)) : L('아직 기록이 없습니다. 런이 끝나면 기록됩니다.', 'No runs yet. A run is logged when it ends.');
    const mark = v => v === true ? '✔' : v === false ? '✖' : '·';
    PANEL.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><b>⚙ ${esc(L('부문·제원·기록', 'Division · specs · log'))}</b><button class="small" data-a="close">✕</button></div>` +
      row(L('부문', 'Division'), `<select data-k="div" ${inp}>${opt(DIVS, SP.div, v => `${v[0]} (${v[1]} kg · ${v[2]} cm)`)}</select>`) +
      row(L('로봇 무게 (kg)', 'Robot mass (kg)'), `<input data-k="kg" type="number" min="0.1" max="5" step="0.05" value="${c.kg.toFixed(2)}" ${inp}>`) +
      row(L('주행 모터', 'Drive motors'), `<select data-k="motor" ${inp}>${opt(MOTORS, SP.motor, v => L(v[0], v[1]))}</select>`) +
      row('× ' + L('주행 모터', 'Drive motors'), `<input data-k="n" type="number" min="1" max="4" step="1" value="${SP.n}" ${inp}>`) +
      (SP.motor === 'custom' ? row(L('정지 토크 (N·cm)', 'Stall torque (N·cm)'), `<input data-k="ct" type="number" min="1" max="2000" value="${SP.ct}" ${inp}>`) + row(L('무부하 회전수 (rpm)', 'No-load speed (rpm)'), `<input data-k="crpm" type="number" min="1" max="3000" value="${SP.crpm}" ${inp}>`) : '') +
      `<label style="display:block;margin:4px 0"><input data-k="on" type="checkbox"${SP.on ? ' checked' : ''}> ${esc(L('로봇의 움직임에 반영하기', "Apply to the robot's motion"))}</label>` +
      `<div style="background:#f5f7fa;border-radius:6px;padding:8px 10px;margin:6px 0">` +
      `${esc(L('모터 한계', 'Motor limit'))} <b>${c.motorN.toFixed(1)} N</b> · ${esc(L('접지력 한계', 'Traction limit'))} <b>${c.tractionN.toFixed(1)} N</b><br>` +
      `${esc(L('미는 힘', 'Pushing force'))} <b>${c.push.toFixed(1)} N</b> — ${esc(c.by === 'traction' ? L('접지력이 한계 — 구동 바퀴 위에 무게를 더하기', 'limited by traction — add weight over the drive wheels') : L('모터가 한계', 'limited by the motors'))}<br>` +
      `${esc(L('최고 속도', 'Top speed'))} <b>${(c.vmax / 10).toFixed(0)} cm/s</b> (${esc(L('바퀴', 'wheel'))} ${c.d.toFixed(0)} mm)</div>` +
      `<b>${esc(L('검사', 'Inspection'))} — ${esc(DIVS[SP.div][0])}</b><br>` + ck.map(x => `<span style="color:${x.ok ? '#12805c' : '#d22323'}">${x.ok ? '✔' : '✖'} ${esc(x.text)}</span>`).join('<br>') +
      `<div style="color:#767676;margin:6px 0">${esc(L('수업용 간단 모형입니다. 실제 로봇으로 재서 확인하세요. 병 하나: 약 2.9 N.', 'A simplified classroom model — measure the real robot. Bottle: about 2.9 N each.'))}</div>` +
      `<div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><b>📋 ${esc(L('런 기록', 'Run log'))}</b><span><button class="small" data-a="csv"${RUNS.length ? '' : ' disabled'}>⬇ CSV</button> <button class="small" data-a="clear"${RUNS.length ? '' : ' disabled'}>${esc(L('지우기', 'Clear'))}</button></span></div>` +
      `<div style="margin:4px 0">${esc(sum)}</div>` +
      (RUNS.length ? `<table style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr style="text-align:left;border-bottom:1px solid #1b2a4a"><th>#</th><th>${esc(L('출발', 'Start'))}</th><th>${esc(L('병', 'Bottles'))}</th><th>${esc(L('3초', '3 s'))}</th><th style="text-align:right">${esc(L('시간', 'Time'))}</th><th>${esc(L('설정', 'Setup'))}</th></tr></thead><tbody>` +
        RUNS.map((r, i) => [i, r]).slice(-10).reverse().map(([i, r]) => `<tr style="border-bottom:1px solid #e3e6ec"><td>${i + 1}</td><td>${mark(r.start)}</td><td>${r.bottles}/${NB}</td><td>${mark(r.surv)}</td><td style="text-align:right">${r.kind === 'done' ? '' : '(' }${r.time.toFixed(2)}${r.kind === 'done' ? '' : ')'}</td><td>${esc((DIVS[r.div] || [r.div])[0].replace('Junior ', 'J').replace('Senior ', 'S').replace('Classic', 'C').replace('Unlimited', 'U'))} ${r.kg} kg</td></tr>`).join('') + `</tbody></table>` : '');
  }

  // ───── 대전 연습 (head-to-head) — 같은 테이블, 병 없음, 상대 로봇 1대 ─────
  //   규정 9: 한 게임 최대 2분, 2게임을 먼저 이기면 매치 승. 출발 방향: 1게임 서로 오른쪽, 2게임 서로 왼쪽, 3게임 등을 맞댐. 3초 지연 뒤 출발.
  //   상대는 3초 뒤 내 로봇 쪽으로 돌아서 다가와 밉니다 (가장자리 앞에서는 스스로 멈춤). 밀고 밀리는 것은 "미는 힘"을 견주는 간단 모형입니다:
  //   둘 다 밀면 힘이 센 쪽이 (힘 차이 ÷ 센 힘) 만큼의 속도로 밀고, 한쪽만 밀면 상대가 버티는 힘(접지력의 80%)보다 세야 밀립니다.
  const MT = Object.assign({ game: 1, wins: [0, 0], level: 1 }, store('bs.h2h') || {});
  const saveH = () => store('bs.h2h', MT);
  const LEVELS = [['서 있는 상자', 'Standing box', 0, 0.6], ['보통', 'Normal', 150, 0.8], ['강함', 'Strong', 260, 1.0]];   // 이름 · 속도 mm/s · 부문 접지력 한계 대비 힘
  const OPP = { half: 90, hgt: 120, r: 105 };
  const STARTS = [[Math.PI, 0, ['서로 오른쪽', 'right sides facing']], [0, Math.PI, ['서로 왼쪽', 'left sides facing']], [-Math.PI / 2, Math.PI / 2, ['등을 맞댐', 'back to back']]];   // 내 방향 · 상대 방향
  const isH2H = () => { const m = U.mat && U.mat(); return !!(m && m.key === KEY2); };
  const oppForce = () => MU * DIVS[SP.div][1] * 9.8 * LEVELS[MT.level][3];
  let HS = null;
  const fresh2 = () => ({ t: -1, started: false, t0: 0, el: 0, p0: null, moved: null, end: null, o: null, pv: null, frozen: null, oppOut: null });
  const oppProp = () => U.props().find(o => o.kind === 'opp');
  function track2() {
    const t = U.time(), p = U.pose(), q = U.sim(), o = oppProp();
    fxInit();
    if (!HS || t < HS.t - 1e-6) HS = fresh2();
    const running = !!(q && q.running && !q.running.stopped);
    if (running && HS.end && HS.end.kind === 'stop') HS = fresh2();
    HS.t = t;
    if (!o) return;
    if (!HS.o) HS.o = { x: 150, z: 0, th: STARTS[(MT.game - 1) % 3][1] };
    const O = HS.o, put = () => { o.x = O.x; o.z = O.z; o.th = O.th; };
    if (HS.end) return put();
    if (running && !HS.started) { HS.started = true; HS.t0 = t < 1 ? 0 : t; HS.p0 = { x: p.x, z: p.z, th: p.th }; HS.pv = { t, x: p.x, z: p.z }; }
    if (!HS.started) return put();
    const el = HS.el = t - HS.t0, pv = HS.pv, dt = Math.max(0, Math.min(0.5, t - pv.t));
    if (HS.moved == null && (Math.hypot(p.x - HS.p0.x, p.z - HS.p0.z) > 2 || Math.abs(p.th - HS.p0.th) > 0.01)) HS.moved = el;
    const c = calc(), lv = LEVELS[MT.level];
    const dx = p.x - pv.x, dz = p.z - pv.z, dist = Math.hypot(dx, dz);
    // 상대: 3초 뒤 내 쪽으로 돌아서 전진 (가장자리 앞에서는 멈춤)
    let odx = 0, odz = 0;
    if (HS.oppOut == null && el >= DELAY && lv[2] > 0 && dt > 0) {
      const want = Math.atan2(p.x - O.x, p.z - O.z);                 // th: 0 = 남(+z), π/2 = 동(+x)
      let dth = want - O.th; while (dth > Math.PI) dth -= 2 * Math.PI; while (dth < -Math.PI) dth += 2 * Math.PI;
      const turn = 2.2 * dt; O.th += Math.max(-turn, Math.min(turn, dth));
      if (Math.abs(dth) < 0.35) {
        const sx = Math.sin(O.th), sz = Math.cos(O.th), nx = O.x + sx * lv[2] * dt, nz = O.z + sz * lv[2] * dt, fx = nx + sx * (OPP.half + 40), fz = nz + sz * (OPP.half + 40);
        if (Math.abs(fx) < W / 2 && Math.abs(fz) < H / 2) { odx = nx - O.x; odz = nz - O.z; O.x = nx; O.z = nz; }
      }
    }
    // 맞닿음: 원 두 개로 근사 (내 로봇 반지름 = 바닥 크기에서)
    let rr = 100; try { const h = U.robot().half; rr = Math.max(60, Math.hypot(h.x1 - h.x0, h.z1 - h.z0) / 2 * 0.8); } catch (e) { }
    let nx = O.x - p.x, nz = O.z - p.z, gap = Math.hypot(nx, nz);
    if (HS.oppOut == null && gap < rr + OPP.r) {
      if (gap < 1e-6) { nx = 1; nz = 0; gap = 1; } nx /= gap; nz /= gap;
      const un = dx * nx + dz * nz, on = -(odx * nx + odz * nz);      // 서로를 향해 움직인 거리
      const me = un > 0.05 * Math.max(dist, 1e-6) && dist > 1e-6 ? (SP.on ? c.push : 1e9) : 0, op = on > 1e-6 ? oppForce() : 0;
      const holdMe = MU * c.kg * 9.8 * 0.8, holdOp = lv[2] > 0 ? oppForce() * 0.8 : MU * DIVS[SP.div][1] * 9.8 * lv[3];
      let adv = 0;                                                    // 맞닿은 둘이 함께 움직이는 거리 (+ = 상대 쪽으로)
      if (me && op) adv = me >= op ? un * (me - op) / me : -on * (op - me) / op;
      else if (me) adv = me > holdOp ? un * (1 - holdOp / me) : 0;
      else if (op) adv = op > holdMe ? -on * (1 - holdMe / op) : 0;
      // 접선 방향 이동은 그대로 두고, 맞닿는 방향만 다시 놓음
      const tx = -nz, tz = nx, ut = dx * tx + dz * tz, base = (pv.x * nx + pv.z * nz);
      const along = base + Math.min(un, adv);                         // 내 로봇의 n 방향 좌표 (밀린 만큼 · 물러나는 것은 그대로)
      const lat = pv.x * tx + pv.z * tz + ut;
      p.x = nx * along + tx * lat; p.z = nz * along + tz * lat;
      const g2 = (O.x - p.x) * nx + (O.z - p.z) * nz;                 // 아직 겹쳐 있으면 상대를 맞닿는 자리로
      if (g2 < rr + OPP.r) { O.x += nx * (rr + OPP.r - g2); O.z += nz * (rr + OPP.r - g2); }
    }
    put();
    HS.pv = { t, x: p.x, z: p.z };
    // 끝: 상대가 테이블 밖 / 내 로봇이 떨어짐 / 2분 / 프로그램 끝
    // 규정 9: 밀려 떨어지면 패배. 상대가 떨어진 뒤에도 3초 동안 테이블 위에 남아야 승리 — 그 3초 안에 나도 떨어지면 동점(재경기).
    if (HS.oppOut == null && (Math.abs(O.x) > W / 2 || Math.abs(O.z) > H / 2)) HS.oppOut = el;
    const meOut = !!(q && q.fell) || offTable(p);
    if (meOut && q) q.fell = true;                                  // 밀려서 나간 경우는 엔진이 알려 주지 않음 → 여기서 표시 (떨어지는 모습도 이것으로 시작)
    if (meOut) HS.end = HS.oppOut != null ? { kind: 'tie', time: el } : { kind: 'lose', time: el };
    else if (HS.oppOut != null) { if (el >= HS.oppOut + DELAY || !running) HS.end = { kind: 'win', time: HS.oppOut }; }
    else if (el >= LIMIT) HS.end = { kind: 'draw', time: LIMIT };
    else if (!running) HS.end = { kind: 'stop', time: el };
    if (HS.end && HS.end.kind !== 'stop' && HS.end.kind !== 'draw') { if (HS.end.kind !== 'tie') { MT.wins[HS.end.kind === 'win' ? 0 : 1]++; saveH(); } try { const stop = document.querySelector('#simStop'); if (running && stop) stop.click(); } catch (e) { } }
  }
  const redraw2 = () => {
    if (!isH2H() || !sel || typeof sel.onchange !== 'function') return;
    try { const q = U.sim(), stop = document.querySelector('#simStop'); if (q && q.running && !q.running.stopped && stop) stop.click(); } catch (e) { }
    HS = null; sel.value = KEY2; sel.onchange({ target: sel });
  };
  function nextGame() { if (Math.max(MT.wins[0], MT.wins[1]) >= 2) return newMatch(); MT.game = MT.game % 3 + 1; saveH(); redraw2(); }
  function newMatch() { MT.game = 1; MT.wins = [0, 0]; saveH(); redraw2(); }
  function setLevel(v) { MT.level = Math.max(0, Math.min(2, Number(v) || 0)); saveH(); redraw2(); }
  function info2() {
    try {
      if (GUIDE) return guideHTML();
      track2();
      const g = (MT.game - 1) % 3, st = STARTS[g], c = calc(), over = Math.max(MT.wins[0], MT.wins[1]) >= 2;
      const b2 = `<button class="small" style="margin-left:6px" onpointerdown="window.__bs.nextGame()">▶ ${esc(over ? L('새 매치', 'New match') : L('다음 게임', 'Next game'))}</button>` +
        `<button class="small" style="margin-left:4px" onpointerdown="window.__bs.newMatch()">↺ ${esc(L('새 매치', 'New match'))}</button>` +
        `<button class="small" style="margin-left:4px" onpointerdown="window.__bs.panel()">⚙ ${esc(L('부문·제원·기록', 'Division · specs · log'))}</button>`;
      const lv = LEVELS.map((v, i) => `<button class="small" style="margin-left:4px;${i === MT.level ? 'font-weight:700;outline:2px solid #3d8bfd' : ''}" onpointerdown="window.__bs.setLevel(${i})">${esc(L(v[0], v[1]))}</button>`).join('');
      const startOK = HS.moved == null ? (HS.started && HS.el >= DELAY ? true : null) : HS.moved >= DELAY - 0.05;
      const col = v => v === true ? '#12805c' : v === false ? '#d22323' : '#8a94a3';
      let state = '';
      if (HS.end) state = HS.end.kind === 'win' ? L('승리 — 상대가 테이블 밖으로 떨어졌습니다.', 'You win — the opponent is off the table.') : HS.end.kind === 'lose' ? L('패배 — 내 로봇이 테이블에서 떨어졌습니다.', 'You lose — your robot fell off the table.')
        : HS.end.kind === 'tie' ? L('동점 — 상대가 떨어진 뒤 3초 안에 내 로봇도 떨어졌습니다 (재경기).', 'Tie — your robot also fell within 3 s of the opponent (replay).')
        : HS.end.kind === 'draw' ? L('2분이 지났습니다 — 승자 없음 (재경기).', 'Two minutes are up — no winner (replay).') : L('프로그램이 끝났습니다 — ▶ 로 다시 해 보세요.', 'The program ended — press ▶ to try again.');
      else if (HS.oppOut != null) state = L('상대가 떨어졌습니다 — 3초 동안 테이블 위에 남아야 승리합니다.', 'The opponent is off — stay on the table for 3 s to win.');
      if (over) state += ' ' + (MT.wins[0] >= 2 ? L('매치 승리!', 'Match won!') : L('매치 패배.', 'Match lost.'));
      return `<div style="display:block;line-height:1.45;max-width:520px"><b>${esc(U.T(LABEL2))}</b>${b2}<br>` +
        `<span style="font-weight:400">${esc(L('대전 연습 — 상대를 테이블 밖으로 밀어내기 (2분, 3게임 중 2승)', 'Head-to-head practice — push the opponent off the table (2 min, best of 3)'))}</span><br>` +
        `<span style="font-weight:400;color:#3d8bfd">${esc(L('{0}게임', 'Game {0}').replace('{0}', g + 1))} · ${esc(L(st[2][0], st[2][1]))} · ${esc(L('나', 'Me'))} <b>${MT.wins[0]}</b> : <b>${MT.wins[1]}</b> ${esc(L('상대', 'Opponent'))}</span><br>` +
        `<span style="font-weight:400">${esc(L('상대 강도', 'Opponent level'))}${lv}</span><br>` +
        `<span style="font-weight:400;color:${col(startOK)}">${startOK === true ? '✔' : startOK === false ? '✖' : '·'} ${esc(L('출발 과제 — 3초 동안 움직이지 않기', 'Start Task — no movement for 3 s'))}</span> · <span style="font-weight:400">${sec(Math.min(HS.el, LIMIT))} / 120.00</span><br>` +
        `<span style="font-weight:400;color:#5b6472">${esc(L('상대가 미는 힘 {0} N · 내가 미는 힘 {1} N', 'Opponent push {0} N · my push {1} N').replace('{0}', oppForce().toFixed(1)).replace('{1}', c.push.toFixed(1)))}</span>` +
        (state ? `<br><span style="font-weight:400;color:#c98a1a">${esc(state)}</span>` : '') +
        `<br><span style="font-weight:400;color:#8a94a3">${esc(L('시뮬레이터: 힘을 견주는 간단 모형이며 실제 물리와 다릅니다. 실제 대전은 실제 테이블에서 확인하세요.', 'Simulator: a simplified force model, not the real physics. Real games are decided on the real table.'))}</span></div>`;
    } catch (e) { return ''; }
  }
  const mat2 = {
    key: KEY2, label: LABEL2, bs: true, w: W, h: H, raise: DROP, side: 0x8d8f94, max: 2,
    get start() { return { x: -150, z: 0, th: STARTS[(MT.game - 1) % 3][0] }; },
    task: () => L('상대 로봇을 테이블 밖으로 밀어내기', 'Push the opponent off the table'),
    draw(c) { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, W, H); },
    props() { return [{ kind: 'opp', shape: 'box', w: OPP.half * 2, d: OPP.half * 2, hgt: OPP.hgt, mass: DIVS[SP.div][1], color: 0x1e5ac8, x: 150, z: 0, th: STARTS[(MT.game - 1) % 3][1], tag: '' }]; },
    info: info2,
  };

  // ───── 런 기록 ─────
  let S = null, GUIDE = false;
  const fresh = () => ({ t: -1, started: false, t0: 0, el: 0, p0: null, moved: null, out: [], fell: null, done: null, end: null, time: null, frozen: null });
  const isMine = () => { const m = U.mat && U.mat(); return !!(m && m.key === KEY); };
  function track() {
    const t = U.time(), p = U.pose(), q = U.sim();
    fxInit();
    if (!S || t < S.t - 1e-6) S = fresh();
    const running = !!(q && q.running && !q.running.stopped);
    if (running && S.end && S.end.byStop) S = fresh();            // 끝난 뒤 다시 ▶ = 새 런
    S.t = t;
    if (S.end) return;
    // 시뮬레이터 시계는 ▶ 실행 때 0 으로 돌아가므로 0 부터 잼 (배속에서는 첫 화면이 0.1~0.2초 뒤에 오는데, 그만큼 늦게 재면 정확히 3초 기다린 로봇이 2.9초에 출발한 것으로 보임)
    if (running && !S.started) { S.started = true; S.t0 = t < 1 ? 0 : t; S.p0 = { x: p.x, z: p.z, th: p.th }; }
    if (!S.started) return;
    const el = S.el = t - S.t0;
    model(t, p);                                                  // 부문·제원 모형 (모터 최고 속도, 병을 미는 힘)
    if (S.moved == null && (Math.hypot(p.x - S.p0.x, p.z - S.p0.z) > 2 || Math.abs(p.th - S.p0.th) > 0.01)) S.moved = el;
    for (const o of U.props()) if (o.kind === 'bottle' && o.fallen && !o._bsOut) { o._bsOut = true; S.out.push(Math.min(el, LIMIT)); }
    if (q && !q.fell && offTable(p)) q.fell = true;                // 바닥 가운데가 가장자리를 넘으면 떨어짐
    if (S.fell == null && q && q.fell) S.fell = el;
    if (S.out.length >= NB && S.done == null) S.done = S.out[NB - 1];
    // 끝나는 경우 (8.1 I): 다섯 번째 병이 떨어짐 → 완료 시간 / 로봇이 떨어짐 → 생존 시간 / 120초 → 120초 생존
    if (S.fell != null) S.end = S.done != null ? { kind: 'done', time: S.done } : { kind: 'fell', time: Math.min(S.fell, LIMIT) };
    else if (S.done != null) { if (el >= S.done + DELAY) S.end = { kind: 'done', time: S.done }; }   // 완료 뒤 3초 생존을 확인하고 확정
    else if (el >= LIMIT) S.end = { kind: 'limit', time: LIMIT };
    else if (!running) S.end = { kind: 'stop', time: LIMIT, byStop: true, at: el };                 // 프로그램이 끝남 = 테이블 위에 그대로 → 120초 생존으로 기록
    if (S.end && !S.rec) { S.rec = true; try { addRun(result()); } catch (e) { } }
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
    `<button class="small" style="margin-left:4px" onpointerdown="window.__bs.guide()">📖 ${esc(GUIDE ? L('닫기', 'Close') : L('규정 요약', 'Rules'))}</button>` +
    `<button class="small" style="margin-left:4px" onpointerdown="window.__bs.panel()">⚙ ${esc(L('부문·제원·기록', 'Division · specs · log'))}</button>`;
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
        L('테이블: 약 75 × 182 cm, 두께 약 4.5 cm, 밝은 색. 윗면은 어두운 바닥보다 약 12.75 cm 높아서 병도 로봇도 가장자리에서 떨어집니다. 정확한 크기·색·밝기·모서리 모양은 당일 공개.', 'Table: about 75 × 182 cm and 4.5 cm thick, light colour; its top is about 12.75 cm above a dark floor, so bottles and robots fall off the edge. Exact size, colour, brightness and edge shape are unknown until the day.')]) +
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
      `<span style="color:#8a94a3">${esc(L('시뮬레이터: 병은 밀어서 옮기는 근사입니다. 대전(head-to-head)은 경기장 목록의 "대전 연습"에서 연습합니다.', 'Simulator: bottles are pushed in a simplified way. Practise head-to-head on the "Head-to-head practice" field.'))}</span></span></div>`;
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
      else { rec = row(null, esc(L('④ 생존 시간', '④ Survival Time')) + ` <b>120.00${L('초', ' s')}</b>`); state = L('프로그램이 {0}초에 끝났습니다 — 로봇이 테이블에 남아 있으므로 120초 생존으로 기록됩니다.', 'The program ended at {0} s — the robot stays on the table, so 120 s Survival Time is recorded.').replace('{0}', sec(r.end.at)); }
      const d = DIRS[l.rob.d], pos = `${L('로봇', 'Robot')} x ${((l.rob.x + W / 2) / 10).toFixed(0)}cm · y ${((l.rob.z + H / 2) / 10).toFixed(0)}cm · ${L('{0}쪽을 봄', 'facing {0}').replace('{0}', d[{ ko: 0, en: 1, ja: 2, zh: 3, es: 4 }[String(lang() || 'ko').slice(0, 2)] ?? 1])}`;
      const note = robotNote();
      const html = `<div style="display:block;line-height:1.45;max-width:470px"><b>${esc(U.T(LABEL))}</b>${btns()}<br>` +
        `<span style="font-weight:400">${esc(L('병 5개를 가장 빨리 테이블 밖으로 밀어내고, 로봇은 떨어지지 않기 (최대 2분)', 'Push the 5 bottles off the table as fast as you can without falling (2 min max)'))}</span><br>` +
        `<span style="font-weight:400;color:#3d8bfd">${esc(pos)}</span><br>` +
        `<span style="font-weight:400">${rows.join('<br>')}<br>${rec}</span>` +
        (state ? `<br><span style="font-weight:400;color:#c98a1a">${esc(state)}</span>` : '') +
        (note ? `<br><span style="font-weight:400;color:#8a94a3">${esc(note)}</span>` : '') +
        `<br><span style="font-weight:400;color:#5b6472">${specLine()}</span>` + physNote() +
        (S.over ? `<br><span style="font-weight:400;color:#c98a1a">${esc(L('프로그램 속도({0} cm/s)가 이 모터의 최고 속도({1} cm/s)를 넘습니다 — 실제 로봇은 더 느립니다.', 'The programmed speed ({0} cm/s) is above this motor\'s top speed ({1} cm/s) — the real robot will be slower.').replace('{0}', (S.over / 10).toFixed(0)).replace('{1}', (calc().vmax / 10).toFixed(0)))}</span>` : '') + `</div>`;
      if (r.end) S.frozen = html;
      return html;
    } catch (e) { return ''; }
  }

  // ───── 경기장 ─────
  const mat = {
    key: KEY, label: LABEL, bs: true, w: W, h: H, raise: DROP, side: 0x8d8f94, max: NB,
    get start() { const r = lay().rob; return { x: r.x, z: r.z, th: thOf(r.d) }; },
    task: () => L('병 5개를 가장 빨리 테이블 밖으로 밀어내기', 'Push the 5 bottles off the table as fast as possible'),
    draw(c) { c.fillStyle = '#e9e6dc'; c.fillRect(0, 0, W, H); },   // 밝은 색 테이블 — 선·표시 없음 (가장자리는 바닥과의 밝기 차로 찾음)
    props() { return lay().b.map(([x, z], i) => ({ kind: 'bottle', shape: 'cyl', r: BOTTLE.r, hgt: BOTTLE.hgt, mass: BOTTLE.mass, fr: BOTTLE.fr, color: 0xd22323, band: 0xf2f2f2, x, z, tag: String(i + 1) })); },
    info,
  };
  U.mats[KEY] = mat;
  U.mats[KEY2] = mat2;

  const sel = document.querySelector('#simMat');
  if (sel && !sel.querySelector(`[value="${KEY}"]`)) {
    const og = document.createElement('optgroup'); og.dataset.ko = GROUP; og.label = U.T(GROUP);
    const o = document.createElement('option'); o.value = KEY; o.dataset.ko = LABEL; o.textContent = U.T(LABEL); og.appendChild(o);
    const o2 = document.createElement('option'); o2.value = KEY2; o2.dataset.ko = LABEL2; o2.textContent = U.T(LABEL2); og.appendChild(o2);
    const ref = sel.querySelector('option[value="image"]'); sel.insertBefore(og, ref ? (ref.closest('optgroup') || ref) : null);
  }
  // 다시 그리기 (🎲 새 배치 · 📖 · set). 프로그램이 돌고 있으면 먼저 ■ 정지 — 그대로 두면 화면에는 멈춘 것으로 나오는데 로봇은 새 배치에서 계속 움직임.
  const redraw = () => {
    if (isH2H()) return redraw2();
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
      if (!(isMine() || isH2H()) || !k || !box || box.hidden || !cv || (q && q.cam === 'follow') || typeof k._pan !== 'function') return;
      const b = box.getBoundingClientRect(), c = cv.getBoundingClientRect(), cover = Math.max(0, Math.min(b.bottom, c.bottom) - c.top);
      if (cover < 40) return;
      k.enablePan = true; k.screenSpacePanning = true; k._pan(0, Math.min(cover * 0.55, c.height * 0.35)); k.update();
    } catch (e) { }
  };
  if (sel) sel.addEventListener('change', e => { if (e.target.value === KEY || e.target.value === KEY2) setTimeout(lower, 300); if (e.target.value === KEY2) HS = null; });

  window.__bs = {
    key: KEY,
    lay: () => JSON.parse(JSON.stringify(lay())),
    set(l) { LAY = JSON.parse(JSON.stringify(l)); GUIDE = false; redraw(); },   // 정해진 배치로 연습 · 테스트
    newLayout() { LAY = null; GUIDE = false; redraw(); },
    guide() { GUIDE = !GUIDE; redraw(); },
    result: () => (S ? result() : null),
    panel, spec: () => JSON.parse(JSON.stringify(SP)), setSpec(o) { Object.assign(SP, o); saveSpec(); renderPanel(); if (S) S.frozen = null; }, calc, checks, runs: () => RUNS.slice(), clearRuns() { RUNS.length = 0; saveRuns(); renderPanel(); },
    h2h: () => (HS && HS.o ? JSON.parse(JSON.stringify({ game: MT.game, wins: MT.wins, level: MT.level, end: HS.end, el: HS.el, moved: HS.moved, oppOut: HS.oppOut, opp: { x: HS.o.x, z: HS.o.z } })) : { game: MT.game, wins: MT.wins, level: MT.level }), nextGame, newMatch, setLevel,
  };
})();
