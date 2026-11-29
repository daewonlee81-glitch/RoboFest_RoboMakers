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
