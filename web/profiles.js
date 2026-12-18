/* UI-only layer for the public build: menu/profile modals, saved profiles, and Export notice.
   No astrology calculation here. Charts are still built by the API via web/bridge.js. */
(function (w, d) {
  'use strict';
  function $(id) { return d.getElementById(id); }
  function on(id, ev, fn) { var e = $(id); if (e) e.addEventListener(ev, fn); }
  function show(id) { var e = $(id); if (e) e.classList.add('show'); }
  function hide(id) { var e = $(id); if (e) e.classList.remove('show'); }

  function toast(msg) {
    var t = $('vaxToast');
    if (!t) {
      t = d.createElement('div'); t.id = 'vaxToast';
      t.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);max-width:88%;padding:10px 16px;border-radius:12px;background:#1c1520;color:#f3e6c4;border:1px solid #c9a24a;font-size:14px;z-index:9999;text-align:center;opacity:0;transition:opacity .25s;pointer-events:none';
      d.body.appendChild(t);
    }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = '0'; }, 3200);
  }

  // Export needs the full engine, which only runs on the server in this build.
  w.openExportModal = function () { toast('Export is not available in this online version yet.'); };

  function profilesOk() { return typeof loadProfiles === 'function' && typeof saveProfiles === 'function'; }

  function loadIntoForm(p) {
    $('profileName').value = p.name || '';
    $('dobInput').value = p.dob || '';
    $('tobInput').value = p.tob || '';
    var pl = $('placeInput'); if (pl) pl.value = p.place || '';
    selectedLat = (typeof p.lat === 'number') ? p.lat : null;
    selectedLon = (typeof p.lon === 'number') ? p.lon : null;
    var cr = $('coordReadout');
    if (cr) cr.textContent = (selectedLat !== null && selectedLon !== null) ? selectedLat.toFixed(4) + '°, ' + selectedLon.toFixed(4) + '°' : '— not yet selected —';
    var tz = $('tzInput');
    if (tz) Array.prototype.forEach.call(tz.options, function (o) { if (parseFloat(o.value) === p.tz) o.selected = true; });
    try { if (w.inLoadDob) w.inLoadDob(p.dob); } catch (_) {}
    try { inSyncFriendly(); inUpdate(); } catch (_) {}
  }

  function resetToIntake() {
    hide('mainMenuModal');
    var f = $('birthForm'); if (f) f.reset();
    selectedLat = null; selectedLon = null;
    var cr = $('coordReadout'); if (cr) cr.textContent = '— not yet selected —';
    var s = $('profileSelect'); if (s) s.value = '';
    hide('results'); hide('appTabbar'); d.body.classList.remove('app-mode');
    var i = $('intakeSection'); if (i) i.style.display = '';
    w.scrollTo({ top: 0, behavior: 'smooth' });
    var n = $('profileName'); if (n) n.focus();
  }

  function wire() {
    // Menu modal
    on('openMenuBtn', 'click', function () { show('mainMenuModal'); });
    on('mainMenuClose', 'click', function () { hide('mainMenuModal'); });
    on('mainMenuModal', 'click', function (e) { if (e.target.id === 'mainMenuModal') hide('mainMenuModal'); });
    on('exportReportBtn', 'click', function () { hide('mainMenuModal'); w.openExportModal(); });
    on('newProfileBtn', 'click', resetToIntake);

    // Contact developer modal
    on('contactDevBtn', 'click', function () { hide('mainMenuModal'); show('contactModal'); });
    on('contactModalClose', 'click', function () { hide('contactModal'); });
    on('contactModal', 'click', function (e) { if (e.target.id === 'contactModal') hide('contactModal'); });

    if (!profilesOk()) return;

    // Open a saved profile: fill the form, then ask the API for the chart
    on('profileSelect', 'change', function (e) {
      hide('mainMenuModal');
      var idx = e.target.value;
      if (idx === '') { localStorage.removeItem('VedicAstrology_lastProfileIdx'); resetToIntake(); return; }
      localStorage.setItem('VedicAstrology_lastProfileIdx', idx);
      var p = loadProfiles()[idx]; if (!p) return;
      loadIntoForm(p);
      if (w.VAX_SCREEN_BRIDGE) {
        w.VAX_SCREEN_BRIDGE.cast({ name: p.name || 'My Chart', dob: p.dob, tob: p.tob, tz: p.tz, place: p.place || '', lat: p.lat, lon: p.lon }, false)
          .catch(function () { var i = $('intakeSection'); if (i) i.style.display = ''; });
      }
    });

    // Delete a saved profile (confirm first)
    var pendingDelete = null;
    on('deleteProfileBtn', 'click', function () {
      var sel = $('profileSelect'); if (!sel || !sel.value) return;
      pendingDelete = sel.value; hide('mainMenuModal');
      $('modalTitle').textContent = 'Delete this profile?';
      $('modalBody').textContent = 'This will permanently remove "' + sel.options[sel.selectedIndex].textContent + '" from this browser.';
      show('confirmModal');
    });
    on('modalCancel', 'click', function () { hide('confirmModal'); pendingDelete = null; });
    on('modalConfirm', 'click', function () {
      if (pendingDelete !== null) {
        var list = loadProfiles(); list.splice(pendingDelete, 1); saveProfiles(list); refreshProfileSelect();
        resetToIntake();
      }
      hide('confirmModal'); pendingDelete = null;
    });

    // Save the profile after every successful chart
    if (w.VAX_SCREEN_BRIDGE && !w.VAX_SCREEN_BRIDGE.__saves) {
      var origCast = w.VAX_SCREEN_BRIDGE.cast;
      w.VAX_SCREEN_BRIDGE.cast = function (profile, fresh) {
        return origCast.apply(this, arguments).then(function (r) {
          try {
            var rec = { name: profile.name, dob: profile.dob, tob: profile.tob, tz: profile.tz, place: profile.place, lat: profile.lat, lon: profile.lon, savedAt: Date.now() };
            var list = loadProfiles();
            var at = list.findIndex(function (p) { return p.name === rec.name && p.dob === rec.dob && p.tob === rec.tob && p.place === rec.place; });
            if (at >= 0) list[at] = rec; else list.push(rec);
            saveProfiles(list); refreshProfileSelect();
            var s = $('profileSelect'); if (s) s.value = String(at >= 0 ? at : list.length - 1);
          } catch (_) {}
          return r;
        });
      };
      w.VAX_SCREEN_BRIDGE.__saves = true;
    }
    try { refreshProfileSelect(); } catch (_) {}
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', wire, { once: true });
  else wire();
})(window, document);
