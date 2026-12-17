/* Zero-logic 3D Sky placeholder wired to backend /api/calc/sky-positions */
(function (w, d) {
  'use strict';
  function init() {
    var box = d.createElement('div');
    box.style.cssText = 'max-width:640px;margin:32px auto;padding:20px;background:#16141e;border:1px solid rgba(212,162,74,0.3);border-radius:14px;color:#f2e8d5;font-family:system-ui,sans-serif;';
    box.innerHTML = '<h2 style="margin:0 0 8px;color:#e6c173">3D Sky (Cloud Backend)</h2>' +
      '<p style="margin:0 0 12px;color:#cbbba0">Zero ephemeris logic in frontend. Live positions fetched from backend:</p>' +
      '<pre id="skyOut" style="white-space:pre-wrap;font-size:12px;color:#9ed4c9;margin:0">Connecting...</pre>';
    d.body.appendChild(box);
    if (!w.VAX_API_CLIENT) return;
    var now = new Date();
    w.VAX_API_CLIENT.post('/api/calc/sky-positions', {
      birth: { date: now.toISOString().slice(0, 10), time: now.toISOString().slice(11, 16), lat: 17.385, lon: 78.4867, tz: 5.5, ayanamsa: 'lahiri' },
      params: {}
    }).then(function (data) {
      var el = d.getElementById('skyOut');
      if (el) el.textContent = JSON.stringify(data, null, 2).slice(0, 1500);
    }).catch(function (e) {
      var el = d.getElementById('skyOut');
      if (el) el.textContent = 'Configure API_BASE in web/config.js or sign in (' + e.message + ')';
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})(window, document);
