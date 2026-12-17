/* Bottom dock: a gold capsule slides under the active tab (css/96-tools-dock.css). Also keeps the Tools search clear of the sticky header. */
(function () {
  'use strict';
  const bar = () => document.querySelector('.app-tabbar-inner');
  let ind = null;
  function place() {
    const b = bar(); if (!b) return;
    if (!ind || !ind.parentNode) { ind = document.createElement('span'); ind.className = 'tb-ind'; ind.setAttribute('aria-hidden', 'true'); b.appendChild(ind); }
    const a = b.querySelector('.app-tab.active');
    if (!a || a.offsetWidth === 0) { ind.classList.remove('on'); return; }
    ind.style.setProperty('--x', (a.offsetLeft + 1) + 'px'); ind.style.setProperty('--w', (a.offsetWidth - 2) + 'px'); ind.classList.add('on');
    const h = document.querySelector('.site-header'), t = document.querySelector('.th');
    if (t && h && getComputedStyle(h).position === 'sticky') t.style.setProperty('--th-top', h.getBoundingClientRect().height + 'px');
    else if (t) t.style.setProperty('--th-top', '0px');
  }
  let q = 0; const sched = () => { cancelAnimationFrame(q); q = requestAnimationFrame(place); };
  function boot() {
    const b = bar(); if (!b) return;
    new MutationObserver(sched).observe(b, { attributes: true, subtree: true, attributeFilter: ['class'] });
    new MutationObserver(sched).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', sched); window.addEventListener('orientationchange', sched);
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.app-tab,[data-th=go]')) setTimeout(sched, 60); });
    sched(); setTimeout(sched, 400); setTimeout(sched, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
