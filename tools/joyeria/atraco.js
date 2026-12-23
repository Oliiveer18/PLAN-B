/* PLAN B - estudio aislado: el atraco completo de la joyería sobre la simulación real.
   No forma parte del juego: lee data/sim/art/render y no los modifica. */
(function () {
  'use strict';
  var G = globalThis.G, TS = G.TS, PI = Math.PI, TAU = PI * 2, N = 6; /* px nativos por unidad de mundo */
  var CSS_W = 844, CSS_H = 390, DPR = 3;
  /* encuadre del atraco (casillas) y zona libre de HUD compacto (puntos) */
  var BOX = { x0: 7.5, x1: 35.8, y0: 4, y1: 19 };
  var FREE = { x0: 4, y0: 34, x1: 786, y1: 342 };
  var KY = .82, KZ = .6; /* profundidad comprimida y altura visible: proyección recta, sin fuga */
  var $ = function (id) { return document.getElementById(id); };
  var view = $('view'), ctx = view.getContext('2d');
  view.width = CSS_W * DPR; view.height = CSS_H * DPR;

  var sim, rend, disp, mode = 'encuadre', selId = 'kay', playing = true, lupa = false, clock = 0, orders = 0;

  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function newSim() {
    var rng = 987654321;
    Math.random = function () { rng = (Math.imul(rng, 1664525) + 1013904223) | 0; return (rng >>> 0) / 4294967296; };
    sim = G.createSim({ target: 0, style: 'rapido', seed: 13, crew: ['kay', 'vega', 'brisa', 'tano'], gear: {}, notoriety: 0, upgrades: {} });
    rend = new G.Renderer(disp); rend.setSim(sim); rend.mode = 'all';
  }
  function step(dt) { sim.update(dt); clock += dt; sim.events = []; }
  function advance(to) {
    newSim(); clock = 0;
    while (sim.phase === 'intro') sim.update(1 / 30);
    if (to === 'alarm') {
      /* escena forzada con órdenes reales: la banda se queda dentro hasta que llega la policía */
      var spots = [[125, 75], [175, 115], [245, 125], [200, 135]], k = 0;
      while (sim.phase === 'heist' && sim.t < 131 && k++ < 6000) {
        if (k % 20 === 1) sim.thieves.forEach(function (t, i) { sim.order(t.id, spots[i][0], spots[i][1]); });
        step(1 / 30);
      }
    } else { while (sim.t < to && sim.phase === 'heist') step(1 / 30); }
    sim.events = [];
  }

  /* ---------- sprites: el mismo arte del juego, dibujado sobre lienzos sueltos ---------- */
  var pool = {};
  function sheet(key, w, h) {
    var c = pool[key] || (pool[key] = mk(w, h)), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false; g.setTransform(N, 0, 0, N, 0, 0);
    return { c: c, g: g };
  }
  function personOpts(e, kind) {
    var T = clock, o;
    if (kind === 'thief') {
      var work = e.work;
      return { id: e.id, T: T, simT: sim.t, workKind: work && work.kind, workTime: work && work.t, workProgress: work && work.prog, shotAge: sim.t - e.lastShotT, hurtAge: sim.t - e.lastHurtT, downAge: sim.t - e.downT, revivedAge: sim.t - e.revivedT, pickupAge: sim.t - e.pickupT, smashAge: sim.t - e.lastSmashT, alarm: sim.alarm.on, flee: e.flee, work: e.state === 'work' && work && work.kind !== 'aim', kind: 'thief', look: e.def.look, color: e.color, mask: e.def.mask, masked: e.mask, face: e.face, walk: e.walk, weaponVisual: e.weaponVisual || e.def.weaponVisual, state: e.state === 'work' ? (work && work.kind === 'aim' ? 'fight' : 'idle') : e.state, gun: e.state === 'fight', bag: e.bag.length };
    }
    if (kind === 'staff') return { kind: 'staff', hue: e.hue, state: e.state === 'cowered' ? 'cowered' : 'idle', handsUp: e.state === 'held', face: e.face };
    o = { kind: kind, face: e.face, walk: e.walk || 0, state: 'move', gun: true };
    return o;
  }
  function personSprite(key, o) {
    var s = sheet(key, 44 * N, 56 * N); o.x = 22; o.y = 46; G.drawPerson(s.g, o);
    return { c: s.c, ax: 22 * N, ay: 46 * N };
  }
  function objSprite(key, o) {
    var TZ = TS * N / 2, W = 6 * TS * N, s = sheet(key, W, W), copy = Object.assign({}, o, { tx: 2, ty: 3 });
    G.drawObjectsHD(s.g, { objs: [copy], thieves: [], T: sim.T, t: sim.t }, clock, copy);
    return { c: s.c, ax: (2 + (o.span || 1) / 2) * TS * N, ay: 4 * TS * N };
  }
  function palmSprite(key) {
    var s = sheet(key, 4 * TS * N, 5 * TS * N); G.drawPalmProp(s.g, 1.5, 3);
    return { c: s.c, ax: 2 * TS * N, ay: 4 * TS * N };
  }

  /* ---------- materiales ---------- */
  var mats = {};
  function marble(a, b, seed2) {
    var c = mk(120, 120), g = c.getContext('2d'), r = G.mulberry(seed2), i;
    g.fillStyle = a; g.fillRect(0, 0, 120, 120); g.fillStyle = b; g.fillRect(0, 0, 60, 60); g.fillRect(60, 60, 60, 60);
    g.strokeStyle = 'rgba(120,96,70,.20)'; g.lineWidth = 1.2;
    for (i = 0; i < 14; i++) { var x = r() * 120, y = r() * 120; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + r() * 30 - 15, y + r() * 30 - 15, x + r() * 46 - 23, y + r() * 46 - 23); g.stroke(); }
    g.strokeStyle = 'rgba(70,52,40,.28)'; g.lineWidth = 2; g.strokeRect(0, 0, 60, 60); g.strokeRect(60, 60, 60, 60);
    return c;
  }
  function materials() {
    mats.shop = marble('#cbb796', '#dccaab', 3);
    mats.back = marble('#4a3a46', '#54424f', 5);
  }
  var B = { x0: 8, x1: 31, y0: 4, y1: 15 };
  function inside(x, y) { return x >= B.x0 && x <= B.x1 && y >= B.y0 && y <= B.y1; }
  function wallHeight(ch, x, y) {
    if (ch !== '#' && ch !== 'w' && ch !== 'A') return 0;
    if (y === B.y0) return 1.5;
    if (y === 8 && x > B.x0 && x < B.x1) return .8;
    if (y === B.y1) return ch === 'w' ? .55 : .5;
    return .55;
  }

  /* ---------- maqueta ---------- */
  function frameFor() {
    var wu = (BOX.x1 - BOX.x0) * TS, hu = ((BOX.y1 - BOX.y0) * KY + 1.5 * KZ) * TS;
    var u = Math.min((FREE.x1 - FREE.x0) / wu, (FREE.y1 - FREE.y0) / hu) * DPR;
    var ox = ((FREE.x0 + FREE.x1) / 2) * DPR - (BOX.x0 + BOX.x1) / 2 * TS * u;
    var oy = FREE.y0 * DPR - (BOX.y0 * KY - 1.5 * KZ) * TS * u;
    return { u: u, ox: ox, oy: oy };
  }
  function P(f, x, y, z) { return [f.ox + x * f.u, f.oy + (y * KY - (z || 0) * KZ) * f.u]; }
  function quad(g, pts, fill) { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fillStyle = fill; g.fill(); }
  function ground(g, f, x, y, w, h, fill) { var a = P(f, x, y), b = P(f, x + w, y + h); g.fillStyle = fill; g.fillRect(a[0], a[1], b[0] - a[0] + 1, b[1] - a[1] + 1); }
  function ray(x, y, a, range) {
    for (var d = 3; d < range; d += 3) { var px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, tx = Math.floor(px / TS), ty = Math.floor(py / TS); if (sim.opaque[ty * G.W + tx]) return [px, py]; }
    return [x + Math.cos(a) * range, y + Math.sin(a) * range];
  }
  function cone(g, f, x, y, ang, fov, range, color) {
    var pts = [P(f, x, y)];
    for (var i = 0; i <= 18; i++) { var q = ray(x, y, ang - fov / 2 + fov * i / 18, range); pts.push(P(f, q[0], q[1])); }
    quad(g, pts, color);
  }
  function floor(g, f) {
    var T = sim.tiles, x, y, ts = TS * f.u;
    for (y = 0; y < G.H; y++) for (x = 0; x < G.W; x++) {
      var ch = T[y][x];
      if (inside(x, y)) {
        var m = y < 8 ? mats.back : mats.shop, a = P(f, x * TS, y * TS), b = P(f, (x + 1) * TS, (y + 1) * TS);
        g.drawImage(m, (x % 2) * 60, (y % 2) * 60, 60, 60, a[0], a[1], b[0] - a[0] + 1, b[1] - a[1] + 1);
      } else {
        ground(g, f, x * TS, y * TS, TS, TS, ch === '=' ? (x % 2 ? '#232437' : '#262739') : ((x + y) % 2 ? '#3d3e52' : '#404156'));
        if (ch === '=' && y === 20 && x % 3 === 0) ground(g, f, x * TS, y * TS - 1, ts / f.u * 1.6, 1.6, '#c9a93a');
      }
    }
    /* alfombra de la entrada y brillo del escaparate en la acera */
    ground(g, f, 19.4 * TS, 13.2 * TS, 3.2 * TS, 1.8 * TS, '#6d1f3d');
    var p = P(f, 20 * TS, 16.2 * TS), r = 11 * TS * f.u, gr = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r);
    gr.addColorStop(0, 'rgba(255,210,140,.20)'); gr.addColorStop(1, 'rgba(255,210,140,0)'); g.fillStyle = gr; g.fillRect(p[0] - r, p[1] - r * .5, r * 2, r);
  }
  function wallTile(g, f, x, y) {
    var T = sim.tiles, ch = T[y][x], h = wallHeight(ch, x, y) * TS, x0 = x * TS, x1 = x0 + TS, y0 = y * TS, y1 = y0 + TS;
    if (!h) return;
    var narrowL = x === B.x0 && y > B.y0 && y < B.y1, narrowR = x === B.x1 && y > B.y0 && y < B.y1;
    if (narrowL) x0 = x1 - TS * .4; if (narrowR) x1 = x0 + TS * .4;
    var below = y + 1 < G.H ? wallHeight(T[y + 1][x], x, y + 1) * TS : 0, glass = ch === 'w';
    if (below < h) quad(g, [P(f, x0, y1, h), P(f, x1, y1, h), P(f, x1, y1, 0), P(f, x0, y1, 0)], glass ? 'rgba(150,215,255,.34)' : y === B.y0 ? '#173c44' : '#1b4650');
    quad(g, [P(f, x0, y0, h), P(f, x1, y0, h), P(f, x1, y1, h), P(f, x0, y1, h)], glass ? 'rgba(175,230,255,.55)' : '#2f6d78');
    var a = P(f, x0, y1, h), b = P(f, x1, y1, h); g.strokeStyle = '#d9b25a'; g.lineWidth = Math.max(1, f.u * .45); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    if (y === B.y0 && x % 3 === 1) { var l = P(f, x0 + 3, y1, h * .72), s = 4 * f.u; g.fillStyle = '#ffd98a'; g.fillRect(l[0], l[1], s, s * 1.4); }
    if (ch === 'A') { var c = P(f, x0, y1, h + 4); g.fillStyle = sim.panelOff ? '#4fd07a' : '#ff9a3d'; g.fillRect(c[0], c[1], 6 * f.u, 7 * f.u); g.strokeStyle = '#120e20'; g.strokeRect(c[0], c[1], 6 * f.u, 7 * f.u); }
  }
  function billboard(g, f, sp, x, y) {
    var k = f.u / N, p = P(f, x, y);
    g.drawImage(sp.c, Math.round(p[0] - sp.ax * k), Math.round(p[1] - sp.ay * k), sp.c.width * k, sp.c.height * k);
  }
  function shadow(g, f, x, y, rx) { var p = P(f, x, y); g.fillStyle = 'rgba(6,3,16,.40)'; g.beginPath(); g.ellipse(p[0], p[1], rx * f.u, rx * f.u * .38, 0, 0, TAU); g.fill(); }
  function hidden(t) { return t.state === 'inCar' || t.state === 'gone' || t.state === 'arrested'; }

  function drawScene(g, f) {
    g.imageSmoothingEnabled = false;
    g.fillStyle = '#0d0b1a'; g.fillRect(0, 0, view.width, view.height);
    floor(g, f);
    if (!sim.panelOff) sim.cams.forEach(function (c) { cone(g, f, c.x, c.y, c.ang, .9, 7 * TS, 'rgba(255,70,90,.17)'); });
    /* coche (plano sobre el suelo) */
    var car = sim.car;
    if (car.state !== 'gone') { var cs = sheet('car', 60 * N, 80 * N); G.drawCarHD(cs.g, 30, 40, { color: '#3a4066' }, true); var a = P(f, car.x - 30, car.y - 40), b = P(f, car.x + 30, car.y + 40); g.drawImage(cs.c, a[0], a[1], b[0] - a[0], b[1] - a[1]); }
    /* lista por profundidad */
    var items = [], x, y;
    for (y = 0; y < G.H; y++) for (x = 0; x < G.W; x++) {
      (function (x, y) {
        if (wallHeight(sim.tiles[y][x], x, y)) items.push({ y: (y + 1) * TS - 1, f: function () { wallTile(g, f, x, y); } });
        if (sim.tiles[y][x] === 'p') items.push({ y: (y + 1) * TS - 2, f: function () { billboard(g, f, palmSprite('palm'), (x + .5) * TS, (y + 1) * TS); } });
      })(x, y);
    }
    sim.objs.forEach(function (o, i) { var bx = (o.tx + (o.span || 1) / 2) * TS, by = (o.ty + 1) * TS; items.push({ y: by - .5, f: function () { shadow(g, f, bx, by - 3, 6 * (o.span || 1)); billboard(g, f, objSprite('o' + i, o), bx, by - 1); } }); });
    function person(e, kind, key) { items.push({ y: e.y, f: function () { shadow(g, f, e.x, e.y, 6); billboard(g, f, personSprite(key, personOpts(e, kind)), e.x, e.y); } }); }
    sim.staff.forEach(function (e, i) { person(e, 'staff', 's' + i); });
    sim.guards.forEach(function (e, i) { person(e, 'guard', 'g' + i); });
    sim.cops.forEach(function (e, i) { if (e.hp > 0) person(e, e.swat ? 'swat' : 'cop', 'c' + i); });
    sim.rivals.forEach(function (e, i) { if (e.hp > 0) person(e, 'rival', 'r' + i); });
    sim.thieves.forEach(function (t) { if (!hidden(t)) person(t, 'thief', 't' + t.id); });
    /* anillo de selección bajo los pies */
    var sel = sim.thieves.filter(function (t) { return t.id === selId && !hidden(t); })[0];
    if (sel) { var p = P(f, sel.x, sel.y); g.strokeStyle = '#38e8ff'; g.lineWidth = 1.6 * f.u; g.beginPath(); g.ellipse(p[0], p[1], 9 * f.u, 9 * f.u * KY * .55, 0, 0, TAU); g.stroke(); }
    items.sort(function (a, b) { return a.y - b.y; }).forEach(function (e) { e.f(); });
    marks(g, f);
    sim.bullets.forEach(function (b) { var a = P(f, b.x1, b.y1, 12), c = P(f, b.x2, b.y2, 12); g.strokeStyle = b.color; g.lineWidth = f.u; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.stroke(); });
    var door = P(f, 21 * TS, 15.4 * TS, 9); text(g, 'JOYAS', door[0], door[1], 9.5 * DPR, '#ffcf33');
    if (sim.alarm.on) { var ph = Math.floor(clock * 3) % 2; g.fillStyle = ph ? 'rgba(255,30,60,.10)' : 'rgba(50,90,255,.10)'; g.fillRect(0, 0, view.width, view.height); }
  }
  function text(g, s, x, y, size, color) {
    g.font = '700 ' + size + 'px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineWidth = size * .28; g.strokeStyle = '#0b0914'; g.lineJoin = 'round'; g.strokeText(s, x, y); g.fillStyle = color; g.fillText(s, x, y);
  }
  function bar(g, x, y, v, color) { g.fillStyle = '#000a'; g.fillRect(x - 12 * DPR, y, 24 * DPR, 4 * DPR); g.fillStyle = color; g.fillRect(x - 11 * DPR, y + DPR, 22 * DPR * Math.max(0, Math.min(1, v)), 2 * DPR); }
  function marks(g, f) {
    sim.thieves.forEach(function (t) {
      if (hidden(t)) return;
      var head = P(f, t.x, t.y, 24);
      if (t.manual && t.orderTgt && t.task) {
        var a = P(f, t.x, t.y), b = P(f, t.orderTgt[0], t.orderTgt[1]);
        g.setLineDash([3 * DPR, 3 * DPR]); g.strokeStyle = '#38e8ff'; g.lineWidth = 1.5 * DPR; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.setLineDash([]);
        g.beginPath(); g.arc(b[0], b[1], 5 * DPR, 0, TAU); g.stroke();
      }
      text(g, t.name.toUpperCase(), head[0], head[1] - 2 * DPR, 9 * DPR, t.id === selId ? '#38e8ff' : t.color);
      if (t.state === 'work' && t.work) bar(g, head[0], head[1], t.work.prog, '#ffd23f');
      else if (t.hp < t.maxHp) bar(g, head[0], head[1], t.hp / t.maxHp, '#ff4d6a');
    });
    sim.staff.forEach(function (e) { if (e.aware > .2 && e.state === 'idle') { var p = P(f, e.x, e.y, 26); text(g, '!', p[0], p[1], 14 * DPR, '#ffd23f'); } });
  }

  /* ---------- las dos vistas del juego actual ---------- */
  function flatFrame() {
    var wu = (BOX.x1 - BOX.x0) * TS, hu = (BOX.y1 - BOX.y0 + .5) * TS;
    var u = Math.min((FREE.x1 - FREE.x0) / wu, (FREE.y1 - FREE.y0) / hu) * DPR;
    return { u: u, ox: ((FREE.x0 + FREE.x1) / 2) * DPR - (BOX.x0 + BOX.x1) / 2 * TS * u, oy: FREE.y0 * DPR - (BOX.y0 - .5) * TS * u };
  }
  function todoFrame() {
    var u = Math.min(view.width / (G.W * TS), view.height / (G.H * TS));
    return { u: u, ox: (view.width - G.W * TS * u) / 2, oy: (view.height - G.H * TS * u) / 2 };
  }
  function renderGame() { rend.selId = selId; rend._dt = 1 / 30; rend.draw(sim, clock, 1 / 30); rend.present(sim, clock); }
  function render() {
    var f = frameOf();
    if (mode === 'maqueta') drawScene(ctx, f);
    else {
      renderGame(); ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#05040c'; ctx.fillRect(0, 0, view.width, view.height);
      ctx.drawImage(rend.cv, f.ox, f.oy, G.W * TS * f.u, G.H * TS * f.u);
    }
    if (lupa && mode !== 'hoy') magnifier();
    hud();
  }
  var lupaCanvas = null;
  function magnifier() {
    var t = sim.thieves.filter(function (t) { return t.id === selId && !hidden(t); })[0]; if (!t) return;
    var w = 210 * DPR, h = 132 * DPR, x = t.x > (BOX.x0 + BOX.x1) / 2 * TS ? 6 * DPR : view.width - w - 66 * DPR, y = 40 * DPR;
    var u = frameOf().u * 2.3, g = (lupaCanvas || (lupaCanvas = mk(w, h))).getContext('2d'), keep = [view.width, view.height];
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    if (mode === 'maqueta') drawScene(g, { u: u, ox: w / 2 - t.x * u, oy: h * .66 - t.y * KY * u });
    else { g.fillStyle = '#05040c'; g.fillRect(0, 0, w, h); g.imageSmoothingEnabled = false; g.drawImage(rend.cv, w / 2 - t.x * u, h * .66 - t.y * u, G.W * TS * u, G.H * TS * u); }
    ctx.drawImage(lupaCanvas, x, y); ctx.strokeStyle = '#38e8ff'; ctx.lineWidth = 2 * DPR; ctx.strokeRect(x, y, w, h);
  }
  function frameOf() { return mode === 'maqueta' ? frameFor() : mode === 'encuadre' ? flatFrame() : todoFrame(); }

  /* ---------- HUD ---------- */
  var STATE = { idle: 'espera', move: 'se mueve', work: 'trabaja', fight: 'dispara', down: 'caído', inCar: 'en el coche', gone: 'fuera', arrested: 'detenido', cowered: 'encogido' };
  var chips = {};
  function buildDock() {
    sim.thieves.forEach(function (t) {
      var b = document.createElement('button'); b.style.setProperty('--c', t.color);
      b.innerHTML = '<b></b><span></span><i></i>'; b.onclick = function () { selId = t.id; render(); };
      $('dock').appendChild(b); chips[t.id] = b;
    });
  }
  function put(el, s) { if (el.textContent !== s) el.textContent = s; }
  function hud() {
    var old = mode === 'hoy'; $('oldhud').hidden = !old; $('hud').hidden = old;
    var sec = Math.floor(sim.t || 0), loot = 0; sim.thieves.forEach(function (t) { t.bag.forEach(function (b) { loot += b.val || b.value || 0; }); });
    put($('clock'), Math.floor(sec / 60) + ':' + ('0' + sec % 60).slice(-2));
    put($('take'), sim.thieves.reduce(function (n, t) { return n + t.bag.length; }, 0) + ' piezas en bolsas');
    put($('people'), sim.staff.length + ' empleados' + (sim.cops.length ? ' · ' + sim.cops.filter(function (c) { return c.hp > 0; }).length + ' policías' : ''));
    put($('alarm'), sim.phase !== 'heist' ? 'FIN DE LA MUESTRA' : sim.alarm.on ? 'ALARMA' : 'SIN ALARMA'); $('alarm').className = sim.alarm.on ? 'hot' : '';
    sim.thieves.forEach(function (t) {
      var b = chips[t.id]; if (!b) return;
      put(b.children[0], t.name.toUpperCase()); put(b.children[1], (STATE[t.state] || t.state) + ' · ' + t.bag.length + ' pzs');
      b.children[2].style.width = Math.max(0, t.hp / t.maxHp * 100) + '%'; b.classList.toggle('on', t.id === selId);
    });
    put($('bDecoy'), 'Señuelo ×' + sim.decoyLeft); $('bLupa').classList.toggle('on', lupa); $('bLupa').hidden = mode === 'hoy';
  }

  /* ---------- interacción ---------- */
  var armed = false;
  function tapAt(px, py) {
    var f = frameOf(), ky = mode === 'maqueta' ? KY : 1, wx = (px - f.ox) / f.u, wy = (py - f.oy) / (f.u * ky);
    if (armed) { armed = false; $('bDecoy').classList.remove('on'); sim.useDecoy(wx, wy); render(); return 'señuelo'; }
    var near = null, bd = 13 * DPR;
    sim.thieves.forEach(function (t) { if (hidden(t)) return; var p = [f.ox + t.x * f.u, f.oy + (t.y * ky - 9 * (mode === 'maqueta' ? KZ : 1)) * f.u]; var d = Math.hypot(p[0] - px, p[1] - py); if (d < bd) { bd = d; near = t; } });
    var msg;
    if (near && near.id !== selId) { selId = near.id; msg = near.name + ' seleccionado'; }
    else {
      var th = sim.thieves.filter(function (t) { return t.id === selId; })[0];
      var r = sim.order(selId, wx, wy); msg = r ? th.name + ': ' + r : 'Sin orden posible'; if (r) orders++;
    }
    $('info').textContent = msg; render(); return msg;
  }
  view.addEventListener('pointerdown', function (e) {
    var r = view.getBoundingClientRect();
    tapAt((e.clientX - r.left) / r.width * view.width, (e.clientY - r.top) / r.height * view.height);
  });
  function setMode(v) {
    mode = v; document.querySelectorAll('#tabs button').forEach(function (b) { b.classList.toggle('on', b.dataset.v === v); }); render();
  }
  document.querySelectorAll('#tabs button').forEach(function (b) { b.onclick = function () { setMode(b.dataset.v); }; });
  function setPlay(v) { playing = v; $('bPlay').textContent = v ? '⏸ Pausa' : '▶ Seguir'; }
  $('bPlay').onclick = function () { setPlay(!playing); };
  document.querySelectorAll('button[data-t]').forEach(function (b) { b.onclick = function () { advance(b.dataset.t === 'alarm' ? 'alarm' : +b.dataset.t); render(); }; });
  $('bPlan').onclick = function () { sim.callPlanB(); render(); };
  $('bDecoy').onclick = function () { if (sim.decoyLeft > 0) { armed = !armed; $('bDecoy').classList.toggle('on', armed); $('info').textContent = armed ? 'Toca dónde lanzar el señuelo' : ''; } };
  $('bLupa').onclick = function () { lupa = !lupa; render(); };

  /* ---------- medidas (puntos en una pantalla de 844×390) ---------- */
  function measure() {
    return ['hoy', 'encuadre', 'maqueta'].map(function (m) {
      var was = mode; mode = m; var f = frameOf(); mode = was;
      var tile = TS * f.u / DPR;
      return { view: m, tileW: tile, tileH: tile * (m === 'maqueta' ? KY : 1), kay: 124 / 60 * tile };
    });
  }
  function table() {
    var names = { hoy: '1 · Hoy (Vista: Todo)', encuadre: '2 · Reencuadrado', maqueta: '3 · Maqueta 2,5D' };
    $('metrics').innerHTML = '<tr><th>A 844×390, el atraco entero</th><th>Casilla (pt)</th><th>Kay de alto (pt)</th></tr>' +
      measure().map(function (m) { return '<tr><td>' + names[m.view] + '</td><td>' + m.tileW.toFixed(1) + ' × ' + m.tileH.toFixed(1) + '</td><td>' + Math.round(m.kay) + '</td></tr>'; }).join('');
  }

  var sources = { atlas: 'kay_atlas.png', kayHD: 'kay_hd_atlas.png', vit: 'vitrina2_atlas.png', vitHD: 'vitrinas_HD_atlas.png', props: 'props_A1_atlas.png', displays: 'display_variants_atlas.png' };
  var DATA = globalThis.ATRACO_DATA || {};
  Promise.all(Object.keys(sources).map(function (k) {
    return new Promise(function (ok) { var im = new Image(); im.onload = function () { G.SPR[k] = im; ok(); }; im.onerror = function () { ok(); }; im.src = DATA[k] || '../../assets/' + sources[k]; });
  })).then(function () {
    disp = document.createElement('div'); disp = mk(1, 1);
    Object.defineProperties(disp, { clientWidth: { value: CSS_W }, clientHeight: { value: CSS_H } });
    materials(); advance(16); buildDock(); table(); render();
    var last = 0, acc = 0;
    function loop(now) {
      var dt = Math.min(.1, (now - last) / 1000 || 0); last = now;
      if (playing && sim.phase === 'heist') { acc += dt; if (acc >= 1 / 30) { step(acc); acc = 0; render(); } }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    window.atraco = { ready: true, set: setMode, at: function (t) { advance(t); render(); }, pause: function () { setPlay(false); }, select: function (id) { selId = id; render(); }, lupa: function (v) { lupa = v; render(); }, tap: tapAt, measure: measure, sim: function () { return sim; }, frame: frameOf };
  });
})();
