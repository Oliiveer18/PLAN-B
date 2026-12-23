'use strict';
const $ = id => document.getElementById(id);
const VIEWS = ['A', 'B', 'C'];
const state = { tab: 'all', hud: true, foot: false, route: false, touch: false, walk: false, walked: 0, tap: null };
const cameras = {}; let renderer, hudImage, assets;

const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('No se pudo cargar ' + src)); i.src = src; });
async function boot() {
  const [kay, vit, display, props, hud] = await Promise.all(['../../assets/kay_hd_atlas.png', '../../assets/vitrinas_HD_atlas.png',
    '../../assets/display_variants_atlas.png', '../../assets/props_A1_atlas.png', 'hud_v14.png'].map(image));
  assets = { images: { kay, vit, display, props }, atlases: { kay: G.KAY_HD_ATLAS, vit: G.VIT_HD_ATLAS, display: G.DISPLAY_ATLAS, props: G.PROP_ATLAS } };
  hudImage = hud; renderer = new Renderer(assets);
  for (const k of VIEWS) cameras[k] = makeCamera(k);
}

/* ---------- actores ---------- */
function walker(cam, distance) {
  const p = ROOM.path, lengths = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1]));
  let d = distance % lengths.reduce((a, b) => a + b, 0), i = 0;
  while (d > lengths[i]) d -= lengths[i++];
  const t = d / lengths[i], x = p[i][0] + (p[i + 1][0] - p[i][0]) * t, y = p[i][1] + (p[i + 1][1] - p[i][1]) * t;
  const a = cam.project(...p[i], 0), b = cam.project(...p[i + 1], 0), dx = b[0] - a[0], dy = b[1] - a[1];
  const view = Math.abs(dx) >= Math.abs(dy) * .9 ? 'side' : dy > 0 ? 'front' : 'back';
  return { x, y, pose: view + '_walk' + (Math.floor(distance / .42) % 4), flip: view === 'side' && dx < 0 };
}
function actorsFor(cam) {
  const main = state.walk ? walker(cam, state.walked) : ROOM.kay;
  const list = [main];
  if (state.route) list.push({ ...ROOM.behind, alpha: .7 }, { ...ROOM.front, alpha: .7 });
  return list;
}

/* ---------- geometría en pantalla ---------- */
function corners(cam, o) {
  const b = BOXES[o.kind], x = o.tx + o.span / 2;
  if (b && cam.key !== 'A') {
    const y1 = o.ty + 1 - b.gap, pts = [];
    for (const px of [x - b.w / 2, x + b.w / 2]) for (const py of [y1 - b.d, y1]) for (const z of [0, b.h]) pts.push(cam.project(px, py, z));
    return pts;
  }
  const s = renderer.tex.sprites[o.kind], y = b ? o.ty + 1 - b.gap : o.ty + (o.kind === 'palm' ? .62 : .68);
  const foot = cam.project(x, y, 0), unit = cam.fit.s * (cam.key === 'C' ? 30 / foot[2] : 1) / 60;
  return [[foot[0] - s.px * unit, foot[1] - s.py * unit], [foot[0] + (s.w - s.px) * unit, foot[1] + (s.h - s.py) * unit]];
}
function bounds(pts) {
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
const interactive = () => ROOM.objects.filter(o => o.kind !== 'palm');
function touchBox(cam, o) {
  const r = bounds(corners(cam, o)), w = Math.max(44, r.w), h = Math.max(44, r.h);
  return { x: r.x + r.w / 2 - w / 2, y: r.y + r.h / 2 - h / 2, w, h, art: r };
}

/* ---------- anotaciones ---------- */
function poly(g, cam, pts, close = true) {
  g.beginPath();
  pts.forEach((p, i) => { const [x, y] = cam.project(p[0], p[1], p[2] || 0); i ? g.lineTo(x, y) : g.moveTo(x, y); });
  if (close) g.closePath();
}
const tile = (x, y, w = 1, h = 1) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
function tag(g, text, x, y, color = '#fff4db', size = 10) {
  g.font = `700 ${size}px system-ui, sans-serif`; const w = g.measureText(text).width + 10;
  g.fillStyle = '#100b1ce6'; g.fillRect(x - w / 2, y - size / 2 - 4, w, size + 8);
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + .5);
}
function lighting(g, cam) {
  g.save(); g.globalCompositeOperation = 'screen';
  const glow = (x, y, z, r, c) => {
    const [X, Y] = cam.project(x, y, z), l = g.createRadialGradient(X, Y, 0, X, Y, r);
    l.addColorStop(0, c); l.addColorStop(1, '#0000'); g.fillStyle = l; g.fillRect(X - r, Y - r, r * 2, r * 2);
  };
  for (const x of [2.5, 5.4, 8.4, 12.1]) glow(x, 0, 1.7, cam.fit.s * 1.3, '#ffb95538');
  for (const o of ROOM.objects) if (o.kind !== 'palm') glow(o.tx + o.span / 2, o.ty + .7, .8, cam.fit.s * 1.1, o.kind === 'pedestal' ? '#7fdcff2a' : '#ffb04a20');
  g.restore();
  const v = g.createRadialGradient(CSS_W / 2, CSS_H / 2, 200, CSS_W / 2, CSS_H / 2, 520);
  v.addColorStop(0, '#0000'); v.addColorStop(1, '#05030baa'); g.fillStyle = v; g.fillRect(0, 0, CSS_W, CSS_H);
}
function annotate(g, cam) {
  const labels = [];
  if (state.foot) {
    g.lineWidth = .7; g.strokeStyle = '#3b254866';
    for (let x = 0; x < ROOM.W; x++) for (let y = 0; y < ROOM.D; y++) { poly(g, cam, tile(x, y)); g.stroke(); }
    for (const o of ROOM.objects) {
      poly(g, cam, tile(o.tx, o.ty, o.span, 1)); g.fillStyle = '#ff4f7a2e'; g.fill(); g.strokeStyle = '#ff3d6e'; g.lineWidth = 1.4; g.stroke();
    }
    for (const [x, y, label] of [[2, 1, 'hueco 1'], [3, 5, 'hueco 1']]) {
      poly(g, cam, tile(x, y)); g.fillStyle = '#4dffd23a'; g.fill(); g.strokeStyle = '#28e0b5'; g.lineWidth = 1.6; g.stroke();
      const [X, Y] = cam.project(x + .5, y + .5); labels.push([label, X, Y]);
    }
    const k = actorsFor(cam)[0];
    poly(g, cam, Array.from({ length: 28 }, (_, i) => [k.x + .34 * Math.cos(i / 28 * 2 * Math.PI), k.y + .34 * Math.sin(i / 28 * 2 * Math.PI)]));
    g.strokeStyle = '#39e8ff'; g.lineWidth = 2; g.stroke();
  }
  if (state.route) {
    g.setLineDash([5, 4]); g.lineWidth = 1.8; g.strokeStyle = '#1b8f9e'; poly(g, cam, ROOM.path, false); g.stroke(); g.setLineDash([]);
    for (const a of [ROOM.behind, ROOM.front]) {
      const [X, Y] = cam.project(a.x, a.y), h = 2.07 * cam.fit.s * (cam.key === 'C' ? 30 / cam.project(a.x, a.y)[2] : 1);
      tag(g, a.label, X, a === ROOM.behind ? Y - h - 9 : Y + 13, '#9cfff0');
    }
    const k = ROOM.kay, t = ROOM.target;
    g.strokeStyle = '#8a5a00'; g.lineWidth = 1.5; poly(g, cam, [[k.x, k.y], [t.x, t.y]], false); g.stroke();
    for (let x = Math.ceil(k.x - .5) + .5; x <= t.x; x++) { const [X, Y] = cam.project(x, k.y); g.fillStyle = '#ffd36b'; g.fillRect(X - 2, Y - 2, 4, 4); }
    const [X, Y] = cam.project(t.x, t.y + .9); tag(g, `${t.x - k.x} casillas en línea recta`, X - 8, Y + 4, '#ffd36b');
  }
  if (state.touch) {
    g.setLineDash([3, 3]); g.lineWidth = 1.3;
    for (const o of interactive()) { const r = touchBox(cam, o); g.strokeStyle = '#7dffef'; g.strokeRect(r.x, r.y, r.w, r.h); }
    g.setLineDash([]);
  }
  if (state.tap && state.tap.view === cam.key) {
    g.strokeStyle = '#ffe066'; g.lineWidth = 2.5;
    if (state.tap.object) { const r = touchBox(cam, state.tap.object); g.strokeRect(r.x, r.y, r.w, r.h); }
    else { poly(g, cam, tile(state.tap.x, state.tap.y)); g.stroke(); }
  }
  for (const [label, X, Y] of labels) tag(g, label, X, Y, '#8fffe4', 9);
}
function compose(target, key) {
  const cam = cameras[key], g = target.getContext('2d');
  renderer.render(cam, actorsFor(cam));
  g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(renderer.cv, 0, 0, target.width, target.height);
  g.setTransform(target.width / CSS_W, 0, 0, target.height / CSS_H, 0, 0);
  lighting(g, cam); annotate(g, cam);
  if (state.hud) g.drawImage(hudImage, 0, 0, CSS_W, CSS_H);
  const at = state.hud ? [540, 23] : [422, 377];
  tag(g, `PROPUESTA ${key} · ${cam.P.name.toUpperCase()} · MAQUETA`, ...at, '#ffd36b', 10);
  if (state.tap && state.tap.view === key) tag(g, state.tap.label, 410, 358, '#ffe066', 11);
}

/* ---------- mediciones ---------- */
function measure() {
  const saved = { ...state }, out = {};
  Object.assign(state, { walk: false, route: false });
  for (const key of VIEWS) {
    const cam = cameras[key], px = (a, b) => { const p = cam.project(...a), q = cam.project(...b); return Math.hypot(q[0] - p[0], q[1] - p[1]); };
    const depthScale = y => cam.key === 'C' ? 30 / cam.project(6.5, y, 0)[2] : 1;
    const boxes = interactive().map(o => ({ o, t: touchBox(cam, o) }));
    let overlaps = 0;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i].t, b = boxes[j].t;
      if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) overlaps++;
    }
    // Hueco libre visible entre las siluetas de dos vitrinas vecinas, a lo largo del eje que las separa.
    const gap = (a, b) => {
      const A = ROOM.objects.find(o => o.id === a), B = ROOM.objects.find(o => o.id === b);
      const art = BOXES[A.kind].w, free = (B.tx + B.span / 2) - (A.tx + A.span / 2) - art;
      return { tilesBetweenArt: +free.toFixed(2), screenPx: +px([0, A.ty + .5], [free, A.ty + .5]).toFixed(1) };
    };
    const floor = cam.project(6.5, 3.5), ex = cam.project(7.5, 3.5), ey = cam.project(6.5, 4.5);
    const quadArea = Math.abs((ex[0] - floor[0]) * (ey[1] - floor[1]) - (ex[1] - floor[1]) * (ey[0] - floor[0]));
    out[key] = {
      name: cam.P.name,
      tileWidthPx: +px([6, 3.5], [7, 3.5]).toFixed(1),
      tileDepthPx: +px([6.5, 3], [6.5, 4]).toFixed(1),
      tileAreaPx2: Math.round(quadArea),
      kayHeightPx: { back: +(124 / 60 * cam.fit.s * depthScale(.5)).toFixed(1), middle: +(124 / 60 * cam.fit.s * depthScale(3.5)).toFixed(1), front: +(124 / 60 * cam.fit.s * depthScale(7.5)).toFixed(1) },
      kayVisibleBehind: Math.round(100 * renderer.visibility(cam, ROOM.behind)),
      kayVisibleFront: Math.round(100 * renderer.visibility(cam, ROOM.front)),
      gapNecklaceCases: gap('v1', 'v2'), gapWatchCases: gap('h1', 'h2'),
      smallestArtPx: +Math.min(...boxes.map(b => Math.min(b.t.art.w, b.t.art.h))).toFixed(1),
      touchOverlaps: overlaps
    };
  }
  Object.assign(state, saved);
  return out;
}

/* ---------- interfaz ---------- */
function fillTable(m) {
  const rows = [
    ['Casilla en pantalla (ancho × fondo)', k => `${m[k].tileWidthPx} × ${m[k].tileDepthPx} pt`],
    ['Altura de Kay (fondo · centro · calle)', k => `${m[k].kayHeightPx.back} · ${m[k].kayHeightPx.middle} · ${m[k].kayHeightPx.front} pt`],
    ['Kay visible detrás del obstáculo', k => `${m[k].kayVisibleBehind} %`],
    ['Hueco visible entre vitrinas de collar', k => `${m[k].gapNecklaceCases.screenPx} pt`],
    ['Parejas de zonas táctiles solapadas', k => `${m[k].touchOverlaps}`]
  ];
  $('metrics').innerHTML = '<tr><th>Medido en esta maqueta</th><th>A</th><th>B</th><th>C</th></tr>' +
    rows.map(([n, f]) => `<tr><td>${n}</td>${VIEWS.map(k => `<td>${f(k)}</td>`).join('')}</tr>`).join('');
}
function draw() {
  if (state.tab === 'all') VIEWS.forEach(k => compose($('mini' + k), k));
  else if (VIEWS.includes(state.tab)) compose($('stage'), state.tab);
}
function show(tab) {
  state.tab = tab; state.tap = null;
  document.body.dataset.tab = VIEWS.includes(tab) ? 'one' : tab;
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  // Las mediciones leen píxeles: solo se calculan cuando se piden.
  if (tab === 'why' && !$('metrics').rows.length) fillTable(measure());
  draw(); scrollTo(0, 0);
}
function tapAt(e) {
  const cv = $('stage'), r = cv.getBoundingClientRect(), key = state.tab;
  const X = (e.clientX - r.left) / r.width * CSS_W, Y = (e.clientY - r.top) / r.height * CSS_H, cam = cameras[key];
  const hits = interactive().filter(o => { const b = touchBox(cam, o); return X >= b.x && X <= b.x + b.w && Y >= b.y && Y <= b.y + b.h; })
    .sort((a, b) => { const d = o => { const c = bounds(corners(cam, o)); return Math.hypot(c.x + c.w / 2 - X, c.y + c.h / 2 - Y); }; return d(a) - d(b); });
  const [fx, fy] = cam.unproject(X, Y);
  if (hits.length) state.tap = { view: key, object: hits[0], label: hits[0].name + (hits.length > 1 ? ` · ${hits.length} objetos bajo el dedo` : '') };
  else if (fx >= 0 && fx < ROOM.W && fy >= 0 && fy < ROOM.D) state.tap = { view: key, x: Math.floor(fx), y: Math.floor(fy), label: `Suelo · casilla ${Math.floor(fx) + 1}, ${Math.floor(fy) + 1}` };
  else state.tap = null;
  draw();
}
let last = 0;
function loop(t) {
  if (!state.walk) return;
  state.walked += Math.min(.05, (t - last) / 1000 || 0) * 2.2; last = t; draw(); requestAnimationFrame(loop);
}
window.ready = boot().then(() => {
  document.querySelectorAll('nav button').forEach(b => b.onclick = () => show(b.dataset.tab));
  document.querySelectorAll('[data-toggle]').forEach(b => {
    const key = b.dataset.toggle;
    b.classList.toggle('on', state[key]);
    b.onclick = () => {
      state[key] = !state[key];
      document.querySelectorAll(`[data-toggle=${key}]`).forEach(x => x.classList.toggle('on', state[key]));
      if (key === 'walk' && state.walk) { last = performance.now(); requestAnimationFrame(loop); }
      draw();
    };
  });
  $('stage').addEventListener('pointerdown', tapAt);
  document.querySelectorAll('[data-open]').forEach(c => c.onclick = () => show(c.dataset.open));
  const wanted = location.hash.slice(1);
  show(['A', 'B', 'C', 'ref', 'why'].includes(wanted) ? wanted : 'all');
}).catch(e => { $('error').textContent = e.message; $('error').hidden = false; throw e; });
