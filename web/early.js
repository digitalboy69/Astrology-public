/* Early public-mode flag + backend pre-warm ping */
(function (w) {
  'use strict';
  w.VAX_PUBLIC_MODE = true;
  // Plain date-string helpers the shipped UI scripts call at load (no astronomy involved).
  if (typeof w.parseDob !== 'function') w.parseDob = function (str) {
    var m = /^([+-]?\d{4,6})-(\d{2})-(\d{2})/.exec(String(str || '').trim());
    if (!m) return { y: NaN, m: NaN, d: NaN };
    return { y: parseInt(m[1], 10), m: parseInt(m[2], 10), d: parseInt(m[3], 10) };
  };
  if (typeof w.formatDobStr !== 'function') w.formatDobStr = function (y, m, d) {
    var p2 = function (n) { return String(n).padStart(2, '0'); };
    return (y < 0 ? '-' + String(-y).padStart(6, '0') : String(y).padStart(4, '0')) + '-' + p2(m) + '-' + p2(d);
  };
  function warm() {
    if (!w.VAX_CONFIG || !w.VAX_CONFIG.API_BASE) return;
    try { fetch(w.VAX_CONFIG.API_BASE + '/api/health', { method: 'GET', mode: 'cors' }).catch(function () {}); } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(warm, 120); }, { once: true });
  else setTimeout(warm, 120);
})(window);
