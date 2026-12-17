/* Early public-mode flag + backend pre-warm ping */
(function (w) {
  'use strict';
  w.VAX_PUBLIC_MODE = true;
  function warm() {
    if (!w.VAX_CONFIG || !w.VAX_CONFIG.API_BASE) return;
    try { fetch(w.VAX_CONFIG.API_BASE + '/api/health', { method: 'GET', mode: 'cors' }).catch(function () {}); } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(warm, 120); }, { once: true });
  else setTimeout(warm, 120);
})(window);
