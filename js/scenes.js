/* PLAN B - escenas ilustradas: portada (calle de noche con KAY) y cartel de la guarida */
(function () {
  var G = globalThis.G, TAU = Math.PI * 2, INK = '#0a0614';
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ar(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function px(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function mix(a, b, t) { var A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), r = [16, 8, 0].map(function (s) { return Math.round((A >> s & 255) * (1 - t) + (B >> s & 255) * t); }); return 'rgb(' + r.join(',') + ')'; }
  var BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  /* degradado en bandas con tramado ordenado */
  function dither(g, x, y0, w, y1, stops) {
    var n = stops.length - 1, band = 5;
    for (var y = y0; y < y1; y++) {
      var t = (y - y0) / Math.max(1, y1 - y0 - 1) * n, i = Math.min(n - 1, Math.floor(t)), f = t - i;
      for (var xx = 0; xx < w; xx++) {
        var q = Math.floor(f * band + (BAYER[y & 3][xx & 3] / 16)) / band;
        g.fillStyle = mix(stops[i], stops[i + 1], Math.min(1, q)); g.fillRect(x + xx, y, 1, 1);
      }
    }
  }
  var rngS = G.mulberry(20240);

  /* ================== PORTADA ================== */
  var TW = 256, TH = 120, title = G.title = { ready: false };
  function building(g, x, w, top, base, col, win, lit, seed, kind) {
    var r = G.mulberry(seed);
    ar(g, x, top, w, base - top, col); ar(g, x, top, w, 1, mix(col, '#ffffff', .18)); ar(g, x + w - 1, top, 1, base - top, mix(col, '#000000', .35));
    if (kind === 'step') { ar(g, x + 2, top - 3, w - 6, 3, col); ar(g, x + 2, top - 3, w - 6, 1, mix(col, '#ffffff', .15)); }
    if (kind === 'ant') { ar(g, x + (w >> 1), top - 9, 1, 9, col); px(g, x + (w >> 1), top - 10, '#ff3b3b'); title.blink.push([x + (w >> 1), top - 10]); }
    for (var yy = top + 3; yy < base - 4; yy += 4) for (var xx = x + 2; xx < x + w - 3; xx += 3) {
      if (r() < lit) { var wc = win[Math.floor(r() * win.length)]; ar(g, xx, yy, 2, 2, wc); }
    }
  }
  function drawBackground() {
    var c = mk(TW, TH), g = c.getContext('2d'); g.imageSmoothingEnabled = false; title.blink = []; title.windows = [];
    dither(g, 0, 0, TW, 78, ['#080518', '#150a35', '#34104f', '#7a1f68', '#d8407f']);
    /* estrellas */
    for (var i = 0; i < 46; i++) { var sx = Math.floor(rngS() * TW), sy = Math.floor(rngS() * 40); px(g, sx, sy, rngS() > .7 ? '#ffffff' : '#9d8fe0'); }
    /* luna */
    var mx = 205, my = 24; g.fillStyle = 'rgba(255,220,240,.10)'; g.beginPath(); g.arc(mx, my, 20, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,220,240,.12)'; g.beginPath(); g.arc(mx, my, 15, 0, TAU); g.fill();
    for (var yy = -9; yy <= 9; yy++) { var w = Math.floor(Math.sqrt(81 - yy * yy)); ar(g, mx - w, my + yy, w * 2 + 1, 1, '#ffe9f4'); }
    for (yy = -9; yy <= 9; yy++) { w = Math.floor(Math.sqrt(81 - yy * yy)); ar(g, mx + w - 3, my + yy, 3, 1, '#e8c3dc'); } /* sombra lunar */
    px(g, mx - 3, my - 2, '#d8a6c8'); ar(g, mx - 5, my + 2, 2, 2, '#d8a6c8'); px(g, mx + 1, my - 5, '#d8a6c8');
    /* horizonte lejano */
    var x = -4; while (x < TW) { var bw = 10 + Math.floor(rngS() * 14), bh = 14 + Math.floor(rngS() * 26); building(g, x, bw, 78 - bh, 78, '#2a1250', ['#6a4aa8', '#8a5ac0'], .10, Math.floor(rngS() * 9999), ''); x += bw + Math.floor(rngS() * 3); }
    dither(g, 0, 60, TW, 80, ['#2a1250', '#2a1250']); /* base */
    /* bruma */
    for (i = 0; i < 18; i++) { g.fillStyle = 'rgba(255,90,170,' + (0.012 + i * .0035) + ')'; g.fillRect(0, 56 + i, TW, 1); }
    /* medio */
    x = -6; while (x < TW) { bw = 14 + Math.floor(rngS() * 20); bh = 30 + Math.floor(rngS() * 34); building(g, x, bw, 86 - bh, 86, '#1b0d3a', ['#ffd88a', '#9fe3ff', '#ff9bd0', '#ffd88a'], .34, Math.floor(rngS() * 9999), rngS() < .3 ? 'ant' : rngS() < .5 ? 'step' : ''); x += bw + 1 + Math.floor(rngS() * 3); }
    title.bg1 = c;
    /* primer plano: edificios laterales + calle */
    var f = mk(TW, TH), h = f.getContext('2d'); h.imageSmoothingEnabled = false;
    building(h, -2, 54, 20, 92, '#120a2a', ['#ffd88a', '#ff9bd0', '#9fe3ff'], .30, 71, 'step');
    building(h, 198, 62, 14, 92, '#120a2a', ['#ffd88a', '#9fe3ff', '#ff9bd0'], .34, 33, '');
    /* ladrillo en edificios laterales */
    for (var by = 22; by < 90; by += 3) { ar(h, 0, by, 52, 1, 'rgba(255,255,255,.035)'); ar(h, 200, by, 60, 1, 'rgba(255,255,255,.035)'); }
    /* cornisas */
    ar(h, -2, 20, 56, 2, '#2a1850'); ar(h, 198, 14, 62, 2, '#2a1850'); ar(h, -2, 92, 56, 2, '#0a0618'); ar(h, 198, 92, 62, 2, '#0a0618');
    /* acera */
    ar(h, 0, 88, TW, 14, '#4a4670'); ar(h, 0, 88, TW, 1, '#8a86b8'); ar(h, 0, 89, TW, 1, '#615c8e');
    for (x = 0; x < TW; x += 18) { ar(h, x, 90, 1, 12, '#3a365c'); }
    for (i = 0; i < 90; i++) px(h, Math.floor(rngS() * TW), 90 + Math.floor(rngS() * 11), rngS() > .5 ? '#5a5684' : '#3c3860');
    ar(h, 0, 100, TW, 3, '#8a86b8'); ar(h, 0, 102, TW, 1, '#2a2648');
    /* calzada mojada */
    dither(h, 0, 103, TW, TH, ['#1c1a34', '#0f0d22']);
    for (x = 0; x < TW; x += 26) ar(h, x, 111, 14, 1, '#d6b937');
    for (i = 0; i < 70; i++) px(h, Math.floor(rngS() * TW), 104 + Math.floor(rngS() * 16), rngS() > .5 ? '#2a2850' : '#15132a');
    /* alcantarilla */
    ar(h, 40, 108, 14, 6, '#0a0818'); for (i = 0; i < 6; i++) ar(h, 41 + i * 2, 109, 1, 4, '#3a3868');
    /* furgoneta */
    var vx = 196, vy = 90; ar(h, vx + 1, vy + 20, 50, 4, 'rgba(0,0,0,.4)');
    ar(h, vx, vy, 50, 20, INK); ar(h, vx + 1, vy + 1, 48, 17, '#2b2f55'); ar(h, vx + 1, vy + 1, 48, 3, '#4a5190'); ar(h, vx + 1, vy + 15, 48, 3, '#1a1d38');
    ar(h, vx + 33, vy + 3, 13, 9, INK); ar(h, vx + 34, vy + 4, 11, 7, '#8fc6e8'); ar(h, vx + 34, vy + 4, 11, 2, '#c8ecff'); for (i = 0; i < 4; i++) px(h, vx + 36 + i, vy + 9 - i, '#ffffff');
    ar(h, vx + 4, vy + 6, 24, 6, '#ff4fa3'); ar(h, vx + 4, vy + 6, 24, 1, '#ffa0d0');
    var pb = G.textImg('PLAN B', '#14102b'); h.drawImage(pb, vx + 5, vy + 6, pb.width * .5 | 0 || 1, 6);
    ar(h, vx + 6, vy + 17, 10, 6, INK); ar(h, vx + 7, vy + 18, 8, 4, '#1a1a24'); ar(h, vx + 34, vy + 17, 10, 6, INK); ar(h, vx + 35, vy + 18, 8, 4, '#1a1a24');
    ar(h, vx + 48, vy + 12, 2, 3, '#fff2b0'); ar(h, vx, vy + 12, 2, 3, '#ff3b3b');
    /* farola */
    var lx = 96; ar(h, lx, 54, 2, 38, INK); ar(h, lx, 54, 1, 38, '#5a5f88'); ar(h, lx - 7, 52, 10, 3, INK); ar(h, lx - 6, 53, 8, 1, '#ffe9b0'); ar(h, lx - 10, 54, 4, 2, '#ffe9b0'); ar(h, lx - 1, 90, 4, 3, INK);
    title.fg = f;
    /* carteles de neón (sprites) */
    title.signs = [
      { img: G.textImg('BAR', '#ff4fa3'), x: 8, y: 36, col: '#ff4fa3', ph: 0 },
      { img: G.textImg('24H', '#38e8ff'), x: 14, y: 58, col: '#38e8ff', ph: 2.1 },
      { img: G.textImg('PAWN', '#ffcf33'), x: 212, y: 30, col: '#ffcf33', ph: 4.2 },
      { img: G.textImg('HOTEL', '#7dff6a'), x: 208, y: 56, col: '#7dff6a', ph: 1.3 }
    ];
    /* puntos de luz de ventana animados */
    title.rain = []; for (i = 0; i < 70; i++) title.rain.push({ x: rngS() * (TW + 30), y: rngS() * TH, v: 70 + rngS() * 50, l: 3 + rngS() * 4 });
    title.ready = true;
  }
  title.init = function (canvas) {
    title.cv = canvas; canvas.width = TW; canvas.height = TH; title.ctx = canvas.getContext('2d'); title.ctx.imageSmoothingEnabled = false;
    drawBackground(); title.t0 = 0;
  };
  title.refresh = function () { if (title.ready) drawBackground(); };
  title.draw = function (T) {
    if (!title.ready) return; var g = title.ctx, i;
    g.globalCompositeOperation = 'source-over'; g.drawImage(title.bg1, 0, 0);
    /* parpadeo de luces de ventana */
    for (i = 0; i < 6; i++) { if (Math.sin(T * 2 + i * 3.7) > .96) ar(g, 70 + i * 22, 50 + (i % 3) * 8, 2, 2, '#ffd88a'); }
    title.blink.forEach(function (b, k) { if (Math.floor(T * 1.3 + k) % 2) px(g, b[0], b[1], '#ff9090'); });
    /* luz de policía lejana (se refleja en edificios) */
    var ph = Math.floor(T * 3) % 2, pcol = ph ? '255,40,70' : '40,90,255';
    var gr = g.createRadialGradient(236, 82, 0, 236, 82, 70); gr.addColorStop(0, 'rgba(' + pcol + ',.30)'); gr.addColorStop(1, 'rgba(' + pcol + ',0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(150, 20, 106, 100);
    g.globalCompositeOperation = 'source-over';
    g.drawImage(title.fg, 0, 0);
    /* neones */
    g.globalCompositeOperation = 'lighter';
    title.signs.forEach(function (s) {
      var fl = Math.sin(T * 13 + s.ph * 5) > .965 ? .35 : 1; g.globalAlpha = fl;
      var gg = g.createRadialGradient(s.x + s.img.width / 2, s.y + 4, 1, s.x + s.img.width / 2, s.y + 4, 26); gg.addColorStop(0, s.col + '55'); gg.addColorStop(1, s.col + '00'); g.fillStyle = gg; g.fillRect(s.x - 24, s.y - 22, s.img.width + 48, 52);
      g.globalAlpha = fl * .95; g.drawImage(s.img, s.x, s.y); g.globalAlpha = 1;
    });
    /* farola */
    var fl2 = Math.sin(T * 9) > .985 ? .6 : 1, lg = g.createRadialGradient(90, 56, 1, 90, 74, 52); lg.addColorStop(0, 'rgba(255,226,160,' + .46 * fl2 + ')'); lg.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg; g.fillRect(30, 40, 120, 80);
    g.globalCompositeOperation = 'source-over';
    /* reflejos de neón en el suelo mojado */
    g.globalAlpha = .32; title.signs.forEach(function (s, k) { var w = 5 + (k * 3 % 4); for (var j = 0; j < 12; j++) { g.fillStyle = s.col; g.globalAlpha = (.24 - j * .018) * (.8 + .2 * Math.sin(T * 3 + j + k)); g.fillRect(s.x + 4 + ((j * 3 + k * 5) % w), 103 + j, 3 + (j & 1), 1); } }); g.globalAlpha = 1;
    /* KAY */
    if (G.kayHDReady() || G.spriteReady()) {
      var name = (Math.floor(T / 4.2) % 3 === 2) ? 'front_smirk' : 'front_idle', m = G.KAY_ATLAS[name], fr = name === 'front_idle' ? Math.floor(T * 4) % m[1] : 0, fx = 150, fy = 93;
      g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.ellipse(fx, fy + 1, 14, 3.2, 0, 0, TAU); g.fill();
      if(!G.drawKayScene(g,fx,fy,T))g.drawImage(G.SPR.atlas, fr * 64, m[0] * 64, 64, 64, fx - 32, fy - 61, 64, 64);
      /* luz cálida y borde de neón rosa sobre KAY */
      g.globalCompositeOperation = 'source-atop'; g.globalCompositeOperation = 'source-over';
    }
    /* vapor de la alcantarilla */
    g.globalAlpha = .13; for (i = 0; i < 6; i++) { var ph2 = (T * .45 + i * .17) % 1; g.fillStyle = '#c9b8ff'; g.beginPath(); g.arc(47 + Math.sin(T + i * 2) * 4 * ph2, 108 - ph2 * 30, 3 + ph2 * 6, 0, TAU); g.fill(); } g.globalAlpha = 1;
    /* lluvia */
    g.fillStyle = 'rgba(200,220,255,.55)';
    title.rain.forEach(function (r) { r.y += r.v * .016; r.x -= r.v * .22 * .016; if (r.y > TH) { r.y = -6; r.x = Math.random() * (TW + 30); } g.fillRect(Math.round(r.x), Math.round(r.y), 1, Math.round(r.l)); });
    /* salpicaduras */
    g.fillStyle = 'rgba(200,220,255,.4)'; for (i = 0; i < 6; i++) { var sp = (T * 5 + i * 1.7) % 1; if (sp < .35) { var qx = (i * 53 + Math.floor(T * 5 + i)) % TW, qy = 106 + (i * 7) % 12; g.fillRect(qx - 1, qy, 3, 1); g.fillRect(qx, qy - 1, 1, 1); } }
    /* viñeta */
    var vg = g.createRadialGradient(TW / 2, TH / 2, 40, TW / 2, TH / 2, 150); vg.addColorStop(0, 'rgba(5,3,14,0)'); vg.addColorStop(1, 'rgba(5,3,14,.62)'); g.fillStyle = vg; g.fillRect(0, 0, TW, TH);
  };

  /* ================== CARTEL DE LA GUARIDA ================== */
  G.drawHubBanner = function (canvas) {
    var BW = 256, BH = 56; canvas.width = BW; canvas.height = BH; var g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    var r = G.mulberry(77), i, x, y;
    /* pared de ladrillo */
    ar(g, 0, 0, BW, BH, '#2a1b3c');
    for (y = 0; y < 44; y += 4) for (x = (y / 4 % 2) * 6 - 6; x < BW; x += 12) { var tone = ['#3a2650', '#34224a', '#402a58', '#2f1e44'][Math.floor(r() * 4)]; ar(g, x + 1, y + 1, 11, 3, tone); ar(g, x + 1, y + 1, 11, 1, 'rgba(255,255,255,.06)'); }
    for (i = 0; i < 80; i++) px(g, Math.floor(r() * BW), Math.floor(r() * 44), 'rgba(0,0,0,.25)');
    /* grafiti de fondo */
    var tg = G.textImg('PLAN B', '#ff4fa3', '#0a0614'); g.save(); g.globalAlpha = .55; g.translate(14, 8); g.rotate(-.05); g.drawImage(tg, 0, 0, tg.width * 1, tg.height * 1); g.restore();
    /* corcho con plano */
    ar(g, 112, 5, 74, 34, INK); ar(g, 113, 6, 72, 32, '#7a5330'); ar(g, 113, 6, 72, 1, '#a87846'); for (i = 0; i < 60; i++) px(g, 114 + Math.floor(r() * 70), 7 + Math.floor(r() * 30), r() > .5 ? '#6a4524' : '#8a6038');
    ar(g, 120, 10, 26, 20, '#d9e6f2'); ar(g, 120, 10, 26, 1, '#fff'); ar(g, 122, 13, 22, 14, '#3a6ea8'); ar(g, 124, 15, 8, 5, '#9fe3ff'); ar(g, 134, 15, 8, 2, '#9fe3ff'); ar(g, 134, 19, 8, 6, '#9fe3ff'); ar(g, 124, 22, 8, 3, '#9fe3ff');
    [[152, 9, '#ffe6bd'], [166, 12, '#ffd0e8'], [152, 23, '#c8f0ff'], [168, 25, '#fff2a0']].forEach(function (p, k) { ar(g, p[0], p[1], 12, 11, INK); ar(g, p[0] + 1, p[1] + 1, 10, 9, p[2]); ar(g, p[0] + 2, p[1] + 2, 8, 6, ['#6a4a3a', '#3a2a5a', '#5a6a3a', '#3a5a6a'][k]); px(g, p[0] + 5, p[1] - 1, '#ff3b3b'); });
    /* hilo rojo */
    g.fillStyle = '#d9304a'; [[132, 20, 157, 15], [157, 15, 172, 17], [172, 17, 158, 28], [158, 28, 134, 24]].forEach(function (l) { var dx = l[2] - l[0], dy = l[3] - l[1], n = Math.max(Math.abs(dx), Math.abs(dy)); for (var s = 0; s <= n; s++) g.fillRect(Math.round(l[0] + dx * s / n), Math.round(l[1] + dy * s / n), 1, 1); });
    /* neón */
    var nb = G.textImg('PLAN B', '#ff4fa3'), nw = G.textImg('PLAN B', '#ffffff'); g.drawImage(nb, 198, 12, nb.width, nb.height); g.globalAlpha = .6; g.drawImage(nw, 198, 12, nw.width, nw.height); g.globalAlpha = 1;
    g.globalCompositeOperation = 'lighter'; var ng = g.createRadialGradient(222, 16, 2, 222, 16, 34); ng.addColorStop(0, 'rgba(255,79,163,.45)'); ng.addColorStop(1, 'rgba(255,79,163,0)'); g.fillStyle = ng; g.fillRect(180, 0, 76, 50); g.globalCompositeOperation = 'source-over';
    /* suelo de hormigón + mesa */
    ar(g, 0, 44, BW, 12, '#26233c'); ar(g, 0, 44, BW, 1, '#4a4670'); for (i = 0; i < 40; i++) px(g, Math.floor(r() * BW), 46 + Math.floor(r() * 9), r() > .5 ? '#33304e' : '#1c1a30');
    ar(g, 100, 38, 100, 8, INK); ar(g, 101, 39, 98, 6, '#5a3d27'); ar(g, 101, 39, 98, 1, '#8a6040'); ar(g, 104, 45, 3, 7, INK); ar(g, 193, 45, 3, 7, INK);
    for (i = 0; i < 3; i++) { ar(g, 126 + i * 5, 34, 4, 5, '#3a7a4a'); ar(g, 126 + i * 5, 34, 4, 1, '#7dff6a'); } ar(g, 172, 35, 10, 4, '#d9a441'); ar(g, 172, 35, 10, 1, '#ffe9a0'); ar(g, 150, 36, 12, 3, '#2a2a40'); ar(g, 151, 35, 10, 1, '#59f0c4');
    /* lámpara de techo */
    ar(g, 150, 0, 1, 6, INK); ar(g, 144, 5, 13, 4, INK); ar(g, 145, 6, 11, 2, '#ffe9b0'); g.globalCompositeOperation = 'lighter'; var lg2 = g.createRadialGradient(150, 12, 1, 150, 30, 40); lg2.addColorStop(0, 'rgba(255,226,160,.30)'); lg2.addColorStop(1, 'rgba(255,226,160,0)'); g.fillStyle = lg2; g.fillRect(100, 5, 100, 50); g.globalCompositeOperation = 'source-over';
    /* KAY */
    if (G.kayHDReady() || G.spriteReady()) { var m = G.KAY_ATLAS['front_idle']; g.fillStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.ellipse(52, 53, 13, 3, 0, 0, TAU); g.fill(); if(!G.drawKayScene(g,52,53,0))g.drawImage(G.SPR.atlas, 0, m[0] * 64, 64, 64, 20, -8, 64, 64); }
    var vg = g.createLinearGradient(0, 0, 0, BH); vg.addColorStop(0, 'rgba(5,3,14,.35)'); vg.addColorStop(.3, 'rgba(5,3,14,0)'); vg.addColorStop(1, 'rgba(5,3,14,.55)'); g.fillStyle = vg; g.fillRect(0, 0, BW, BH);
  };
})();
