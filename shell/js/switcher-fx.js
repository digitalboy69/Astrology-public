/* Switcher button effects (shell). Visual only.
   1) when the view changes shell.js rewrites the icon text; this replays a short pop on it.
   2) auto-dock: after 10 s without use the button gets class sw-dock (css/switcher-luxe.css tucks it into its edge, small and faint, still touchable).
      Any touch, hover, focus, drag or opening the menu wakes it; it docks again 10 s after the last use. */
(function(){
  var sw=document.getElementById('sw'), btn=document.getElementById('swBtn'), ic=document.getElementById('swIco'); if(!sw||!btn) return;
  if(ic&&window.MutationObserver){ var pt=0;
    new MutationObserver(function(){ ic.classList.remove('pop'); void ic.offsetWidth; ic.classList.add('pop'); clearTimeout(pt); pt=setTimeout(function(){ ic.classList.remove('pop'); },700); }).observe(ic,{childList:true,characterData:true,subtree:true}); }
  var DELAY=10000, dt=0;
  function dock(){ if(sw.classList.contains('open')||sw.classList.contains('drag')){ arm(); return; } if(!sw.classList.contains('sw-dock')) sw.classList.add('sw-dock'); }
  function arm(){ clearTimeout(dt); dt=setTimeout(dock,DELAY); }
  function wake(){ if(sw.classList.contains('sw-dock')) sw.classList.remove('sw-dock'); arm(); }   /* guard: classList.remove on a missing class still counts as a change and would re-trigger the observer forever */
  ['pointerdown','pointerenter','focusin','touchstart'].forEach(function(e){ sw.addEventListener(e,wake,{passive:true}); });
  if(window.MutationObserver) new MutationObserver(function(){ if(sw.classList.contains('open')||sw.classList.contains('drag')) wake(); else arm(); }).observe(sw,{attributes:true,attributeFilter:['class']});
  arm();
  /* hold-to-open feedback on the Notepad row (the 500 ms long-press itself is in shell.js) */
  var np=sw.querySelector('.sw-item[data-act="N"]');
  if(np){ var hx=0,hy=0,ht=0;
    var stop=function(){ clearTimeout(ht); np.classList.remove('holding'); };
    np.addEventListener('pointerdown',function(e){ hx=e.clientX; hy=e.clientY; np.classList.remove('fired'); np.classList.add('holding');
      clearTimeout(ht); ht=setTimeout(function(){ np.classList.add('fired'); try{ if(navigator.vibrate) navigator.vibrate(18); }catch(_){} setTimeout(function(){ np.classList.remove('fired','holding'); },350); },500); },{passive:true});
    np.addEventListener('pointermove',function(e){ if(Math.hypot(e.clientX-hx,e.clientY-hy)>12) stop(); },{passive:true});
    ['pointerup','pointerleave','pointercancel'].forEach(function(ev){ np.addEventListener(ev,stop,{passive:true}); }); }
})();
