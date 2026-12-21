/* PLAN B - decoración del mundo: tejados vecinos con grafiti, calle viva, plantas, columnas, alfombras, rótulos */
(function () {
  var G = globalThis.G, TS = G.TS, W = G.W, H = G.H, Z = 3, D = G.ART_SCALE || 1, TZ = TS * Z, TAU = Math.PI * 2;
  var INK = '#120d1f', mixc = G.mixc;
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  function ar(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function px1(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function line(g, x0, y0, x1, y1, c, w) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1); w = w || 1; g.fillStyle = c;
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, er = dx + dy, e2;
    for (var n = 0; n < 400; n++) { g.fillRect(x0, y0, w, w); if (x0 === x1 && y0 === y1) break; e2 = 2 * er; if (e2 >= dy) { er += dy; x0 += sx; } if (e2 <= dx) { er += dx; y0 += sy; } }
  }
  function disc(g, cx, cy, r, c) { g.fillStyle = c; for (var y = -r; y <= r; y++) { var w = Math.floor(Math.sqrt(r * r - y * y + r * .4)); g.fillRect(Math.round(cx - w), Math.round(cy + y), w * 2 + 1, 1); } }
  function box(g, x, y, w, h, col, o) {
    o = o || {}; ar(g, x - 1, y - 1, w + 2, h + 2, INK); ar(g, x, y, w, h, col);
    ar(g, x, y, w, 1, mixc(col, .3)); ar(g, x, y, 1, h, mixc(col, .16)); ar(g, x, y + h - 1, w, 1, mixc(col, -.3)); ar(g, x + w - 1, y, 1, h, mixc(col, -.22));
  }

  /* ---------- texto en píxeles nítidos (fuente Press Start 2P a 8 px, umbralizada) ---------- */
  var TXT = {};
  G.textImg = function (txt, color, outline) {
    var key = txt + '|' + color + '|' + (outline || ''); if (TXT[key]) return TXT[key];
    txt = String(txt); var pad = outline ? 1 : 0, w = txt.length * 8 + pad * 2, h = 8 + pad * 2;
    var a = document.createElement('canvas'); a.width = txt.length * 8 + 2; a.height = 10; var x = a.getContext('2d');
    x.font = '8px "Press Start 2P", monospace'; x.textBaseline = 'top'; x.fillStyle = '#000'; x.fillText(txt, 1, 1);
    var d = x.getImageData(0, 0, a.width, a.height), p = d.data; for (var i = 0; i < p.length; i += 4) { var on = p[i + 3] > 110; p[i] = p[i + 1] = p[i + 2] = 0; p[i + 3] = on ? 255 : 0; }
    var mask = d, out = document.createElement('canvas'); out.width = a.width + pad * 2; out.height = a.height + pad * 2; var o = out.getContext('2d');
    var W2 = a.width, H2 = a.height;
    if (outline) { o.fillStyle = outline; for (var yy = 0; yy < H2; yy++) for (var xx = 0; xx < W2; xx++) if (p[(yy * W2 + xx) * 4 + 3]) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) o.fillRect(xx + pad + dx, yy + pad + dy, 1, 1); } }
    o.fillStyle = color; for (yy = 0; yy < H2; yy++) for (xx = 0; xx < W2; xx++) if (p[(yy * W2 + xx) * 4 + 3]) o.fillRect(xx + pad, yy + pad, 1, 1);
    var ready = document.fonts && document.fonts.check && document.fonts.check('8px "Press Start 2P"');
    if (ready !== false) TXT[key] = out; return out;
  };
  /* dibuja texto en px de arte, con transform de mundo activo */
  G.drawTextHD = function (c, txt, wx, wy, color, scale, outline, align) {
    var im = G.textImg(txt, color, outline), w = im.width * scale, h = im.height * scale, ax = align === 'left' ? 0 : align === 'right' ? w : w / 2;
    c.drawImage(im, Math.round(wx * Z - ax) / Z, Math.round(wy * Z - h / 2) / Z, w / Z, h / Z);
  };

  /* ---------- piezas ---------- */
  G.isJoySconce = function (tiles, x, y) {
    var row=tiles[y], below=tiles[y+1];
    return !!(row && below && x>0 && x<row.length-1 && x%6===3 &&
      row[x]==='#' && row[x-1]==='#' && row[x+1]==='#' && (below[x]==='.' || below[x]==='o'));
  };
  G.drawPalmProp = function (c, tx, ty) {
    if (!G.propReady || !G.propReady()) return false;
    c.save(); c.setTransform(D, 0, 0, D, 0, 0);
    var X = tx * TZ + TZ/2, Y = (ty + 1) * TZ - 2;
    c.fillStyle = 'rgba(6,2,22,.34)'; c.beginPath(); c.ellipse(X, Y-1, 9, 3, 0, 0, TAU); c.fill();
    var ok = G.drawProp(c, 'palm', X, Y); c.restore(); return ok;
  };
  function plant(g, X, Y, kind) {
    var cx = X + 15, by = Y + 27;
    ar(g, X + 4, by - 2, 22, 5, 'rgba(6,2,22,.38)');
    var leaf = (kind === 'palm' || kind === 'palmgold') ? ['#1f6b3a', '#2f9a52', '#6fe08a'] : ['#245c34', '#37894c', '#7bd68a'];
    var tops = (kind === 'palm' || kind === 'palmgold') ? [[-12, -20], [-8, -26], [0, -28], [8, -26], [12, -20], [-14, -12], [14, -12]] : [[-9, -17], [-4, -22], [2, -23], [8, -18], [-11, -10], [11, -10], [0, -14]];
    tops.forEach(function (t) { line(g, cx, by - 8, cx + t[0] * .5, by - 8 + t[1] * .75 - 4, INK, 4); });
    tops.forEach(function (t) { var mx = cx + t[0] * .5, my = by - 8 + t[1] * .75 - 4; line(g, cx, by - 8, mx, my, leaf[0], 2); line(g, mx, my, cx + t[0], by - 8 + t[1] + ((kind === 'palm' || kind === 'palmgold') ? 5 : 2), leaf[1], 3); });
    tops.forEach(function (t, i) { disc(g, cx + t[0], by - 8 + t[1] + ((kind === 'palm' || kind === 'palmgold') ? 5 : 2), 2, leaf[i % 2 ? 1 : 2]); px1(g, cx + t[0] - 1, by - 9 + t[1] + ((kind === 'palm' || kind === 'palmgold') ? 5 : 2), '#c9ffd4'); });
    /* maceta */
    if (kind === 'palmgold') {
      ar(g, cx - 9, by - 11, 18, 12, INK); ar(g, cx - 8, by - 10, 16, 10, '#c9973a'); ar(g, cx - 8, by - 10, 16, 1, '#ffe08a'); ar(g, cx - 8, by - 9, 3, 9, '#e8b84a'); ar(g, cx + 4, by - 9, 4, 9, '#7a5218'); ar(g, cx - 8, by - 5, 16, 1, '#7a5218'); ar(g, cx - 3, by - 8, 6, 5, '#e8b84a'); ar(g, cx - 2, by - 7, 4, 3, '#a87a28'); px1(g, cx - 2, by - 7, '#fff0b0');
      ar(g, cx - 11, by - 14, 22, 5, INK); ar(g, cx - 10, by - 13, 20, 3, '#e0a83a'); ar(g, cx - 10, by - 13, 20, 1, '#fff0b0'); ar(g, cx - 10, by - 11, 20, 1, '#7a5218'); ar(g, cx - 8, by - 1, 16, 1, INK);
      return;
    }
    ar(g, cx - 8, by - 10, 16, 11, INK); ar(g, cx - 7, by - 9, 14, 9, '#b5532f'); ar(g, cx - 6, by - 1, 12, 1, INK);
    ar(g, cx - 7, by - 9, 14, 1, '#e48a56'); ar(g, cx - 7, by - 8, 2, 8, '#d06c3d'); ar(g, cx + 5, by - 8, 2, 8, '#7c321c'); ar(g, cx - 9, by - 12, 18, 4, INK); ar(g, cx - 8, by - 11, 16, 2, '#d06c3d'); ar(g, cx - 8, by - 11, 16, 1, '#f0a070'); ar(g, cx - 7, by - 9, 14, 1, '#3a1a10');
  }
  function column(g, X, Y, col) {
    var cx = X + 15;
    ar(g, X + 3, Y + 24, 24, 5, 'rgba(6,2,22,.4)');
    ar(g, cx - 10, Y + 22, 20, 8, INK); ar(g, cx - 9, Y + 23, 18, 6, mixc(col, .1)); ar(g, cx - 9, Y + 23, 18, 1, mixc(col, .45));
    ar(g, cx - 8, Y - 18, 16, 42, INK); ar(g, cx - 7, Y - 17, 14, 40, col);
    ar(g, cx - 7, Y - 17, 3, 40, mixc(col, .35)); ar(g, cx - 4, Y - 17, 2, 40, mixc(col, .15)); ar(g, cx + 4, Y - 17, 3, 40, mixc(col, -.28)); ar(g, cx + 2, Y - 17, 2, 40, mixc(col, -.1));
    for (var i = 0; i < 7; i++) px1(g, cx - 5 + (i * 5) % 11, Y - 12 + i * 5, 'rgba(255,255,255,.25)');
    ar(g, cx - 11, Y - 20, 22, 5, INK); ar(g, cx - 10, Y - 19, 20, 3, mixc(col, .2)); ar(g, cx - 10, Y - 19, 20, 1, mixc(col, .5));
  }
  function tank(g, x, y) { /* depósito de agua en tejado */
    ar(g, x + 3, y + 14, 2, 8, INK); ar(g, x + 21, y + 14, 2, 8, INK); ar(g, x + 4, y + 14, 1, 8, '#6b4a30'); ar(g, x + 21, y + 14, 1, 8, '#6b4a30');
    ar(g, x, y, 26, 16, INK); ar(g, x + 1, y + 1, 24, 14, '#7a5539'); ar(g, x + 1, y + 1, 24, 2, '#a97b55'); ar(g, x + 1, y + 1, 3, 14, '#9a6e49'); ar(g, x + 21, y + 1, 4, 14, '#4c3322');
    for (var i = 0; i < 3; i++) ar(g, x + 1, y + 5 + i * 4, 24, 1, '#3d2a1b'); ar(g, x + 3, y - 3, 20, 3, INK); ar(g, x + 4, y - 2, 18, 2, '#5a3d27');
  }
  function acUnit(g, x, y) { ar(g, x, y, 22, 12, INK); ar(g, x + 1, y + 1, 20, 10, '#8c93a6'); ar(g, x + 1, y + 1, 20, 2, '#c7cde0'); ar(g, x + 1, y + 9, 20, 2, '#5d6478'); disc(g, x + 7, y + 6, 3, '#3a3f50'); disc(g, x + 7, y + 6, 1, '#b6bdd1'); for (var i = 0; i < 4; i++) ar(g, x + 13 + i * 2, y + 3, 1, 6, '#5d6478'); }
  function dumpster(g, X, Y, col) {
    ar(g, X + 1, Y + 25, 30, 5, 'rgba(6,2,22,.4)');
    ar(g, X + 1, Y + 10, 28, 17, INK); ar(g, X + 2, Y + 11, 26, 15, col); ar(g, X + 2, Y + 11, 26, 2, mixc(col, .35)); ar(g, X + 2, Y + 24, 26, 2, mixc(col, -.35));
    for (var i = 0; i < 4; i++) ar(g, X + 6 + i * 6, Y + 14, 1, 9, mixc(col, -.25));
    ar(g, X, Y + 6, 30, 6, INK); ar(g, X + 1, Y + 7, 28, 4, mixc(col, -.15)); ar(g, X + 1, Y + 7, 28, 1, mixc(col, .25));
    ar(g, X + 4, Y + 26, 4, 3, INK); ar(g, X + 22, Y + 26, 4, 3, INK);
  }
  function crate(g, X, Y, s) {
    ar(g, X + 3, Y + 23, 24, 4, 'rgba(6,2,22,.38)'); var w = 20 + (s % 3) * 2;
    ar(g, X + 4, Y + 6, w, 20, INK); ar(g, X + 5, Y + 7, w - 2, 18, '#9a6b3a'); ar(g, X + 5, Y + 7, w - 2, 2, '#c8934f');
    for (var i = 0; i < 3; i++) ar(g, X + 5, Y + 11 + i * 5, w - 2, 1, '#5e3f20'); ar(g, X + 5, Y + 7, 2, 18, '#7b532b'); ar(g, X + w + 1, Y + 7, 2, 18, '#5e3f20');
    line(g, X + 6, Y + 8, X + w, Y + 24, '#6b4724', 1);
  }
  function barrel(g, X, Y, col) {
    ar(g, X + 5, Y + 24, 20, 4, 'rgba(6,2,22,.38)');
    ar(g, X + 7, Y + 5, 16, 22, INK); ar(g, X + 8, Y + 6, 14, 20, col); ar(g, X + 8, Y + 6, 3, 20, mixc(col, .3)); ar(g, X + 19, Y + 6, 3, 20, mixc(col, -.3));
    ar(g, X + 8, Y + 11, 14, 1, mixc(col, -.4)); ar(g, X + 8, Y + 20, 14, 1, mixc(col, -.4)); ar(g, X + 8, Y + 6, 14, 2, mixc(col, .45)); ar(g, X + 8, Y + 25, 14, 1, mixc(col, -.5));
  }
  function hydrant(g, X, Y) { ar(g, X + 9, Y + 22, 12, 4, 'rgba(6,2,22,.4)'); ar(g, X + 10, Y + 8, 10, 17, INK); ar(g, X + 11, Y + 9, 8, 15, '#d23a3a'); ar(g, X + 11, Y + 9, 2, 15, '#ff7a6a'); ar(g, X + 17, Y + 9, 2, 15, '#8a1f26'); ar(g, X + 8, Y + 13, 14, 5, INK); ar(g, X + 9, Y + 14, 12, 3, '#d23a3a'); ar(g, X + 9, Y + 14, 12, 1, '#ff7a6a'); ar(g, X + 9, Y + 5, 12, 5, INK); ar(g, X + 10, Y + 6, 10, 3, '#e04a4a'); ar(g, X + 13, Y + 3, 4, 3, INK); ar(g, X + 14, Y + 4, 2, 1, '#ffb0a0'); }
  function trashcan(g, X, Y) { ar(g, X + 7, Y + 22, 16, 4, 'rgba(6,2,22,.4)'); ar(g, X + 8, Y + 8, 14, 17, INK); ar(g, X + 9, Y + 9, 12, 15, '#5f6b7e'); ar(g, X + 9, Y + 9, 3, 15, '#8d9ab0'); ar(g, X + 18, Y + 9, 3, 15, '#3d4757'); for (var i = 0; i < 3; i++) ar(g, X + 12 + i * 3, Y + 12, 1, 10, '#3d4757'); ar(g, X + 6, Y + 5, 18, 5, INK); ar(g, X + 7, Y + 6, 16, 3, '#7c8aa0'); ar(g, X + 7, Y + 6, 16, 1, '#b9c6dc'); }
  function bench(g, X, Y) { ar(g, X + 2, Y + 22, 26, 4, 'rgba(6,2,22,.4)'); ar(g, X + 3, Y + 10, 24, 5, INK); ar(g, X + 4, Y + 11, 22, 3, '#8b5a33'); ar(g, X + 4, Y + 11, 22, 1, '#b98050'); ar(g, X + 3, Y + 16, 24, 5, INK); ar(g, X + 4, Y + 17, 22, 3, '#8b5a33'); ar(g, X + 4, Y + 17, 22, 1, '#b98050'); ar(g, X + 5, Y + 20, 2, 5, INK); ar(g, X + 23, Y + 20, 2, 5, INK); }
  function lamppost(g, X, Y, col) {
    ar(g, X + 8, Y + 22, 14, 5, 'rgba(6,2,22,.4)'); ar(g, X + 12, Y + 18, 6, 9, INK); ar(g, X + 13, Y + 19, 4, 7, '#3a3f55'); ar(g, X + 13, Y + 19, 1, 7, '#6b7390');
    ar(g, X + 13, Y - 28, 4, 48, INK); ar(g, X + 14, Y - 27, 2, 46, '#4b5270'); ar(g, X + 14, Y - 27, 1, 46, '#8a93b5');
    ar(g, X + 6, Y - 34, 18, 8, INK); ar(g, X + 7, Y - 33, 16, 5, '#3a3f55'); ar(g, X + 8, Y - 29, 14, 3, col); ar(g, X + 8, Y - 29, 14, 1, '#fff'); ar(g, X + 8, Y - 33, 14, 1, '#7b83a6');
  }
  function stainedDeco(g, X, Y, kind) { if (kind === 'oil') { g.fillStyle = 'rgba(6,4,18,.35)'; g.beginPath(); g.ellipse(X + 15, Y + 16, 10, 6, .3, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,80,200,.18)'; g.fillRect(X + 9, Y + 14, 7, 1); g.fillStyle = 'rgba(60,200,200,.15)'; g.fillRect(X + 12, Y + 16, 6, 1); } }
  function bags(g, X, Y) { ar(g, X + 5, Y + 23, 20, 4, 'rgba(6,2,22,.38)'); [[7, 12, 12, 13, '#16171f'], [16, 15, 10, 11, '#1f2230']].forEach(function (b) { ar(g, X + b[0] - 1, Y + b[1] - 1, b[2] + 2, b[3] + 2, INK); ar(g, X + b[0], Y + b[1], b[2], b[3], b[4]); ar(g, X + b[0] + 2, Y + b[1] + 1, 3, 4, '#454a63'); ar(g, X + b[0] + 3, Y + b[1] - 3, 4, 3, b[4]); }); }

  /* ---------- tejados y fachadas de los edificios vecinos ---------- */
  var TAGS = ['PB', 'KAY', 'B', 'RUN', 'PLAN B', 'NO LIMIT'];
  function tag(g, x, y, word, col, sz) {
    var im = G.textImg(word, col, '#0a0614'), w = im.width * sz, h = im.height * sz;
    g.save(); g.translate(x, y); g.rotate(-.06); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, w, h);
    g.fillStyle = col; for (var i = 0; i < word.length; i += 2) { var dx = 4 + i * 8 * sz, dl = 3 + (i * 7) % 8; g.fillRect(dx, h - 2, 1, dl); g.fillRect(dx, h - 2 + dl, 1, 1); }
    g.restore();
  }
  function neighbours(g, tiles, th, sd) {
    var rg = G.mulberry(sd * 31 + 7), bx = 0, rows = 2, bw, i;
    var WALLS = ['#3d3052', '#4a3550', '#33405a', '#3a3a52', '#52353f'];
    while (bx < W * TZ) {
      bw = 150 + Math.floor(rg() * 180); if (bx + bw > W * TZ - 60) bw = W * TZ - bx;
      var rx = bx + 3, rw = bw - 6, wallc = WALLS[Math.floor(rg() * WALLS.length)], rh = 36;
      /* tejado */
      ar(g, rx, 0, rw, rh, INK); ar(g, rx + 1, 0, rw - 2, rh - 1, '#2b2740');
      for (i = 0; i < rw * rh / 28; i++) px1(g, rx + 2 + Math.floor(rg() * (rw - 4)), Math.floor(rg() * (rh - 2)), rg() > .5 ? '#352f4d' : '#231f36');
      ar(g, rx + 1, 0, rw - 2, 2, '#3d3757'); ar(g, rx + 1, rh - 4, rw - 2, 3, '#4b4468'); ar(g, rx + 1, rh - 4, rw - 2, 1, '#6f6798');
      /* elementos de azotea */
      var n = 1 + Math.floor(rg() * 3), cur = rx + 10;
      for (i = 0; i < n && cur < rx + rw - 40; i++) {
        var t = rg();
        if (t < .4) { acUnit(g, cur, 8 + Math.floor(rg() * 8)); cur += 34; }
        else if (t < .65 && rw > 190) { tank(g, cur, 4); cur += 38; }
        else if (t < .85) { ar(g, cur, 10, 8, 12, INK); ar(g, cur + 1, 11, 6, 10, '#7d8498'); ar(g, cur + 1, 11, 2, 10, '#b4bbd1'); ar(g, cur - 1, 8, 10, 3, INK); ar(g, cur, 9, 8, 1, '#aeb6cc'); cur += 20; }
        else { ar(g, cur, 2, 2, 22, INK); ar(g, cur + 1, 3, 1, 20, '#7b83a6'); line(g, cur - 5, 8, cur + 7, 8, '#7b83a6', 1); line(g, cur - 3, 13, cur + 5, 13, '#7b83a6', 1); px1(g, cur + 1, 2, '#ff3b3b'); cur += 22; }
      }
      /* fachada (cara sur) */
      var fy = rh, fh = TZ * rows - rh;
      ar(g, rx, fy, rw, fh, INK); ar(g, rx + 1, fy, rw - 2, fh - 1, wallc);
      for (i = 0; i < rw * fh / 14; i++) px1(g, rx + 2 + Math.floor(rg() * (rw - 4)), fy + 1 + Math.floor(rg() * (fh - 3)), rg() > .5 ? mixc(wallc, .1) : mixc(wallc, -.18));
      for (var by = fy + 3; by < fy + fh - 2; by += 4) ar(g, rx + 1, by, rw - 2, 1, mixc(wallc, -.22));
      ar(g, rx + 1, fy, rw - 2, 2, mixc(wallc, .3));
      /* ventanas */
      for (var wx = rx + 10; wx < rx + rw - 18; wx += 24) {
        var lit = rg() < .42, wc = lit ? ['#ffd88a', '#9fe3ff', '#ff9bd0'][Math.floor(rg() * 3)] : '#141226';
        ar(g, wx - 1, fy + 5, 14, 14, INK); ar(g, wx, fy + 6, 12, 12, wc);
        if (lit) { ar(g, wx, fy + 6, 12, 3, mixc(wc, .35)); ar(g, wx + 5, fy + 6, 1, 12, INK); ar(g, wx, fy + 12, 12, 1, INK); if (rg() > .5) ar(g, wx + 7, fy + 9, 4, 6, 'rgba(10,6,30,.55)'); }
        else { ar(g, wx, fy + 6, 12, 2, '#262248'); for (i = 0; i < 4; i++) px1(g, wx + 2 + i * 2, fy + 12 - i, 'rgba(255,255,255,.12)'); }
        ar(g, wx - 2, fy + 19, 16, 2, INK); ar(g, wx - 1, fy + 19, 14, 1, mixc(wallc, .25));
        if (rg() < .12) { ar(g, wx + 1, fy + 20, 10, 4, INK); ar(g, wx + 2, fy + 21, 8, 2, '#8c93a6'); }
        if (lit) { var gr = g.createRadialGradient(wx + 6, fy + 12, 1, wx + 6, fy + 12, 18); gr.addColorStop(0, 'rgba(255,220,150,.20)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = gr; g.fillRect(wx - 12, fy - 6, 36, 36); }
      }
      /* grafiti */
      if (rg() < .85 && rw > 170) {
        var wd = TAGS[Math.floor(rg() * TAGS.length)], cols = ['#ff4fa3', '#38e8ff', '#ffcf33', '#7dff6a'], cl = cols[Math.floor(rg() * cols.length)];
        tag(g, rx + 8 + Math.floor(rg() * (rw - 80)), fy + fh - 17, wd, cl, 1);
      }
      /* sombra del suelo */
      ar(g, rx, fy + fh - 1, rw, 1, INK);
      bx += bw;
    }
    /* callejón entre tejados y edificio principal */
    for (i = 0; i < 6; i++) ar(g, 0, TZ * rows - i * 2, W * TZ, 2, 'rgba(6,2,22,' + (.04 + i * .02) + ')');
  }

  /* ---------- principal ---------- */
  G.decorate = function (g, tiles, themeId, th, sd, depthPlants) {
    var rg = G.mulberry(sd * 13 + 5), x, y, i, X, Y, ch;
    neighbours(g, tiles, th, sd);

    /* alfombras y suelos temáticos */
    function rug(x0, y0, x1, y1, base, trim, inner) {
      var X0 = x0 * TZ + 5, Y0 = y0 * TZ + 5, w = (x1 - x0 + 1) * TZ - 10, h = (y1 - y0 + 1) * TZ - 10;
      ar(g, X0, Y0, w, h, INK); ar(g, X0 + 1, Y0 + 1, w - 2, h - 2, trim); ar(g, X0 + 3, Y0 + 3, w - 6, h - 6, base); ar(g, X0 + 5, Y0 + 5, w - 10, h - 10, mixc(base, -.12));
      ar(g, X0 + 8, Y0 + 8, w - 16, h - 16, inner); ar(g, X0 + 9, Y0 + 9, w - 18, h - 18, mixc(base, .06));
      for (var ix = X0 + 14; ix < X0 + w - 14; ix += 12) for (var iy = Y0 + 14; iy < Y0 + h - 14; iy += 12) { px1(g, ix, iy - 2, trim); ar(g, ix - 1, iy - 1, 3, 1, trim); ar(g, ix - 2, iy, 5, 1, trim); ar(g, ix - 1, iy + 1, 3, 1, trim); px1(g, ix, iy + 2, trim); }
      ar(g, X0, Y0, w, 1, 'rgba(255,255,255,.12)');
    }
    if (themeId === 'joy') {
      var ix0 = 10 * TZ + 8, iy0 = 9 * TZ + 12, ix1 = 30 * TZ - 8, iy1 = 15 * TZ - 8;
      [[ix0, iy0, ix1 - ix0, 3], [ix0, iy1 - 3, ix1 - ix0, 3], [ix0, iy0, 3, iy1 - iy0], [ix1 - 3, iy0, 3, iy1 - iy0]].forEach(function (r) { ar(g, r[0], r[1], r[2], r[3], '#9a7430'); });
      ar(g, ix0, iy0, ix1 - ix0, 1, '#ffe08a'); ar(g, ix0, iy1 - 3, ix1 - ix0, 1, '#ffe08a'); ar(g, ix0, iy0, 1, iy1 - iy0, '#ffe08a'); ar(g, ix1 - 3, iy0, 1, iy1 - iy0, '#ffe08a');
      ar(g, ix0, iy0 + 2, ix1 - ix0, 1, '#e0b040'); ar(g, ix0, iy1 - 1, ix1 - ix0, 1, '#7a5218'); ar(g, ix0 + 2, iy0, 1, iy1 - iy0, '#e0b040'); ar(g, ix1 - 1, iy0, 1, iy1 - iy0, '#7a5218');
      [[ix0, iy0], [ix1 - 7, iy0], [ix0, iy1 - 7], [ix1 - 7, iy1 - 7]].forEach(function (p) { ar(g, p[0], p[1], 7, 7, '#c9973a'); ar(g, p[0] + 1, p[1] + 1, 5, 5, '#ffe08a'); ar(g, p[0] + 2, p[1] + 2, 3, 3, '#9a7430'); });
    }
    if (themeId === 'cas') {
      rug(19, 4, 20, 14, '#5a0f2b', '#ffcf33', '#3a0a1c');
      for (x = 4; x <= 35; x++) for (y = 4; y <= 14; y++) if (tiles[y][x] === '.' && tiles[y - 1][x] === '#' && x % 2 === 0) { ar(g, x * TZ + 2, y * TZ + 1, TZ - 4, 2, '#ffcf33'); ar(g, x * TZ + 2, y * TZ + 3, TZ - 4, 1, 'rgba(0,0,0,.35)'); }
    }
    if (themeId === 'ban') {
      rug(19, 10, 20, 14, '#1d4e5c', '#59f0c4', '#143842');
      for (x = 7; x <= 32; x++) { y = 14; if (tiles[y][x] === '.') { ar(g, x * TZ, y * TZ + 26, TZ, 4, (x % 2) ? 'rgba(20,40,60,.5)' : 'rgba(255,255,255,.2)'); } }
    }

    /* cuadros, relojes y carteles en la cara frontal de las paredes interiores */
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
      if (themeId === 'joy' || tiles[y][x] !== '#' || tiles[y + 1][x] !== '.' || hash(x, y, sd + 99) < .55) continue;
      if (tiles[y][x - 1] !== '#' || tiles[y][x + 1] !== '#') continue;
      X = x * TZ; Y = y * TZ + 18;
      var k = Math.floor(hash(x, y, sd + 3) * 3);
      if (themeId === 'joy') {
        if (k === 0) { ar(g, X + 6, Y - 1, 18, 11, INK); ar(g, X + 7, Y, 16, 9, '#d9c7e6'); ar(g, X + 7, Y, 16, 1, '#fff'); for (i = 0; i < 6; i++) px1(g, X + 9 + i * 2, Y + 7 - i, '#fff'); }
        else if (k === 1) { ar(g, X + 8, Y - 1, 14, 11, INK); ar(g, X + 9, Y, 12, 9, '#1a1030'); ar(g, X + 13, Y + 3, 4, 4, '#ff4fa3'); ar(g, X + 14, Y + 2, 2, 1, '#ffd0e8'); px1(g, X + 15, Y + 3, '#fff'); }
        else { ar(g, X + 7, Y - 1, 16, 11, INK); ar(g, X + 8, Y, 14, 9, '#ffe6bd'); ar(g, X + 8, Y, 14, 2, '#ff4fa3'); ar(g, X + 10, Y + 4, 10, 1, '#5a4a6a'); ar(g, X + 10, Y + 6, 7, 1, '#5a4a6a'); }
      } else if (themeId === 'cas') {
        ar(g, X + 5, Y - 1, 20, 11, INK); ar(g, X + 6, Y, 18, 9, '#ffcf33'); ar(g, X + 8, Y + 2, 14, 5, k === 0 ? '#2a0f3a' : k === 1 ? '#0f3a2a' : '#3a0f1a');
        px1(g, X + 12, Y + 4, '#ff4fa3'); px1(g, X + 15, Y + 3, '#38e8ff'); px1(g, X + 18, Y + 5, '#ffcf33'); ar(g, X + 6, Y, 18, 1, '#fff2a0');
        ar(g, X + 3, Y + 9, 24, 2, '#ff4fa3'); ar(g, X + 3, Y + 9, 24, 1, '#ffd0e8');
      } else {
        if (k === 0) { disc(g, X + 15, Y + 4, 6, INK); disc(g, X + 15, Y + 4, 5, '#e9eef7'); ar(g, X + 15, Y, 1, 5, INK); ar(g, X + 15, Y + 4, 3, 1, INK); }
        else if (k === 1) { ar(g, X + 7, Y - 1, 16, 11, INK); ar(g, X + 8, Y, 14, 9, '#243a57'); ar(g, X + 8, Y + 3, 14, 1, '#e9eef7'); ar(g, X + 8, Y + 6, 14, 1, '#ffd23f'); px1(g, X + 10, Y + 1, '#fff'); px1(g, X + 12, Y + 1, '#fff'); }
        else { ar(g, X + 8, Y - 1, 14, 11, INK); ar(g, X + 9, Y, 12, 9, '#e7edf7'); ar(g, X + 10, Y + 2, 8, 1, '#59f0c4'); ar(g, X + 10, Y + 4, 6, 1, '#6a7a90'); ar(g, X + 10, Y + 6, 7, 1, '#6a7a90'); }
      }
    }

    var door = -1; for (x = 0; x < W; x++) if (tiles[15][x] === 'o') { door = x; break; }
    if (themeId === 'joy') {
      var GOLDC = '#d4a037', GLC = '#ffe08a', GDC = '#7a5218';
      for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
        X = x * TZ; Y = y * TZ;
        if (tiles[y][x] === '#' && (tiles[y + 1][x] === '.' || tiles[y + 1][x] === 'o') ) {
          ar(g, X, Y + 14, TZ, 2, GOLDC); ar(g, X, Y + 14, TZ, 1, GLC); ar(g, X, Y + 16, TZ, 1, '#0c1c22');
          ar(g, X, Y + 17, TZ, 13, INK); ar(g, X, Y + 18, TZ, 11, '#143640'); ar(g, X, Y + 18, TZ, 2, GOLDC); ar(g, X, Y + 18, TZ, 1, GLC);
          ar(g, X + 3, Y + 21, TZ - 6, 5, '#1d4e5a'); ar(g, X + 3, Y + 21, TZ - 6, 1, '#2f7480'); ar(g, X + 3, Y + 25, TZ - 6, 1, '#0f2a31'); ar(g, X + 3, Y + 21, 1, 5, '#2f7480'); ar(g, X + TZ - 4, Y + 21, 1, 5, '#0f2a31');
          ar(g, X + 2, Y + 20, TZ - 4, 1, '#9a7430'); ar(g, X + 2, Y + 26, TZ - 4, 1, '#9a7430');
          ar(g, X, Y + 27, TZ, 3, '#0c1c22'); ar(g, X, Y + 27, TZ, 1, '#b8862e'); ar(g, X, Y + 29, TZ, 1, INK);
          if (tiles[y][x - 1] !== '#') ar(g, X, Y + 14, 1, 16, INK);
          var m6 = x % 6;
          if (tiles[y][x - 1] === '#' && tiles[y][x + 1] === '#') {
            if (m6 === 0) { ar(g, X + 3, Y + 18, 24, 11, INK); ar(g, X + 4, Y + 19, 22, 9, GOLDC); ar(g, X + 4, Y + 19, 22, 1, GLC); ar(g, X + 6, Y + 21, 18, 6, '#0f2a31'); ar(g, X + 7, Y + 22, 16, 4, '#143640'); var dx0 = X + 15, dy0 = Y + 24; ar(g, dx0 - 4, dy0 - 1, 8, 1, '#d8f8ff'); ar(g, dx0 - 3, dy0 - 2, 6, 1, '#8fe8ff'); ar(g, dx0 - 3, dy0, 6, 1, '#8fe8ff'); ar(g, dx0 - 2, dy0 + 1, 4, 1, '#4fb8d8'); px1(g, dx0, dy0 + 2, '#4fb8d8'); px1(g, dx0 - 2, dy0 - 2, '#fff'); }
            else if (G.isJoySconce(tiles,x,y)) { var gl = g.createRadialGradient(X + 15, Y + 22, 1, X + 15, Y + 24, 20); gl.addColorStop(0, 'rgba(255,214,130,.55)'); gl.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = gl; g.fillRect(X - 6, Y + 6, 42, 40); if (!(G.drawProp && G.drawProp(g, 'sconce', X + 15, Y + 29))) { ar(g, X + 11, Y + 19, 8, 9, INK); ar(g, X + 12, Y + 20, 6, 7, GOLDC); ar(g, X + 13, Y + 21, 4, 4, '#fff2c0'); ar(g, X + 13, Y + 21, 4, 1, '#ffffff'); ar(g, X + 12, Y + 20, 6, 1, GLC); ar(g, X + 14, Y + 27, 2, 1, GDC); } }
          }
        }
      }
      /* escaparates iluminados (tiles w) */
      for (x = 0; x < W; x++) {
        if (tiles[15][x] !== 'w') continue; X = x * TZ; Y = 15 * TZ;
        ar(g, X, Y, TZ, TZ, INK); ar(g, X, Y + 1, TZ, 28, '#0c1c22');
        ar(g, X, Y + 2, TZ, 2, GOLDC); ar(g, X, Y + 2, TZ, 1, GLC);
        ar(g, X + 2, Y + 5, TZ - 4, 19, '#20120c');
        for (j = 0; j < 8; j++) ar(g, X + 2, Y + 5 + j, TZ - 4, 1, 'rgba(255,190,100,' + (.38 - j * .045).toFixed(3) + ')');
        ar(g, X + 2, Y + 5, TZ - 4, 1, 'rgba(255,240,200,.7)');
        ar(g, X + 2, Y + 19, TZ - 4, 5, '#8c1d3a'); ar(g, X + 2, Y + 19, TZ - 4, 1, '#d4506f'); ar(g, X + 2, Y + 23, TZ - 4, 1, '#5a0f26');
        var kind = (x * 7) % 4;
        if (kind === 0) { ar(g, X + 12, Y + 14, 6, 5, '#a02a48'); ar(g, X + 13, Y + 10, 4, 5, '#a02a48'); for (i = -4; i <= 4; i++) px1(g, X + 15 + i, Y + 12 + Math.round(i * i / 8), i % 2 ? GLC : GOLDC); ar(g, X + 14, Y + 15, 2, 2, '#8fe8ff'); }
        else if (kind === 1) { ar(g, X + 8, Y + 16, 4, 3, GOLDC); ar(g, X + 9, Y + 17, 2, 1, '#20120c'); ar(g, X + 9, Y + 13, 2, 3, '#8fe8ff'); ar(g, X + 19, Y + 16, 4, 3, GOLDC); ar(g, X + 20, Y + 17, 2, 1, '#20120c'); ar(g, X + 20, Y + 13, 2, 3, '#ff9ad0'); }
        else if (kind === 2) { ar(g, X + 9, Y + 9, 3, 10, '#2a1a10'); disc(g, X + 10, Y + 14, 4, GOLDC); disc(g, X + 10, Y + 14, 2, '#fff4d0'); ar(g, X + 19, Y + 9, 3, 10, '#2a1a10'); disc(g, X + 20, Y + 14, 4, GOLDC); disc(g, X + 20, Y + 14, 2, '#fff4d0'); }
        else { ar(g, X + 8, Y + 14, 14, 5, '#e8d8b8'); ar(g, X + 8, Y + 14, 14, 1, '#fff'); ar(g, X + 14, Y + 14, 2, 5, '#c43a5a'); ar(g, X + 10, Y + 11, 10, 3, '#c43a5a'); px1(g, X + 15, Y + 10, '#ffe08a'); }
        for (i = 0; i < 8; i++) { px1(g, X + 4 + i, Y + 22 - i, 'rgba(255,255,255,.30)'); px1(g, X + 5 + i, Y + 22 - i, 'rgba(255,255,255,.14)'); }
        ar(g, X, Y + 2, 1, 26, GOLDC); ar(g, X + TZ - 1, Y + 2, 1, 26, GDC);
        ar(g, X, Y + 25, TZ, 5, '#0c1c22'); ar(g, X, Y + 25, TZ, 1, '#b8862e'); ar(g, X, Y + 29, TZ, 1, INK);
        var wg = g.createLinearGradient(0, Y + 30, 0, Y + 60); wg.addColorStop(0, 'rgba(255,190,100,.18)'); wg.addColorStop(1, 'rgba(255,190,100,0)'); g.fillStyle = wg; g.fillRect(X, Y + 30, TZ, 30);
      }
      /* bolardos de acera */
      [4, 11, 17, 24, 28, 35].forEach(function (bx) { if (Math.abs(bx - door) < 3) return; var bX = bx * TZ + 11, bY = 17 * TZ + 8; ar(g, bX - 2, bY + 18, 14, 4, 'rgba(6,2,22,.4)'); ar(g, bX, bY, 8, 20, INK); ar(g, bX + 1, bY + 1, 6, 18, '#1b1b26'); ar(g, bX + 1, bY + 1, 2, 18, '#3a3a50'); ar(g, bX + 5, bY + 1, 2, 18, '#0a0a12'); ar(g, bX + 1, bY + 4, 6, 3, GOLDC); ar(g, bX + 1, bY + 4, 6, 1, GLC); ar(g, bX + 1, bY + 1, 6, 2, '#4a4a64'); });
    }
    /* objetos sólidos decorativos (tiles p, k) */
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      ch = tiles[y][x]; X = x * TZ; Y = y * TZ;
      if (ch === 'p') {
        if (themeId === 'joy' && G.propReady && G.propReady()) { if (!depthPlants) G.drawPalmProp(g, x, y); }
        else plant(g, X, Y, themeId === 'cas' ? 'palm' : themeId === 'joy' ? 'palmgold' : 'bush');
      }
      else if (ch === 'k') column(g, X, Y, themeId === 'ban' ? '#c8d4e2' : '#e0d2c4');
    }

    /* acera: farolas, bocas de incendio, papeleras, bancos */
    var taken = {}; for (x = 0; x < W; x++) taken[x] = 0;
    for (x = door - 2; x <= door + 3; x++) taken[x] = 1;
    var tgt = null; (G.TARGETS || []).forEach(function (t) { if (t.theme === themeId) tgt = t; });
    var mp = tgt ? tgt.map : { lamps: [], signs: [], car: null };
    var pick = function (lo, hi) { for (var tries = 0; tries < 30; tries++) { var px = lo + Math.floor(rg() * (hi - lo + 1)); if (!taken[px] && !taken[px - 1] && !taken[px + 1]) { taken[px] = 1; return px; } } return -1; };
    var lx = []; mp.lamps.forEach(function (l) { if (l[1] >= 16) lx.push(l[0]); });
    lx.forEach(function (px) { if (!taken[px]) { taken[px] = 1; lamppost(g, px * TZ, 16 * TZ + 3, '#ffe3a8'); } });
    var hx = pick(1, W - 2); if (hx >= 0) hydrant(g, hx * TZ, 16 * TZ + 6);
    var tx = pick(1, W - 2); if (tx >= 0) trashcan(g, tx * TZ, 16 * TZ + 4);
    var bxx = pick(1, W - 3); if (bxx >= 0) bench(g, bxx * TZ, 16 * TZ + 4);
    var t2 = pick(1, W - 2); if (t2 >= 0) bags(g, t2 * TZ, 16 * TZ + 8);

    /* calle: paso de peatones, líneas, flechas, manchas */
    var cw = 5 + Math.floor(rg() * 3) * 6; if (Math.abs(cw - door) < 4) cw += 8; cw = Math.min(cw, W - 4);
    for (i = 0; i < 4; i++) for (y = 18 * TZ + 4; y < 22 * TZ - 4; y += 11) ar(g, (cw + i) * TZ + 6, y, TZ - 12, 6, 'rgba(236,232,255,.78)');
    for (x = 0; x < W; x++) { if (hash(x, 1, sd) > .8) stainedDeco(g, x * TZ, (20 + (x % 2)) * TZ, 'oil'); }
    /* coches aparcados en el carril de abajo */
    var parked = [[8 + Math.floor(rg() * 4), '#3b3f66'], [27 + Math.floor(rg() * 4), '#6a3340']];
    parked.forEach(function (pk) {
      if (Math.abs(pk[0] - cw) < 5 || Math.abs(pk[0] - door) < 6) return;
      var cx = pk[0] * TZ + 30, cy = 20 * TZ + 24;
      ar(g, cx - 31, cy - 12, 64, 30, 'rgba(6,2,22,.4)');
      ar(g, cx - 28, cy - 13, 56, 27, INK); ar(g, cx - 27, cy - 12, 54, 25, pk[1]); ar(g, cx - 27, cy - 12, 54, 3, mixc(pk[1], .35)); ar(g, cx - 27, cy + 9, 54, 3, mixc(pk[1], -.35));
      ar(g, cx - 12, cy - 11, 22, 22, INK); ar(g, cx - 11, cy - 10, 20, 20, '#17203a'); ar(g, cx - 11, cy - 10, 20, 2, '#4a6ab0'); for (i = 0; i < 7; i++) px1(g, cx - 8 + i, cy - 2 - i + 6, 'rgba(255,255,255,.3)');
      ar(g, cx + 24, cy - 9, 3, 5, '#fff2b0'); ar(g, cx + 24, cy + 4, 3, 5, '#fff2b0'); ar(g, cx - 27, cy - 9, 3, 5, '#ff3b3b'); ar(g, cx - 27, cy + 4, 3, 5, '#ff3b3b');
      [[-20, -16], [10, -16], [-20, 10], [10, 10]].forEach(function (w) { ar(g, cx + w[0], cy + w[1], 12, 5, INK); });
    });

    /* laterales: vallas, cajas, contenedores, barriles */
    var cars = mp.car ? [mp.car] : [];
    function nearWall(xx, yy) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var t = tiles[yy + dy] && tiles[yy + dy][xx + dx]; if (t && t !== ',' && t !== '=') return true; } return false; }
    for (y = 2; y < 16; y++) for (x = 0; x < W; x++) {
      if (tiles[y][x] !== ',' || !nearWall(x, y)) continue;
      var r = hash(x, y, sd + 41); X = x * TZ; Y = y * TZ;
      var blocked = false; cars.forEach(function (c2) { if (Math.abs(c2[0] - x) <= 3 && Math.abs(c2[1] - y) <= 3) blocked = true; });
      if (blocked) continue;
      var doorNear = false; for (var dx = -3; dx <= 3; dx++) for (var dy = -2; dy <= 2; dy++) { var tt = tiles[y + dy] && tiles[y + dy][x + dx]; if (tt === '+') doorNear = true; }
      if (doorNear) continue;
      if (r < .09) crate(g, X, Y, Math.floor(r * 1000)); else if (r < .15) barrel(g, X, Y, r < .12 ? '#2f6e8a' : '#8a3a2f'); else if (r < .19) dumpster(g, X, Y, r < .17 ? '#2f6b4d' : '#3a4a8a'); else if (r < .24) bags(g, X, Y);
    }
    /* vallas metálicas al fondo del callejón (y=2) */
    for (x = 0; x < W; x++) { if (tiles[2][x] !== ',') continue; X = x * TZ; Y = 2 * TZ; if (hash(x, 9, sd) < .3) continue; ar(g, X, Y + 8, TZ, 1, '#6b7390'); ar(g, X, Y + 16, TZ, 1, '#6b7390'); ar(g, X, Y + 24, TZ, 1, '#4a5170'); if (x % 3 === 0) { ar(g, X, Y + 4, 3, 24, INK); ar(g, X + 1, Y + 5, 1, 22, '#9aa3c4'); } for (i = 0; i < 6; i++) line(g, X + i * 5, Y + 8, X + i * 5 + 5, Y + 24, 'rgba(120,130,170,.22)', 1); }
    if (mp.signs && mp.signs.length) G.decorateSigns(g, mp.signs, th);
  };

  /* placa del rótulo: se pinta en la capa estática, el neón se anima en drawPost */
  G.decorateSigns = function (g, signs, th) {
    signs.forEach(function (sg) {
      var im = G.textImg(sg.text, '#fff'), w = im.width * 2 + 22, h = 28, X = Math.round(sg.x * TZ - w / 2), Y = Math.round(sg.y * TZ - h / 2);
      ar(g, X - 2, Y + h, w + 4, 6, 'rgba(6,2,22,.4)');
      ar(g, X, Y, w, h, INK); ar(g, X + 1, Y + 1, w - 2, h - 2, '#17122c'); ar(g, X + 1, Y + 1, w - 2, 2, '#2c2552'); ar(g, X + 1, Y + h - 3, w - 2, 2, '#0a0716');
      ar(g, X + 3, Y + 3, w - 6, h - 6, INK); ar(g, X + 4, Y + 4, w - 8, h - 8, '#100c20');
      ar(g, X + 2, Y - 5, 2, 6, INK); ar(g, X + w - 4, Y - 5, 2, 6, INK); ar(g, X + 3, Y - 5, 1, 6, '#7b83a6'); ar(g, X + w - 3, Y - 5, 1, 6, '#7b83a6');
      for (var i = 0; i < 4; i++) { var bx = X + 6 + i * Math.floor((w - 14) / 3); ar(g, bx - 1, Y - 3, 4, 3, INK); ar(g, bx, Y - 2, 2, 2, '#fff2b0'); }
      for (i = 0; i < 4; i++) { bx = X + 6 + i * Math.floor((w - 14) / 3); ar(g, bx - 1, Y + h, 4, 3, INK); ar(g, bx, Y + h, 2, 2, '#fff2b0'); }
      sg._plate = [X, Y, w, h];
    });
  };
})();
