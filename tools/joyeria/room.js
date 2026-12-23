'use strict';
/* Comparativa aislada de perspectiva. No carga ni modifica el juego, sus partidas ni sus colisiones.
   Unidades: 1 = una casilla (60 px nativos de arte). x hacia el este, y hacia la calle, z altura. */
const ROOM = (() => {
  const W = 13, D = 8, WALL = 2.6, LOW = 0.3, ENTRY = [5.5, 7.5], DOOR = [9.55, 10.95];
  // Huellas sólidas en casillas enteras, idénticas en las tres vistas.
  const objects = [
    { id: 'v1', kind: 'vertical', name: 'Vitrina de collar', tx: 1, ty: 1, span: 1 },
    { id: 'v2', kind: 'vertical', name: 'Vitrina de collar', tx: 3, ty: 1, span: 1 },
    { id: 'h1', kind: 'horizontal', name: 'Vitrina de relojes', tx: 1, ty: 5, span: 2 },
    { id: 'h2', kind: 'horizontal', name: 'Vitrina de relojes', tx: 4, ty: 5, span: 2 },
    { id: 'v3', kind: 'vertical', name: 'Vitrina de collar', tx: 5, ty: 3, span: 1 },
    { id: 'c1', kind: 'counter', name: 'Mostrador', tx: 6, ty: 3, span: 1 },
    { id: 'c2', kind: 'counter', name: 'Mostrador', tx: 7, ty: 3, span: 1 },
    { id: 'h3', kind: 'horizontal', name: 'Vitrina de relojes', tx: 8, ty: 5, span: 2 },
    { id: 'p1', kind: 'pedestal', name: 'Diamante', tx: 11, ty: 3, span: 1 },
    { id: 'a1', kind: 'palm', name: 'Palmera', tx: 0, ty: 0, span: 1 },
    { id: 'a2', kind: 'palm', name: 'Palmera', tx: 12, ty: 0, span: 1 },
    { id: 'a3', kind: 'palm', name: 'Palmera', tx: 12, ty: 7, span: 1 }
  ];
  const kay = { x: 3.5, y: 3.5, pose: 'side_walk0' };
  const behind = { x: 7.4, y: 2.8, pose: 'side_walk0', label: 'DETRÁS' };
  const front = { x: 5.6, y: 4.45, pose: 'side_walk0', label: 'DELANTE' };
  const target = { x: 11.5, y: 3.5 };
  // Mismo trayecto en las tres: detrás del mostrador, rodeo y vuelta por delante.
  const path = [[3.5, 3.5], [4.4, 2.8], [8.5, 2.8], [9.5, 3.5], [8.5, 4.45], [4.4, 4.45], [3.5, 3.5]];
  return { W, D, WALL, LOW, ENTRY, DOOR, objects, kay, behind, front, target, path };
})();

/* ---------- texturas pintadas una sola vez y compartidas por A, B y C ---------- */
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function box(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function upscale(src, k) {
  const c = canvas(src.width * k, src.height * k), g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height); return c;
}

/* Mármol: losas de 2×2 casillas, vetas largas y distintas en cada losa, sin brillo repetido. */
function floorTexture() {
  const T = 30, c = canvas(ROOM.W * T, ROOM.D * T), g = c.getContext('2d'), r = rng(41);
  const S = 2 * T, offX = -T / 2;
  for (let j = 0; j < ROOM.D / 2; j++) for (let i = 0; i < ROOM.W / 2 + 1; i++) {
    const x = offX + i * S, y = j * S, tone = r() * 7 - 3.5;
    box(g, x, y, S, S, `rgb(${208 + tone},${191 + tone},${168 + tone})`);
    g.save(); g.beginPath(); g.rect(x, y, S, S); g.clip();
    for (let n = 0; n < 9; n++) {
      const cx = x + r() * S, cy = y + r() * S, rad = 8 + r() * 24;
      const cloud = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
      cloud.addColorStop(0, n % 2 ? '#fff6e622' : '#8a6a5018'); cloud.addColorStop(1, '#0000');
      box(g, x, y, S, S, cloud);
    }
    const lean = r() < .5 ? 1 : -1;
    for (let v = 0; v < 2; v++) {
      let px = x + r() * S, py = y - 2;
      while (py < y + S) {
        box(g, px | 0, py | 0, 1, 1, v ? '#8f735c2e' : '#80644f55');
        if (!v && r() < .3) box(g, (px | 0) + 1, py | 0, 1, 1, '#fff3df50');
        px += lean * (r() * 1.4); py += .7 + r() * .5;
      }
    }
    g.restore();
    box(g, x, y, S, 1, '#7d66505c'); box(g, x, y, 1, S, '#7d66505c');
    box(g, x + 1, y + 1, S - 1, 1, '#fff8ea40');
  }
  // Filete dorado a media casilla del muro.
  for (const [inset, col, wid] of [[13, '#6e4e22', 4], [14, '#c9a04e', 2], [14, '#f4d98a', 1]]) {
    g.strokeStyle = col; g.lineWidth = wid; g.strokeRect(inset + .5, inset + .5, c.width - inset * 2 - 1, c.height - inset * 2 - 1);
  }
  // Luz cálida y sombra de encuentro con muros.
  g.globalCompositeOperation = 'soft-light';
  for (const [lx, ly, rad] of [[2.5, 2, 3.4], [7, 4.2, 4], [11.5, 3.2, 2.6], [2.5, 6.4, 2.4], [10, 6.4, 2.6]]) {
    const l = g.createRadialGradient(lx * T, ly * T, 0, lx * T, ly * T, rad * T);
    l.addColorStop(0, '#ffd48a'); l.addColorStop(1, '#80808000'); box(g, 0, 0, c.width, c.height, l);
  }
  g.globalCompositeOperation = 'source-over';
  const ao = (x0, y0, x1, y1, x, y, w, h, a) => {
    const l = g.createLinearGradient(x0, y0, x1, y1);
    l.addColorStop(0, `rgba(24,12,30,${a})`); l.addColorStop(1, 'rgba(24,12,30,0)'); box(g, x, y, w, h, l);
  };
  ao(0, 0, 0, 22, 0, 0, c.width, 22, .55); ao(0, 0, 16, 0, 0, 0, 16, c.height, .42);
  ao(c.width, 0, c.width - 16, 0, c.width - 16, 0, 16, c.height, .42);
  // Sombras de contacto: cada apoyo pisa su huella.
  for (const o of ROOM.objects) {
    const b = BOXES[o.kind];
    const cx = (o.tx + o.span / 2) * T, y1 = (o.ty + 1 - (b ? b.gap : .2)) * T;
    // Forma fuera del lienzo y solo su sombra dentro.
    g.save(); g.shadowColor = '#1b0d2090'; g.shadowBlur = 5; g.shadowOffsetX = 2000; g.fillStyle = '#000';
    if (b) g.fillRect(cx - b.w * T / 2 - 1 - 2000, y1 - b.d * T + 3, b.w * T + 5, b.d * T + 1);
    else { g.beginPath(); g.ellipse(cx + 2 - 2000, (o.ty + .62) * T, o.kind === 'palm' ? 11 : 10, 6, 0, 0, 7); g.fill(); }
    g.restore();
    if (b) box(g, cx - b.w * T / 2, y1 - 2, b.w * T, 3, '#160a1a99');
  }
  return upscale(c, 2);
}

/* Pared pintada: paneles teal, molduras doradas, apliques y puerta. len en casillas. */
function wallTexture(len, opts = {}) {
  const T = 30, H = Math.round(ROOM.WALL * T), c = canvas(len * T, H), g = c.getContext('2d');
  box(g, 0, 0, c.width, H, '#1d4650');
  for (let x = 0; x < c.width; x += 3) box(g, x, 0, 1, H, x % 9 ? '#ffffff05' : '#0000000c');
  box(g, 0, 0, c.width, 3, '#f1d184'); box(g, 0, 3, c.width, 3, '#a7782f'); box(g, 0, 6, c.width, 3, '#0d232b');
  box(g, 0, H - 12, c.width, 12, '#2a1a22'); box(g, 0, H - 12, c.width, 1, '#d5a64f'); box(g, 0, H - 2, c.width, 2, '#0c070e');
  for (let x = 8; x + 38 <= c.width; x += 46) {
    box(g, x, 14, 38, H - 32, '#0f2d36'); box(g, x + 1, 15, 36, H - 34, '#c59a48');
    box(g, x + 2, 16, 34, H - 36, '#173c46'); box(g, x + 5, 19, 28, H - 42, '#122f39');
    box(g, x + 5, 19, 28, 1, '#0a1f27'); box(g, x + 5, H - 24, 28, 1, '#2e6670');
  }
  if (opts.door) {
    const x = Math.round(ROOM.DOOR[0] * T), w = Math.round((ROOM.DOOR[1] - ROOM.DOOR[0]) * T), top = 14;
    box(g, x - 4, top - 4, w + 8, H - top + 4, '#8d6528'); box(g, x - 3, top - 3, w + 6, 1, '#f4d98a'); box(g, x - 1, top - 1, w + 2, H, '#140b12');
    box(g, x, top, w, H - top, '#3d2226'); box(g, x + 4, top + 5, w - 8, 24, '#c59a48'); box(g, x + 6, top + 7, w - 12, 20, '#16303f');
    box(g, x + 8, top + 9, 6, 16, '#3b6c80'); box(g, x + 4, top + 35, w - 8, 20, '#6c4327'); box(g, x + 6, top + 37, w - 12, 16, '#2e181d');
    box(g, x + w - 9, top + 31, 5, 3, '#ffe08a');
  }
  const lamp = x => {
    const glow = g.createRadialGradient(x, 26, 1, x, 30, 34);
    glow.addColorStop(0, '#ffdc9288'); glow.addColorStop(1, '#ffdc9200'); box(g, x - 36, 0, 72, H - 10, glow);
    box(g, x - 4, 18, 8, 17, '#8a6328'); box(g, x - 3, 20, 6, 13, '#ffd98c'); box(g, x - 1, 21, 2, 9, '#fff6d8');
    box(g, x - 5, 17, 10, 2, '#e7bd62'); box(g, x - 5, 34, 10, 2, '#e7bd62'); box(g, x - 1, 36, 2, 5, '#c59a48');
  };
  (opts.lamps || []).forEach(u => lamp(Math.round(u * T)));
  if (opts.emblem) {
    const x = Math.round(opts.emblem * T);
    box(g, x - 27, 14, 54, H - 32, '#c59a48'); box(g, x - 25, 16, 50, H - 36, '#0f2d36');
    g.strokeStyle = '#f4d98a'; g.lineWidth = 2; g.beginPath();
    g.moveTo(x - 12, 26); g.lineTo(x - 6, 21); g.lineTo(x + 6, 21); g.lineTo(x + 12, 26); g.lineTo(x, 39); g.closePath();
    g.moveTo(x - 12, 26); g.lineTo(x + 12, 26); g.stroke();
  }
  return upscale(c, 2);
}

/* Acera nocturna alrededor del local. */
function streetTexture() {
  const c = canvas(120, 120), g = c.getContext('2d'), r = rng(7);
  box(g, 0, 0, 120, 120, '#2b2a40');
  for (let y = 0; y < 120; y += 30) for (let x = 0; x < 120; x += 30) {
    box(g, x, y, 30, 1, '#17162a'); box(g, x, y, 1, 30, '#17162a'); box(g, x + 1, y + 1, 29, 1, '#47466244');
  }
  for (let i = 0; i < 500; i++) box(g, r() * 120 | 0, r() * 120 | 0, 1, 1, r() < .5 ? '#1c1b30' : '#3b3a55');
  return upscale(c, 2);
}

/* Huella y volumen de cada apoyo. w/d/h en casillas; gap: separación al borde sur de la huella. */
const BOXES = {
  horizontal: { w: 105 / 60, d: .72, h: 59 / 60, gap: .12, atlas: 'display', id: 'horizontal_intact', crop: { top: [10, 1, 85, 9], front: [0, 10, 105, 59] } },
  vertical: { w: 84 / 60, d: .72, h: 66 / 60, gap: .12, atlas: 'vit', id: 'intact', crop: { top: [20, 1, 70, 9], front: [13, 11, 84, 66] } },
  counter: { w: 1, d: .68, h: 43 / 60, gap: .14, atlas: 'props', id: 'counter_intact', crop: { front: [0, 19, 60, 43] } }
};

/* Caras de una vitrina derivadas de su propio sprite: mismo material en B y C. */
function boxTextures(kind, image, rect) {
  const b = BOXES[kind], crop = ([x, y, w, h]) => {
    const c = canvas(w, h); c.getContext('2d').drawImage(image, rect[0] + x, rect[1] + y, w, h, 0, 0, w, h); return c;
  };
  const front = crop(b.crop.front), dw = Math.round(b.d * 60), h = front.height;
  let top;
  if (b.crop.top) top = crop(b.crop.top);
  else {
    top = canvas(60, dw); const g = top.getContext('2d');
    box(g, 0, 0, 60, dw, '#160b10'); box(g, 2, 2, 56, dw - 4, '#c58c35'); box(g, 4, 4, 52, dw - 8, '#4b2a24');
    box(g, 6, 6, 48, 2, '#7a4a32'); box(g, 2, 2, 56, 1, '#ffe08a');
  }
  // Costado: poste lateral del propio frontal (conserva alturas de molduras) y paño intermedio.
  const side = canvas(dw, h), g = side.getContext('2d'); g.imageSmoothingEnabled = false;
  if (kind === 'counter') {
    g.drawImage(front, 1, 0, 4, h, 0, 0, dw, h);
    box(g, 6, 18, dw - 12, h - 24, '#24131a'); box(g, 6, 18, dw - 12, 1, '#8a6430');
  } else {
    const split = h - (kind === 'horizontal' ? 24 : 25);
    g.drawImage(front, 2, 0, 3, h, 0, 0, dw, h);
    box(g, 4, 3, dw - 8, split - 6, '#c59a48'); box(g, 5, 4, dw - 10, split - 8, '#57301f');
    box(g, 6, 5, dw - 12, split - 10, '#7d4a22');
    g.save(); g.beginPath(); g.rect(6, 5, dw - 12, split - 10); g.clip();
    g.strokeStyle = '#ffe6b455'; g.lineWidth = 4; g.beginPath(); g.moveTo(4, split); g.lineTo(dw * .7, 0); g.stroke(); g.restore();
    box(g, 6, split - 13, dw - 12, 6, '#8d1f35'); box(g, 6, split - 13, dw - 12, 1, '#c84a58');
    box(g, 7, split + 7, dw - 14, h - split - 14, '#8a6430'); box(g, 8, split + 8, dw - 16, h - split - 16, '#341b1e');
  }
  return { front, top, side };
}
