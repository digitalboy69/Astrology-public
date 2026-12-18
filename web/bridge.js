/* Full 40+ screen zero-logic bridge wired directly to Option A POST /api/screen + IndexedDB 0ms cache */
(function (w, d) {
  'use strict';

  var LAZY_OPEN = { 'panel-vbday': 1, 'panel-tithi': 1, 'panel-reading': 1, 'panel-transits': 1, 'panel-transit': 1, 'panel-lagnas': 1 };
  var activeProfile = null;
  var eventLog = [];
  var openedLazy = {};
  var inflight = false;

  function setStatus(msg) {
    var el = d.getElementById('vaxStatusPill');
    if (el) el.textContent = msg;
  }

  function zoneName() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (_) { return 'UTC'; }
  }

  function addressOf(el) {
    var path = [];
    var cur = el;
    while (cur && !cur.id) {
      var par = cur.parentElement;
      if (!par) return null;
      var tag = cur.localName.toLowerCase();
      var same = Array.prototype.filter.call(par.children, function (c) { return c.localName.toLowerCase() === tag; });
      path.unshift([tag, same.indexOf(cur)]);
      cur = par;
    }
    return cur ? { id: cur.id, path: path } : null;
  }

  function applyParts(parts) {
    (parts || []).forEach(function (p) {
      var el = d.getElementById(p.id);
      if (!el) return;
      if (p.attrs) {
        Object.keys(p.attrs).forEach(function (k) {
          if (k === 'id') return;
          try { el.setAttribute(k, p.attrs[k]); } catch (_) {}
        });
      }
      el.innerHTML = p.html || '';
      el.querySelectorAll('select').forEach(function (sel) {
        var opt = sel.querySelector('option[selected]');
        if (opt) sel.value = opt.value;
      });
    });
  }

  function showChrome() {
    var intake = d.getElementById('intakeSection');
    var results = d.getElementById('results');
    var tabbar = d.getElementById('appTabbar');
    if (intake) intake.style.display = 'none';
    if (results) results.classList.add('show');
    if (tabbar) tabbar.classList.add('show');
    d.body.classList.add('app-mode');
    if (typeof w.switchAppTab === 'function') w.switchAppTab('panel-home');
  }

  function cacheKeyFor(profile, ayanamsa, evs) {
    return [profile.dob, profile.tob, Number(profile.lat).toFixed(4), Number(profile.lon).toFixed(4), Number(profile.tz).toFixed(2), ayanamsa, JSON.stringify(evs)].join('|');
  }

  async function callScreen(evs, forceFresh) {
    if (!activeProfile) return;
    var ayanamsa = (w.VAX_CONFIG && w.VAX_CONFIG.DEFAULT_AYANAMSA) || 'lahiri';
    var key = cacheKeyFor(activeProfile, ayanamsa, evs);

    if (!forceFresh) {
      var hit = await w.VAX_API_CLIENT.cacheGet(key);
      if (hit && hit.parts) {
        applyParts(hit.parts);
        setStatus('Instant (0 ms cache)');
        return hit;
      }
    }

    var results = d.getElementById('results');
    if (results && evs.length) results.classList.add('vax-busy');
    setStatus('Loading...');
    var t0 = performance.now();
    try {
      var reply = await w.VAX_API_CLIENT.post('/api/screen', {
        profile: activeProfile,
        events: evs,
        ayanamsa: ayanamsa,
        zone: zoneName()
      });
      var ms = Math.round(performance.now() - t0);
      if (reply && reply.parts) {
        applyParts(reply.parts);
        await w.VAX_API_CLIENT.cacheSet(key, reply);
      }
      setStatus((reply.cached ? 'Fast session (' : 'Cloud ready (') + ms + ' ms)');
      return reply;
    } catch (e) {
      setStatus(e.status === 401 ? 'Sign in required' : 'API error');
      var err = d.getElementById('errorBanner');
      if (err) {
        err.textContent = e.status === 401
          ? 'Please sign in to access your cloud chart.'
          : (e.status === 429 ? 'Rate limit reached. Please wait a moment.' : ('Backend error: ' + e.message));
        err.classList.add('show');
      }
      throw e;
    } finally {
      if (results) results.classList.remove('vax-busy');
    }
  }

  async function cast(profile, forceFresh) {
    activeProfile = profile;
    eventLog = [];
    openedLazy = {};
    var overlay = d.getElementById('loadingOverlay');
    var err = d.getElementById('errorBanner');
    if (err) err.classList.remove('show');
    if (overlay) overlay.classList.add('show');
    try {
      await callScreen([], !!forceFresh);
      showChrome();
    } finally {
      if (overlay) overlay.classList.remove('show');
    }
  }

  async function sendEvent(ev) {
    if (!activeProfile || inflight) return;
    inflight = true;
    var next = eventLog.concat([ev]);
    if (next.length > 40) next = next.slice(-40);
    try {
      await callScreen(next, false);
      eventLog = next;
    } catch (_) {
    } finally {
      inflight = false;
    }
  }

  function patchTabSwitcher() {
    if (typeof w.switchAppTab !== 'function' || w.switchAppTab.__vaxWrapped) return;
    var orig = w.switchAppTab;
    w.switchAppTab = function (panelId) {
      var res = orig.apply(this, arguments);
      if (activeProfile && LAZY_OPEN[panelId] && !openedLazy[panelId]) {
        openedLazy[panelId] = true;
        sendEvent({ type: 'open', id: panelId, path: [] });
      }
      return res;
    };
    w.switchAppTab.__vaxWrapped = true;
  }

  function wireDelegation() {
    if (!d.body.dataset.vaxNavWired) {
      d.body.dataset.vaxNavWired = '1';
      d.addEventListener('click', function (e) {
        var el = e.target && e.target.closest ? e.target : null;
        if (!el) return;

        var tab = el.closest('.app-tab[data-panel]');
        if (tab && typeof w.switchAppTab === 'function') {
          e.preventDefault();
          w.switchAppTab(tab.dataset.panel);
          return;
        }

        var go = el.closest('[data-go]');
        if (go && typeof w.switchAppTab === 'function') {
          e.preventDefault();
          w.switchAppTab(go.dataset.go);
          return;
        }

        var th = el.closest('[data-th="go"]');
        if (th && typeof w.switchAppTab === 'function') {
          e.preventDefault();
          w.switchAppTab(th.dataset.id || th.dataset.panel);
          return;
        }

        if (el.closest('#panelBack, #hdrBack') && typeof w.switchAppTab === 'function') {
          e.preventDefault();
          w.switchAppTab('panel-home');
          return;
        }

        var seg = el.closest('#panel-home [data-seg]');
        if (seg) {
          var k = seg.dataset.seg;
          var home = d.getElementById('panel-home');
          if (home) {
            home.querySelectorAll('[data-seg]').forEach(function (x) { x.classList.toggle('active', x === seg); });
            home.querySelectorAll('[data-grp]').forEach(function (g) { g.style.display = (k === 'all' || g.dataset.grp === k) ? '' : 'none'; });
          }
          return;
        }
      }, true);
    }

    var results = d.getElementById('results');
    if (results && !results.dataset.vaxDelegated) {
      results.dataset.vaxDelegated = '1';
      results.addEventListener('click', function (e) {
        var target = e.target && e.target.closest ? e.target.closest('[data-rl="1"]') : null;
        if (!target) return;
        if (target.closest('[data-go], [data-th], .app-tab, #panelBack, #hdrBack, [data-seg]')) return;
        if (target.tagName === 'SELECT' || (target.tagName === 'INPUT' && target.type !== 'checkbox' && target.type !== 'radio')) return;
        var addr = addressOf(target);
        if (!addr) return;
        e.preventDefault();
        sendEvent({ type: 'click', id: addr.id, path: addr.path });
      });
      results.addEventListener('change', function (e) {
        var target = e.target && e.target.closest ? e.target.closest('[data-rl="1"]') : null;
        if (!target) return;
        var addr = addressOf(target);
        if (!addr) return;
        var ev = { type: 'change', id: addr.id, path: addr.path };
        if (target.type === 'checkbox' || target.type === 'radio') ev.checked = !!target.checked;
        else ev.value = String(target.value == null ? '' : target.value);
        sendEvent(ev);
      });
    }

    var form = d.getElementById('birthForm');
    if (form && !form.dataset.vaxSubmit) {
      form.dataset.vaxSubmit = '1';
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = (d.getElementById('profileName') && d.getElementById('profileName').value.trim()) || 'My Chart';
        var dob = (typeof w.inDobValue === 'function' ? w.inDobValue() : (d.getElementById('dobInput') && d.getElementById('dobInput').value)) || '';
        var tob = (d.getElementById('tobInput') && d.getElementById('tobInput').value) || '';
        var tz = parseFloat((d.getElementById('tzInput') && d.getElementById('tzInput').value) || '5.5');
        var place = (d.getElementById('placeInput') && d.getElementById('placeInput').value) || '';
        var lat = typeof selectedLat === 'number' ? selectedLat : (typeof w.selectedLat === 'number' ? w.selectedLat : parseFloat(d.getElementById('latInput') && d.getElementById('latInput').value)); // selectedLat is a top-level let in 18-ui-location-profiles.js, so it is not on window
        var lon = typeof selectedLon === 'number' ? selectedLon : (typeof w.selectedLon === 'number' ? w.selectedLon : parseFloat(d.getElementById('lonInput') && d.getElementById('lonInput').value));
        if (!dob || !tob || !Number.isFinite(lat) || !Number.isFinite(lon)) {
          var err = d.getElementById('errorBanner');
          if (err) { err.textContent = 'Please enter birth date, birth time, and choose a place.'; err.classList.add('show'); }
          return;
        }
        w.VAX_SCREEN_BRIDGE.cast({ name: name, dob: dob, tob: tob, tz: Number.isFinite(tz) ? tz : 0, place: place, lat: lat, lon: lon }, false);
      });
    }
    patchTabSwitcher();
  }

  w.VAX_SCREEN_BRIDGE = {
    cast: cast,
    recast: function (fresh) { if (activeProfile) cast(activeProfile, fresh); }
  };

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', wireDelegation, { once: true });
  else wireDelegation();
})(window, document);
