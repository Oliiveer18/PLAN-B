/* PLAN B - arte del mundo en píxeles de alta resolución (1 tile = 30x30 px de arte) */
(function () {
  var G = globalThis.G, TS = G.TS, W = G.W, H = G.H, Z = 3, D = G.ART_SCALE || 1, TZ = TS * Z, CWZ = W * TS * Z, CHZ = H * TS * Z, TAU = Math.PI * 2;
  G.Z = Z;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  function ar(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function px1(g, x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); }
  function mixc(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
    return '#' + ((1 << 24) + (m(r) << 16) + (m(gg) << 8) + m(b)).toString(16).slice(1);
  }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }
  G.mixc = mixc;
  var INK = '#120d1f';
  var THEMES = {
    joy: { fa: '#dccbb0', fb: '#d2bd9f', wallTop: '#245660', wallFront: '#17383f', brick: '#102a30', accent: '#ffcf33', win: '#ffe2a8' },
    cas: { fa: '#8e2040', fb: '#7e1b38', dot: '#d9a441', wallTop: '#5a3a63', wallFront: '#3a2342', brick: '#241429', accent: '#ffcf33', win: '#ffd9a0' },
    ban: { fa: '#8d9db0', fb: '#7b8ca0', wallTop: '#5d7185', wallFront: '#3b4c5e', brick: '#27333f', accent: '#59f0c4', win: '#bfe3ff' }
  };
  var OUT = { ground: '#5a5b6e', ground2: '#52536a', road: '#35374c', road2: '#2e3044', side: '#7b7d97', line: '#e9c946' };

  /* ---------------- capa estática ---------------- */
  G.renderStatic = function (tiles, themeId, seed, depthPlants) {
    var c = mk(CWZ * D, CHZ * D), g = c.getContext('2d'), th = THEMES[themeId], sd = seed || 3;
    g.setTransform(D,0,0,D,0,0); g.imageSmoothingEnabled=false;
    var isWall = function (ch) { return ch === '#' || ch === '+' || ch === 'A' || ch === 'w'; };
    var x, y, i, j;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var ch = tiles[y][x], X = x * TZ, Y = y * TZ, n = hash(x, y, sd), par = (x + y) % 2;
      if (ch === '=') {
        var base = par ? OUT.road : OUT.road2; ar(g, X, Y, TZ, TZ, base);
        for (i = 0; i < 26; i++) { var rx = Math.floor(hash(x * 31 + i, y, sd + 1) * TZ), ry = Math.floor(hash(x, y * 29 + i, sd + 2) * TZ); px1(g, X + rx, Y + ry, i % 3 ? mixc(base, -.22) : mixc(base, .16)); }
        if (n > .84) { var cx = X + 4 + Math.floor(n * 40) % 10, cy = Y + 5; for (i = 0; i < 16; i++) { cx += (hash(i, x, y) > .5 ? 1 : 0); cy += (hash(y, i, x) > .4 ? 1 : 0); px1(g, cx, cy, '#15162a'); if (i % 3 === 0) px1(g, cx + 1, cy, mixc(base, .1)); } }
        if (n < .08) { g.fillStyle = 'rgba(8,8,16,.35)'; g.beginPath(); g.ellipse(X + 15, Y + 15, 9, 5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(120,140,200,.15)'; g.fillRect(X + 10, Y + 13, 6, 1); }
        if (y === 18) { ar(g, X, Y, TZ, 1, 'rgba(255,255,255,.10)'); }
        if (y === 19 && x % 4 < 2) { ar(g, X + 2, Y + 25, TZ - 4, 3, OUT.line); ar(g, X + 2, Y + 25, TZ - 4, 1, '#fff2a0'); ar(g, X + 2, Y + 28, TZ - 4, 1, '#a88a1c'); }
      } else if (ch === ',') {
        var side = (y >= 16 && y <= 17), bs = side ? (par ? OUT.side : '#737590') : (par ? OUT.ground : OUT.ground2);
        ar(g, X, Y, TZ, TZ, bs);
        for (i = 0; i < 18; i++) { rx = Math.floor(hash(x * 17 + i, y, sd + 3) * TZ); ry = Math.floor(hash(x, y * 13 + i, sd + 4) * TZ); px1(g, X + rx, Y + ry, i % 2 ? mixc(bs, -.18) : mixc(bs, .12)); }
        ar(g, X, Y, TZ, 1, mixc(bs, .12)); ar(g, X, Y, 1, TZ, mixc(bs, .08)); ar(g, X + TZ - 1, Y, 1, TZ, mixc(bs, -.3)); ar(g, X, Y + TZ - 1, TZ, 1, mixc(bs, -.3));
        if (side) {
          if (y === 17) { ar(g, X, Y + TZ - 6, TZ, 6, '#9b9db8'); ar(g, X, Y + TZ - 6, TZ, 1, '#d4d6ea'); ar(g, X, Y + TZ - 2, TZ, 2, '#4a4b60'); }
          else if (y === 16) ar(g, X, Y, TZ, 2, 'rgba(0,0,0,.18)');
        }
        if (!side && n > .9) { for (i = 0; i < 8; i++) px1(g, X + 6 + Math.floor(i * 1.8), Y + 8 + (i % 3), '#2f5a40'); px1(g, X + 10, Y + 7, '#4a8a5c'); }
      } else if (ch !== '#' && ch !== '+' && ch !== 'A' && ch !== 'w') {
        var fb = par ? th.fa : th.fb; ar(g, X, Y, TZ, TZ, fb);
        if (themeId === 'cas') {
          for (j = 0; j < TZ; j += 2) ar(g, X, Y + j, TZ, 1, 'rgba(0,0,0,.07)');
          for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) { var dx = X + 7 + i * 15, dy = Y + 7 + j * 15; px1(g, dx, dy - 2, th.dot); ar(g, dx - 1, dy - 1, 3, 1, th.dot); ar(g, dx - 2, dy, 5, 1, th.dot); ar(g, dx - 1, dy + 1, 3, 1, th.dot); px1(g, dx, dy + 2, th.dot); px1(g, dx, dy, '#fff0b0'); }
          ar(g, X, Y, 1, TZ, 'rgba(0,0,0,.2)'); ar(g, X, Y, TZ, 1, 'rgba(0,0,0,.14)');
        } else if (themeId === 'joy') {
          var tn = (n - .5) * .07 + (hash(x >> 1, y >> 1, sd + 17) - .5) * .05; fb = mixc(par ? th.fa : th.fb, tn); ar(g, X, Y, TZ, TZ, fb);
          /* nubes tonales */
          for (i = 0; i < 5; i++) { var cx2 = X + Math.floor(hash(x + i, y * 3, sd + 21) * 22), cy2 = Y + Math.floor(hash(x * 3, y + i, sd + 22) * 22), cw = 4 + Math.floor(hash(i, x, y) * 6); ar(g, cx2, cy2, cw, 2 + (i & 1), i % 2 ? 'rgba(255,248,232,.10)' : 'rgba(150,110,80,.07)'); }
          /* vetas marrones */
          var nv = hash(x, y, sd + 30) > .45 ? 1 : 0, vx0 = X + 3 + Math.floor(hash(x, y, sd + 31) * 22), vy0 = Y;
          for (var vv = 0; vv <= nv; vv++) { var vx = vx0 + vv * 9 - 4, vy = vy0 + vv * 6; for (i = 0; i < 26; i++) { vx += hash(i, x + vv, y) > .52 ? 1 : (hash(i, y, x + vv) > .5 ? 0 : -1) * 0; vy += 1; if (hash(y, i + vv, x) > .72) vx += 1; if (hash(x, i, y + vv) > .86) vx -= 1; if (vx < X || vx >= X + TZ || vy >= Y + TZ) break; px1(g, vx, vy, 'rgba(118,88,66,.34)'); if (i % 3 === 0) px1(g, vx + 1, vy, 'rgba(118,88,66,.16)'); } }
          /* juntas */
          ar(g, X, Y, TZ, 1, 'rgba(110,82,58,.38)'); ar(g, X, Y, 1, TZ, 'rgba(110,82,58,.32)'); ar(g, X, Y + 1, TZ, 1, 'rgba(255,255,255,.30)'); ar(g, X + 1, Y, 1, TZ, 'rgba(255,255,255,.22)');
          /* brillo diagonal */
          for (i = 0; i < 13; i++) { px1(g, X + 4 + i, Y + 25 - i, 'rgba(255,255,255,.20)'); if (i % 2) px1(g, X + 5 + i, Y + 25 - i, 'rgba(255,255,255,.10)'); }
          if (n > .94) { px1(g, X + 21, Y + 9, '#fff'); px1(g, X + 20, Y + 9, 'rgba(255,255,255,.5)'); px1(g, X + 22, Y + 9, 'rgba(255,255,255,.5)'); px1(g, X + 21, Y + 8, 'rgba(255,255,255,.5)'); px1(g, X + 21, Y + 10, 'rgba(255,255,255,.5)'); }
        } else if (themeId === 'ban') {
          ar(g, X, Y, TZ, 1, 'rgba(255,255,255,.26)'); ar(g, X, Y, 1, TZ, 'rgba(255,255,255,.2)'); ar(g, X + TZ - 1, Y, 1, TZ, 'rgba(0,0,30,.28)'); ar(g, X, Y + TZ - 1, TZ, 1, 'rgba(0,0,30,.28)');
          for (i = 0; i < 20; i++) px1(g, X + Math.floor(hash(x * 9 + i, y, sd) * TZ), Y + Math.floor(hash(x, y * 7 + i, sd + 5) * TZ), i % 2 ? 'rgba(255,255,255,.18)' : 'rgba(0,0,30,.16)');
          if (par) { ar(g, X + 12, Y + 12, 6, 6, 'rgba(0,0,40,.10)'); ar(g, X + 13, Y + 13, 4, 4, 'rgba(255,255,255,.08)'); }
        } else {
          /* mármol rosado con vetas y brillo */
          ar(g, X, Y, TZ, 1, 'rgba(255,255,255,.34)'); ar(g, X, Y, 1, TZ, 'rgba(255,255,255,.22)'); ar(g, X + TZ - 1, Y, 1, TZ, 'rgba(40,10,50,.34)'); ar(g, X, Y + TZ - 1, TZ, 1, 'rgba(40,10,50,.34)');
          for (i = 0; i < 12; i++) px1(g, X + 3 + i, Y + 24 - i, 'rgba(255,255,255,.14)');
          for (i = 0; i < 9; i++) px1(g, X + 9 + i, Y + 27 - i, 'rgba(255,255,255,.08)');
          if (n > .55) { var vx = X + 6 + Math.floor(n * 50) % 14, vy = Y + 5; for (i = 0; i < 9; i++) { vx += hash(i, x, y) > .55 ? 1 : 0; vy += 1 + (hash(y, i, x) > .8 ? 1 : 0); px1(g, vx, vy, 'rgba(90,50,100,.30)'); } }
          if (n > .93) { px1(g, X + 20, Y + 8, '#fff'); px1(g, X + 19, Y + 8, 'rgba(255,255,255,.5)'); px1(g, X + 21, Y + 8, 'rgba(255,255,255,.5)'); px1(g, X + 20, Y + 7, 'rgba(255,255,255,.5)'); px1(g, X + 20, Y + 9, 'rgba(255,255,255,.5)'); }
        }
        if (ch === 'o') { ar(g, X, Y, TZ, TZ, 'rgba(255,230,160,.16)'); ar(g, X + 3, Y + 12, TZ - 6, 8, '#2a2030'); ar(g, X + 3, Y + 12, TZ - 6, 1, '#4a3a58'); for (i = 0; i < 6; i++) ar(g, X + 5 + i * 4, Y + 14, 2, 4, '#3a2c46'); }
      }
    }
    /* paredes */
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var c2 = tiles[y][x]; if (!isWall(c2) || c2 === '+' || c2 === 'A') { if (c2 === '+' || c2 === 'A') { X = x * TZ; Y = y * TZ; ar(g, X, Y, TZ, TZ, th.wallTop); ar(g, X, Y + 18, TZ, 12, th.wallFront); } continue; }
      X = x * TZ; Y = y * TZ;
      var below = y + 1 < H ? tiles[y + 1][x] : '#', front = !isWall(below) || below === 'w' && false;
      if (c2 === 'w') {
        ar(g, X, Y, TZ, TZ, mixc(th.wallTop, -.1)); ar(g, X, Y, TZ, 2, mixc(th.wallTop, .25));
        var gx = X + 3, gy = Y + 4, gw = TZ - 6, gh = TZ - 11;
        ar(g, gx - 1, gy - 1, gw + 2, gh + 2, INK);
        for (j = 0; j < gh; j++) { g.fillStyle = mixc(th.win, -.25 + j / gh * .32); g.fillRect(gx, gy + j, gw, 1); }
        for (i = 0; i < 9; i++) { ar(g, gx + 3 + i, gy + gh - 3 - i, 1, 1, 'rgba(255,255,255,.55)'); ar(g, gx + 4 + i, gy + gh - 3 - i, 1, 1, 'rgba(255,255,255,.3)'); }
        for (i = 0; i < 6; i++) ar(g, gx + 14 + i, gy + gh - 2 - i, 1, 1, 'rgba(255,255,255,.35)');
        ar(g, gx + gw / 2 | 0, gy, 1, gh, INK); ar(g, gx, gy, gw, 2, 'rgba(0,0,30,.35)');
        ar(g, X, Y + TZ - 7, TZ, 3, mixc(th.wallTop, .3)); ar(g, X, Y + TZ - 4, TZ, 4, th.wallFront); ar(g, X, Y + TZ - 1, TZ, 1, th.brick);
        continue;
      }
      if (front) {
        /* cara superior (azotea) */
        ar(g, X, Y, TZ, 18, th.wallTop);
        for (i = 0; i < 16; i++) px1(g, X + Math.floor(hash(x * 5 + i, y, sd + 7) * TZ), Y + 3 + Math.floor(hash(x, y * 5 + i, sd + 8) * 13), i % 2 ? mixc(th.wallTop, -.12) : mixc(th.wallTop, .1));
        ar(g, X, Y, TZ, 2, mixc(th.wallTop, .32)); ar(g, X, Y + 2, TZ, 1, mixc(th.wallTop, .14)); ar(g, X, Y + 15, TZ, 2, mixc(th.wallTop, -.22)); ar(g, X, Y + 17, TZ, 1, INK);
        /* cara frontal de ladrillo */
        ar(g, X, Y + 18, TZ, 12, th.brick);
        for (j = 0; j < 3; j++) {
          var off = (j % 2) ? 4 : 0;
          for (i = -1; i < 5; i++) {
            var bx = X + off + i * 8, by = Y + 18 + j * 4, hv = hash(x + i, y * 3 + j, sd + 9);
            var bc = mixc(th.wallFront, (hv - .5) * .22); var x0 = Math.max(bx, X), x1 = Math.min(bx + 7, X + TZ);
            if (x1 > x0) { ar(g, x0, by, x1 - x0, 3, bc); ar(g, x0, by, x1 - x0, 1, mixc(bc, .2)); }
          }
        }
        ar(g, X, Y + 27, TZ, 3, 'rgba(8,4,20,.42)'); ar(g, X, Y + 29, TZ, 1, INK);
      } else {
        ar(g, X, Y, TZ, TZ, th.wallTop);
        for (i = 0; i < 18; i++) px1(g, X + Math.floor(hash(x * 5 + i, y, sd + 7) * TZ), Y + Math.floor(hash(x, y * 5 + i, sd + 8) * TZ), i % 2 ? mixc(th.wallTop, -.12) : mixc(th.wallTop, .1));
        if (!isWall(tiles[y][x - 1] || '#')) ar(g, X, Y, 2, TZ, mixc(th.wallTop, .28));
        if (x + 1 < W && !isWall(tiles[y][x + 1])) ar(g, X + TZ - 2, Y, 2, TZ, mixc(th.wallTop, -.22));
        if (hash(x, y, 3) > .7) { ar(g, X + 9, Y + 11, 12, 8, mixc(th.wallTop, -.18)); ar(g, X + 9, Y + 11, 12, 1, mixc(th.wallTop, .2)); for (i = 0; i < 4; i++) ar(g, X + 11 + i * 3, Y + 13, 1, 5, 'rgba(0,0,0,.35)'); }
      }
    }
    /* sombras que proyectan las paredes sobre el suelo */
    for (y = 1; y < H; y++) for (x = 0; x < W; x++) {
      if (!isWall(tiles[y - 1][x]) || isWall(tiles[y][x])) continue;
      for (j = 0; j < 6; j++) ar(g, x * TZ, y * TZ + j * 3, TZ, 3, 'rgba(6,2,22,' + (.34 - j * .055).toFixed(3) + ')');
    }
    /* sombra lateral de paredes sobre suelo interior */
    for (y = 0; y < H; y++) for (x = 1; x < W; x++) {
      if (!isWall(tiles[y][x - 1]) || isWall(tiles[y][x]) || tiles[y][x] === ',' || tiles[y][x] === '=') continue;
      for (j = 0; j < 4; j++) ar(g, x * TZ + j * 2, y * TZ, 2, TZ, 'rgba(6,2,22,' + (.22 - j * .05).toFixed(3) + ')');
    }
    /* alcantarilla y charcos */
    var rg = G.mulberry(sd || 5);
    var mx = 6 + Math.floor(rg() * 26); ar(g, mx * TZ + 6, 19 * TZ + 6, 18, 18, '#23253a'); g.fillStyle = '#3a3d56'; g.beginPath(); g.ellipse(mx * TZ + 15, 19 * TZ + 15, 9, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#1a1b2c'; g.beginPath(); g.ellipse(mx * TZ + 15, 19 * TZ + 15, 7, 7, 0, 0, TAU); g.fill();
    for (i = -5; i <= 5; i += 2) ar(g, mx * TZ + 15 + i, 19 * TZ + 10, 1, 11, '#3a3d56'); ar(g, mx * TZ + 9, 19 * TZ + 15, 13, 1, '#3a3d56');
    for (i = 0; i < 9; i++) {
      var qx = Math.floor(rg() * CWZ), qy = (rg() < .5 ? 16.5 + rg() * 1.4 : 18 + rg() * 3.2) * TZ, rw = 20 + rg() * 26, rh = 6 + rg() * 6;
      g.fillStyle = 'rgba(120,170,255,.20)'; g.beginPath(); g.ellipse(qx, qy, rw, rh, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(190,225,255,.22)'; g.beginPath(); g.ellipse(qx - 3, qy - 1, rw * .6, rh * .45, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(Math.round(qx - rw * .4), Math.round(qy - rh * .3), Math.round(rw * .45), 1);
    }
    if (G.decorate) G.decorate(g, tiles, themeId, th, sd, depthPlants);
    return c;
  };

  /* ---------------- objetos dinámicos ---------------- */
  function shadowObj(g, X, Y, w, h) { ar(g, X + 3, Y + h - 2, w, 4, 'rgba(8,4,22,.30)'); }
  function bar(g, X, Y, w, prog, col) { ar(g, X - 1, Y - 1, w + 2, 5, 'rgba(0,0,0,.7)'); ar(g, X, Y, w, 3, '#2a2638'); ar(g, X, Y, Math.round(w * prog), 3, col); ar(g, X, Y, Math.round(w * prog), 1, '#fff6'); }

  function dsc(c, cx, cy, r, col) { c.fillStyle = col; for (var yy = -r; yy <= r; yy++) { var w = Math.floor(Math.sqrt(r * r - yy * yy + r * .4)); c.fillRect(Math.round(cx - w), Math.round(cy + yy), w * 2 + 1, 1); } }
  var GOLD = '#d4a037', GL = '#ffe08a', GD = '#7a5218';
  /* State age uses SIMULATION time, never the independent render clock.
     The intro, pause and x2/x3 would otherwise skip or lengthen destruction. */
  G.lootVisualAge = function (s, o) {
    if (!o.taken || !Number.isFinite(o.takenT)) return Infinity;
    return Math.max(0, s.t - o.takenT);
  };
  G.vitrinaFrame = function (s, o, progress) {
    if (o.taken) return G.lootVisualAge(s, o) < 1.3 ? 2 : 3;
    return progress > .22 ? 1 : 0;
  };
  G.isDepthObject = function (s, o) { return s.T.theme === 'joy' && (o.ch === 'C' || o.ch === 'R'); };
  /* Three displays share the same state clock and depth/base anchor. */
  function vitrinaJoy(c, X, Y, o, s, T, tk, live, prog) {
    var spec=G.displayBody(o), variant=o.variant||'vertical';
    var cx=X+TZ*(o.span||1)/2, base=Y+TZ, bw=spec.w*TZ, bh=spec.h*TZ;
    var col=G.vitrinaFrame(s,o,live?prog:0), state=['intact','cracked','broken','empty'][col];
    var shake=live&&prog>.5?Math.round(Math.sin(T*40)):0;
    var atlas=null, img=null, id=state;
    if (variant!=='vertical' && G.displayAtlasReady()) {
      atlas=G.DISPLAY_ATLAS; img=G.SPR.displays; id=variant+'_'+state;
    } else if (variant==='vertical' && G.vitrinaHDReady()) {
      atlas=G.VIT_HD_ATLAS; img=G.SPR.vitHD;
    }
    ar(c,Math.round(cx-bw/2),base-3,Math.round(bw),5,'rgba(8,4,22,.30)');
    if (atlas) {
      var e=atlas.sprites[id], r=e.rect, p=e.pivot, d=atlas.art_scale, xx=cx-p[0]/d, bottom=r[1]+p[1];
      /* Short contact reflection, scaled to the cabinet rather than the old 2-tile width. */
      c.save(); c.translate(0,2*base); c.scale(1,-1);
      c.globalAlpha=.17; c.drawImage(img,r[0],bottom-5*d,r[2],5*d,xx,base-5,r[2]/d,5);
      c.globalAlpha=.06; c.drawImage(img,r[0],bottom-10*d,r[2],5*d,xx,base-10,r[2]/d,5);
      c.restore();
      G.drawAtlasSprite(c,img,atlas,id,cx+shake,base);
    } else if (variant==='vertical' && G.SPR.vit && G.SPR.vit.naturalWidth) {
      var scale=bw/60, fw=76*scale, fh=71*scale;
      c.drawImage(G.SPR.vit,col*76,0,76,71,cx-fw/2+shake,base-63*scale,fw,fh);
    } else {
      /* Size-correct, state-readable fallback even when the new atlas fails to load. */
      var left=Math.round(cx-bw/2+shake), top=Math.round(base-bh);
      ar(c,left,top,Math.round(bw),Math.round(bh),INK);
      ar(c,left+1,top+1,Math.round(bw)-2,Math.round(bh)-2,'#b17c34');
      ar(c,left+3,top+3,Math.round(bw)-6,Math.round(bh*.60),'#332537');
      if(col<2) ar(c,Math.round(cx-3),top+7,6,6,variant==='pedestal'?'#65d9ff':'#ffe6b4');
      if(col===1) ar(c,left+4,top+6,Math.round(bw)-8,1,'#eee');
      ar(c,left+3,Math.round(base-bh*.30),Math.round(bw)-6,Math.round(bh*.30)-2,'#3a2427');
    }
    if (col<2) {
      var tw=Math.floor(T*2.2+o.tx*.9)%4;
      if(tw===0||tw===2) {
        var sx=Math.round(cx+(tw===0?0:-bw*.18)), sy=Math.round(base-bh*.57);
        px1(c,sx,sy,'#fff'); px1(c,sx-1,sy,'rgba(255,255,255,.55)'); px1(c,sx+1,sy,'rgba(255,255,255,.55)');
      }
    }
    if (live) { var w=Math.min(TZ,Math.round(bw)); bar(c,Math.round(cx-w/2),Math.round(base-bh-7),w,prog,'#ffd23f'); }
  }
  function counterJoy(c, X, Y, o, T, tk, live, prog) {
    var k;
    shadowObj(c, X, Y, 28, 30);
    if (G.drawProp && G.drawProp(c, tk ? 'counter_robbed' : 'counter_intact', X + TZ/2, Y + TZ)) {
      if (live) bar(c, X + 2, Y - 7, TZ - 4, prog, '#ffd23f');
      return;
    }
    ar(c, X, Y + 12, TZ, 18, INK); ar(c, X + 1, Y + 13, TZ - 2, 7, '#3a3440'); ar(c, X + 1, Y + 13, TZ - 2, 1, '#8a7e96'); ar(c, X + 1, Y + 14, TZ - 2, 1, '#52485c');
    ar(c, X + 1, Y + 20, TZ - 2, 2, GOLD); ar(c, X + 1, Y + 20, TZ - 2, 1, GL); ar(c, X + 1, Y + 22, TZ - 2, 7, '#2a1c14'); ar(c, X + 3, Y + 23, TZ - 6, 5, '#1a110c'); ar(c, X + 3, Y + 23, TZ - 6, 1, '#4a3424'); ar(c, X + 1, Y + 22, 1, 7, '#5a3824');
    ar(c, X + 13, Y + 9, 4, 3, '#2a2a34'); ar(c, X + 6, Y + 1, 18, 9, INK); ar(c, X + 7, Y + 2, 16, 7, '#2a3040'); ar(c, X + 8, Y + 3, 14, 5, tk ? '#10131a' : '#0f3a28');
    if (!tk) { ar(c, X + 8, Y + 3, 14, 1, '#7dffb0'); ar(c, X + 9, Y + 5, 6, 1, '#3adf8a'); ar(c, X + 16, Y + 5, 4, 1, '#3adf8a'); ar(c, X + 9, Y + 7, 9, 1, '#2aa86a'); c.fillStyle = 'rgba(80,255,160,.10)'; c.fillRect(X + 4, Y + 10, 22, 6); }
    ar(c, X + 7, Y + 14, 16, 4, INK); ar(c, X + 8, Y + 15, 14, 2, '#22222c'); for (k = 0; k < 7; k++) px1(c, X + 9 + k * 2, Y + 15, '#6a6a80');
    if (!tk) { ar(c, X + 25, Y + 13, 4, 3, '#2a2a34'); px1(c, X + 26, Y + 13, '#59f0c4'); } else { ar(c, X + 4, Y + 24, 22, 3, '#0a0608'); }
    if (live) bar(c, X + 2, Y - 3, TZ - 4, prog, '#ffd23f');
  }
  G.drawObjectsHD = function (c, s, T, sel) {
    c.save(); c.setTransform(D, 0, 0, D, 0, 0);
    var i, j, k;
    for (i = 0; i < s.objs.length; i++) {
      var o = s.objs[i], X = o.tx * TZ, Y = o.ty * TZ, prog = 0;
      var tallO = G.isDepthObject(s, o);
      if (sel ? sel !== o : tallO) continue;
      s.thieves.forEach(function (th) { if (th.state === 'work' && th.work && th.task && th.task.ref === o) prog = th.work.prog; });
      var live = prog > 0 && !o.taken, tk = o.taken;
      if (o.ch === 'C' && s.T.theme === 'joy') { vitrinaJoy(c, X, Y, o, s, T, tk, live, prog); }
      else if (o.ch === 'R' && s.T.theme === 'joy') { counterJoy(c, X, Y, o, T, tk, live, prog); }
      else if (o.ch === 'C') {
        shadowObj(c, X, Y, 28, 30);
        ar(c, X, Y + 16, TZ, 14, INK); ar(c, X + 1, Y + 17, TZ - 2, 12, '#4a3428'); ar(c, X + 1, Y + 17, TZ - 2, 2, '#7a5a44'); ar(c, X + 3, Y + 21, TZ - 6, 7, '#3a281e'); ar(c, X + 3, Y + 21, TZ - 6, 1, '#6a4a38'); ar(c, X + 1, Y + 28, TZ - 2, 1, '#2a1c14');
        ar(c, X + 1, Y + 16, TZ - 2, 1, '#e0b85a'); ar(c, X + 13, Y + 24, 4, 2, '#e0b85a');
        ar(c, X, Y + 2, TZ, 15, INK);
        if (!tk) {
          ar(c, X + 1, Y + 3, TZ - 2, 13, 'rgba(120,150,190,.35)'); ar(c, X + 1, Y + 3, TZ - 2, 13, '#2a2c46');
          ar(c, X + 2, Y + 4, TZ - 4, 11, '#3a3860');
          ar(c, X + 2, Y + 11, TZ - 4, 4, '#7a2255'); ar(c, X + 2, Y + 11, TZ - 4, 1, '#b8447f');
          var tw = Math.sin(T * 4 + o.tx * 3 + o.ty) > .2;
          /* collar */
          for (k = 0; k < 9; k++) { var yy = 7 + Math.round(Math.sin(k / 8 * Math.PI) * 3); px1(c, X + 5 + k, Y + yy, k % 2 ? '#ffd0e8' : '#ff6fb0'); px1(c, X + 5 + k, Y + yy + 1, '#a02a6a'); }
          /* anillo */ ar(c, X + 17, Y + 9, 5, 2, '#e8b84a'); ar(c, X + 18, Y + 6, 3, 3, '#4fd8ff'); px1(c, X + 18, Y + 6, '#d8f8ff'); ar(c, X + 19, Y + 9, 1, 1, '#a07820');
          /* gema */ ar(c, X + 24, Y + 8, 3, 3, '#ff9ad0'); ar(c, X + 25, Y + 7, 1, 1, '#ffd0ea'); px1(c, X + 24, Y + 8, '#fff');
          if (tw) { px1(c, X + 19, Y + 5, '#fff'); px1(c, X + 18, Y + 6, '#fff'); px1(c, X + 20, Y + 6, '#fff'); px1(c, X + 19, Y + 7, '#fff'); px1(c, X + 25, Y + 6, '#fff'); }
          for (k = 0; k < 7; k++) { px1(c, X + 4 + k, Y + 14 - k, 'rgba(255,255,255,.42)'); px1(c, X + 5 + k, Y + 14 - k, 'rgba(255,255,255,.22)'); }
          for (k = 0; k < 5; k++) px1(c, X + 14 + k, Y + 14 - k, 'rgba(255,255,255,.22)');
          ar(c, X + 1, Y + 3, TZ - 2, 1, 'rgba(255,255,255,.55)');
          if (live) bar(c, X + 2, Y - 6, TZ - 4, prog, '#ffd23f');
        } else {
          ar(c, X + 1, Y + 3, TZ - 2, 13, '#14101c'); ar(c, X + 2, Y + 12, TZ - 4, 3, '#3a1530');
          for (k = 0; k < 10; k++) px1(c, X + 3 + Math.floor(hash(k, o.tx, 4) * 24), Y + 4 + Math.floor(hash(k, o.ty, 5) * 11), 'rgba(200,240,255,.85)');
          ar(c, X + 3, Y + 3, 5, 1, 'rgba(200,240,255,.6)'); ar(c, X + 20, Y + 3, 7, 1, 'rgba(200,240,255,.6)'); for (k = 0; k < 4; k++) px1(c, X + 4 + k, Y + 4 + k, 'rgba(200,240,255,.7)');
        }
      } else if (o.ch === 'R') {
        shadowObj(c, X, Y, 28, 30);
        ar(c, X, Y + 11, TZ, 19, INK); ar(c, X + 1, Y + 12, TZ - 2, 8, '#caa570'); ar(c, X + 1, Y + 12, TZ - 2, 2, '#ecd1a0'); ar(c, X + 1, Y + 20, TZ - 2, 9, '#7a5a3c'); ar(c, X + 3, Y + 22, TZ - 6, 5, '#5e432c'); ar(c, X + 3, Y + 22, TZ - 6, 1, '#8c6a48'); ar(c, X + 1, Y + 20, TZ - 2, 1, '#9b7a54');
        ar(c, X + 7, Y + 4, 16, 10, INK); ar(c, X + 8, Y + 5, 14, 8, '#3a4258'); ar(c, X + 8, Y + 5, 14, 1, '#6a7490');
        ar(c, X + 10, Y + 6, 10, 4, tk ? '#222' : '#7dff6a'); if (!tk) { ar(c, X + 10, Y + 6, 10, 1, '#d8ffd0'); ar(c, X + 11, Y + 8, 3, 1, '#2a7a3a'); ar(c, X + 15, Y + 8, 4, 1, '#2a7a3a'); }
        for (k = 0; k < 4; k++) px1(c, X + 10 + k * 3, Y + 11, '#9aa4bc');
        if (!tk) { ar(c, X + 5, Y + 23, 20, 2, '#2a7a3a'); ar(c, X + 5, Y + 22, 20, 1, '#7dff6a'); ar(c, X + 9, Y + 21, 12, 1, '#a8f09a'); }
        else { ar(c, X + 4, Y + 21, 22, 6, '#1c1410'); ar(c, X + 4, Y + 21, 22, 1, '#3a2c20'); }
        if (live) bar(c, X + 2, Y - 3, TZ - 4, prog, '#ffd23f');
      } else if (o.ch === 'S') {
        shadowObj(c, X, Y, 26, 30);
        ar(c, X + 2, Y + 3, 26, 27, INK); ar(c, X + 3, Y + 4, 24, 25, '#7b8496'); ar(c, X + 3, Y + 4, 24, 2, '#c4ccdc'); ar(c, X + 3, Y + 4, 2, 25, '#a4adc0'); ar(c, X + 25, Y + 5, 2, 24, '#505868'); ar(c, X + 3, Y + 27, 24, 2, '#505868');
        if (!tk) {
          ar(c, X + 6, Y + 8, 18, 17, INK); ar(c, X + 7, Y + 9, 16, 15, '#566074'); ar(c, X + 7, Y + 9, 16, 1, '#7c879c');
          g_circle(c, X + 15, Y + 16, 5, INK); g_circle(c, X + 15, Y + 16, 4, live ? '#38e8ff' : '#c9d0e0'); g_circle(c, X + 15, Y + 16, 2, '#3a4054'); px1(c, X + 15, Y + 12, '#222'); px1(c, X + 15, Y + 20, '#222'); px1(c, X + 11, Y + 16, '#222'); px1(c, X + 19, Y + 16, '#222');
          ar(c, X + 21, Y + 15, 3, 3, '#e0b85a'); for (k = 0; k < 4; k++) px1(c, X + 7 + (k & 1) * 15, Y + 10 + (k >> 1) * 13, '#aab3c4');
          if (live) { c.fillStyle = 'rgba(56,232,255,.25)'; c.fillRect(X + 9, Y + 10, 12, 12); }
        } else { ar(c, X + 6, Y + 8, 18, 17, INK); ar(c, X + 7, Y + 9, 16, 15, '#15161c'); ar(c, X + 7, Y + 9, 2, 15, '#2a2c38'); ar(c, X, Y + 6, 7, 21, '#8b94a6'); ar(c, X, Y + 6, 7, 1, '#d0d8e8'); ar(c, X, Y + 26, 7, 1, '#404658'); }
        if (live) bar(c, X + 2, Y - 3, TZ - 4, prog, '#38e8ff');
      } else if (o.ch === 'V') {
        shadowObj(c, X - 3, Y, 34, 30);
        g_circle(c, X + 15, Y + 15, 16, INK); g_circle(c, X + 15, Y + 15, 15, '#59606e'); g_circle(c, X + 15, Y + 15, 13, tk ? '#20232d' : '#9099ab'); g_circle(c, X + 15, Y + 15, 10, tk ? '#15161c' : '#6d7586');
        ar(c, X + 6, Y + 3, 14, 1, 'rgba(255,255,255,.4)');
        for (k = 0; k < 8; k++) { var a = k / 8 * TAU; ar(c, X + 15 + Math.round(Math.cos(a) * 12) - 1, Y + 15 + Math.round(Math.sin(a) * 12) - 1, 3, 3, tk ? '#2b2f3a' : '#c8d0e0'); }
        var gc = tk ? '#3a3f4e' : '#e0b030'; ar(c, X + 13, Y + 6, 4, 18, gc); ar(c, X + 6, Y + 13, 18, 4, gc); g_circle(c, X + 15, Y + 15, 4, tk ? '#2b2f3a' : '#ffd84a'); px1(c, X + 14, Y + 14, '#fff');
        if (live) bar(c, X, Y - 6, TZ, prog, '#ffb347');
      } else if (o.ch === 'T') {
        shadowObj(c, X, Y, 26, 30);
        ar(c, X + 3, Y, 24, 30, INK); ar(c, X + 4, Y + 1, 22, 28, '#3a3060'); ar(c, X + 4, Y + 1, 22, 2, '#7a68b8'); ar(c, X + 4, Y + 1, 2, 28, '#5a4a90'); ar(c, X + 24, Y + 3, 2, 26, '#241c40');
        var bl = Math.floor(T * 5 + o.tx) % 2; for (k = 0; k < 5; k++) { ar(c, X + 6 + k * 4, Y + 3, 2, 2, !tk && ((k + bl) % 2) ? '#ffd23f' : (tk ? '#332a50' : '#ff4f6a')); }
        ar(c, X + 6, Y + 7, 18, 10, INK); var fl = tk ? 0 : Math.floor(T * 6 + o.tx * 2) % 3;
        for (k = 0; k < 3; k++) { ar(c, X + 7 + k * 6, Y + 8, 5, 8, tk ? '#111' : '#f4f0ff'); if (!tk) { var sy = (fl + k) % 3; var cols = ['#ff4f6a', '#ffd23f', '#38c8ff']; ar(c, X + 8 + k * 6, Y + 10, 3, 4, cols[sy]); if (sy === 0) px1(c, X + 9 + k * 6, Y + 10, '#fff'); } }
        ar(c, X + 6, Y + 19, 18, 4, '#241c40'); ar(c, X + 8, Y + 20, 3, 2, tk ? '#333' : '#ff4f6a'); ar(c, X + 13, Y + 20, 3, 2, tk ? '#333' : '#ffd23f'); ar(c, X + 18, Y + 20, 3, 2, tk ? '#333' : '#59f0c4');
        ar(c, X + 9, Y + 25, 12, 3, INK); ar(c, X + 10, Y + 26, 10, 1, '#555');
        ar(c, X + 27, Y + 8, 2, 8, '#aab'); ar(c, X + 27, Y + 6, 3, 3, '#ff4f6a');
        if (live) bar(c, X + 2, Y - 3, TZ - 4, prog, '#ffd23f');
      }
    }
    /* tiles con función */
    for (j = 0; j < (sel ? 0 : H); j++) for (i = 0; i < W; i++) {
      var ch = s.tiles[j][i], q = i * TZ, r = j * TZ;
      if (ch === 'U') {
        shadowObj(c, q, r, 28, 30);
        ar(c, q + 1, r + 3, 28, 26, INK); ar(c, q + 2, r + 4, 26, 24, '#6b4a2e'); ar(c, q + 2, r + 4, 26, 2, '#a07848'); ar(c, q + 4, r + 7, 22, 18, '#175a3c'); ar(c, q + 4, r + 7, 22, 2, '#2c8a5c');
        g_ring(c, q + 15, r + 26, 9, '#d8ffe8'); ar(c, q + 8, r + 14, 3, 3, '#ff4f6a'); ar(c, q + 8, r + 13, 3, 1, '#ff9aa8'); ar(c, q + 13, r + 16, 3, 3, '#ffd23f'); ar(c, q + 13, r + 15, 3, 1, '#fff0a0'); ar(c, q + 18, r + 12, 3, 3, '#e8e8f4'); ar(c, q + 22, r + 17, 3, 3, '#ff4f6a');
        ar(c, q + 17, r + 18, 6, 4, '#f4f4ff'); ar(c, q + 17, r + 18, 6, 1, '#fff'); ar(c, q + 18, r + 19, 2, 2, '#e23a4a');
      } else if (ch === '+') {
        ar(c, q + 1, r, 28, 30, INK); ar(c, q + 2, r + 1, 26, 28, '#5a361e'); ar(c, q + 2, r + 1, 26, 2, '#a06a3a'); ar(c, q + 4, r + 4, 22, 24, '#7a4b2a'); ar(c, q + 4, r + 4, 22, 1, '#b57a47'); ar(c, q + 4, r + 4, 1, 24, '#9a6638');
        ar(c, q + 7, r + 7, 16, 8, '#5e381e'); ar(c, q + 7, r + 7, 16, 1, '#946036'); ar(c, q + 7, r + 18, 16, 8, '#5e381e'); ar(c, q + 7, r + 18, 16, 1, '#946036');
        ar(c, q + 21, r + 14, 3, 5, '#d8a830'); ar(c, q + 21, r + 14, 3, 1, '#fff2a8'); ar(c, q + 22, r + 18, 1, 1, '#7a5a10');
        if (T % .9 < .12) px1(c, q + 22, r + 15, '#fff');
      } else if (ch === 'A') {
        ar(c, q + 3, r + 2, 24, 28, INK); ar(c, q + 4, r + 3, 22, 26, '#464859'); ar(c, q + 4, r + 3, 22, 2, '#7a7e96'); ar(c, q + 6, r + 6, 18, 12, '#15161f');
        var on = !s.panelOff, ledc = on ? (s.alarm.on ? (Math.floor(T * 8) % 2 ? '#ff2b2b' : '#7a1111') : '#ff5a5a') : '#7dff6a';
        ar(c, q + 8, r + 8, 4, 4, ledc); ar(c, q + 8, r + 8, 4, 1, '#fff7'); ar(c, q + 14, r + 8, 7, 1, '#8a90a8'); ar(c, q + 14, r + 11, 7, 1, '#8a90a8'); ar(c, q + 8, r + 14, 12, 2, on ? '#5a1a1a' : '#1a5a2a');
        for (k = 0; k < 9; k++) ar(c, q + 8 + (k % 3) * 5, r + 20 + Math.floor(k / 3) * 3, 3, 2, '#9aa0b8');
        if (s.panel && !s.panel.done) { s.thieves.forEach(function (th) { if (th.state === 'work' && th.work && th.work.kind === 'hack' && th.task && th.task.kind === 'panel') bar(c, q + 2, r - 5, 26, th.work.prog, '#38e8ff'); }); }
      } else if (ch === 'o' && s.T.tiles[j][i] === '+') { ar(c, q, r + 3, 6, 27, '#7a4b2a'); }
    }
    /* cámaras */
    (sel ? [] : s.cams).forEach(function (cm) {
      var x2 = Math.round(cm.x * Z), y2 = Math.round(cm.y * Z), lx = Math.round(Math.cos(cm.ang) * 6), ly = Math.round(Math.sin(cm.ang) * 6);
      ar(c, x2 - 8, y2 - 9, 16, 14, 'rgba(8,4,22,.3)'); ar(c, x2 - 7, y2 - 8, 14, 12, INK); ar(c, x2 - 6, y2 - 7, 12, 10, '#3a3e54'); ar(c, x2 - 6, y2 - 7, 12, 2, '#7a80a0');
      g_circle(c, x2 + lx / 2, y2 - 2 + ly / 2, 4, INK); g_circle(c, x2 + lx / 2, y2 - 2 + ly / 2, 3, '#1a2036'); px1(c, x2 + lx / 2 - 1, y2 - 3 + ly / 2, '#6a8cff');
      ar(c, x2 - 6, y2 - 9, 2, 2, cm.on ? (cm.aware > .1 ? '#ff2b2b' : (Math.floor(T * 2) % 2 ? '#ff5a5a' : '#661111')) : '#444');
    });
    c.restore();
  };
  function g_circle(c, cx, cy, r, col) { c.fillStyle = col; c.beginPath(); c.arc(Math.round(cx), Math.round(cy), r, 0, TAU); c.fill(); }
  function g_ring(c, cx, cy, r, col) { c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.arc(cx + .5, cy + .5, r, Math.PI, TAU); c.stroke(); }

  /* bolsas soltadas */
  G.drawDropsHD = function (c, s) {
    c.save(); c.setTransform(D, 0, 0, D, 0, 0);
    s.drops.forEach(function (d) {
      var x = Math.round(d.x * Z), y = Math.round(d.y * Z);
      ar(c, x - 10, y + 3, 22, 5, 'rgba(8,4,22,.35)'); ar(c, x - 9, y - 7, 18, 13, INK); ar(c, x - 8, y - 6, 16, 11, '#a8742e'); ar(c, x - 8, y - 6, 16, 2, '#e0aa58'); ar(c, x - 8, y + 2, 16, 3, '#7a5020');
      ar(c, x - 3, y - 9, 6, 3, '#6a4418'); ar(c, x - 2, y - 2, 4, 3, '#2a7a3a'); ar(c, x - 2, y - 3, 4, 1, '#7dff6a');
    });
    c.restore();
  };

  /* coches en alta resolución */
  function car(c, x, y, o, vertical) {
    c.save(); c.setTransform(D, 0, 0, D, 0, 0);
    var X = Math.round(x * Z), Y = Math.round(y * Z), col = o.color || '#3a4066', lt = mixc(col, .28), dk = mixc(col, -.35), L = 54, Wd = 28, i;
    if (vertical) {
      ar(c, X - 17, Y - 26, 36, 60, 'rgba(8,4,22,.34)');
      [[-16, -16], [12, -16], [-16, 10], [12, 10]].forEach(function (w) { ar(c, X + w[0], Y + w[1], 5, 12, INK); ar(c, X + w[0] + 1, Y + w[1] + 1, 3, 10, '#2a2c3a'); });
      ar(c, X - 14, Y - 27, 28, 54, INK); ar(c, X - 13, Y - 26, 26, 52, col); ar(c, X - 13, Y - 26, 26, 3, lt); ar(c, X - 13, Y - 26, 2, 52, lt); ar(c, X + 11, Y - 26, 2, 52, dk); ar(c, X - 13, Y + 24, 26, 2, dk);
      ar(c, X - 10, Y - 16, 20, 11, INK); ar(c, X - 9, Y - 15, 18, 9, '#1a2440'); ar(c, X - 9, Y - 15, 18, 2, '#4a6ab0'); for (i = 0; i < 6; i++) px1(c, X - 6 + i, Y - 8 - i + 3, 'rgba(255,255,255,.4)');
      ar(c, X - 9, Y - 4, 18, 14, mixc(col, .1)); ar(c, X - 9, Y - 4, 18, 1, lt); ar(c, X - 9, Y + 10, 18, 1, dk);
      ar(c, X - 9, Y + 12, 18, 7, INK); ar(c, X - 8, Y + 13, 16, 5, '#161e38'); ar(c, X - 8, Y + 13, 16, 1, '#3a52a0');
      ar(c, X - 12, Y - 26, 6, 3, '#fff2b0'); ar(c, X + 6, Y - 26, 6, 3, '#fff2b0'); ar(c, X - 12, Y + 23, 6, 3, '#ff3b3b'); ar(c, X + 6, Y + 23, 6, 3, '#ff3b3b');
      ar(c, X - 17, Y - 10, 3, 4, dk); ar(c, X + 14, Y - 10, 3, 4, dk);
    } else {
      var f = o.dir || 1;
      ar(c, X - 31, Y - 15, 62, 34, 'rgba(8,4,22,.34)');
      [[-20, -17], [10, -17], [-20, 9], [10, 9]].forEach(function (w) { ar(c, X + w[0], Y + w[1], 12, 6, INK); ar(c, X + w[0] + 1, Y + w[1] + 1, 10, 4, '#2a2c3a'); });
      ar(c, X - 28, Y - 14, 56, 28, INK); ar(c, X - 27, Y - 13, 54, 26, col); ar(c, X - 27, Y - 13, 54, 3, lt); ar(c, X - 27, Y + 11, 54, 2, dk);
      ar(c, X - 27, Y - 1, 54, 3, '#2858c8'); ar(c, X - 27, Y - 1, 54, 1, '#6a98ff');
      ar(c, X - 12, Y - 12, 22, 24, INK); ar(c, X - 11, Y - 11, 20, 22, '#1a2440'); ar(c, X - 11, Y - 11, 20, 2, '#4a6ab0'); for (i = 0; i < 7; i++) px1(c, X - 8 + i, Y - 3 - i + 6, 'rgba(255,255,255,.35)');
      var ph = Math.floor((o.t || 0) * 7) % 2;
      ar(c, X - 6, Y - 16, 6, 4, INK); ar(c, X - 5, Y - 15, 4, 3, ph ? '#ff2b2b' : '#7a1111'); ar(c, X, Y - 16, 6, 4, INK); ar(c, X + 1, Y - 15, 4, 3, ph ? '#1a40ff' : '#10206a');
      ar(c, X + (f > 0 ? 25 : -28), Y - 10, 3, 5, '#fff2b0'); ar(c, X + (f > 0 ? 25 : -28), Y + 5, 3, 5, '#fff2b0'); ar(c, X + (f > 0 ? -28 : 25), Y - 10, 3, 5, '#ff3b3b'); ar(c, X + (f > 0 ? -28 : 25), Y + 5, 3, 5, '#ff3b3b');
    }
    c.restore();
  }
  G.drawCarHD = car;
})();
