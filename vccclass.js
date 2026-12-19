// vccclass.js — VCC 수업용 도구 (이 저장소에만 있는 파일. tools/sync_from_cad.py 가 vcc.html 끝에 이 스크립트를 넣습니다)
//   ① 머리말 링크를 "← 종목 선택"으로, 맨 아래에 안내 문구
//   ② 📈 PC · 카메라 성능 비교표: 조합 이름별로 추론 시간(ms/장) · 첫 출력까지 걸린 시간(초) · Level 1/2 점수를 모아 CSV 로 내보냄
//      (수업 계획서 VCC 1~3차시의 "PC · 카메라 성능 비교표"와 같은 칸)
(() => {
  'use strict';
  const V = window.__vcc; if (!V) return;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KEY = 'rfsim:vcc.cmp';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ROWS)); } catch (e) { } };
  let ROWS = load();
  const ST = { name: "", msg: "" };

  // ① 머리말 · 안내
  for (const a of document.querySelectorAll('header a')) if (a.getAttribute('href') === './') { a.textContent = '← 종목 선택 (Robofest 시뮬레이터)'; a.id = 'vcHome'; }
  const main = document.querySelector('main');
  const foot = document.createElement('div'); foot.id = 'vcNotice'; foot.className = 'hint'; foot.style.cssText = 'margin:14px 0 6px;line-height:1.6';
  foot.innerHTML = '연습용 시뮬레이터이며 Robofest 공식 도구가 아닙니다. 사용상의 문제가 있는 경우 <a href="mailto:robot-league@naver.com">robot-league@naver.com</a> 으로 연락 바랍니다.<br>시뮬레이터는 SSMaker의 이준기 대표님의 의뢰로 제작하였습니다.';

  // ② 성능 비교표
  const camInfo = () => {
    if ($('camSrc') && $('camSrc').value === 'webcam') { const d = $('camDev'), o = d && d.options[d.selectedIndex]; return '실제 웹캠' + (o && o.textContent ? ' · ' + o.textContent : ''); }
    return '시뮬레이션 카메라 (' + (($('cDistO') || {}).textContent || '') + ' · ' + (($('cAngO') || {}).textContent || '') + ')';
  };
  const brainInfo = () => { const b = $('brain'), o = b && b.options[b.selectedIndex]; return o ? o.textContent.trim() : ''; };
  // 장마다 "그 장이 뜬 뒤 첫 출력(화면 또는 음성)까지" 걸린 시간의 평균 (출력이 없는 장은 빼고, 몇 장에서 나왔는지도 함께)
  const firstOut = res => {
    if (!res || !res.events || !res.rows) return null; let sum = 0, n = 0;
    for (let i = 0; i < res.rows.length; i++) { const a = i * res.D, e = res.events.filter(x => x.t >= a && x.t < a + res.D).sort((p, q) => p.t - q.t)[0]; if (e) { sum += e.t - a; n++; } }
    return n ? { sec: sum / n, n, of: res.rows.length } : { sec: null, n: 0, of: res.rows.length };
  };
  const rowOf = name => { let r = ROWS.find(x => x.name === name); if (!r) { r = { name, cam: '', brain: '', ms: null, first: null, l1: null, l2: null, memo: '' }; ROWS.push(r); } return r; };
  const nameNow = () => (($('vcName') || {}).value || '').trim() || '이름 없는 조합';
  const sec = document.createElement('section'); sec.id = 'vcCmp'; sec.style.cssText = 'margin-top:14px';
  function render() {
    const cell = v => (v == null || v === '' ? '<span class="hint">—</span>' : esc(v));
    sec.innerHTML = `<h3 style="margin:0 0 6px">📈 PC · 카메라 성능 비교표</h3>
      <div class="hint" style="margin-bottom:6px">같은 슬라이드쇼(같은 씨앗 번호)로 PC · 카메라 조합을 바꿔 가며 재서 대회에 가져갈 조합을 정합니다. 한 장의 창은 6초이고, 틀린 답이 하나라도 나오면 그 장은 0점입니다.</div>
      <div class="f" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        <input id="vcName" placeholder="조합 이름 (예: 노트북 CPU + USB 웹캠)" value="${esc(ST.name || '')}" style="flex:1;min-width:220px;padding:4px 6px">
        <button id="vcMs" type="button">⏱ 추론 시간 재기 (20장)</button>
        <button id="vcAdd" type="button"${V.last ? '' : ' disabled'}>➕ 방금 실행 기록 추가</button>
        <button id="vcCsv" type="button"${ROWS.length ? '' : ' disabled'}>⬇ 비교표 CSV</button>
        <button id="vcClear" type="button"${ROWS.length ? '' : ' disabled'}>지우기</button>
      </div>
      <div class="hint" id="vcMsg" style="margin:4px 0">${esc(ST.msg || '')}</div>
      <table id="vcTable" style="width:100%"><thead><tr><th>조합</th><th>카메라</th><th>두뇌</th><th style="text-align:right">추론 (ms/장)</th><th style="text-align:right">첫 출력까지 (초)</th><th style="text-align:right">Level 1</th><th style="text-align:right">Level 2</th><th>메모</th><th></th></tr></thead><tbody>` +
      (ROWS.length ? ROWS.map((r, i) => `<tr><td><b>${esc(r.name)}</b></td><td class="hint">${cell(r.cam)}</td><td class="hint">${cell(r.brain)}</td><td style="text-align:right">${cell(r.ms == null ? null : r.ms.toFixed(0))}</td><td style="text-align:right">${cell(r.first)}</td><td style="text-align:right">${cell(r.l1)}</td><td style="text-align:right">${cell(r.l2)}</td><td><input data-memo="${i}" value="${esc(r.memo || '')}" style="width:100%;min-width:90px;padding:2px 4px"></td><td><button data-del="${i}" type="button" title="이 줄 지우기">✕</button></td></tr>`).join('')
        : '<tr><td colspan="9" class="hint">아직 기록이 없습니다. 조합 이름을 적고 ⏱ 추론 시간을 재거나, ▶ 심판 시작으로 한 번 돌린 뒤 ➕ 를 누르세요.</td></tr>') + `</tbody></table>`;
  }
  sec.addEventListener('input', e => { if (e.target.id === 'vcName') ST.name = e.target.value; });
  sec.addEventListener('change', e => { const i = e.target.dataset.memo; if (i != null && ROWS[i]) { ROWS[i].memo = e.target.value.slice(0, 80); save(); } });
  sec.addEventListener('click', async e => {
    const t = e.target;
    if (t.dataset.del != null) { ROWS.splice(+t.dataset.del, 1); save(); return render(); }
    if (t.id === 'vcClear') { ROWS = []; save(); ST.msg = ''; return render(); }
    if (t.id === 'vcCsv') {
      const rows = [['combination', 'camera', 'brain', 'inference_ms', 'first_output_s', 'level1', 'level2', 'memo']].concat(ROWS.map(r => [r.name, r.cam, r.brain, r.ms == null ? '' : r.ms.toFixed(1), r.first || '', r.l1 || '', r.l2 || '', r.memo || '']));
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(x => x.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')], { type: 'text/csv' })); a.download = 'vcc-pc-camera.csv'; document.body.appendChild(a); a.click(); a.remove(); return;
    }
    if (t.id === 'vcMs') {
      t.disabled = true; ST.msg = '재는 중… (모델을 처음 불러올 때는 시간이 더 걸립니다)'; $('vcMsg').textContent = ST.msg;
      try {
        await V.quickCheck(3);                                   // 첫 몇 장은 준비(워밍업)라서 버림
        const q = await V.quickCheck(20), r = rowOf(nameNow()); r.ms = q.ms; r.brain = brainInfo(); if (!r.cam) r.cam = camInfo();
        ST.msg = `추론 ${q.ms.toFixed(0)} ms/장 · 그림 20장 중 ${Math.round(q.acc * 100)}% 맞힘 (시뮬레이션 카메라로 본 그림 기준)`; save();
      } catch (err) { ST.msg = '잴 수 없습니다: ' + (err && err.message ? err.message : err); }
      return render();
    }
    if (t.id === 'vcAdd') {
      const res = V.last; if (!res) return;
      const r = rowOf(nameNow()), f = firstOut(res); r.cam = res.team === 'ext' ? '내 프로그램의 카메라' : camInfo(); r.brain = res.team === 'ai' ? brainInfo() : res.team === 'ext' ? '내 프로그램' : '가상 팀';
      r['l' + (res.level === 2 ? 2 : 1)] = `${res.total} / ${res.max}`;
      if (f) r.first = f.sec == null ? `출력 없음 (0/${f.of}장)` : `${f.sec.toFixed(2)} (${f.n}/${f.of}장)`;
      ST.msg = `Level ${res.level} ${res.total} / ${res.max}점을 "${r.name}" 줄에 적었습니다.`; save(); return render();
    }
  });
  const left = main && main.querySelector('section');              // 왼쪽 칸(슬라이드쇼 · 채점표) 아래에 붙임 — main 은 2칸 격자
  if (left) { left.appendChild(sec); left.appendChild(foot); }
  render();
  // 한 번 돌린 뒤 ➕ 단추가 켜지도록
  let seen = V.last; setInterval(() => { if (V.last !== seen) { seen = V.last; const b = $('vcAdd'); if (b) b.disabled = !seen; } }, 700);
  window.__vccClass = { rows: () => JSON.parse(JSON.stringify(ROWS)), firstOut, clear() { ROWS = []; save(); render(); } };
})();
