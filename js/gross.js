/* Neumann Gerüstbau · Version 16: Großprojekte, Filme und 3D Planung auf der Startseite.
   - Drohnen Schleifen in den Projektkacheln laufen nur, solange sie sichtbar sind (ohne Ton).
   - Filme von YouTube laden erst nach einem Klick (vorher geht nichts an YouTube).
   - Film der BG BAU: Start per Klick, andere Filme pausieren.
   - Das 3D Modell der Charité lädt erst, wenn der Abschnitt in Sicht kommt. */
(function () {
  'use strict';
  var d = document, reduce = window.matchMedia('(prefers-reduced-motion:reduce)').matches, sparen = (navigator.connection || {}).saveData;

  /* ---------- Drohnen Schleifen ---------- */
  var loops = [].slice.call(d.querySelectorAll('video.case__loop'));
  if (loops.length && !reduce && !sparen && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.src) { v.src = v.dataset.src; v.muted = true; } var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { rootMargin: '120px 0px' });
    loops.forEach(function (v) { io.observe(v); });
  }

  /* ---------- YouTube erst nach Klick ---------- */
  var box = null, lastFocus = null;
  function ytClose() { if (!box) return; var b = box; box = null; b.classList.remove('is-on'); setTimeout(function () { b.remove(); }, 300); d.documentElement.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  function ytOpen(id, title) {
    if (!/^[\w-]{11}$/.test(id)) return;
    pauseAll(); lastFocus = d.activeElement;
    box = d.createElement('div'); box.className = 'ytbox'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title || 'Film');
    var inner = d.createElement('div'); inner.className = 'ytbox__in';
    var cap = d.createElement('span'); cap.className = 'ytbox__cap'; cap.textContent = title || '';
    var x = d.createElement('button'); x.type = 'button'; x.className = 'ytbox__x'; x.textContent = 'Schließen'; x.addEventListener('click', ytClose);
    var f = d.createElement('iframe'); f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1'; f.title = title || 'Film'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
    inner.appendChild(cap); inner.appendChild(x); inner.appendChild(f); box.appendChild(inner); d.body.appendChild(box);
    box.addEventListener('click', function (e) { if (e.target === box) ytClose(); });
    d.documentElement.style.overflow = 'hidden'; requestAnimationFrame(function () { if (box) box.classList.add('is-on'); }); x.focus();
  }
  d.addEventListener('click', function (e) { var b = e.target.closest('[data-yt]'); if (b) { e.preventDefault(); ytOpen(b.dataset.yt, b.dataset.title); } });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box) ytClose(); });

  /* ---------- Eigene Filme mit Startknopf (Klasse .vid) ---------- */
  function pauseAll(except) { [].forEach.call(d.querySelectorAll('#filmVideo,#explainVideo,.vid video'), function (v) { if (v !== except && !v.paused) v.pause(); }); }
  [].forEach.call(d.querySelectorAll('.vid'), function (fr) {
    var v = fr.querySelector('video'), btn = fr.querySelector('.vid__play'); if (!v || !btn) return;
    btn.addEventListener('click', function () { pauseAll(v); v.controls = true; var p = v.play(); if (p && p.catch) p.catch(function () {}); });
    v.addEventListener('play', function () { fr.classList.add('is-playing'); pauseAll(v); });
    v.addEventListener('ended', function () { fr.classList.remove('is-playing'); v.controls = false; });
  });
  ['filmVideo', 'explainVideo'].forEach(function (id) { var v = d.getElementById(id); if (v) v.addEventListener('play', function () { [].forEach.call(d.querySelectorAll('.vid video'), function (o) { if (!o.paused) o.pause(); }); }); });

  /* ---------- 3D Modell Charité: erst laden, wenn es gebraucht wird ---------- */
  var st = d.querySelector('.plan3d__stage'), started = false;
  function start3d() { if (started || !st) return; started = true; st.classList.add('is-load'); import(new URL('js/charite3d.js?v=3', d.baseURI).href).catch(function () { st.classList.remove('is-load'); started = false; }); }
  if (st) {
    var b3 = d.getElementById('c3dStart'); if (b3) b3.addEventListener('click', start3d);
    if ('IntersectionObserver' in window && !sparen) { var io3 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io3.disconnect(); start3d(); } }, { rootMargin: '200px 0px' }); io3.observe(st); }
  }
})();
