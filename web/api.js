/* Zero-logic HTTP client with IndexedDB 0ms cache for /api/screen */
(function (w) {
  'use strict';

  var dbP = null;
  var mem = new Map();

  function openDB() {
    if (dbP) return dbP;
    dbP = new Promise(function (resolve) {
      if (!w.indexedDB) return resolve(null);
      try {
        var req = w.indexedDB.open((w.VAX_CONFIG && w.VAX_CONFIG.CACHE_DB) || 'a69-screens-v1', 1);
        req.onupgradeneeded = function (e) {
          var db = e.target.result;
          if (!db.objectStoreNames.contains('screens')) db.createObjectStore('screens');
        };
        req.onsuccess = function (e) { resolve(e.target.result); };
        req.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
    return dbP;
  }

  async function cacheGet(key) {
    if (mem.has(key)) return mem.get(key);
    var db = await openDB();
    if (!db) return null;
    return new Promise(function (resolve) {
      try {
        var req = db.transaction('screens', 'readonly').objectStore('screens').get(key);
        req.onsuccess = function () {
          var row = req.result;
          if (!row || (row.exp && Date.now() > row.exp)) return resolve(null);
          mem.set(key, row.val);
          resolve(row.val);
        };
        req.onerror = function () { resolve(null); };
      } catch (_) { resolve(null); }
    });
  }

  async function cacheSet(key, val) {
    mem.set(key, val);
    var db = await openDB();
    if (!db) return;
    var ttl = (w.VAX_CONFIG && w.VAX_CONFIG.CACHE_TTL_MS) || 86400000;
    try { db.transaction('screens', 'readwrite').objectStore('screens').put({ val: val, exp: Date.now() + ttl }, key); } catch (_) {}
  }

  async function cacheClear() {
    mem.clear();
    var db = await openDB();
    if (!db) return;
    try { db.transaction('screens', 'readwrite').objectStore('screens').clear(); } catch (_) {}
  }

  function getToken() {
    if (typeof w.vaxCloudToken === 'function') {
      try { var t = w.vaxCloudToken(); if (t) return t; } catch (_) {}
    }
    return w.localStorage.getItem('vax_auth_token') || '';
  }

  async function post(path, body) {
    var base = (w.VAX_CONFIG && w.VAX_CONFIG.API_BASE) || '';
    var headers = { 'Content-Type': 'application/json' };
    var tok = getToken();
    if (tok) headers['Authorization'] = 'Bearer ' + tok;
    var res = await fetch(base + path, { method: 'POST', mode: 'cors', headers: headers, body: JSON.stringify(body || {}) });
    var data = await res.json().catch(function () { return { ok: false, error: 'Invalid response' }; });
    if (!res.ok) {
      var err = new Error(data.error || ('HTTP ' + res.status));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  w.VAX_API_CLIENT = { post: post, cacheGet: cacheGet, cacheSet: cacheSet, cacheClear: cacheClear };
})(window);
