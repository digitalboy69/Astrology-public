/* Public Frontend Configuration (Zero Logic) */
(function (w) {
  'use strict';
  var params = new URLSearchParams(w.location.search || '');
  var override = params.get('api') || w.localStorage.getItem('vax_api_base') || '';
  // Replace DEFAULT_API with your Render URL after deploying repo 1 (e.g. https://astro-api-backend.onrender.com)
  var DEFAULT_API = 'https://astrology-backend-api.onrender.com';
  w.VAX_CONFIG = {
    API_BASE: (override || DEFAULT_API).replace(/\/+$/, ''),
    CACHE_DB: 'a69-screens-v1',
    CACHE_TTL_MS: 24 * 60 * 60 * 1000,
    DEFAULT_AYANAMSA: w.sessionStorage.getItem('vax_ayanamsa') || 'lahiri'
  };
})(window);
