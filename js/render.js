/* PLAN B - render: pixel art noir con iluminación dinámica */
(function () {
  var G = globalThis.G, TS = G.TS, W = G.W, H = G.H, CW = W * TS, CH = H * TS, PI = Math.PI, TAU = PI * 2, Z = 3, RZ = G.RENDER_Z || Z;
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(x, y, s) { var n = Math.sin(x * 127.1 + y * 311.7 + (s || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
  function tc(v) { return Math.floor(v / TS); }
  function rect(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }
  function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  var THEMES = {
    joy: { fa: '#dccbb0', fb: '#d2bd9f', wallTop: '#245660', wallFront: '#17383f', brick: '#102a30', accent: '#ffcf33', amb: .58, ambRGB: '12,8,20', win: '#ffe2a8' },
    cas: { fa: '#8e2040', fb: '#7e1b38', dot: '#d9a441', wallTop: '#5a3a63', wallFront: '#3a2342', brick: '#2b1932', accent: '#ffcf33', amb: .76, win: '#ffd9a0' },
    ban: { fa: '#8d9db0', fb: '#7b8ca0', wallTop: '#5d7185', wallFront: '#3b4c5e', brick: '#2e3d4d', accent: '#59f0c4', amb: .74, win: '#bfe3ff' }
  };
  var OUT = { ground: '#58596a', ground2: '#4f5061', road: '#34364a', road2: '#2d2f41', side: '#767891', line: '#e9c946' };

  /* ---------- personas ---------- */
  var SKIN = '#e8b890';
  /* ---------- color ---------- */
  var SKIN = '#e8b890';
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
    function m(v) { return Math.max(0, Math.min(255, Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f))); }
    return 'rgb(' + m(r) + ',' + m(g) + ',' + m(b) + ')';
  }
  G.shade = shade;

  /* ---------- escudos de banda ---------- */
  G.gang = { name: 'LOS DEL PLAN B', color: '#ff4fa3', emblem: 'skull' };
  var EMB = {
    skull: ['01110', '11111', '10101', '01110', '01010'],
    crown: ['10101', '11111', '11111', '01110', '00000'],
    bolt: ['00110', '01100', '11111', '00110', '01100'],
    diamond: ['00100', '01110', '11111', '01110', '00100'],
    raven: ['10001', '11011', '01110', '00100', '00100'],
    fang: ['11111', '10101', '10101', '01010', '00100']
  };
  G.EMBLEMS = Object.keys(EMB);
  G.drawEmblem = function (c, name, x, y, col, px) {
    var m = EMB[name] || EMB.skull; px = px || 1; c.fillStyle = col;
    for (var r = 0; r < 5; r++) for (var k = 0; k < 5; k++) if (m[r].charAt(k) === '1') c.fillRect(x + k * px, y + r * px, px, px);
  };

  /* ---------- personajes (estilo pandilla, ~12x20 px) ---------- */
  var LOOK0 = { skin: '#e0b48a', hair: '#222222', style: 'short', pants: '#262a3a', shoes: '#e8e8e8' };
  var STAFF_SKIN = ['#f0c8a8', '#d9a97c', '#a8724a', '#f4d6b8'], STAFF_HAIR = ['#432b1a', '#a66a33', '#1c1c1c', '#c99a4a'];
  function P(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }

  function hairFront(c, L, b, hair) {
    var s = L.style;
    if (s === 'bald') return;
    if (s === 'afro') { P(c, -4, -20 + b, 8, 4, hair); P(c, -4, -17 + b, 1, 3, hair); P(c, 3, -17 + b, 1, 3, hair); return; }
    if (s === 'mohawk') { P(c, -1, -21 + b, 2, 5, hair); P(c, -3, -17 + b, 6, 1, shade(L.skin, -.25)); return; }
    if (s === 'bun') { P(c, -3, -18 + b, 6, 2, hair); P(c, -1, -21 + b, 3, 3, hair); P(c, -3, -16 + b, 1, 2, hair); P(c, 2, -16 + b, 1, 2, hair); return; }
    if (s === 'ponytail') { P(c, -3, -18 + b, 6, 2, hair); P(c, -3, -16 + b, 1, 1, hair); P(c, 2, -16 + b, 1, 1, hair); P(c, 3, -16 + b, 1, 5, hair); return; }
    if (s === 'spiky') { P(c, -3, -18 + b, 6, 2, hair); P(c, -3, -20 + b, 1, 2, hair); P(c, -1, -21 + b, 1, 3, hair); P(c, 1, -20 + b, 1, 2, hair); P(c, 2, -19 + b, 1, 1, hair); return; }
    if (s === 'cap') { var cp = L.cap || '#2f7a28'; P(c, -3, -18 + b, 6, 2, cp); P(c, -4, -16 + b, 8, 1, shade(cp, -.3)); P(c, -3, -17 + b, 6, 1, shade(cp, .2)); return; }
    P(c, -3, -18 + b, 6, 2, hair); P(c, -3, -16 + b, 1, 1, hair); P(c, 2, -16 + b, 1, 1, hair);
  }

  G.drawPerson = function (c, o) {
    var x = Math.round(o.x), y = Math.round(o.y), kind = o.kind || 'thief', L = {}, k;
    for (k in LOOK0) L[k] = LOOK0[k]; if (o.look) for (k in o.look) L[k] = o.look[k];
    var col = o.color || '#888888', st = o.state, fa = o.face || 0, cs = Math.cos(fa), sn = Math.sin(fa), gang = o.gang || G.gang, gc = gang.color;
    var jacket = shade(col, -.1), jlt = shade(col, .28), jd = shade(col, -.4), pants = L.pants, shoes = L.shoes, hair = L.hair, skin = L.skin, cap = null, badge = false, vest = false, helm = false, band = null;
    if (kind === 'guard') { jacket = '#33507a'; jlt = '#4a6a9a'; jd = '#243a5a'; pants = '#1c2a44'; shoes = '#111'; cap = '#22314d'; badge = true; hair = '#2a2018'; }
    else if (kind === 'cop') { jacket = '#2c4a8a'; jlt = '#4466aa'; jd = '#1f3566'; pants = '#16224a'; shoes = '#0b0b10'; cap = '#162447'; badge = true; hair = '#201810'; band = '#ffd23f'; }
    else if (kind === 'swat') { jacket = '#2b2f3a'; jlt = '#444a5a'; jd = '#1c1f27'; pants = '#1a1c22'; shoes = '#08080c'; helm = true; vest = true; }
    else if (kind === 'rival') { jacket = '#7a3fa8'; jlt = '#9a5fc8'; jd = '#522a75'; pants = '#1d1530'; shoes = '#d8d8e8'; hair = '#111'; band = '#b44cff'; gang = { color: '#b44cff', emblem: 'raven' }; gc = '#b44cff'; }
    else if (kind === 'staff') { var hu = (o.hue || 0) % 4; jacket = ['#f2f2f2', '#9fd0ff', '#ffd49f', '#c8ffb0'][hu]; jlt = shade(jacket, .3); jd = shade(jacket, -.28); pants = '#3a3a4c'; shoes = '#222'; skin = STAFF_SKIN[hu]; hair = STAFF_HAIR[hu]; L.style = hu === 2 ? 'afro' : (hu === 1 ? 'ponytail' : 'short'); }
    if (L.sprite && (G.kayHDReady() || G.spriteReady())) {
      var pose=G.kayHDReady()?G.kayPose(o):null,frame=pose&&G.KAY_HD_ATLAS.sprites[pose.key];
      if (st!=='down'||frame) {
        var rx=8.6,ry=2.8,opacity=.42;
        if(frame){
          var grounded=/_down$|_dead$/.test(pose.key);
          rx=grounded?Math.max(5.5,frame.rect[2]/12*.88):Math.max(4.5,Math.min(7.5,frame.rect[2]/12));
          ry=grounded?Math.max(2.4,Math.min(4.5,frame.rect[3]/17)):2.25;
          if(grounded)opacity=.29;
          if(pose.lift){rx*=.92;opacity=.34;}
        }
        c.fillStyle='rgba(8,4,22,'+opacity+')';c.beginPath();c.ellipse(x,y-.5,rx,ry,0,0,6.2832);c.fill();
      }
      o.masked = o.masked; G.drawSpriteChar(c, o); return;
    }
    if (st === 'down') {
      c.save(); c.translate(x, y); P(c, -8, -2, 16, 4, 'rgba(0,0,0,.4)'); P(c, -6, -6, 9, 5, jacket); P(c, -6, -6, 9, 1, jlt); P(c, 3, -5, 5, 3, pants); P(c, 8, -5, 1, 3, shoes);
      P(c, -10, -7, 4, 5, skin); P(c, -10, -8, 4, 2, hair); P(c, -3, -5, 2, 1, '#ff4d6a'); c.restore(); return;
    }
    if (st === 'cowered') {
      c.save(); c.translate(x, y); P(c, -5, -1, 10, 3, 'rgba(0,0,0,.35)'); P(c, -4, -7, 8, 6, jacket); P(c, -4, -7, 8, 1, jlt); P(c, -3, -11, 6, 5, skin); P(c, -3, -12, 6, 2, hair);
      P(c, -5, -11, 2, 5, jd); P(c, 3, -11, 2, 5, jd); P(c, -3, -2, 2, 2, pants); P(c, 1, -2, 2, 2, pants); c.restore(); return;
    }
    var moving = (st === 'move' || st === 'patrol'), fr = moving ? Math.floor((o.walk || 0) / 4) % 4 : 0, b = (fr === 1 || fr === 3) ? -1 : 0;
    var dir = Math.abs(cs) > Math.abs(sn) * 1.15 ? 'side' : (sn > 0 ? 'down' : 'up'), flip = dir === 'side' && cs < 0;
    var masked = kind === 'thief' || kind === 'rival' ? o.masked !== false : false, mask = o.mask;
    c.save(); c.translate(x, y); if (flip) c.scale(-1, 1);
    P(c, -6, -2, 12, 4, 'rgba(0,0,0,.35)');
    var bw = L.bulk ? 5 : 4;
    /* piernas */
    if (dir === 'side') {
      var sw = [0, 2, 0, -2][fr];
      P(c, -2 + sw, -5, 3, 3, shade(pants, -.2)); P(c, -2 + sw, -2, 4, 2, shoes);
      P(c, -1 - sw, -5, 3, 3, pants); P(c, -1 - sw, -2, 4, 2, shoes);
    } else {
      var lo = fr === 1 ? -1 : 0, ro = fr === 3 ? -1 : 0;
      P(c, -3, -5 + lo, 3, 3, pants); P(c, -3, -2 + lo, 3, 2, shoes); P(c, 0, -5 + ro, 3, 3, pants); P(c, 0, -2 + ro, 3, 2, shoes);
      if (kind === 'thief') { P(c, -3, -4 + lo, 1, 2, gc); }
    }
    /* torso */
    var tw = dir === 'side' ? 3 : bw;
    P(c, -tw, -11 + b, tw * 2, 6, jacket); P(c, -tw, -11 + b, tw * 2, 1, jlt); P(c, -tw, -6 + b, tw * 2, 1, jd);
    if (vest) { P(c, -tw + 1, -10 + b, tw * 2 - 2, 4, '#15171d'); P(c, -tw + 1, -8 + b, tw * 2 - 2, 1, '#2a2d38'); }
    if (dir === 'down') {
      if (kind === 'thief' || kind === 'rival') { P(c, -2, -11 + b, 4, 1, gc); P(c, 0, -10 + b, 1, 4, jd); if (L.chain) { P(c, -2, -10 + b, 4, 1, L.chain); P(c, 0, -9 + b, 1, 1, L.chain); } if (kind === 'thief') P(c, -tw, -7 + b, 2, 1, gc); }
      else if (kind === 'staff') { P(c, 0, -10 + b, 1, 5, '#c33'); P(c, -2, -10 + b, 4, 1, '#fff'); }
      if (badge) P(c, 1, -9 + b, 2, 2, '#ffd23f');
      if (kind === 'cop' || kind === 'guard') P(c, -3, -8 + b, 2, 1, '#111');
    } else if (dir === 'up') {
      if (kind === 'thief' || kind === 'rival') G.drawEmblem(c, gang.emblem, -2, -10 + b, gc);
      else if (kind === 'cop') P(c, -3, -10 + b, 6, 2, '#ffd23f'); else if (kind === 'guard') P(c, -3, -10 + b, 6, 2, '#9fb8e0');
    } else { if (kind === 'thief' || kind === 'rival') P(c, -3, -7 + b, 6, 1, gc); }
    /* mochila / bolsa */
    if (o.bag > 0) {
      if (dir === 'up') { P(c, -4, -10 + b, 8, 5, '#c98b3a'); P(c, -4, -10 + b, 8, 1, '#e8b25a'); P(c, -4, -7 + b, 8, 1, '#8a5c22'); }
      else { P(c, -tw - 3, -9 + b, 3, 5, '#c98b3a'); P(c, -tw - 3, -9 + b, 3, 1, '#e8b25a'); if (o.bag > 2) P(c, -tw - 4, -8 + b, 1, 3, '#c98b3a'); }
    }
    /* brazos */
    if (o.handsUp) {
      P(c, -tw - 2, -17 + b, 2, 7, jd); P(c, tw, -17 + b, 2, 7, jd); P(c, -tw - 2, -18 + b, 2, 2, skin); P(c, tw, -18 + b, 2, 2, skin);
    } else if (dir === 'side') {
      P(c, 0, -10 + b, 2, 5, jd); P(c, 0, -5 + b, 2, 1, gc); P(c, 0, -4 + b, 2, 1, skin);
    } else {
      P(c, -tw - 2, -10 + b, 2, 5, jd); P(c, tw, -10 + b, 2, 5, jd);
      if (kind === 'thief') { P(c, -tw - 2, -6 + b, 2, 1, gc); P(c, tw, -6 + b, 2, 1, gc); }
      P(c, -tw - 2, -5 + b, 2, 1, L.gloves ? '#222' : skin); P(c, tw, -5 + b, 2, 1, L.gloves ? '#222' : skin);
      if (L.tattoo && dir === 'down') { P(c, -tw - 2, -9 + b, 2, 1, L.tattoo); P(c, tw, -8 + b, 2, 1, L.tattoo); }
    }
    /* cabeza */
    var hx = dir === 'side' ? -2 : -3, hw = dir === 'side' ? 5 : 6;
    P(c, hx, -17 + b, hw, 6, skin); P(c, hx, -12 + b, hw, 1, shade(skin, -.18));
    if (dir === 'down') {
      P(c, -2, -15 + b, 1, 1, '#111'); P(c, 1, -15 + b, 1, 1, '#111'); P(c, -1, -13 + b, 2, 1, shade(skin, -.35));
      if (L.glasses) { P(c, -3, -15 + b, 6, 1, L.glasses); P(c, -3, -16 + b, 6, 1, shade(skin, -.1)); }
    } else if (dir === 'side') { P(c, 1, -15 + b, 1, 1, '#111'); P(c, 2, -14 + b, 1, 1, shade(skin, -.2)); if (L.glasses) P(c, 0, -15 + b, 3, 1, L.glasses); }
    /* pelo / gorra / casco */
    if (helm) { P(c, hx - 1, -19 + b, hw + 2, 4, '#15171d'); P(c, hx - 1, -16 + b, 1, 3, '#15171d'); P(c, hx + hw, -16 + b, 1, 3, '#15171d'); P(c, hx, -16 + b, hw, 2, '#0a0b10'); if (dir !== 'up') P(c, hx + 1, -15 + b, hw - 2, 1, '#38e8ff'); }
    else if (cap) {
      P(c, -3, -18 + b, 6, 2, cap); P(c, -4, -16 + b, 8, 1, shade(cap, -.3)); if (band) P(c, -3, -17 + b, 6, 1, band); if (kind === 'cop' && dir === 'down') P(c, -1, -18 + b, 2, 1, '#ffd23f');
    }
    else if (dir === 'up') { P(c, -3, -17 + b, 6, 6, hair); if (L.style === 'cap') { P(c, -3, -18 + b, 6, 3, L.cap || '#2f7a28'); } else if (L.style === 'afro') { P(c, -4, -20 + b, 8, 5, hair); } else if (L.style === 'mohawk') { P(c, -1, -21 + b, 2, 5, hair); P(c, -3, -17 + b, 6, 6, shade(hair, -.7)); P(c, -1, -17 + b, 2, 6, hair); } else if (L.style === 'bun') { P(c, -1, -21 + b, 3, 3, hair); } else if (L.style === 'ponytail') { P(c, 0, -11 + b, 2, 5, hair); } else if (L.style === 'spiky') { P(c, -3, -20 + b, 1, 2, hair); P(c, -1, -21 + b, 1, 3, hair); P(c, 1, -20 + b, 1, 2, hair); } }
    else if (dir === 'side') { P(c, -3, -18 + b, 6, 3, hair); P(c, -3, -15 + b, 2, 4, hair); if (L.style === 'cap') { P(c, -3, -18 + b, 6, 2, L.cap || '#2f7a28'); P(c, 2, -16 + b, 3, 1, shade(L.cap || '#2f7a28', -.3)); } else if (L.style === 'afro') P(c, -4, -20 + b, 7, 4, hair); else if (L.style === 'mohawk') P(c, -2, -21 + b, 3, 4, hair); else if (L.style === 'ponytail') P(c, -4, -15 + b, 1, 5, hair); }
    else hairFront(c, L, b, hair);
    /* máscaras */
    if (masked) {
      if (mask === 'skull') { if (dir !== 'up') { P(c, hx, -17 + b, hw, 6, '#f2f2f2'); P(c, hx + 1, -16 + b, 1, 2, '#111'); P(c, hx + hw - 2, -16 + b, 1, 2, '#111'); P(c, hx + 2, -14 + b, 1, 1, '#999'); P(c, hx + 1, -12 + b, hw - 2, 1, '#111'); P(c, hx + 2, -12 + b, 1, 1, '#f2f2f2'); } }
      else if (mask === 'visor') { if (dir !== 'up') { P(c, hx, -16 + b, hw, 2, '#10131f'); P(c, hx + 1, -15 + b, hw - 2, 1, '#38e8ff'); P(c, hx, -13 + b, hw, 2, '#10131f'); } else P(c, hx, -15 + b, hw, 2, '#10131f'); }
      else if (mask === 'bandana') { if (dir !== 'up') { P(c, hx, -14 + b, hw, 3, '#ffd23f'); P(c, hx + 1, -13 + b, 1, 1, '#a07a00'); P(c, hx + hw - 2, -13 + b, 1, 1, '#a07a00'); P(c, hx, -12 + b, hw, 1, '#e0b000'); } P(c, hx, -17 + b, hw, 1, '#ffd23f'); }
      else if (mask === 'hood') { P(c, hx - 1, -19 + b, hw + 2, 4, '#2f7a28'); P(c, hx - 1, -16 + b, 1, 6, '#2f7a28'); P(c, hx + hw, -16 + b, 1, 6, '#2f7a28'); if (dir !== 'up') { P(c, hx + 1, -16 + b, hw - 2, 4, '#12121a'); P(c, hx + 1, -15 + b, 1, 1, '#fff'); P(c, hx + hw - 2, -15 + b, 1, 1, '#fff'); } else P(c, hx, -16 + b, hw, 5, '#2f7a28'); }
      else if (mask === 'cat') { P(c, hx, -20 + b, 2, 3, '#b78cff'); P(c, hx + hw - 2, -20 + b, 2, 3, '#b78cff'); if (dir !== 'up') { P(c, hx, -17 + b, hw, 6, '#d9c2ff'); P(c, hx + 1, -15 + b, 1, 1, '#111'); P(c, hx + hw - 2, -15 + b, 1, 1, '#111'); P(c, hx + 2, -13 + b, 1, 1, '#ff6fa0'); } else P(c, hx, -17 + b, hw, 6, '#c8aaff'); }
      else if (mask === 'clown') { P(c, hx - 2, -18 + b, 2, 3, '#ff8a3d'); P(c, hx + hw, -18 + b, 2, 3, '#ff8a3d'); if (dir !== 'up') { P(c, hx, -17 + b, hw, 6, '#fff'); P(c, hx + 1, -15 + b, 1, 1, '#111'); P(c, hx + hw - 2, -15 + b, 1, 1, '#111'); P(c, hx + 2, -14 + b, 1, 2, '#e22'); P(c, hx + 1, -12 + b, hw - 2, 1, '#e22'); } }
    }
    c.restore();
    /* arma */
    if (o.gun && !o.handsUp) {
      var ax = cs, ay = sn, gy = y - 8 + b;
      c.fillStyle = '#15151c'; for (var kk = 3; kk < 8; kk++) c.fillRect(Math.round(x + ax * kk), Math.round(gy + ay * kk * .8), 1, 1);
      c.fillStyle = '#9a9aa8'; c.fillRect(Math.round(x + ax * 8), Math.round(gy + ay * 6.4), 1, 1);
    }
  };

  /* retratos para la interfaz */
  G.portrait = function (canvas, def, scale, extra) {
    var c = canvas.getContext('2d'); c.imageSmoothingEnabled = false; c.clearRect(0, 0, canvas.width, canvas.height);
    if (def.look && def.look.sprite && (G.kayHDReady() || G.spriteReady())) {
      if (G.drawKayPortrait(canvas)) return;
      if (G.spriteReady()) { var m = G.KAY_ATLAS['front_smirk'], sc = Math.max(1, Math.floor(Math.min(canvas.width / 38, canvas.height / 44))); c.drawImage(G.SPR.atlas, 13, m[0] * 64 + 1, 38, 44, Math.round((canvas.width - 38 * sc) / 2), Math.max(0, canvas.height - 44 * sc - 1), 38 * sc, 44 * sc); }
      return;
    }
    var sc = Math.max(2, Math.floor(canvas.height / 16));
    c.save(); c.scale(sc, sc);
    G.drawPerson(c, { x: canvas.width / sc / 2, y: canvas.height / sc + 4, color: def.color, mask: def.mask, look: def.look, face: Math.PI / 2, gun: false, state: 'idle' });
    c.restore();
  };

  /* ---------- coches ---------- */
  function drawCarV(c, x, y, o) {
    x = Math.round(x); y = Math.round(y); var col = o.color || '#3a3f5a';
    rect(c, x - 6, y - 9, 12, 20, 'rgba(0,0,0,.35)');
    rect(c, x - 5, y - 9, 10, 18, col); rect(c, x - 5, y - 9, 10, 1, shade(col, .3)); rect(c, x - 4, y - 4, 8, 5, '#10131f'); rect(c, x - 4, y - 4, 8, 1, '#2b3550');
    rect(c, x - 4, y + 2, 8, 4, shade(col, -.2)); rect(c, x - 6, y - 6, 1, 3, '#111'); rect(c, x + 5, y - 6, 1, 3, '#111'); rect(c, x - 6, y + 3, 1, 3, '#111'); rect(c, x + 5, y + 3, 1, 3, '#111');
    rect(c, x - 4, y + 8, 2, 1, '#ff3b3b'); rect(c, x + 2, y + 8, 2, 1, '#ff3b3b'); rect(c, x - 4, y - 9, 2, 1, '#fff2b0'); rect(c, x + 2, y - 9, 2, 1, '#fff2b0');
  }
  function drawCarH(c, x, y, o) {
    x = Math.round(x); y = Math.round(y); var col = o.color || '#e8e8f0', f = o.dir || 1;
    rect(c, x - 10, y - 5, 20, 12, 'rgba(0,0,0,.35)');
    rect(c, x - 9, y - 5, 18, 10, col); rect(c, x - 9, y - 5, 18, 1, '#fff'); rect(c, x - 4, y - 4, 8, 8, '#10131f'); rect(c, x - 9, y + 1, 18, 1, '#2858c8');
    rect(c, x - 7, y - 6, 3, 1, '#111'); rect(c, x + 4, y - 6, 3, 1, '#111'); rect(c, x - 7, y + 5, 3, 1, '#111'); rect(c, x + 4, y + 5, 3, 1, '#111');
    var ph = Math.floor((o.t || 0) * 7) % 2;
    rect(c, x - 1, y - 6, 2, 1, '#fff'); rect(c, x - 3, y - 5, 3, 1, ph ? '#ff2b2b' : '#7a1111'); rect(c, x, y - 5, 3, 1, ph ? '#1a40ff' : '#10206a');
    rect(c, x + (f > 0 ? 8 : -9), y - 4, 1, 2, '#fff2b0'); rect(c, x + (f > 0 ? 8 : -9), y + 1, 1, 2, '#fff2b0');
  }

  /* ---------- objetos ---------- */
  function drawObjects(c, s, T) {
    var tt = T;
    for (var i = 0; i < s.objs.length; i++) {
      var o = s.objs[i], px = o.tx * TS, py = o.ty * TS, prog = 0;
      s.thieves.forEach(function (th) { if (th.state === 'work' && th.work && th.task && th.task.ref === o) prog = th.work.prog; });
      var live = prog > 0 && !o.taken;
      if (o.ch === 'C') {
        rect(c, px, py + 5, TS, 5, '#3b2a22'); rect(c, px, py + 5, TS, 1, '#6b4a3a');
        if (!o.taken) {
          rect(c, px + 1, py + 1, TS - 2, 5, 'rgba(180,235,255,.55)'); rect(c, px + 1, py + 1, TS - 2, 1, '#fff'); rect(c, px + 2, py + 2, 1, 3, 'rgba(255,255,255,.7)');
          var tw = Math.sin(tt * 4 + o.tx * 3 + o.ty) > .2;
          rect(c, px + 3, py + 3, 2, 2, '#ff4fa3'); rect(c, px + 6, py + 3, 2, 2, '#4fd8ff'); if (tw) { rect(c, px + 4, py + 2, 1, 1, '#fff'); rect(c, px + 7, py + 2, 1, 1, '#fff'); }
          if (live) { rect(c, px + 1, py - 2, TS - 2, 1, '#00000088'); rect(c, px + 1, py - 2, Math.round((TS - 2) * prog), 1, '#ffd23f'); }
        } else { rect(c, px + 1, py + 3, TS - 2, 2, '#1c1218'); c.fillStyle = 'rgba(200,240,255,.8)'; c.fillRect(px + 1, py + 1, 2, 1); c.fillRect(px + 5, py + 2, 1, 1); c.fillRect(px + 8, py + 1, 1, 2); c.fillRect(px + 3, py + 5, 1, 1); }
      } else if (o.ch === 'R') {
        rect(c, px, py + 3, TS, 7, '#b8956a'); rect(c, px, py + 3, TS, 1, '#e3c391'); rect(c, px + 2, py, 6, 4, '#2c3548'); rect(c, px + 3, py + 1, 4, 2, o.taken ? '#222' : '#7dff6a');
        if (o.taken) rect(c, px + 1, py + 6, TS - 2, 2, '#241a12'); else rect(c, px + 2, py + 6, 6, 1, '#7dff6a');
        if (live) { rect(c, px + 1, py - 2, TS - 2, 1, '#00000088'); rect(c, px + 1, py - 2, Math.round((TS - 2) * prog), 1, '#ffd23f'); }
      } else if (o.ch === 'S') {
        rect(c, px + 1, py + 1, TS - 2, TS - 1, '#6d7686'); rect(c, px + 1, py + 1, TS - 2, 1, '#aab3c4'); rect(c, px + 2, py + 2, TS - 4, TS - 4, o.taken ? '#15161c' : '#4b5363');
        if (!o.taken) { rect(c, px + 4, py + 4, 3, 3, live ? '#38e8ff' : '#c2cadb'); rect(c, px + 5, py + 5, 1, 1, '#222'); } else { rect(c, px + 2, py + 2, 2, TS - 4, '#8b94a6'); }
        if (live) { rect(c, px + 1, py - 2, TS - 2, 1, '#00000088'); rect(c, px + 1, py - 2, Math.round((TS - 2) * prog), 1, '#38e8ff'); }
      } else if (o.ch === 'V') {
        rect(c, px - 1, py - 1, TS + 2, TS + 2, '#59606e'); rect(c, px, py, TS, TS, '#8d95a6'); rect(c, px, py, TS, 1, '#d4dbe8');
        c.fillStyle = o.taken ? '#15161c' : '#ffd23f'; c.beginPath(); c.arc(px + 5, py + 5, 3, 0, TAU); c.fill(); rect(c, px + 4, py + 1, 2, 8, o.taken ? '#2b2f3a' : '#b8860b'); rect(c, px + 1, py + 4, 8, 2, o.taken ? '#2b2f3a' : '#b8860b');
        if (live) { rect(c, px, py - 3, TS, 1, '#00000088'); rect(c, px, py - 3, Math.round(TS * prog), 1, '#ffb347'); }
      } else if (o.ch === 'T') {
        rect(c, px + 1, py, TS - 2, TS, '#2b2540'); rect(c, px + 1, py, TS - 2, 1, '#6d5b9a');
        var fl = o.taken ? 0 : (Math.floor(tt * 6 + o.tx * 2) % 3);
        rect(c, px + 2, py + 1, TS - 4, 4, o.taken ? '#111' : ['#ff4f6a', '#ffd23f', '#59f0c4'][fl]); rect(c, px + 2, py + 6, 2, 1, o.taken ? '#333' : '#ff4f6a'); rect(c, px + 5, py + 6, 2, 1, o.taken ? '#333' : '#ffd23f'); rect(c, px + 3, py + 8, 4, 1, '#111');
        if (live) { rect(c, px + 1, py - 2, TS - 2, 1, '#00000088'); rect(c, px + 1, py - 2, Math.round((TS - 2) * prog), 1, '#ffd23f'); }
      }
    }
    /* mesas y puertas y panel, desde tiles */
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = s.tiles[y][x], q = x * TS, r = y * TS;
      if (ch === 'U') { rect(c, q + 1, r + 2, TS - 2, TS - 3, '#1f6b46'); rect(c, q + 1, r + 2, TS - 2, 1, '#4fbf86'); rect(c, q, r + 1, TS, 1, '#6b4a2e'); rect(c, q + 3, r + 4, 2, 2, '#ff4f6a'); rect(c, q + 6, r + 5, 2, 2, '#ffd23f'); }
      else if (ch === '+') {
        var fr = (y === 8 || y === 9 || y === 15) && true; rect(c, q + 1, r + 1, TS - 2, TS - 1, '#7a4b2a'); rect(c, q + 1, r + 1, TS - 2, 1, '#b57a47'); rect(c, q + 4, r + 4, 2, 3, '#ffd23f'); rect(c, q + 4, r + 4, 2, 1, '#fff2a8');
        if (T % .9 < .12) rect(c, q + 4, r + 5, 1, 1, '#fff');
      } else if (ch === 'A') {
        rect(c, q, r, TS, TS, '#3d3f4f'); rect(c, q + 1, r + 1, TS - 2, TS - 3, '#262836'); var on = !s.panelOff;
        rect(c, q + 2, r + 2, 2, 2, on ? (s.alarm.on ? (Math.floor(T * 8) % 2 ? '#ff2b2b' : '#7a1111') : '#ff5a5a') : '#7dff6a'); rect(c, q + 5, r + 2, 3, 1, '#888'); rect(c, q + 5, r + 4, 3, 1, '#888'); rect(c, q + 2, r + 6, 6, 1, '#555');
        if (s.panel && !s.panel.done) { s.thieves.forEach(function (th) { if (th.state === 'work' && th.work && th.work.kind === 'hack' && th.task && th.task.kind === 'panel') { rect(c, q, r - 3, TS, 1, '#00000088'); rect(c, q, r - 3, Math.round(TS * th.work.prog), 1, '#38e8ff'); } }); }
      } else if (ch === 'o' && s.T.tiles[y][x] === '+') {
        rect(c, q, r + 1, 2, TS - 1, '#7a4b2a'); rect(c, q, r + 1, 1, TS - 1, '#b57a47');
      }
    }
    /* cámaras */
    s.cams.forEach(function (cm) {
      var x2 = Math.round(cm.x), y2 = Math.round(cm.y); rect(c, x2 - 3, y2 - 3, 6, 6, '#20222e'); rect(c, x2 - 2, y2 - 2, 4, 4, '#3d4157');
      c.fillStyle = cm.on ? '#222' : '#222'; c.fillRect(x2 + Math.round(Math.cos(cm.ang) * 3) - 1, y2 + Math.round(Math.sin(cm.ang) * 3) - 1, 2, 2);
      rect(c, x2 - 2, y2 - 3, 1, 1, cm.on ? (cm.aware > .1 ? '#ff2b2b' : (Math.floor(T * 2) % 2 ? '#ff5a5a' : '#661111')) : '#444');
    });
  }

  /* ---------- clase Renderer ---------- */
  function Renderer(canvas) {
    this.disp = canvas; this.dctx = canvas.getContext('2d'); this.cv = mk(CW * RZ, CH * RZ); this.ctx = this.cv.getContext('2d'); this.ctx.imageSmoothingEnabled = false; this.ctx.setTransform(RZ, 0, 0, RZ, 0, 0);
    this.camX = CW / 2; this.camY = CH / 2; this.insets = { l: 0, t: 0, r: 0, b: 0 }; this.lupa = false; this.lupaBox = null; this.heistBox = null; this.mode = 'follow'; this.selId = null; this.vw = CW; this.vh = CH; this.camInit = false;
    this.scene = mk(CW * RZ, CH * RZ); this.sc = this.scene.getContext('2d'); this.sc.imageSmoothingEnabled = false; this.sc.setTransform(RZ, 0, 0, RZ, 0, 0);
    this.light = mk(CW * Z, CH * Z); this.lc = this.light.getContext('2d'); this.lc.setTransform(Z, 0, 0, Z, 0, 0);
    this.bloom = mk(CW >> 2, CH >> 2); this.bc = this.bloom.getContext('2d'); this.bloom2 = mk(CW >> 2, CH >> 2); this.b2c = this.bloom2.getContext('2d'); this.bloom3 = mk(CW >> 4, CH >> 4); this.b3c = this.bloom3.getContext('2d');
    this.vig = mk(CW * Z, CH * Z); var vg = this.vig.getContext('2d'); vg.setTransform(Z, 0, 0, Z, 0, 0); var gr = vg.createRadialGradient(CW / 2, CH / 2, CH * .38, CW / 2, CH / 2, CW * .62);
    gr.addColorStop(0, 'rgba(0,0,10,0)'); gr.addColorStop(1, 'rgba(0,0,10,.62)'); vg.fillStyle = gr; vg.fillRect(0, 0, CW, CH);
    this.rain = []; var rg = G.mulberry(9); for (var i = 0; i < 90; i++) this.rain.push({ x: rg() * CW, y: rg() * CH, v: 160 + rg() * 90, l: 4 + rg() * 5 });
    this.splash = []; this.static = null; this.sim = null; this.T = 0; this.lampCache = null;
  }
  /* encuadre del atraco entero: local, coche y acera, en unidades de mundo */
  function heistBox(s) {
    var x0 = W, x1 = 0, y0 = H, y1 = 0;
    s.tiles.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] === '#' || row[x] === 'w') { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); } });
    var cx = s.car.x / TS, cy = s.car.y / TS;
    x0 = Math.max(0, Math.min(x0 - .5, cx - 2)); x1 = Math.min(W, Math.max(x1 + .5, cx + 2));
    y0 = Math.max(0, Math.min(y0 - .3, cy - 2)); y1 = Math.min(H, Math.max(y1 + 3, cy + 2));
    return { x0: x0 * TS, y0: y0 * TS, x1: x1 * TS, y1: y1 * TS };
  }
  Renderer.prototype.setSim = function (s) {
    this.sim = s; this.depthPlants = []; this.visualSconces = [];
    var usePlants = s.T.theme === 'joy' && G.propReady && G.propReady();
    if (usePlants) s.T.tiles.forEach(function (row, ty) {
      for (var tx=0; tx<row.length; tx++) {
        if (row[tx] === 'p') this.depthPlants.push({tx:tx, ty:ty});
        if (G.isJoySconce(s.T.tiles, tx, ty)) this.visualSconces.push({x:(tx+.5)*TS, y:ty*TS+21/Z});
      }
    }, this);
    this.static = G.renderStatic(s.T.tiles, s.T.theme, s.T.index + 3, usePlants);
    this.lampCache = null; this.lampT = 0;
    this.heistBox = heistBox(s);
  };

  Renderer.prototype.visPoly = function (s, x, y, a0, fov, range, n) {
    var pts = [], full = fov >= TAU - .05;
    if (!full) pts.push([x, y]);
    for (var i = 0; i <= n; i++) { var a = a0 - fov / 2 + fov * i / n, d = G.castRay(s, x, y, a, range); pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d]); }
    return pts;
  };
  Renderer.prototype.cut = function (pts, x, y, r, a, g) {
    var lc = this.lc; if (!pts.length) return;
    var gr = lc.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(0,0,0,' + a + ')'); gr.addColorStop(.6, 'rgba(0,0,0,' + a * .55 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = gr; lc.beginPath(); lc.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) lc.lineTo(pts[i][0], pts[i][1]); lc.closePath(); lc.fill();
  };
  Renderer.prototype.tint = function (pts, x, y, r, col, a) {
    var c = this.sc; if (!pts.length) return;
    var gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill();
  };

  Renderer.prototype.draw = function (s, T, dtReal) {
    this.T = T; var c = this.sc, th = THEMES[s.T.theme];
    c.globalCompositeOperation = 'source-over'; c.drawImage(this.static, 0, 0, CW, CH);
    /* capa intro: zoom */
    G.drawObjectsHD(c, s, T);
    G.drawDropsHD(c, s);
    /* coche aparcado */
    var car = s.car; if (car.state !== 'gone') G.drawCarHD(c, car.x, car.y, { color: '#3a4066' }, true);
    /* entidades ordenadas por y */
    var ents = [];
    s.staff.forEach(function (e) { ents.push({ y: e.y, f: function () { G.drawPerson(c, { x: e.x, y: e.y, kind: 'staff', hue: e.hue, state: e.state === 'cowered' ? 'cowered' : 'idle', handsUp: e.state === 'held', face: e.face }); if (e.aware > .2 && e.state === 'idle') { rect(c, Math.round(e.x) - 1, Math.round(e.y) - 25, 2, 3, '#ffd23f'); rect(c, Math.round(e.x) - 1, Math.round(e.y) - 21, 2, 1, '#ffd23f'); } } }); });
    s.guards.forEach(function (g) {
      ents.push({ y: g.y, f: function () {
        G.drawPerson(c, { x: g.x, y: g.y, kind: 'guard', face: g.face, walk: g.walk || 0, state: g.state === 'ko' ? 'down' : (g.state === 'patrol' || g.state === 'suspicious' ? 'patrol' : 'fight'), gun: g.state === 'alert' });
        if (g.state === 'alert') { rect(c, Math.round(g.x) - 1, Math.round(g.y) - 25, 2, 3, '#ff4d4d'); rect(c, Math.round(g.x) - 1, Math.round(g.y) - 21, 2, 1, '#ff4d4d'); }
        else if (g.state === 'suspicious') { G.drawText(c, '?', Math.round(g.x) - 1, Math.round(g.y) - 26, '#ffd23f', 1); }
        else if (g.aware > .2) { rect(c, Math.round(g.x) - 1, Math.round(g.y) - 25, 2, 3, '#ffd23f'); rect(c, Math.round(g.x) - 1, Math.round(g.y) - 21, 2, 1, '#ffd23f'); }
      } });
    });
    s.cops.concat(s.rivals).forEach(function (p) { if (p.hp <= 0) return; ents.push({ y: p.y, f: function () { G.drawPerson(c, { x: p.x, y: p.y, kind: p.swat ? 'swat' : (s.rivals.indexOf(p) >= 0 ? 'rival' : 'cop'), face: p.face, walk: p.walk || 0, state: 'move', gun: true }); } }); });
    s.thieves.forEach(function (t) {
      if (t.state === 'inCar' || t.state === 'gone' || t.state === 'arrested') return;
      ents.push({ y: t.y, f: function () {
        var aimed = (t.state === 'fight') || (t.state === 'work' && t.work && t.work.kind === 'aim');
        var rescue=s.thieves.find(function(a){return a.state==='work'&&a.work&&a.work.kind==='revive'&&a.work.tgt===t;});
        var rescueProgress=rescue?rescue.work.prog:0;
        G.drawPerson(c, { id: t.id, weaponVisual:t.weaponVisual||t.def.weaponVisual, T: T, simT: s.phase==='intro'?s.introT:s.t, workKind:t.work&&t.work.kind, workTime:t.work&&t.work.t, workProgress:t.work&&t.work.prog, shotAge:s.t-t.lastShotT, hurtAge:s.t-t.lastHurtT, downAge:s.t-t.downT, revivedAge:s.t-t.revivedT, rescueProgress:rescueProgress, pickupAge:s.t-t.pickupT, smashAge:s.t-t.lastSmashT, alarm: s.alarm.on, flee: t.flee, work: t.state === 'work' && t.work && t.work.kind !== 'aim', x: t.x, y: t.y, kind: 'thief', look: t.def.look, color: t.color, mask: t.def.mask, masked: t.mask, face: t.face, walk: t.walk, state: t.state === 'work' ? (t.work && t.work.kind === 'aim' ? 'fight' : 'idle') : t.state, gun: aimed || (t.state !== 'down' && t.mask && t.state === 'move' && s.alarm.on), bag: t.bag.length });
        /* barra de vida si herido */
        if (t.state !== 'down' && t.hp < t.maxHp) { rect(c, Math.round(t.x) - 4, Math.round(t.y) - 24, 8, 1, '#00000099'); rect(c, Math.round(t.x) - 4, Math.round(t.y) - 24, Math.max(1, Math.round(8 * t.hp / t.maxHp)), 1, t.hp / t.maxHp > .4 ? '#7dff6a' : '#ff4d6a'); }
        if (t.state === 'work' && t.work) { var wcol = t.work.kind === 'hack' ? '#38e8ff' : t.work.kind === 'revive' ? '#7dff6a' : t.work.kind === 'aim' ? '#ffd23f' : '#ffd23f'; rect(c, Math.round(t.x) - 4, Math.round(t.y) - 24, 8, 2, '#00000099'); rect(c, Math.round(t.x) - 4, Math.round(t.y) - 24, Math.round(8 * t.work.prog), 2, wcol); }
      } });
    });
    s.objs.forEach(function (o) { if (G.isDepthObject(s, o)) ents.push({ y: (o.ty + 1) * TS - .5, f: function () { G.drawObjectsHD(c, s, T, o); } }); });
    (this.depthPlants || []).forEach(function (p) {
      ents.push({ y: (p.ty + 1) * TS - 2 / Z, f: function () { G.drawPalmProp(c, p.tx, p.ty); } });
    });
    ents.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.f(); });
    /* selección y órdenes manuales */
    var selId = this.selId; s.thieves.forEach(function (t) {
      if (t.state === 'inCar' || t.state === 'gone' || t.state === 'arrested' || t.state === 'down') return;
      var isSel = t.id === selId, X = Math.round(t.x), Y = Math.round(t.y);
      if (isSel) { var pu = (Math.sin(T * 7) + 1) / 2; c.strokeStyle = '#38e8ff'; c.globalAlpha = .55 + pu * .45; c.lineWidth = 1; c.beginPath(); c.ellipse(X, Y + 1, 7 + pu, 3.4 + pu * .5, 0, 0, 6.2832); c.stroke(); c.globalAlpha = 1; rect(c, X - 1, Y - 30 - Math.round(pu * 2), 3, 2, '#38e8ff'); rect(c, X, Y - 28 - Math.round(pu * 2), 1, 1, '#38e8ff'); }
      if (t.manual && t.orderTgt && t.task && (isSel || true)) {
        var tx = t.orderTgt[0], ty = t.orderTgt[1]; c.globalAlpha = isSel ? .85 : .4; c.fillStyle = '#38e8ff';
        var dd = Math.hypot(tx - t.x, ty - t.y), n = Math.floor(dd / 5); for (var i = 1; i < n; i++) { if ((i + Math.floor(T * 6)) % 2) continue; c.fillRect(Math.round(t.x + (tx - t.x) * i / n), Math.round(t.y + (ty - t.y) * i / n), 1, 1); }
        var pu2 = Math.round((Math.sin(T * 6) + 1) * .5), jewel = t.task && t.task.kind === 'loot' && t.task.ref && t.task.ref.ch === 'C' && s.T.theme === 'joy';
        var spec=jewel?G.displayBody(t.task.ref):null;
        var hw = (spec ? spec.w*TS/2 : 4) + pu2, hh = (spec ? spec.h*TS/2 : 4) + pu2, cx0 = Math.round(tx), cy0 = Math.round(spec ? ty+TS/2-spec.h*TS/2 : ty), L = 3; c.fillStyle = '#38e8ff';
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { var px = cx0 + q[0] * hw, py = cy0 + q[1] * hh; c.fillRect(q[0] < 0 ? px : px - L, py - (q[1] < 0 ? 0 : 0), L, 1); c.fillRect(q[0] < 0 ? px : px - 1, q[1] < 0 ? py : py - L, 1, L); }); c.globalAlpha = 1;
      }
    });
    /* coche patrulla */
    if (s.pcar.active) G.drawCarHD(c, s.pcar.x, s.pcar.y, { dir: s.pcar.dir, t: T }, false);
    /* policías en coche al llegar */
    /* balas */
    s.bullets.forEach(function (b) { var a = b.life / b.max; c.strokeStyle = b.color; c.globalAlpha = Math.min(1, a * 1.4); c.lineWidth = 1; c.beginPath(); c.moveTo(b.x1, b.y1); c.lineTo(b.x2, b.y2); c.stroke(); c.globalAlpha = 1; });
    /* partículas */
    s.fx.forEach(function (p) { var a = Math.max(0, p.life / p.max); c.globalAlpha = Math.min(1, a * 1.6); c.fillStyle = p.color; c.fillRect(Math.round(p.x), Math.round(p.y), 1 + (a > .5 ? 1 : 0), 1 + (a > .5 ? 1 : 0)); }); c.globalAlpha = 1;
    /* ---------- luces ---------- */
    this.drawLights(s, T, th);
    /* ---------- tras la oscuridad ---------- */
    this.drawPost(s, T, th);
    return this.scene;
  };

  Renderer.prototype.drawLights = function (s, T, th) {
    var lc = this.lc, c = this.sc, self = this;
    lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, CW, CH);
    var amb = th.amb + (s.alarm.on ? .06 : 0); lc.fillStyle = 'rgba(' + (th.ambRGB || '8,5,26') + ',' + amb + ')'; lc.fillRect(0, 0, CW, CH);
    lc.globalCompositeOperation = 'destination-out';
    /* lámparas fijas (visibilidad cacheada) */
    if (!this.lampCache || T - this.lampT > .5) {
      this.lampT = T; this.lampCache = s.lamps.map(function (l) { var x = l[0] * TS + 5, y = l[1] * TS + 5; return { x: x, y: y, r: l[2], col: l[3], pts: self.visPoly(s, x, y, 0, TAU, l[2], 56) }; });
    }
    var fl = (s.alarm.on ? (.82 + .18 * Math.sin(T * 14)) : 1);
    this.lampCache.forEach(function (l) { self.cut(l.pts, l.x, l.y, l.r, .84 * (Math.sin(T * 3 + l.x) > .985 ? .6 : 1), 0); });
    /* vitrinas de joyeria: luz ambar propia */
    var vits = []; if (s.T.theme === 'joy') s.objs.forEach(function (o) { if (o.ch === 'C') vits.push(o); });
    vits.forEach(function (o) {
      var spec=G.displayBody(o), x=G.lootCenterX(o), y=(o.ty+1-spec.h*.63)*TS, age = o.taken ? G.lootVisualAge(s, o) : 99;
      if (!o.taken || age < 5) { var k = o.taken ? Math.max(0, 1 - age / 5) : 1; var radius=12+spec.w*6, g = lc.createRadialGradient(x, y, 0, x, y, radius); g.addColorStop(0, 'rgba(0,0,0,' + .34 * k + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.beginPath(); lc.arc(x, y, radius, 0, TAU); lc.fill(); }
    });
    if (s.T.theme === 'joy') s.objs.forEach(function (o) { if (o.ch === 'R' && !o.taken) { var x = o.tx * TS + 5, y = o.ty * TS + 1, g = lc.createRadialGradient(x, y, 0, x, y, 10); g.addColorStop(0, 'rgba(0,0,0,.25)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.beginPath(); lc.arc(x, y, 10, 0, TAU); lc.fill(); } });
    /* Apliques decorativos: luz visual localizada, sin modificar visibilidad lógica. */
    (this.visualSconces || []).forEach(function (l) { var g=lc.createRadialGradient(l.x,l.y,0,l.x,l.y,7); g.addColorStop(0,'rgba(0,0,0,.72)'); g.addColorStop(1,'rgba(0,0,0,0)'); lc.fillStyle=g; lc.fillRect(l.x-7,l.y-7,14,14); });
    /* linternas de guardias */
    var cones = [];
    s.guards.forEach(function (g) { if (g.state === 'ko') return; var p = self.visPoly(s, g.x, g.y, g.face, g.state === 'alert' ? 1.5 : 1.25, g.state === 'alert' ? 105 : 88, 26); self.cut(p, g.x, g.y, 95, .92, 0); cones.push({ p: p, x: g.x, y: g.y, r: 95, col: g.state === 'alert' ? '#ff9a5a' : '#fff3c4', a: .30 }); });
    s.cams.forEach(function (cm) { if (!cm.on) return; var p = self.visPoly(s, cm.x, cm.y, cm.ang, .9, 70, 18); self.cut(p, cm.x, cm.y, 70, .35, 0); cones.push({ p: p, x: cm.x, y: cm.y, r: 70, col: cm.aware > .3 ? '#ff2b2b' : '#ff5a5a', a: .17 + Math.min(.25, cm.aware * .2) }); });
    /* personajes: aura personal */
    s.thieves.forEach(function (t) { if (t.state === 'inCar' || t.state === 'gone') return; var g = lc.createRadialGradient(t.x, t.y, 0, t.x, t.y, 28); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.beginPath(); lc.arc(t.x, t.y, 28, 0, TAU); lc.fill(); });
    /* coche: faros */
    if (s.car.state !== 'gone') { var cp = this.visPoly(s, s.car.x, s.car.y + 6, PI / 2, .7, 55, 12); this.cut(cp, s.car.x, s.car.y + 6, 55, .6, 0); cones.push({ p: cp, x: s.car.x, y: s.car.y + 6, r: 55, col: '#fff2b0', a: .22 }); }
    if (s.pcar.active) { var pp = this.visPoly({ opaque: s.opaque, tiles: s.tiles }, s.pcar.x, s.pcar.y, s.pcar.dir > 0 ? 0 : PI, .8, 70, 12); this.cut(pp, s.pcar.x, s.pcar.y, 70, .8, 0); cones.push({ p: pp, x: s.pcar.x, y: s.pcar.y, r: 70, col: '#fff7d0', a: .3 }); }
    /* destellos de disparo */
    s.flashes.forEach(function (f) { var a = f.life / f.max, g = lc.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.beginPath(); lc.arc(f.x, f.y, f.r, 0, TAU); lc.fill(); });
    /* sirenas */
    var sirenSrc = []; s.cops.forEach(function (p) { if (p.hp > 0) sirenSrc.push(p); });
    sirenSrc.forEach(function (p) { var g = lc.createRadialGradient(p.x, p.y, 0, p.x, p.y, 40); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); lc.fillStyle = g; lc.beginPath(); lc.arc(p.x, p.y, 40, 0, TAU); lc.fill(); });
    /* aplicar oscuridad */
    c.globalCompositeOperation = 'source-over'; c.save(); c.imageSmoothingEnabled=true; c.drawImage(this.light, 0, 0, CW, CH); c.restore();
    /* tintes aditivos */
    c.globalCompositeOperation = 'lighter';
    this.lampCache.forEach(function (l) { self.tint(l.pts, l.x, l.y, l.r, l.col, .13 * fl); });
    cones.forEach(function (k) { self.tint(k.p, k.x, k.y, k.r, k.col, k.a); });
    vits.forEach(function (o) {
      var spec=G.displayBody(o), x=G.lootCenterX(o), y=(o.ty+1-spec.h*.63)*TS, age = o.taken ? G.lootVisualAge(s, o) : 99, k = o.taken ? Math.max(0, 1 - age / 5) : 1, pul = .92 + .08 * Math.sin(T * 2.1 + o.tx);
      if (k > 0) {
        
        var base=(o.ty+1)*TS, w=spec.w*TS; var sp = c.createLinearGradient(0,base,0,base+9); sp.addColorStop(0,rgba('#ffc860',.06*k*pul)); sp.addColorStop(1,rgba('#ffc860',0)); c.fillStyle=sp;c.fillRect(x-w*.7,base,w*1.4,9);
      }
      if (o.taken && age < .55) { var f = Math.max(0, Math.min(1, 1 - age / .55)), r2=12+spec.w*6, g2 = c.createRadialGradient(x, y, 0, x, y, r2); g2.addColorStop(0, rgba('#fff4c8', .28 * f)); g2.addColorStop(.4, rgba('#ffd27a', .11 * f)); g2.addColorStop(1, rgba('#ffd27a', 0)); c.fillStyle = g2; c.fillRect(x-r2,y-r2,r2*2,r2*2); }
    });
    if (s.T.theme === 'joy') s.objs.forEach(function (o) { if (o.ch === 'R' && !o.taken) { var x = o.tx * TS + 5, y = o.ty * TS + 1, g = c.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, rgba('#6dffb0', .09)); g.addColorStop(1, rgba('#6dffb0', 0)); c.fillStyle = g; c.fillRect(x - 9, y - 9, 18, 18); } });
    (this.visualSconces || []).forEach(function (l) { var g=c.createRadialGradient(l.x,l.y,0,l.x,l.y,7); g.addColorStop(0,rgba('#ffd69a',.18)); g.addColorStop(1,rgba('#ffd69a',0)); c.fillStyle=g; c.fillRect(l.x-7,l.y-7,14,14); });
    s.flashes.forEach(function (f) { var a = f.life / f.max, g = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r); g.addColorStop(0, rgba('#ffe8a0', .7 * a)); g.addColorStop(1, rgba('#ffe8a0', 0)); c.fillStyle = g; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); });
    var ph = Math.floor(T * 7) % 2;
    sirenSrc.forEach(function (p) { var col = ph ? '#ff2b3b' : '#2b5bff', g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, 46); g.addColorStop(0, rgba(col, .5)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, 46, 0, TAU); c.fill(); });
    if (s.pcar.active) { var col2 = ph ? '#ff2b3b' : '#2b5bff', g2 = c.createRadialGradient(s.pcar.x, s.pcar.y, 0, s.pcar.x, s.pcar.y, 48); g2.addColorStop(0, rgba(col2, .5)); g2.addColorStop(1, rgba(col2, 0)); c.fillStyle = g2; c.beginPath(); c.arc(s.pcar.x, s.pcar.y, 48, 0, TAU); c.fill(); }
    if (s.alarm.on) { var g3 = c.createRadialGradient(CW / 2, CH / 2, CH * .3, CW / 2, CH / 2, CW * .6); var ap = .06 + .07 * Math.sin(T * 8); g3.addColorStop(0, 'rgba(255,0,40,0)'); g3.addColorStop(1, 'rgba(255,0,40,' + ap + ')'); c.fillStyle = g3; c.fillRect(0, 0, CW, CH); }
    c.globalCompositeOperation = 'source-over';
  };

  Renderer.prototype.drawPost = function (s, T, th) {
    var c = this.sc;
    /* luces de neón (letrero en el suelo, delante del local) */
    c.globalCompositeOperation = 'lighter';
    s.signs.forEach(function (sg) {
      var fl = Math.sin(T * 17 + sg.x) > .93 ? .45 : 1, px = sg.x * TS, py = sg.y * TS;
      s.thieves.concat(s.staff, s.guards).forEach(function (q) { if (q.state !== 'gone' && q.state !== 'inCar' && Math.abs(q.x - px) < 18 && q.y > py - 2 && q.y < py + 26) fl *= .35; });
      var gr = c.createRadialGradient(px, py + 8, 0, px, py + 8, 62); gr.addColorStop(0, rgba(sg.color, .30 * fl)); gr.addColorStop(1, rgba(sg.color, 0)); c.fillStyle = gr; c.fillRect(px - 70, py - 40, 140, 100);
      c.shadowColor = sg.color; c.shadowBlur = 5 * Z; G.drawTextHD(c, sg.text, px, py, rgba(sg.color, fl), 2); c.shadowBlur = 0;
      c.globalAlpha = .9 * fl; G.drawTextHD(c, sg.text, px, py - .3, '#ffffff', 2); c.globalAlpha = 1;
    });
    c.globalCompositeOperation = 'source-over';
    /* lluvia, sólo fuera */
    var rain = this.rain, tiles = s.tiles; c.fillStyle = 'rgba(190,215,255,.45)';
    for (var i = 0; i < rain.length; i++) {
      var r = rain[i]; r.y += r.v * (this._dt || .016); r.x -= r.v * .18 * (this._dt || .016);
      if (r.y > CH) { r.y -= CH + 4; r.x = Math.random() * (CW + 40); } if (r.x < 0) r.x += CW;
      var ty = tc(r.y), tx = tc(r.x), t = tiles[ty] && tiles[ty][tx]; if (t === ',' || t === '=') { c.fillRect(Math.round(r.x), Math.round(r.y), 1, Math.round(r.l * .7)); }
    }
    /* flash de máscara */
    if (s.flash > 0) { c.fillStyle = 'rgba(255,255,255,' + s.flash * .8 + ')'; c.fillRect(0, 0, CW, CH); }
    /* números flotantes */
    s.floaters.forEach(function (f) { var a = Math.min(1, f.life / .5); c.globalAlpha = a; G.drawTextHD(c, f.txt, f.x, f.y, f.color, 1, '#0a0614'); c.globalAlpha = 1; });
    /* anillos de ruido */
    /* intro */
    if (s.phase === 'intro') this.drawIntro(s, T);
    /* señuelos */
    s.decoys.forEach(function (d) { var a = d.t / 3; c.strokeStyle = 'rgba(255,210,63,' + a + ')'; c.strokeRect(Math.round(d.x) - 2, Math.round(d.y) - 2, 4, 4); c.beginPath(); c.arc(d.x, d.y, (3 - d.t) * 14, 0, TAU); c.stroke(); });
  };

  Renderer.prototype.drawIntro = function (s, T) {
    var c = this.sc, t = s.introT;
    if (t < 4.7) {
      var self = this; s.intel.forEach(function (m) {
        if (t < m.t) return; var age = t - m.t, a = Math.min(1, age * 4), cols = { guard: '#ffd23f', cam: '#ff5a5a', panel: '#ff9a3d', staff: '#9fd0ff', loot: '#7dff6a' };
        var col2 = cols[m.kind] || '#fff', r = 7 + Math.max(0, (.4 - age)) * 30;
        c.globalAlpha = a; c.strokeStyle = col2; c.strokeRect(Math.round(m.x - r), Math.round(m.y - r), Math.round(r * 2), Math.round(r * 2));
        rect(c, Math.round(m.x - r), Math.round(m.y - r), 3, 1, col2); rect(c, Math.round(m.x + r - 3), Math.round(m.y + r), 3, 1, col2);
        if (age > .25) { var w = G.textWidth(m.label, 1), lx = Math.round(Math.min(CW - w - 4, Math.max(4, m.x - w / 2))), ly = Math.round(m.y - r - 8); rect(c, lx - 1, ly - 1, w + 2, 7, 'rgba(0,0,0,.7)'); G.drawText(c, m.label, lx, ly, col2, 1); }
        c.globalAlpha = 1;
      });
    }
    /* línea de escaneo */
    if (t < 4.7) { var sy = (t * 60) % CH; c.fillStyle = 'rgba(56,232,255,.18)'; c.fillRect(0, sy, CW, 2); c.fillStyle = 'rgba(56,232,255,.07)'; c.fillRect(0, sy - 8, CW, 8); }
  };

  Renderer.prototype.drawIntroBars = function (g, s) {
    var t = s.introT, bar = Math.round(19 * Math.min(1, t / .6) * (t > 5.8 ? Math.max(0, (6.4 - t) / .6) : 1));
    rect(g, 0, 0, CW, bar, '#000'); rect(g, 0, CH - bar, CW, bar, '#000');
    var title = t < 4.6 ? 'RECONOCIMIENTO' : 'ENMASCARADOS', col = t < 4.6 ? '#38e8ff' : '#ff4d6a';
    var shown = title.slice(0, Math.min(title.length, Math.floor((t < 4.6 ? t : t - 4.6) * 22) + 1));
    if (bar > 8) { G.drawText(g, shown, 8, 7, col, 1); var nm = s.T.name.toUpperCase(); G.drawText(g, nm, CW - 8 - G.textWidth(nm, 1), CH - 13, '#ffffff', 1); }
  };

  /* ---------- composición final con zoom/temblor ---------- */
  Renderer.prototype.present = function (s, T) {
    var g = this.ctx, bc = this.bc;
    var zoom = 1, ox = 0, oy = 0;
    if (s.phase === 'intro') { var k = Math.min(1, s.introT / 4.7); zoom = 1.35 - .35 * (k * k * (3 - 2 * k)); }
    if (s.slowT > 0) zoom *= 1 + Math.min(.05, s.slowT * .05);
    if (s.shake > 0) { ox = (Math.random() - .5) * s.shake; oy = (Math.random() - .5) * s.shake; }
    var cx = CW / 2 + (s.phase === 'intro' ? 0 : 0), cy = CH / 2;
    g.fillStyle = '#05040c'; g.fillRect(0, 0, CW, CH);
    g.save(); g.translate(CW / 2 + ox, CH / 2 + oy); g.scale(zoom, zoom); g.translate(-cx, -cy); g.drawImage(this.scene, 0, 0, CW, CH); g.restore();
    /* bloom: solo lo brillante (se eleva al cubo para quedarse con los picos) + halo ancho */
    var b2 = this.b2c, b3 = this.b3c, bw = CW >> 2, bh = CH >> 2;
    bc.globalCompositeOperation = 'source-over'; bc.imageSmoothingEnabled = true; bc.drawImage(this.cv, 0, 0, bw, bh);
    b2.globalCompositeOperation = 'source-over'; b2.drawImage(this.bloom, 0, 0);
    bc.globalCompositeOperation = 'multiply'; bc.drawImage(this.bloom2, 0, 0); bc.drawImage(this.bloom2, 0, 0); b2.drawImage(this.bloom, 0, 0); bc.drawImage(this.bloom2, 0, 0); bc.globalCompositeOperation = 'source-over';
    b3.imageSmoothingEnabled = true; b3.drawImage(this.bloom, 0, 0, CW >> 4, CH >> 4);
    g.save(); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true;
    g.globalAlpha = .16; g.drawImage(this.bloom, 0, 0, CW, CH); g.globalAlpha = .06; g.drawImage(this.bloom3, 0, 0, CW, CH); g.restore(); g.imageSmoothingEnabled = false;
    g.drawImage(this.vig, 0, 0, CW, CH);
    if (s.phase === 'intro') this.drawIntroBars(g, s);
    if (s.slowT > .15) { g.fillStyle = 'rgba(120,160,255,.07)'; g.fillRect(0, 0, CW, CH); }
  };

  /* ---------- persecución final ---------- */
  Renderer.prototype.drawChase = function (s, T) {
    var g = this.ctx, ch = s.chase, t = ch.t, sc = ch.scroll; g.fillStyle = '#07060f'; g.fillRect(0, 0, CW, CH);
    var rx0 = 130, rx1 = 270, laneW = (rx1 - rx0) / 3;
    /* aceras y edificios laterales */
    for (var side = 0; side < 2; side++) {
      var bx = side ? rx1 : 0, bw = side ? CW - rx1 : rx0;
      g.fillStyle = '#1a1830'; g.fillRect(bx, 0, bw, CH);
      var rowH = 46, base = Math.floor(sc / rowH);
      for (var i = -1; i < 6; i++) {
        var row = base - i, yy = ((i * rowH + (sc % rowH)) | 0) - 10, h = hash(row, side, 1);
        var bwid = 40 + Math.floor(h * 30), bxx = side ? rx1 + 12 : rx0 - 12 - bwid;
        g.fillStyle = ['#2a2150', '#3a2247', '#1f2d4a', '#32214a'][Math.floor(h * 4)]; g.fillRect(bxx, yy, bwid, rowH - 8);
        g.fillStyle = shade(g.fillStyle, .2); g.fillRect(bxx, yy, bwid, 2);
        for (var wx = 0; wx < 4; wx++) for (var wy = 0; wy < 3; wy++) { if (hash(row + wx, wy + side * 9, 4) > .45) { g.fillStyle = hash(wx, wy + row, 7) > .5 ? '#ffd9a0' : '#9fe3ff'; g.fillRect(bxx + 5 + wx * 8, yy + 6 + wy * 10, 4, 5); } }
        var nn = hash(row, side, 11); if (nn > .55) { var nc = ['#ff4fa3', '#38e8ff', '#ffcf33'][Math.floor(nn * 9) % 3]; g.fillStyle = nc; g.fillRect(side ? bxx - 3 : bxx + bwid + 1, yy + 12, 2, 18); var gg = g.createRadialGradient(side ? bxx - 2 : bxx + bwid + 2, yy + 20, 0, side ? bxx - 2 : bxx + bwid + 2, yy + 20, 26); gg.addColorStop(0, rgba(nc, .45)); gg.addColorStop(1, rgba(nc, 0)); g.globalCompositeOperation = 'lighter'; g.fillStyle = gg; g.fillRect((side ? bxx - 2 : bxx + bwid + 2) - 26, yy - 6, 52, 52); g.globalCompositeOperation = 'source-over'; }
      }
      g.fillStyle = '#5c5d78'; g.fillRect(side ? rx1 : rx0 - 8, 0, 8, CH);
    }
    /* calzada */
    g.fillStyle = '#2b2d40'; g.fillRect(rx0, 0, rx1 - rx0, CH);
    for (var l = 1; l < 3; l++) for (var d = -1; d < 12; d++) { var dy = ((d * 40 + (sc % 40)) | 0); g.fillStyle = '#e9c946'; g.fillRect(rx0 + l * laneW - 1, dy, 2, 18); }
    for (var q = 0; q < 6; q++) { var py = ((q * 55 + sc * .6) % (CH + 20)) - 10; g.fillStyle = 'rgba(140,190,255,.15)'; g.fillRect(rx0 + 10 + hash(q, 3, 2) * 110, py, 14, 3); }
    /* trazo del coche */
    var shakeX = (s.shake > 0 ? (Math.random() - .5) * s.shake : 0);
    var carX = 200 + Math.sin(t * 2.3) * 22 + (ch.hit1 && t < ch.dur * .55 ? Math.sin(t * 30) * 4 : 0), carY = 150;
    if (ch.outcome !== 'clean' && t > ch.dur * .8) { carY = 150; }
    /* tráfico */
    for (var k = 0; k < 4; k++) { var ty = ((k * 90 + sc * .45 + 30) % (CH + 100)) - 40, tx = rx0 + 14 + ((k * 2 + 1) % 3) * laneW + 4; if (Math.abs(tx - carX) < 20 && ty > 120 && ty < 180) tx += tx > carX ? 40 : -40; G.drawCarHD(g, tx, ty, { color: ['#7a3a3a', '#3a7a5a', '#6a6a3a', '#3a5a7a'][k] }, true); }
    /* policías detrás (se alejan si huimos) */
    for (var p = 0; p < ch.cops; p++) {
      var gapBase = ch.outcome === 'clean' ? 28 + t * 9 : 30 - Math.min(10, t * 1.2), cy = carY + gapBase + p * 20, cxp = carX + (p % 2 ? 22 : -22) * (ch.outcome === 'clean' ? 1 + t * .05 : 1) + Math.sin(t * 3 + p) * 6;
      if (ch.outcome !== 'clean' && t > ch.dur * .6) { cxp += (carX - cxp) * .25; cy = carY + 16 + p * 3; }
      var ph = Math.floor(T * 8 + p) % 2;
      var gl = g.createRadialGradient(cxp, cy, 0, cxp, cy, 60); gl.addColorStop(0, rgba(ph ? '#ff2b3b' : '#2b5bff', .38)); gl.addColorStop(1, rgba('#000000', 0)); g.globalCompositeOperation = 'lighter'; g.fillStyle = gl; g.fillRect(cxp - 60, cy - 60, 120, 120); g.globalCompositeOperation = 'source-over';
      G.drawCarHD(g, cxp, cy, { color: '#e8e8f0' }, true); rect(g, Math.round(cxp) - 3, Math.round(cy) - 3, 3, 2, ph ? '#ff2b2b' : '#7a1111'); rect(g, Math.round(cxp), Math.round(cy) - 3, 3, 2, ph ? '#10206a' : '#1a40ff');
    }
    /* barricada si nos atrapan */
    if (ch.outcome === 'caught' && t > ch.dur * .65) { var by = Math.min(70, (t - ch.dur * .65) * 90 - 30); for (var b = 0; b < 4; b++) { G.drawCarHD(g, rx0 + 20 + b * 32, by, { color: '#e8e8f0' }, true); var ph2 = Math.floor(T * 8 + b) % 2; rect(g, rx0 + 17 + b * 32, by - 3, 3, 2, ph2 ? '#ff2b2b' : '#7a1111'); rect(g, rx0 + 20 + b * 32, by - 3, 3, 2, ph2 ? '#10206a' : '#1a40ff'); } }
    /* nuestro coche + faros */
    var hg = g.createRadialGradient(carX, carY - 20, 0, carX, carY - 20, 70); hg.addColorStop(0, 'rgba(255,245,190,.5)'); hg.addColorStop(1, 'rgba(255,245,190,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = hg; g.beginPath(); g.moveTo(carX - 4, carY - 8); g.lineTo(carX - 30, carY - 80); g.lineTo(carX + 30, carY - 80); g.lineTo(carX + 4, carY - 8); g.fill(); g.globalCompositeOperation = 'source-over';
    G.drawCarHD(g, carX, carY, { color: '#3a4066' }, true);
    if (ch.hit1 && t < ch.dur * .6) { for (var sp = 0; sp < 3; sp++) { g.fillStyle = '#ffd23f'; g.fillRect(carX + (Math.random() - .5) * 16, carY + Math.random() * 10, 1, 1); } }
    /* lluvia */
    g.fillStyle = 'rgba(190,215,255,.4)'; for (var i2 = 0; i2 < 70; i2++) { var rx = (hash(i2, 1, 5) * (CW + 40) - (T * 70 + i2 * 3) % 40 + CW) % CW, ry = ((hash(i2, 2, 6) * CH) + T * 240 + i2 * 17) % CH; g.fillRect(rx | 0, ry | 0, 1, 5); }
    g.drawImage(this.vig, 0, 0, CW, CH);
    /* barras + texto */
    var bar = 18; rect(g, 0, 0, CW, bar, '#000'); rect(g, 0, CH - bar, CW, bar, '#000');
    G.drawText(g, 'PERSECUCION', 8, 6, '#ff4d6a', 1); G.drawText(g, 'PROB. ' + Math.round(ch.pc * 100) + '%', CW - 8 - G.textWidth('PROB. ' + Math.round(ch.pc * 100) + '%', 1), 6, '#ffd23f', 1);
    var pr = Math.min(1, t / ch.dur); rect(g, 8, CH - 11, CW - 16, 3, '#222'); rect(g, 8, CH - 11, Math.round((CW - 16) * pr), 3, ch.outcome === 'caught' && t > ch.dur * .6 ? '#ff4d6a' : '#7dff6a');
    if (t > ch.dur - 1.4) { var msg = ch.outcome === 'clean' ? 'LIBRES!' : ch.outcome === 'crash' ? 'CHOQUE! PERDEIS BOTIN' : 'ATRAPADOS'; var w = G.textWidth(msg, 3); G.drawText(g, msg, Math.round((CW - w) / 2) + 1, 101, '#000', 3); G.drawText(g, msg, Math.round((CW - w) / 2), 100, ch.outcome === 'clean' ? '#7dff6a' : '#ff4d6a', 3); }
  };

  /* ---------- cámara y pantalla ---------- */
  Renderer.prototype.fit = function () {
    var d = this.disp, dpr = Math.min(window.devicePixelRatio || 1, 3), w = Math.round(d.clientWidth * dpr), h = Math.round(d.clientHeight * dpr);
    if (w < 10 || h < 10) return false; if (d.width !== w || d.height !== h) { d.width = w; d.height = h; this.dctx.imageSmoothingEnabled = false; } return true;
  };
  Renderer.prototype.view = function (s) {
    var W = this.disp.width, H = this.disp.height, forceFit = !this.cover && (!s || s.phase === 'intro' || s.phase === 'chase' || (s.phase === 'done' && s.chase) || this.mode === 'all');
    var sc;
    if (!forceFit && s && this.mode === 'heist' && this.heistBox) {
      var b = this.heistBox, ins = this.insets, dpr = W / (this.disp.clientWidth || W);
      sc = Math.min((W - (ins.l + ins.r) * dpr) / (b.x1 - b.x0), (H - (ins.t + ins.b) * dpr) / (b.y1 - b.y0));
      this.vw = W / sc; this.vh = H / sc; this.sc2 = sc; this.camX = (b.x0 + b.x1) / 2 - (ins.l - ins.r) * dpr / 2 / sc; this.camY = (b.y0 + b.y1) / 2 - (ins.t - ins.b) * dpr / 2 / sc; this.camInit = false;
      return { sc: sc, x0: this.camX - this.vw / 2, y0: this.camY - this.vh / 2, W: W, H: H };
    }
    if (forceFit) sc = Math.min(W / CW, H / CH);
    else { var cm = Math.ceil(Math.max(W / CW, H / CH) / Z - 1e-6); sc = (cm + ((this.zoomK || 1) > 1 ? 1 : 0)) * Z; }
    var vw = W / sc, vh = H / sc; this.vw = vw; this.vh = vh; this.sc2 = sc;
    var tx = CW / 2, ty = CH / 2;
    if (!forceFit && s) {
      var n = 0, sx = 0, sy = 0; s.thieves.forEach(function (t) { if (t.state === 'inCar' || t.state === 'gone' || t.state === 'arrested') return; sx += t.x; sy += t.y; n++; });
      if (this.selId) { var st = s.thieves.filter(function (t) { return t.id === this.selId && t.state !== 'gone' && t.state !== 'inCar'; }, this)[0]; if (st) { sx = st.x * 2 + sx / Math.max(1, n); sy = st.y * 2 + sy / Math.max(1, n); n = n ? 3 : 2; if (n === 2) { sx = st.x * 2; sy = st.y * 2; } } }
      if (n) { tx = sx / n; ty = sy / n; }
      tx -= (this.padL || 0) * vw / 2;
    }
    if (vw < CW) tx = Math.max(vw / 2, Math.min(CW - vw / 2, tx)); else tx = CW / 2;
    if (vh < CH) ty = Math.max(vh / 2, Math.min(CH - vh / 2, ty)); else ty = CH / 2;
    var k = this.camInit ? Math.min(1, (this._dt || .016) * 4) : 1; this.camInit = true;
    this.camX += (tx - this.camX) * k; this.camY += (ty - this.camY) * k;
    return { sc: sc, x0: Math.round((this.camX - vw / 2) * RZ) / RZ, y0: Math.round((this.camY - vh / 2) * RZ) / RZ, W: W, H: H };
  };
  Renderer.prototype.blit = function (s) {
    if (!this.fit()) return; var v = this.view(s), g = this.dctx;
    g.fillStyle = '#05040c'; g.fillRect(0, 0, v.W, v.H);
    this.lupaBox = null;
    var sx = Math.max(0, v.x0), sy = Math.max(0, v.y0), ex = Math.min(CW, v.x0 + this.vw), ey = Math.min(CH, v.y0 + this.vh);
    if (ex <= sx || ey <= sy) return;
    g.imageSmoothingEnabled = this.mode === 'heist' && v.sc < RZ;
    g.drawImage(this.cv, Math.round(sx * RZ), Math.round(sy * RZ), Math.round((ex - sx) * RZ), Math.round((ey - sy) * RZ), Math.round((sx - v.x0) * v.sc), Math.round((sy - v.y0) * v.sc), Math.round((ex - sx) * v.sc), Math.round((ey - sy) * v.sc));
    this.drawLupa(s, v);
  };
  /* recuadro de cerca sobre el ladrón elegido; sólo en la vista del atraco */
  Renderer.prototype.drawLupa = function (s, v) {
    if (!this.lupa || this.mode !== 'heist' || !s || s.phase !== 'heist') return;
    var id = this.selId, t = s.thieves.filter(function (t) { return t.id === id && t.state !== 'gone' && t.state !== 'inCar' && t.state !== 'arrested'; })[0];
    if (!t) return;
    var g = this.dctx, dpr = v.W / (this.disp.clientWidth || v.W), ins = this.insets;
    var w = Math.round(Math.min(160 * dpr, v.W * .2)), h = Math.round(w * .66), pad = Math.round(6 * dpr);
    var onRight = t.x > (this.heistBox.x0 + this.heistBox.x1) / 2;
    var x = onRight ? Math.round(ins.l * dpr) + pad : v.W - Math.round(ins.r * dpr) - w - pad, y = Math.round(ins.t * dpr) + pad;
    var sc = v.sc * 2.4, x0 = t.x - w / 2 / sc, y0 = t.y - h * .68 / sc;
    this.lupaBox = { x: x, y: y, w: w, h: h, x0: x0, y0: y0, sc: sc };
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = '#05040c'; g.fillRect(x, y, w, h); g.imageSmoothingEnabled = false;
    g.drawImage(this.cv, x - x0 * sc, y - y0 * sc, CW * sc, CH * sc); g.restore();
    g.strokeStyle = '#38e8ff'; g.lineWidth = 2 * dpr; g.strokeRect(x, y, w, h);
  };
  Renderer.prototype.toWorld = function (clientX, clientY) {
    var r = this.disp.getBoundingClientRect(), v = this.view(this.sim), px = (clientX - r.left) / r.width * this.disp.width, py = (clientY - r.top) / r.height * this.disp.height, l = this.lupaBox;
    if (l && this.mode === 'heist' && px >= l.x && px <= l.x + l.w && py >= l.y && py <= l.y + l.h) return [l.x0 + (px - l.x) / l.sc, l.y0 + (py - l.y) / l.sc];
    return [v.x0 + px / v.sc, v.y0 + py / v.sc];
  };

  G.Renderer = Renderer;

  /* miniatura de objetivo para las tarjetas */
  var thumbCache={};
  G.drawThumb = function (canvas, target) {
    var key=target.id+':'+(G.propReady&&G.propReady()?1:0);
    if(thumbCache[key]){canvas.width=CW;canvas.height=CH;canvas.getContext('2d').drawImage(thumbCache[key],0,0);return;}
    var st = G.renderStatic(target.tiles, target.theme, target.index + 3), c = canvas.getContext('2d'); c.imageSmoothingEnabled = false;
    canvas.width = CW; canvas.height = CH; c.imageSmoothingEnabled = true; c.drawImage(st, 0, 0, CW, CH);
    var th = THEMES[target.theme];
    target.map.lamps.forEach(function (l) { var x = l[0] * TS + 5, y = l[1] * TS + 5, gr = c.createRadialGradient(x, y, 0, x, y, l[2]); gr.addColorStop(0, rgba(l[3], .22)); gr.addColorStop(1, rgba(l[3], 0)); c.globalCompositeOperation = 'lighter'; c.fillStyle = gr; c.fillRect(x - l[2], y - l[2], l[2] * 2, l[2] * 2); });
    c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(8,5,26,.5)'; c.fillRect(0, 0, CW, CH);
    target.map.signs.forEach(function (sg) { var tw = G.textWidth(sg.text, 2); c.shadowColor = sg.color; c.shadowBlur = 8; G.drawText(c, sg.text, Math.round(sg.x * TS - tw / 2), Math.round(sg.y * TS - 5), sg.color, 2); c.shadowBlur = 0; });
    var cached=thumbCache[key]=mk(CW,CH);cached.getContext('2d').drawImage(canvas,0,0);
  };
})();
