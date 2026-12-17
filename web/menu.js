/* Minimal top bar: API status, Ayanamsa switcher, Cache refresh */
(function (w, d) {
  'use strict';
  function mount() {
    if (d.getElementById('vaxTopBar')) return;
    var bar = d.createElement('div');
    bar.id = 'vaxTopBar';
    bar.className = 'vax-top-bar';
    var ay = (w.VAX_CONFIG && w.VAX_CONFIG.DEFAULT_AYANAMSA) || 'lahiri';
    bar.innerHTML =
      '<span class="vax-pill" id="vaxStatusPill">Cloud Ready</span>' +
      '<div class="vax-bar-right">' +
        '<select id="vaxAySel" class="vax-bar-ctl" aria-label="Ayanamsa">' +
          '<option value="lahiri"' + (ay === 'lahiri' ? ' selected' : '') + '>Lahiri</option>' +
          '<option value="raman"' + (ay === 'raman' ? ' selected' : '') + '>Raman</option>' +
          '<option value="kp"' + (ay === 'kp' ? ' selected' : '') + '>KP</option>' +
        '</select>' +
        '<button type="button" id="vaxRefreshBtn" class="vax-bar-ctl">Refresh</button>' +
      '</div>';
    d.body.insertBefore(bar, d.body.firstChild);

    d.getElementById('vaxAySel').addEventListener('change', function (e) {
      w.sessionStorage.setItem('vax_ayanamsa', e.target.value);
      if (w.VAX_CONFIG) w.VAX_CONFIG.DEFAULT_AYANAMSA = e.target.value;
      if (w.VAX_SCREEN_BRIDGE) w.VAX_SCREEN_BRIDGE.recast(true);
    });
    d.getElementById('vaxRefreshBtn').addEventListener('click', async function () {
      if (w.VAX_API_CLIENT) await w.VAX_API_CLIENT.cacheClear();
      if (w.VAX_SCREEN_BRIDGE) w.VAX_SCREEN_BRIDGE.recast(true);
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', mount, { once: true });
  else mount();
})(window, document);
