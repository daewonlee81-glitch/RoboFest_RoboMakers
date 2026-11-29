// robofest-pre.js — Robofest 시뮬레이터 전용 (app.js 보다 먼저 불러옵니다)
//   · 이 사이트의 자동 저장(localStorage)을 "rfsim:" 이름으로 따로 둡니다.
//     로보메이커스 캐드와 같은 github.io 주소를 쓰기 때문에, 그대로 두면 캐드에서 만들던 모델·프로그램을
//     이 시뮬레이터가 덮어쓰거나(또는 그 반대) 서로 섞입니다.
(() => {
  'use strict';
  const PRE = 'rfsim:';
  let ls; try { ls = window.localStorage; } catch (e) { return; }
  if (!ls || Storage.prototype.__rfsim) return;
  const P = Storage.prototype, get = P.getItem, set = P.setItem, del = P.removeItem;
  P.getItem = function (k) { return get.call(this, this === ls ? PRE + k : k); };
  P.setItem = function (k, v) { return set.call(this, this === ls ? PRE + k : k, v); };
  P.removeItem = function (k) { return del.call(this, this === ls ? PRE + k : k); };
  Object.defineProperty(P, '__rfsim', { value: true });
})();

// 수업 도면(📥) 비밀번호를 쓰지 않음 — Robofest 시뮬레이터에서는 누구나 바로 엽니다 (사용자 결정).
//   classes.js(캐드에서 그대로 가져온 파일)는 이 탭에서 이미 풀렸는지를 sessionStorage 의 'mscad.clsOk' 가 자기 안의 표시(PW_H)와
//   같은지로 봅니다. 그 표시를 미리 넣어 두면 비밀번호 칸이 나오지 않습니다. 표시는 classes.js 에서 읽어 오므로 캐드가 비밀번호를 바꿔도 따라갑니다.
(() => {
  'use strict';
  const KEY = 'mscad.clsOk', put = v => { try { sessionStorage.setItem(KEY, v); } catch (e) { } };
  put('xiq3uw');                                             // 지금 classes.js 의 값 (아래에서 다시 확인)
  try {
    fetch('classes.js', { cache: 'no-cache' }).then(r => (r.ok ? r.text() : '')).then(t => { const m = /const PW_H = '([0-9a-z]+)'/.exec(t); if (m) put(m[1]); }).catch(() => { });
  } catch (e) { }
})();

