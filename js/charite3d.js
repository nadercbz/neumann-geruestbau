/* Digitale Planung: Neubau Herzzentrum der Charité als vereinfachtes 3D Modell mit Fassadengerüst.
   Grundlage: unser Gerüststellplan und die Ansichten (35 Gerüstlagen à 2,00 m, Felder à 2,50 m, Süd 21 Felder, West 22 Felder,
   Zusatzverankerungen, Bauaufzüge an Süd und West). Baukörper und Fassade sind bewusst nur angedeutet, keine Pläne der Architekten.
   Nur Veranschaulichung. Gestartet von js/gross.js, sobald der Abschnitt #planung sichtbar wird. */
import * as THREE from 'three';

const cv = document.getElementById('c3d'), stage = cv.parentElement;
const out = document.getElementById('c3dOut'), range = document.getElementById('c3dRange'), lageEl = document.getElementById('c3dLage');
const LAGEN = 35, LH = 2.0, FELD = 2.5, GB = 0.73, ABST = 0.3;      // Lagen, Lagenhöhe, Feldlänge, Gerüstbreite, Wandabstand
const NX = 21, NZ = 22;                                             // Felder an Süd und Nord, an West und Ost
const BX = NX * FELD, BZ = NZ * FELD, BH = LAGEN * LH;             // Turm: 52,5 x 55 x 70 m
const S = { lage: LAGEN, anker: true, aufzug: true, netz: false, dreh: true };

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x0c0d10, 260, 620);
const cam = new THREE.PerspectiveCamera(30, 1, 1, 1200);
scene.add(new THREE.HemisphereLight(0xdfe6f2, 0x1a1b20, 1.25));
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.position.set(-120, 180, 140); scene.add(sun);
const rim = new THREE.DirectionalLight(0xffe27a, 0.9); rim.position.set(160, 60, -120); scene.add(rim);

/* ---------- Boden mit Raster ---------- */
function gridTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#14161b'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.1)'; x.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
  x.strokeStyle = 'rgba(250,206,0,.16)'; x.strokeRect(1, 1, 510, 510);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ map: gridTex(), roughness: 1 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);

/* ---------- Baukörper: Turm und Sockelbau, Fassade nur als Geschossbänder ---------- */
function facadeTex(floors, bays, base) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 1024, 1024);
  const fh = 1024 / floors;
  for (let f = 0; f < floors; f++) {
    const y = f * fh; x.fillStyle = 'rgba(10,12,16,.9)'; x.fillRect(0, y + fh * 0.28, 1024, fh * 0.5);
    x.fillStyle = 'rgba(255,255,255,.06)'; x.fillRect(0, y, 1024, 3);
    for (let b = 0; b <= bays; b++) { x.fillStyle = base; x.fillRect(b * 1024 / bays - 5, y + fh * 0.28, 10, fh * 0.5); }
  }
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; return t;
}
function block(w, h, d, floors, bx, bz, base) {
  const side = (n) => new THREE.MeshStandardMaterial({ map: facadeTex(floors, n, base), roughness: 0.9, metalness: 0.05 });
  const top = new THREE.MeshStandardMaterial({ color: 0x2a2c33, roughness: 1 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side(bz), side(bz), top, top, side(bx), side(bx)]);
  m.position.y = h / 2; return m;
}
const tower = block(BX, BH, BZ, 16, 13, 14, '#3a3d45'); scene.add(tower);
const sockel = block(46, 27, 50, 6, 11, 12, '#33363d'); sockel.position.set(-(BX / 2 + 23), 13.5, 4); scene.add(sockel);
const technik = new THREE.Mesh(new THREE.BoxGeometry(BX * 0.6, 4, BZ * 0.5), new THREE.MeshStandardMaterial({ color: 0x2c2f36, roughness: 1 })); technik.position.set(2, BH + 2, -3); scene.add(technik);

/* ---------- Gerüst: vier Fassaden, alles als Instanzen, nach Lage sortiert ---------- */
const steel = new THREE.MeshStandardMaterial({ color: 0xe6eaf0, roughness: 0.5, metalness: 0.35, emissive: 0x8a9099, emissiveIntensity: 0.55 });
const deckM = new THREE.MeshStandardMaterial({ color: 0xaeb4bd, roughness: 0.7, metalness: 0.2, emissive: 0x50555d, emissiveIntensity: 0.4 });
const bordM = new THREE.MeshStandardMaterial({ color: 0x2a6fd0, roughness: 0.7, emissive: 0x1f5fb0, emissiveIntensity: 0.5 });
const ankerM = new THREE.MeshStandardMaterial({ color: 0xface00, roughness: 0.5, emissive: 0xface00, emissiveIntensity: 0.35 });
const tube = new THREE.CylinderGeometry(0.13, 0.13, 1, 6, 1, true), box = new THREE.BoxGeometry(1, 1, 1);
// Fassaden: Ursprung, Richtung entlang der Fassade, Richtung nach außen, Felder. Die Westseite beginnt über dem Sockelbau.
const SOCKEL_LAGEN = 14;
const F = [
  { o: [-BX / 2, BZ / 2], d: [1, 0], n: [0, 1], f: NX, ab: 0 },            // Süd
  { o: [BX / 2, BZ / 2], d: [0, -1], n: [1, 0], f: NZ, ab: 0 },            // Ost
  { o: [BX / 2, -BZ / 2], d: [-1, 0], n: [0, -1], f: NX, ab: 0 },          // Nord
  { o: [-BX / 2, -BZ / 2], d: [0, 1], n: [-1, 0], f: NZ, ab: SOCKEL_LAGEN } // West
];
const groups = [];  // {mesh, levels[]} : count = Anzahl Instanzen mit level <= Lage
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), SC = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3();
function inst(geo, mat, items) { // items: {p:[x,y,z], dir:[x,y,z] oder null, s:[x,y,z], lv}
  items.sort((a, b) => a.lv - b.lv);
  const m = new THREE.InstancedMesh(geo, mat, items.length);
  items.forEach((it, i) => {
    P.set(...it.p); SC.set(...it.s);
    if (it.dir) { V.set(...it.dir).normalize(); Q.setFromUnitVectors(UP, V); } else if (it.ry != null) Q.setFromAxisAngle(UP, it.ry); else Q.identity();
    m.setMatrixAt(i, M4.compose(P, Q, SC));
  });
  m.instanceMatrix.needsUpdate = true; m.frustumCulled = false; scene.add(m);
  groups.push({ mesh: m, levels: items.map(i => i.lv) }); return m;
}
const stiele = [], riegel = [], laengs = [], decks = [], bord = [], diag = [], anker = [];
let felder = 0, laenge = 0;
F.forEach((fa, fi) => {
  const L = fa.f * FELD, ry = Math.atan2(-fa.d[1], fa.d[0]); felder += fa.f; laenge += L;
  const at = (s, off, y) => [fa.o[0] + fa.d[0] * s + fa.n[0] * off, y, fa.o[1] + fa.d[1] * s + fa.n[1] * off];
  for (let k = 0; k <= fa.f; k++) {            // Stiele innen und außen, je Lage ein Schuss, plus Querriegel
    for (let lv = fa.ab + 1; lv <= LAGEN; lv++) {
      const y0 = (lv - 1) * LH;
      stiele.push({ p: at(k * FELD, ABST, y0 + LH / 2), s: [1, LH, 1], lv }, { p: at(k * FELD, ABST + GB, y0 + LH / 2 + 0.5), s: [1, LH, 1], lv });
      riegel.push({ p: at(k * FELD, ABST + GB / 2, y0 + LH), dir: [fa.n[0], 0, fa.n[1]], s: [1, GB, 1], lv });
    }
  }
  for (let lv = fa.ab + 1; lv <= LAGEN; lv++) { // je Lage: Belag, zwei Geländerholme, Bordbrett über die ganze Fassade
    const y = lv * LH, dirL = [fa.d[0], 0, fa.d[1]];
    decks.push({ p: at(L / 2, ABST + GB / 2, y), ry, s: [L, 0.07, GB - 0.08], lv });
    laengs.push({ p: at(L / 2, ABST + GB, y + 1.0), dir: dirL, s: [1, L, 1], lv }, { p: at(L / 2, ABST + GB, y + 0.5), dir: dirL, s: [1, L, 1], lv });
    bord.push({ p: at(L / 2, ABST + GB + 0.06, y + 0.16), ry, s: [L, 0.26, 0.05], lv });
    for (let k = (lv + fi) % 5; k < fa.f; k += 5) {  // Diagonale in jedem fünften Feld, je Lage versetzt
      const a = at(k * FELD, ABST + GB + 0.06, y - LH), b = at((k + 1) * FELD, ABST + GB + 0.06, y);
      diag.push({ p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], dir: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], s: [0.8, Math.hypot(FELD, LH), 0.8], lv });
    }
    if (lv % 2 === 0) for (let k = (lv / 2) % 2; k <= fa.f; k += 2) anker.push({ p: at(k * FELD, ABST / 2, y - 0.25), s: [1, 1, 1], lv, n: fa.n });
  }
});
anker.forEach(a => { a.s = Math.abs(a.n[0]) ? [ABST + GB + 0.5, 0.42, 0.42] : [0.42, 0.42, ABST + GB + 0.5]; a.p[0] += a.n[0] * (GB / 2 + 0.1); a.p[2] += a.n[1] * (GB / 2 + 0.1); });
inst(tube, steel, stiele); inst(tube, steel, riegel); inst(tube, steel, laengs); inst(box, deckM, decks); inst(box, bordM, bord); inst(tube, steel, diag);
const ankerMesh = inst(box, ankerM, anker); const ankerGroup = groups[groups.length - 1];

/* ---------- Bauaufzüge an Süd und West: Mast und Kabine, die auf und ab fährt ---------- */
const aufzug = new THREE.Group(); scene.add(aufzug); const kabinen = [];
function mast(x, z, ab) {
  const g = new THREE.Group(), mm = new THREE.MeshStandardMaterial({ color: 0xd0343a, roughness: 0.6, metalness: 0.4 });
  for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1, 0.16), mm); p.position.set(dx * 0.6, 0.5, dz * 0.6); g.add(p); }
  const kab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 1.9), new THREE.MeshStandardMaterial({ color: 0xface00, roughness: 0.55, metalness: 0.3 })); g.add(kab);
  g.position.set(x, 0, z); g.userData = { kab, ab, ph: Math.random() * 6 }; aufzug.add(g); kabinen.push(g); return g;
}
mast(-BX / 2 + 6.5 * FELD, BZ / 2 + ABST + GB + 1.6, 0);
const mw = mast(-BX / 2 - (ABST + GB + 1.6), -BZ / 2 + 3, 0); mw.rotation.y = Math.PI / 2;  // West: im freien Streifen neben dem Sockelbau

/* ---------- Netz ---------- */
const netz = new THREE.Group(); scene.add(netz); netz.visible = false;
const netzM = new THREE.MeshBasicMaterial({ color: 0xe9eef5, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
F.forEach(fa => { const L = fa.f * FELD, m = new THREE.Mesh(new THREE.PlaneGeometry(L, 1), netzM); m.userData = fa;
  m.position.set(fa.o[0] + fa.d[0] * L / 2 + fa.n[0] * (ABST + GB + 0.12), 0, fa.o[1] + fa.d[1] * L / 2 + fa.n[1] * (ABST + GB + 0.12)); m.rotation.y = Math.atan2(fa.n[0], fa.n[1]); netz.add(m); });

/* ---------- Stand anzeigen ---------- */
const fmt = (v, d = 0) => v.toLocaleString('de-DE', { minimumFractionDigits: d, maximumFractionDigits: d });
function apply() {
  const lg = S.lage;
  groups.forEach(g => { let c = 0; const lv = g.levels; while (c < lv.length && lv[c] <= lg) c++; g.mesh.count = c; });
  ankerMesh.visible = S.anker; if (!S.anker) ankerGroup.mesh.count = 0;
  aufzug.visible = S.aufzug && lg > 0; kabinen.forEach(g => { const h = Math.max(2, lg * LH + 3); g.children.forEach(c => { if (c !== g.userData.kab) { c.scale.y = h; c.position.y = h / 2; } }); });
  netz.visible = S.netz && lg > 0; netz.children.forEach(m => { const ab = m.userData.ab, h = Math.max(0.01, (lg - ab) * LH + 1); m.visible = lg > ab; m.scale.y = h; m.position.y = ab * LH + h / 2; });
  const hoehe = lg * LH; let flaeche = 0; F.forEach(fa => { flaeche += fa.f * FELD * Math.max(0, lg - fa.ab) * LH; });
  const ank = S.anker ? ankerGroup.mesh.count : 0;
  out.innerHTML = [['Gerüstlagen', lg + ' / ' + LAGEN], ['Gerüsthöhe', fmt(hoehe) + ' m'], ['Felder am Turm', felder + ' × 2,50 m'], ['Fläche im Modell', 'ca. ' + fmt(Math.round(flaeche / 50) * 50) + ' m²'], ['Verankerungen', S.anker ? 'ca. ' + fmt(ank) : 'aus'], ['Bauaufzüge', S.aufzug ? '2' : 'aus']]
    .map(r => '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('');
  lageEl.textContent = lg; range.style.setProperty('--p', (lg / LAGEN * 100) + '%'); need = true;
}

/* ---------- Kamera: dreht langsam, Ziehen dreht und kippt ---------- */
let az = -0.62, el = 0.2, dist = 205, need = true, drag = null, on = false, tAuto = 0, last = 0, intro = 0;
function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < 700 ? 46 : 30; dist = w < 700 ? 235 : 205; cam.updateProjectionMatrix(); need = true; }
cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, az, el }; cv.setPointerCapture(e.pointerId); tAuto = performance.now() + 4000; });
cv.addEventListener('pointermove', e => { if (!drag) return; az = drag.az - (e.clientX - drag.x) * 0.006; el = Math.min(1.05, Math.max(0.06, drag.el + (e.clientY - drag.y) * 0.004)); need = true; });
const end = () => { drag = null; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
range.addEventListener('input', () => { S.lage = +range.value; intro = 1; apply(); });
document.getElementById('c3dCtrl').addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; const k = b.dataset.k; S[k] = !S[k]; b.setAttribute('aria-pressed', S[k]); apply(); });
function frame(t) {
  if (!on) return; requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - last) / 1000 || 0); last = t;
  if (intro < 1) { intro = Math.min(1, intro + dt / 3.2); const e = 1 - Math.pow(1 - intro, 3), lg = Math.round(e * LAGEN); if (lg !== S.lage) { S.lage = lg; range.value = lg; apply(); } }  // Aufbau beim ersten Start
  if (S.dreh && !drag && t > tAuto) { az += dt * 0.07; need = true; }
  if (S.aufzug && S.lage > 1) { kabinen.forEach(g => { const top = S.lage * LH - 1; g.userData.kab.position.y = 1.6 + (0.5 - 0.5 * Math.cos(t / 1000 * 0.35 + g.userData.ph)) * Math.max(0, top - 1.6); }); need = true; }
  if (!need) return; need = false;
  const ty = stage.clientWidth < 700 ? 58 : 33; cam.position.set(Math.sin(az) * Math.cos(el) * dist - 6, ty + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist); cam.lookAt(-6, ty, 0);
  renderer.render(scene, cam);
}
new ResizeObserver(size).observe(stage); size();
new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(frame); } else if (!v) on = false; }, { rootMargin: '80px' }).observe(stage);
S.lage = 0; range.value = 0; apply();
stage.classList.remove('is-load'); stage.classList.add('is-on');
window.NeumannCharite = { S, apply };
