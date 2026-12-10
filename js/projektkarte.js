/* Projektkarte Berlin und Brandenburg (Startseite, Bereich #karte)
   Canvas Karte: weiche Umrisse, fließendes Wasser, ein Astwerk wächst vom Lager in Marzahn zu jeder Baustelle der Projektliste.
   Daten: js/projektkarte_daten.js (gebaut mit ../19_Projektkarte/karte_bauen.py), wird erst kurz vor dem Sichtbarwerden geladen.
   Die Äste sind schematisch (kein Straßennetz). Ohne Bewegung (prefers-reduced-motion) steht die Karte sofort fertig da. */
(function () {
  'use strict';
  var sec = document.getElementById('karte'); if (!sec) return;
  var stage = sec.querySelector('.pmap__stage'), cv = sec.querySelector('canvas'), ctx = cv.getContext('2d');
  var tip = sec.querySelector('.pmap__tip'), listEl = sec.querySelector('.pmap__kunden'), search = sec.querySelector('.pmap__search input');
  var panel = sec.querySelector('.pmap__panel'), viewBtns = [].slice.call(sec.querySelectorAll('.pmap__view button'));
  var reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  var GELB = '250,206,0', WASSER = '122,168,196';
  var D, nodes = [], edges = [], P = {}, W = 0, H = 0, dpr = 1, cam = { x: 0, y: 0, s: 1 }, ziel = { x: 0, y: 0, s: 1 }, views = {};
  var t0 = 0, jetzt = 0, sichtbar = false, gestartet = false, raf = 0, viewName = 'berlin', nutzerView = false;
  var hover = -1, fest = -1, aktK = null, vorK = null, hl = null, ringe = [], pulse = [], letzterRing = 0, letzterPuls = 0, glow;

  /* ---------- Daten laden, sobald der Bereich näher kommt ---------- */
  function laden() {
    var s = document.createElement('script'); s.src = 'js/projektkarte_daten.js?v=2';
    s.onload = function () { D = window.NEUMANN_PROJEKTKARTE; if (D) init(); }; document.head.appendChild(s);
  }
  if ('IntersectionObserver' in window) {
    var lo = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { lo.disconnect(); laden(); } }, { rootMargin: '1400px 0px' });
    lo.observe(sec);
  } else laden();

  /* ---------- Geometrie ---------- */
  function weich(flach, zu) { // weiche Linie durch die Mittelpunkte: Ecken werden rund, das wirkt gezeichnet statt gerechnet
    var p = new Path2D(), n = flach.length / 2, i, x, y, nx, ny;
    if (n < 3) { p.moveTo(flach[0], flach[1]); for (i = 1; i < n; i++) p.lineTo(flach[2 * i], flach[2 * i + 1]); return p; }
    if (zu) {
      p.moveTo((flach[0] + flach[2]) / 2, (flach[1] + flach[3]) / 2);
      for (i = 1; i <= n; i++) { x = flach[2 * (i % n)]; y = flach[2 * (i % n) + 1]; nx = flach[2 * ((i + 1) % n)]; ny = flach[2 * ((i + 1) % n) + 1]; p.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); }
      p.closePath();
    } else {
      p.moveTo(flach[0], flach[1]);
      for (i = 1; i < n - 1; i++) { x = flach[2 * i]; y = flach[2 * i + 1]; nx = flach[2 * i + 2]; ny = flach[2 * i + 3]; p.quadraticCurveTo(x, y, (x + nx) / 2, (y + ny) / 2); }
      p.lineTo(flach[2 * n - 2], flach[2 * n - 1]);
    }
    return p;
  }
  function grenzen(listen) {
    var b = [1e9, 1e9, -1e9, -1e9];
    listen.forEach(function (f) { for (var i = 0; i < f.length; i += 2) { if (f[i] < b[0]) b[0] = f[i]; if (f[i] > b[2]) b[2] = f[i]; if (f[i + 1] < b[1]) b[1] = f[i + 1]; if (f[i + 1] > b[3]) b[3] = f[i + 1]; } });
    return b;
  }
  function zufall(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

  function init() {
    var g = D.geo;
    P.bb = g.brandenburg.map(function (f) { return weich(f, true); });
    P.berlin = g.berlin.map(function (f) { return weich(f, true); });
    P.bez = g.bezirke.map(function (b) { return weich(b.r, true); });
    P.seen = g.seen.map(function (f) { return weich(f, true); });
    P.fluss = g.fluesse.map(function (fl) { return { b: fl.b, p: fl.l.map(function (f) { return weich(f, false); }) }; });
    views.brandenburg = grenzen(g.brandenburg); views.berlin = grenzen(g.berlin);
    var bbM = views.brandenburg; P.bbMitte = [(bbM[0] + bbM[2]) / 2, (bbM[1] + bbM[3]) / 2];
    if (g.deutschland && g.deutschland[0]) { P.de = weich(g.deutschland[0], true); P.deB = grenzen(g.deutschland); }

    /* Knoten: 0 ist das Lager, danach jede Baustelle. Astwerk: jeder Punkt hängt sich an den Knoten, der nah ist und selbst kurz zum Lager hat. */
    nodes = [{ x: D.hof.x, y: D.hof.y, e: [], dist: 0, par: -1, sub: 0, hof: true }];
    D.punkte.forEach(function (p) { nodes.push({ x: p.x, y: p.y, e: p.e, dist: 0, par: 0, sub: 1 }); });
    var ord = nodes.map(function (_, i) { return i; }).slice(1).sort(function (a, b) { return d2(nodes[a], nodes[0]) - d2(nodes[b], nodes[0]); });
    var dran = [0], maxDist = 0;
    ord.forEach(function (i) {
      var n = nodes[i], best = 0, bw = 1e9;
      dran.forEach(function (j) { var w = Math.sqrt(d2(n, nodes[j])) + 0.42 * nodes[j].dist; if (w < bw) { bw = w; best = j; } });
      n.par = best; n.dist = nodes[best].dist + Math.sqrt(d2(n, nodes[best])); if (n.dist > maxDist) maxDist = n.dist; dran.push(i);
    });
    for (var k = ord.length - 1; k >= 0; k--) { var c = nodes[ord[k]]; nodes[c.par].sub += c.sub; }
    nodes.forEach(function (n, i) {
      n.t = i ? 0.35 + 3.1 * Math.pow(n.dist / maxDist, 0.8) : 0;
      n.ks = {}; n.e.forEach(function (e) { n.ks[e[0]] = 1; });
      n.r = n.hof ? 0 : 2.3 + 1.15 * Math.sqrt(n.e.length);
    });
    edges = ord.map(function (i) {
      var b = nodes[i], a = nodes[b.par], dx = b.x - a.x, dy = b.y - a.y, l = Math.sqrt(dx * dx + dy * dy) || 1e-6;
      var k = (zufall(i) - 0.5) * 0.46 * Math.min(1, 9 / l + 0.35);
      return { a: b.par, b: i, cx: (a.x + b.x) / 2 - dy * k, cy: (a.y + b.y) / 2 + dx * k, w: 0.55 + 0.42 * Math.sqrt(b.sub), l: l };
    });
    nodes.forEach(function (n) { n.kante = null; }); edges.forEach(function (e) { nodes[e.b].kante = e; });

    glow = document.createElement('canvas'); glow.width = glow.height = 64;
    var gx = glow.getContext('2d'), gr = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + GELB + ',.55)'); gr.addColorStop(0.35, 'rgba(' + GELB + ',.16)'); gr.addColorStop(1, 'rgba(' + GELB + ',0)');
    gx.fillStyle = gr; gx.fillRect(0, 0, 64, 64);

    baueListe(); zahlen();
    groesse(); cam = fit(reduce ? 'berlin' : 'brandenburg'); ziel = fit(reduce ? 'berlin' : 'brandenburg');
    addEventListener('resize', function () { groesse(); ziel = aktK !== null ? fitKunde(aktK) : fit(viewName); });
    new IntersectionObserver(function (es) {
      sichtbar = es[0].isIntersecting;
      if (sichtbar && !gestartet && es[0].intersectionRatio > 0.3) { gestartet = true; t0 = performance.now() - (reduce ? 1e6 : 0); if (!nutzerView) setTimeout(function () { if (!nutzerView && aktK === null) setView('berlin', true); }, reduce ? 0 : 1100); }
      if (sichtbar && !raf) raf = requestAnimationFrame(bild);
    }, { threshold: [0, 0.3, 0.6] }).observe(cv);
    cv.addEventListener('pointermove', function (e) { if (e.pointerType !== 'touch') zeigen(e, false); });
    cv.addEventListener('pointerleave', function () { if (fest < 0) { hover = -1; tipWeg(); markiere(); } });
    cv.addEventListener('click', function (e) { zeigen(e, true); });
    viewBtns.forEach(function (b) { b.addEventListener('click', function () { nutzerView = true; waehleKunde(null); setView(b.dataset.view); }); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && sichtbar && !raf) raf = requestAnimationFrame(bild); });
    sec.classList.add('is-bereit');
  }
  function d2(a, b) { var x = a.x - b.x, y = a.y - b.y; return x * x + y * y; }

  /* ---------- Kamera ---------- */
  function groesse() {
    var r = cv.getBoundingClientRect(); W = Math.max(280, r.width); H = Math.max(240, r.height); dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  }
  function flaeche() { // freie Fläche der Karte: am Rechner liegt rechts die Kundenliste darüber
    var pw = panel && getComputedStyle(panel).position === 'absolute' ? panel.getBoundingClientRect().width : 0, rand = W < 700 ? 18 : 46;
    return { l: rand, t: rand + 8, r: W - pw - rand, b: H - rand - 14 };
  }
  function fitB(b, minKm) {
    var f = flaeche(), bw = Math.max(b[2] - b[0], minKm || 0), bh = Math.max(b[3] - b[1], (minKm || 0) * 0.7);
    var s = Math.min((f.r - f.l) / bw, (f.b - f.t) / bh);
    return { x: (b[0] + b[2]) / 2 - ((f.l + f.r) / 2 - W / 2) / s, y: (b[1] + b[3]) / 2 - ((f.t + f.b) / 2 - H / 2) / s, s: s };
  }
  function fit(name) { var b = views[name].slice(), p = name === 'berlin' ? 2.5 : 6; b[0] -= p; b[1] -= p; b[2] += p; b[3] += p; return fitB(b); }
  function fitKunde(k) {
    var b = [nodes[0].x, nodes[0].y, nodes[0].x, nodes[0].y], n = 0;
    nodes.forEach(function (nd) { if (nd.ks && nd.ks[k]) { n++; if (nd.x < b[0]) b[0] = nd.x; if (nd.x > b[2]) b[2] = nd.x; if (nd.y < b[1]) b[1] = nd.y; if (nd.y > b[3]) b[3] = nd.y; } });
    if (!n) return fit('berlin');
    var p = Math.max(3, (b[2] - b[0] + b[3] - b[1]) * 0.12); b[0] -= p; b[1] -= p; b[2] += p; b[3] += p;
    var c = fitB(b, 22), gross = fit('brandenburg'); return c.s < gross.s ? gross : c;
  }
  function setView(name, auto) {
    viewName = name; ziel = fit(name);
    viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.view === name ? 'true' : 'false'); });
    if (reduce) cam = { x: ziel.x, y: ziel.y, s: ziel.s };
    if (!auto) wecken();
  }
  function wecken() { if (sichtbar && !raf) raf = requestAnimationFrame(bild); }
  function sx(x) { return (x - cam.x) * cam.s + W / 2; } function sy(y) { return (y - cam.y) * cam.s + H / 2; }

  /* ---------- Zeichnen ---------- */
  function bild(ts) {
    raf = 0; if (!sichtbar || document.hidden) return;
    var dt = Math.min(0.05, (ts - jetzt) / 1000 || 0.016); jetzt = ts;
    var T = gestartet ? (ts - t0) / 1000 : 0, k = 1 - Math.exp(-Math.min(0.3, (ts - (bild.vor || ts)) / 1000 || 0.016) * 2.6); bild.vor = ts;
    cam.x += (ziel.x - cam.x) * k; cam.y += (ziel.y - cam.y) * k; cam.s *= Math.pow(ziel.s / cam.s, k);
    var s = cam.s, px = 1 / s, i, j, e, n;
    var nah = Math.max(0, Math.min(1, (s - views_s('brandenburg') * 1.7) / (views_s('berlin') * 0.85 - views_s('brandenburg') * 1.7)));
    var ein = reduce ? 1 : Math.max(0, Math.min(1, T / 1.1));

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    var bg = ctx.createRadialGradient(sx(0), sy(0), 0, sx(0), sy(0), Math.max(W, H) * 0.7);
    bg.addColorStop(0, 'rgba(255,255,255,.055)'); bg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * (W / 2 - cam.x * s), dpr * (H / 2 - cam.y * s));
    ctx.lineJoin = ctx.lineCap = 'round';
    /* Brandenburg mit Höhenlinien, die langsam atmen */
    for (j = 3; j >= 1; j--) {
      var at = reduce ? 0 : Math.sin(ts / 2600 + j * 1.3) * 0.004, f = 1 + j * 0.026 * (0.6 + 0.4 * ein) + at;
      ctx.save(); ctx.translate(P.bbMitte[0], P.bbMitte[1]); ctx.scale(f, f); ctx.translate(-P.bbMitte[0], -P.bbMitte[1]);
      ctx.strokeStyle = 'rgba(255,255,255,' + (0.085 - j * 0.02) * ein + ')'; ctx.lineWidth = px / f; P.bb.forEach(function (p) { ctx.stroke(p); }); ctx.restore();
    }
    ctx.fillStyle = 'rgba(255,255,255,' + 0.032 * ein + ')'; ctx.strokeStyle = 'rgba(255,255,255,' + 0.3 * ein + ')'; ctx.lineWidth = 1.1 * px;
    P.bb.forEach(function (p) { ctx.fill(p); ctx.stroke(p); });
    /* Wasser: Seen als Flächen, Flüsse als Linien mit wandernden Lichtern */
    ctx.fillStyle = 'rgba(' + WASSER + ',' + 0.3 * ein + ')'; P.seen.forEach(function (p) { ctx.fill(p); });
    P.fluss.forEach(function (fl, fi) {
      var b = fl.b * (0.9 + 1.5 * nah) * px;
      ctx.setLineDash([]); ctx.strokeStyle = 'rgba(' + WASSER + ',' + 0.42 * ein + ')'; ctx.lineWidth = b * 1.5; fl.p.forEach(function (p) { ctx.stroke(p); });
      if (!reduce) { ctx.setLineDash([5 * px, 26 * px]); ctx.lineDashOffset = -(ts / 70 + fi * 9) * px; ctx.strokeStyle = 'rgba(190,225,245,' + 0.5 * ein + ')'; ctx.lineWidth = b * 0.9; fl.p.forEach(function (p) { ctx.stroke(p); }); ctx.setLineDash([]); }
    });
    /* Berlin und Bezirke */
    ctx.fillStyle = 'rgba(255,255,255,' + 0.05 * ein + ')'; P.berlin.forEach(function (p) { ctx.fill(p); });
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.05 + 0.1 * nah) * ein + ')'; ctx.lineWidth = 0.8 * px; P.bez.forEach(function (p) { ctx.stroke(p); });
    ctx.strokeStyle = 'rgba(255,255,255,' + 0.62 * ein + ')'; ctx.lineWidth = 1.3 * px; P.berlin.forEach(function (p) { ctx.stroke(p); });

    /* Astwerk: wächst vom Lager nach außen */
    var etwas = hl !== null;
    for (i = 0; i < edges.length; i++) {
      e = edges[i]; var a = nodes[e.a], b2 = nodes[e.b], u = reduce ? 1 : (T - a.t) / Math.max(0.05, b2.t - a.t);
      if (u <= 0) continue; if (u > 1) u = 1;
      var an = etwas && hl[e.b], al = etwas ? (an ? 0.95 : 0.1) : 0.2 + 0.5 * Math.min(1, e.w / 3);
      ctx.strokeStyle = 'rgba(' + GELB + ',' + al + ')'; ctx.lineWidth = (an ? e.w + 0.9 : e.w) * Math.min(1.5, 0.75 + 0.75 * nah) * px;
      ctx.beginPath(); ctx.moveTo(a.x, a.y);
      if (u >= 1) ctx.quadraticCurveTo(e.cx, e.cy, b2.x, b2.y);
      else { var qx = a.x + (e.cx - a.x) * u, qy = a.y + (e.cy - a.y) * u, rx = e.cx + (b2.x - e.cx) * u, ry = e.cy + (b2.y - e.cy) * u; ctx.quadraticCurveTo(qx, qy, qx + (rx - qx) * u, qy + (ry - qy) * u); }
      ctx.stroke();
    }

    /* ab hier in Bildschirmpunkten */
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var fertig = reduce || T > 3.8;
    if (!reduce && fertig) { // kleine Lichter laufen vom Lager zu den Baustellen
      if (ts - letzterPuls > 650 && pulse.length < 7) { letzterPuls = ts; var zielN = 1 + Math.floor(Math.random() * (nodes.length - 1)), weg = []; for (j = zielN; j > 0; j = nodes[j].par) weg.unshift(nodes[j].kante); pulse.push({ w: weg, t: ts, d: 900 + nodes[zielN].dist * 55 }); }
      ctx.globalCompositeOperation = 'lighter';
      pulse = pulse.filter(function (p) {
        var u = (ts - p.t) / p.d; if (u >= 1) return false;
        var ges = 0, li; p.w.forEach(function (k2) { ges += k2.l; }); var pos = u * ges;
        for (li = 0; li < p.w.length && pos > p.w[li].l; li++) pos -= p.w[li].l;
        var kk = p.w[Math.min(li, p.w.length - 1)], v = Math.min(1, pos / kk.l), A = nodes[kk.a], B = nodes[kk.b], m = 1 - v;
        var x = m * m * A.x + 2 * m * v * kk.cx + v * v * B.x, y = m * m * A.y + 2 * m * v * kk.cy + v * v * B.y, o = Math.sin(u * Math.PI) * (etwas ? 0.25 : 0.9);
        ctx.globalAlpha = o; ctx.drawImage(glow, sx(x) - 9, sy(y) - 9, 18, 18); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(sx(x), sy(y), 1.3, 0, 6.3); ctx.fill(); return true;
      });
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      if (ts - letzterRing > 520) { letzterRing = ts; ringe.push({ n: 1 + Math.floor(Math.random() * (nodes.length - 1)), t: ts }); }
    }
    ringe = ringe.filter(function (r) {
      var u = (ts - r.t) / 1900; if (u >= 1) return false; n = nodes[r.n]; if (etwas && hl[r.n] !== 1) return true;
      ctx.strokeStyle = 'rgba(' + GELB + ',' + 0.5 * (1 - u) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx(n.x), sy(n.y), n.r + 22 * u, 0, 6.3); ctx.stroke(); return true;
    });
    /* Punkte */
    var gr = (0.8 + 0.35 * nah) * (W < 560 ? 0.62 : 1);   // am Handy kleinere Punkte, sonst läuft die Innenstadt zu
    for (i = 1; i < nodes.length; i++) {
      n = nodes[i]; var auf = reduce ? 1 : (T - n.t) / 0.45; if (auf <= 0) { n.sx = -99; continue; }
      var z = auf >= 1 ? 1 : 1 + 0.9 * Math.sin(auf * Math.PI) * (1 - auf) - Math.pow(1 - auf, 3), an2 = !etwas || hl[i] === 1, akt = i === hover || i === fest;
      var x2 = sx(n.x), y2 = sy(n.y), r = n.r * gr * z * (akt ? 1.5 : 1); n.sx = x2; n.sy = y2; n.sr = r;
      if (x2 < -30 || y2 < -30 || x2 > W + 30 || y2 > H + 30) continue;
      if (an2) { ctx.globalCompositeOperation = 'lighter'; var gl = r * (W < 560 ? 3 : 4.2); ctx.drawImage(glow, x2 - gl, y2 - gl, gl * 2, gl * 2); ctx.globalCompositeOperation = 'source-over'; }
      ctx.fillStyle = an2 ? 'rgb(' + GELB + ')' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(x2, y2, r, 0, 6.3); ctx.fill();
      if (akt) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x2, y2, r + 4, 0, 6.3); ctx.stroke(); }
    }
    /* Lager */
    var hx = sx(nodes[0].x), hy = sy(nodes[0].y), hr = 5.5 + (reduce ? 0 : Math.sin(ts / 520) * 0.7);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.PI / 4); ctx.fillStyle = '#fff'; ctx.fillRect(-hr, -hr, hr * 2, hr * 2); ctx.strokeStyle = 'rgba(' + GELB + ',.9)'; ctx.lineWidth = 2; ctx.strokeRect(-hr - 3.5, -hr - 3.5, hr * 2 + 7, hr * 2 + 7); ctx.restore();
    /* Beschriftung */
    ctx.textBaseline = 'middle'; ctx.font = '500 10px ui-monospace,"SF Mono",Menlo,Consolas,monospace';
    schrift('LAGER MARZAHN', hx + 15, hy - 1, 'rgba(255,255,255,' + 0.95 * ein + ')', 'left');
    if (nah > 0.05 && W > 620) D.geo.bezirke.forEach(function (b) { schrift(b.n.toUpperCase(), sx(b.c[0]), sy(b.c[1]), 'rgba(255,255,255,' + 0.26 * nah * ein + ')', 'center'); });
    D.geo.orte.forEach(function (o) {
      var al2 = (o.g ? 0.6 : 0.42 * Math.min(1, s / (views_s('brandenburg') * 1.5))) * (1 - nah * (o.n === 'Potsdam' ? 0 : 0.2)) * ein, x3 = sx(o.x), y3 = sy(o.y);
      if (x3 < 10 || y3 < 10 || x3 > W - 10 || y3 > H - 10 || (!o.g && W < 620)) return;
      ctx.fillStyle = 'rgba(255,255,255,' + al2 + ')'; ctx.fillRect(x3 - 1.5, y3 - 1.5, 3, 3); schrift(o.n.toUpperCase(), x3 + 7, y3, 'rgba(255,255,255,' + al2 * 0.9 + ')', 'left');
    });
    if (nah < 0.6) schrift('BRANDENBURG', sx(P.bbMitte[0] - 62), sy(P.bbMitte[1] + 58), 'rgba(255,255,255,' + 0.3 * (1 - nah / 0.6) * ein + ')', 'center', 5);
    lage(ein);

    var ruhig = reduce && Math.abs(ziel.s / cam.s - 1) < 0.002 && Math.abs(ziel.x - cam.x) * s < 0.5 && Math.abs(ziel.y - cam.y) * s < 0.5;
    if (!ruhig) raf = requestAnimationFrame(bild);
  }
  var vs = {}; function views_s(n) { if (!vs[n] || vs.W !== W || vs.H !== H) { vs = { W: W, H: H }; vs.brandenburg = fit('brandenburg').s; vs.berlin = fit('berlin').s; } return vs[n]; }
  function schrift(t, x, y, farbe, aus, sperr) {
    ctx.fillStyle = farbe; ctx.textAlign = aus;
    if ('letterSpacing' in ctx) ctx.letterSpacing = (sperr || 1.3) + 'px';
    ctx.fillText(t, x, y);
  }
  function lage(ein) { // kleine Deutschlandkarte unten links: wo Berlin und Brandenburg liegen
    if (!P.de || W < 760) return;
    var b = P.deB, h = Math.min(112, H * 0.19), k = h / (b[3] - b[1]), ox = 30, oy = H - h - 46;
    var bw = (b[2] - b[0]) * k; ctx.fillStyle = 'rgba(11,12,15,' + 0.78 * ein + ')'; ctx.strokeStyle = 'rgba(255,255,255,' + 0.14 * ein + ')'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.rect(ox - 12.5, oy - 12.5, Math.max(bw, 78) + 25, h + 40); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); ctx.translate(-b[0], -b[1]); ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(255,255,255,' + 0.05 * ein + ')'; ctx.strokeStyle = 'rgba(255,255,255,' + 0.35 * ein + ')'; ctx.lineWidth = 1 / k; ctx.fill(P.de); ctx.stroke(P.de);
    ctx.fillStyle = 'rgba(' + GELB + ',' + 0.85 * ein + ')'; P.bb.forEach(function (p) { ctx.fill(p); }); ctx.restore();
    ctx.font = '500 9px ui-monospace,"SF Mono",Menlo,Consolas,monospace'; schrift('DEUTSCHLAND', ox, oy + h + 14, 'rgba(255,255,255,' + 0.4 * ein + ')', 'left');
  }

  /* ---------- Auswahl und Hinweisfeld ---------- */
  function naechster(e) {
    var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = -1, bd = (e.pointerType === 'touch' || fest >= 0 ? 24 : 16);
    bd *= bd;
    for (var i = 1; i < nodes.length; i++) { var n = nodes[i]; if (n.sx < 0 || (aktK !== null && !nodes[i].ks[aktK])) continue; var d = (n.sx - x) * (n.sx - x) + (n.sy - y) * (n.sy - y); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function zeigen(e, klick) {
    if (!nodes.length) return; var i = naechster(e);
    if (klick) { fest = i === fest ? -1 : i; hover = i; } else { if (fest >= 0) return; hover = i; }
    cv.style.cursor = i > 0 ? 'pointer' : '';
    if (i > 0) tipZeigen(i); else tipWeg();
    markiere(); wecken();
  }
  function markiere() { // was leuchtet: der Punkt unter dem Zeiger mit seinem Weg zum Lager, sonst die Punkte des gewählten Kunden
    var k = vorK !== null ? vorK : aktK, p = fest >= 0 ? fest : hover, i, j;
    if (k === null && p < 0) { hl = null; return; }
    hl = {};
    if (k !== null) for (i = 1; i < nodes.length; i++) if (nodes[i].ks[k]) for (j = i; j > 0 && !hl[j]; j = nodes[j].par) hl[j] = nodes[j].ks[k] ? 1 : 2;
    if (p > 0 && k === null) for (j = p; j > 0; j = nodes[j].par) hl[j] = j === p ? 1 : 2;
    if (p > 0) hl[p] = 1;
  }
  function el(tag, cls, txt) { var x = document.createElement(tag); if (cls) x.className = cls; if (txt) x.textContent = txt; return x; }
  function tipZeigen(i) {
    var n = nodes[i]; tip.textContent = '';
    var bildE = n.e.filter(function (e) { return e[5]; })[0];
    if (bildE) { var im = el('img'); im.alt = ''; im.loading = 'lazy'; im.src = 'assets/img/ref/' + bildE[5] + '.webp'; tip.appendChild(im); }
    var box = el('div', 'pmap__tipbox');
    n.e.slice(0, 4).forEach(function (e) {
      var d = el('div', 'pmap__tipe'); d.appendChild(el('b', '', e[1])); d.appendChild(el('span', '', e[2] + (e[3] ? ', ' + e[3] : '')));
      if (e[4]) d.appendChild(el('em', '', e[4])); box.appendChild(d);
    });
    if (n.e.length > 4) box.appendChild(el('small', 'mono', 'und ' + (n.e.length - 4) + ' weitere'));
    if (n.e.some(function (e) { return e[6]; })) box.appendChild(el('small', 'mono', 'Lage ungefähr'));
    tip.appendChild(box); tip.hidden = false;
    var tw = tip.offsetWidth, th = tip.offsetHeight, x = n.sx + 16, y = n.sy - th / 2;
    if (x + tw > W - 8) x = n.sx - tw - 16; if (x < 8) x = 8; if (y < 8) y = 8; if (y + th > H - 8) y = H - th - 8;
    tip.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
  }
  function tipWeg() { tip.hidden = true; }

  /* ---------- Kundenliste ---------- */
  function baueListe() {
    var proK = {}, priv = [];
    function rein(k, e, ni) { if (k < 0) { priv.push([e, ni]); return; } (proK[k] = proK[k] || []).push([e, ni]); }
    nodes.forEach(function (n, ni) { n.e.forEach(function (e) { rein(e[0], e, ni); }); });
    D.ohne.forEach(function (e) { rein(e[0], [e[0], e[1], e[2], e[3], e[4], '', 0], -1); });
    var frag = document.createDocumentFragment();
    function zeile(k, name, ein) {
      var li = el('li'), b = el('button'); b.type = 'button'; b.setAttribute('aria-expanded', 'false'); b.appendChild(el('span', '', name)); b.appendChild(el('sup', '', String(ein.length)));
      var ul = el('ul', 'pmap__orte'); ul.hidden = true;
      ein.forEach(function (x) { var l2 = el('li'); l2.appendChild(el('span', '', x[0][2] + (x[0][3] ? ', ' + x[0][3] : ''))); if (x[0][4]) l2.appendChild(el('em', '', x[0][4])); ul.appendChild(l2); });
      li.dataset.such = (name + ' ' + ein.map(function (x) { return x[0][2] + ' ' + x[0][3] + ' ' + x[0][4]; }).join(' ')).toLowerCase();
      b.addEventListener('click', function () { waehleKunde(aktK === k ? null : k, li); });
      b.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') { vorK = k; markiere(); wecken(); } });
      b.addEventListener('pointerleave', function () { vorK = null; markiere(); wecken(); });
      b.addEventListener('focus', function () { vorK = k; markiere(); wecken(); }); b.addEventListener('blur', function () { vorK = null; markiere(); wecken(); });
      li.appendChild(b); li.appendChild(ul); li.dataset.k = k; frag.appendChild(li);
    }
    D.kunden.forEach(function (name, k) { if (proK[k]) zeile(k, name, proK[k]); });
    if (priv.length) zeile(-1, 'Private Auftraggeber', priv);
    listEl.textContent = ''; listEl.appendChild(frag);
    if (search) search.addEventListener('input', function () {
      var q = search.value.trim().toLowerCase(), n = 0;
      [].forEach.call(listEl.children, function (li) { var ok = !q || li.dataset.such.indexOf(q) >= 0; li.hidden = !ok; if (ok) n++; });
      listEl.classList.toggle('is-leer', !n);
    });
  }
  function waehleKunde(k, li) {
    aktK = k; fest = -1; hover = -1; tipWeg();
    [].forEach.call(listEl.children, function (x) { var an = k !== null && x === li; x.classList.toggle('is-akt', an); x.querySelector('button').setAttribute('aria-expanded', an ? 'true' : 'false'); x.querySelector('ul').hidden = !an; });
    if (k !== null && li) listEl.scrollTop = li.offsetTop - listEl.offsetTop;
    if (k !== null) { nutzerView = true; ziel = fitKunde(k); viewBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); if (reduce) cam = { x: ziel.x, y: ziel.y, s: ziel.s }; }
    else if (li) setView(viewName);
    markiere(); wecken();
  }
  function zahlen() {
    [].forEach.call(sec.querySelectorAll('[data-pm]'), function (dd) { var v = D.zahl[dd.dataset.pm]; if (v) dd.textContent = v; });
  }
})();
