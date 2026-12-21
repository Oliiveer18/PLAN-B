/* PLAN B - simulación: IA de ladrones, guardias, policía, alarmas, fuga. Sin DOM. */
(function () {
  var G = globalThis.G, TS = G.TS, W = G.W, H = G.H, PI = Math.PI, TAU = PI * 2;
  var SOLID = { '#': 1, '+': 1, 'A': 1, 'w': 1, 'C': 1, 'R': 1, 'S': 1, 'V': 1, 'T': 1, 'U': 1, 'p': 1, 'k': 1, 'c': 1 };
  var OPAQ = { '#': 1, '+': 1, 'A': 1 };
  var LOOTCH = { C: 1, R: 1, S: 1, V: 1, T: 1 };
  var INTRO_T = 6.4;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function angDiff(a, b) { var d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }
  function tc(v) { return Math.floor(v / TS); }
  function cen(t) { return t * TS + TS / 2; }

  G.createSim = function (cfg) {
    var T = G.TARGETS[cfg.target], M = T.map, style = G.STYLES[cfg.style];
    var rnd = G.mulberry(cfg.seed || 7);
    var s = {
      cfg: cfg, T: T, style: style, rnd: rnd, t: 0, phase: 'intro', introT: 0, slowT: 0, shake: 0, flash: 0,
      tiles: T.tiles.map(function (r) { return r.split(''); }),
      objs: [], tasks: [], thieves: [], guards: [], staff: [], cams: [], cops: [], rivals: [], bullets: [], fx: [], flashes: [],
      drops: [], events: [], decoys: [], floaters: [], secured: [], danger: new Float32Array(W * H), dangerEmp: new Float32Array(W * H), dangerT: 0,
      alarm: { on: false, t: 0, reason: '', wave: 0 }, panelOff: false, shotAlarmT: -1, evac: false, evacT: 0, planB: false,
      decoyLeft: 2, speed: 1, stats: { shots: 0, downs: 0, kos: 0, smashed: 0, takedowns: 0, held: 0 },
      notoriety: cfg.notoriety || 0, rivalT: -1, rivalDone: false, pcar: { x: -30, y: 19.5 * TS, dir: 1, active: false, next: 14 + rnd() * 14, seen: 0 },
      car: null, result: null, chase: null, intel: [], log: []
    };
    s.solid = new Uint8Array(W * H); s.opaque = new Uint8Array(W * H);
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var ch = s.tiles[y][x]; s.solid[y * W + x] = SOLID[ch] ? 1 : 0; s.opaque[y * W + x] = OPAQ[ch] ? 1 : 0;
      if (LOOTCH[ch]) {
        var L = G.LOOT[ch], display = M.displays[x + ',' + y];
        s.objs.push({ ch: ch, tx: x, ty: y, variant: display && display.variant, span: display ? display.span : 1, kind: L.kind, taken: false, claimed: null, prog: 0, def: L });
      }
    }
    var upg = cfg.upgrades || {}, gear = cfg.gear || {};
    s.upg = upg; s.gear = gear;
    s.eta = G.NOTORIETY[s.notoriety].eta + (upg.garaje ? 6 : 0);
    s.ctrlDelay = upg.control ? 1.35 : 1.0;

    /* panel */
    s.panel = M.panel ? { tx: M.panel[0], ty: M.panel[1], done: false, claimed: null, prog: 0 } : null;
    /* car */
    s.car = { x: cen(M.car[0]), y: cen(M.car[1]), state: 'parked', t: 0, vx: 0, vy: 0, ang: 0 };

    /* empleados */
    M.staff.forEach(function (p, i) { s.staff.push({ id: i, x: cen(p[0]), y: cen(p[1]), face: rnd() * TAU, state: 'idle', aware: 0, hold: 0, claimed: null, hp: 40, hue: i }); });
    /* guardias */
    M.guards.forEach(function (g, i) {
      var r = g.route.map(function (p) { return [cen(p[0]), cen(p[1])]; });
      s.guards.push({ id: i, x: r[0][0], y: r[0][1], route: r, wp: 1, path: null, pi: 0, face: 0, state: 'patrol', aware: 0, hp: 70, maxHp: 70, shootCd: 1, pause: 0, koT: 0, claimed: null, look: 0, noise: null, speed: 17 });
    });
    /* cámaras */
    M.cams.forEach(function (c, i) { s.cams.push({ id: i, x: cen(c.x), y: cen(c.y), base: c.a, sw: c.sw, ph: rnd() * TAU, ang: c.a, aware: 0, on: true }); });
    /* luces fijas */
    s.lamps = M.lamps; s.signs = M.signs;

    /* ladrones */
    var cx = s.car.x, cy = s.car.y, offs = [[-9, -7], [9, -7], [-9, 8], [9, 8], [0, -11], [0, 11]], k = 0;
    cfg.crew.forEach(function (id) {
      var d = G.CREW.filter(function (c) { return c.id === id; })[0];
      var px, py, n = 0;
      do { px = cx + offs[(k + n) % 6][0]; py = cy + offs[(k + n) % 6][1]; n++; } while (n < 6 && s.solid[tc(py) * W + tc(px)]);
      k++;
      var hpMul = gear.chaleco ? 1.35 : 1;
      var th = {
        id: id, def: d, name: d.name, color: d.color, x: px, y: py, hp: d.hp * hpMul, maxHp: d.hp * hpMul, bag: [], bagCap: 5 + (gear.bolsas ? 3 : 0),
        state: 'idle', task: null, path: null, pi: 0, face: 0, mask: false, shootCd: .5, think: .2 + k * .07, work: null, foe: null, aimAt: null,
        walk: 0, quiet: 0, said: 0, bleed: 0, flee: false, lastTask: ''
      };
      th.speed = 26 * style.speed;
      s.thieves.push(th);
    });
    return s;
  };

  /* ================= utilidades de mundo ================= */
  var S = {}; // métodos del sim
  function install(s) { for (var k in S) s[k] = S[k]; }
  var _create = G.createSim;
  G.createSim = function (cfg) { var s = _create(cfg); return s; };

  function solidT(s, tx, ty) { return tx < 0 || ty < 0 || tx >= W || ty >= H || s.solid[ty * W + tx] === 1; }
  function opaqueT(s, tx, ty) { return tx < 0 || ty < 0 || tx >= W || ty >= H || s.opaque[ty * W + tx] === 1; }
  G.simSolidT = solidT;

  /* línea de visión por muestreo */
  function los(s, x1, y1, x2, y2) {
    var d = dist(x1, y1, x2, y2), n = Math.ceil(d / 3);
    for (var i = 1; i < n; i++) {
      var f = i / n; if (opaqueT(s, tc(x1 + (x2 - x1) * f), tc(y1 + (y2 - y1) * f))) return false;
    }
    return true;
  }
  G.simLos = los;
  /* rayo hasta pared (para conos de luz) */
  G.castRay = function (s, x, y, a, maxR) {
    var dx = Math.cos(a), dy = Math.sin(a), d = 0;
    while (d < maxR) { d += 2; if (opaqueT(s, tc(x + dx * d), tc(y + dy * d))) return d - 1; }
    return maxR;
  };

  /* ================= A* ================= */
  function astar(s, sx, sy, ex, ey, caution, canDoor) {
    if (sx === ex && sy === ey) return [];
    var N = W * H, g = new Float32Array(N).fill(1e9), from = new Int16Array(N).fill(-1), closed = new Uint8Array(N), open = [];
    var si = sy * W + sx, ei = ey * W + ex; g[si] = 0; open.push(si);
    var DIRS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [-1, 1, 1.42], [1, -1, 1.42], [-1, -1, 1.42]];
    var guard = 0;
    while (open.length && guard++ < 4000) {
      var bi = 0, bf = 1e9;
      for (var i = 0; i < open.length; i++) {
        var n = open[i], nx = n % W, ny = (n / W) | 0, f = g[n] + Math.hypot(nx - ex, ny - ey);
        if (f < bf) { bf = f; bi = i; }
      }
      var cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
      if (cur === ei) break;
      closed[cur] = 1; var cx = cur % W, cy = (cur / W) | 0;
      for (var d = 0; d < 8; d++) {
        var nx2 = cx + DIRS[d][0], ny2 = cy + DIRS[d][1];
        if (nx2 < 0 || ny2 < 0 || nx2 >= W || ny2 >= H) continue;
        var ni = ny2 * W + nx2; if (closed[ni]) continue;
        var ch = s.tiles[ny2][nx2], extra = 0;
        if (s.solid[ni]) {
          if (ch === '+' && canDoor) extra = 5; else if (ni !== ei) continue; else if (!canDoor || ch !== '+') continue;
        }
        if (d >= 4) {
          if (solidT(s, cx + DIRS[d][0], cy) || solidT(s, cx, cy + DIRS[d][1])) continue;
        }
        var cost = DIRS[d][2] + extra + (caution ? s.danger[ni] * caution : 0);
        var ng = g[cur] + cost;
        if (ng < g[ni]) { g[ni] = ng; from[ni] = cur; if (open.indexOf(ni) < 0) open.push(ni); }
      }
    }
    if (from[ei] < 0) return null;
    var path = [], c = ei; while (c !== si && c >= 0) { path.push([cen(c % W), cen((c / W) | 0)]); c = from[c]; }
    return path.reverse();
  }
  S.path = function (x1, y1, x2, y2, caution, door) { return astar(this, tc(x1), tc(y1), tc(x2), tc(y2), caution, door); };

  /* casilla pasable más cercana alrededor de un objeto */
  function approachTile(s, tx, ty, fromX, fromY) {
    var best = null, bd = 1e9, jewel = s.T.theme === 'joy' && s.tiles[ty] && s.tiles[ty][tx] === 'C';
    var wide = jewel && s.tiles[ty][tx + 1] === 'c';
    /* vitrina ancha y alta: se trabaja siempre por delante (sur) para que se vea al ladron */
    (wide ? [[0, 1], [1, 1], [-1, 1], [2, 1], [-1, 0], [2, 0]] : jewel ? [[0, 1], [-1, 1], [1, 1], [-1, 0], [1, 0], [0, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]).forEach(function (o) {
      var x = tx + o[0], y = ty + o[1]; if (solidT(s, x, y)) return;
      /* debe ser orto adyacente preferiblemente */
      var d = dist(cen(x), cen(y), fromX, fromY) + (jewel ? (o[1] === 1 && o[0] >= 0 && o[0] <= (wide ? 1 : 0) ? -30 : 0) : (o[0] && o[1] ? 6 : 0)); if (d < bd) { bd = d; best = [cen(x), cen(y)]; }
    });
    return best;
  }

  /* ================= eventos / fx ================= */
  S.emit = function (type, a) { var e = a || {}; e.type = type; this.events.push(e); };
  S.say = function (txt, tone) { this.log.push({ t: this.t, txt: txt, tone: tone || 'info' }); this.emit('log', { txt: txt, tone: tone || 'info' }); };
  S.float = function (x, y, txt, color) { this.floaters.push({ x: x, y: y, txt: txt, color: color || '#fff', life: 1.3, max: 1.3 }); };
  S.spark = function (x, y, color, n, spd, life, g) {
    for (var i = 0; i < n; i++) {
      var a = this.rnd() * TAU, v = (0.3 + this.rnd()) * (spd || 40);
      this.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10, life: (life || .5) * (.6 + this.rnd() * .6), max: life || .5, color: color, g: g == null ? 60 : g, sz: 1 });
    }
  };
  S.noise = function (x, y, radiusTiles, who) {
    var r = radiusTiles * TS, s = this;
    s.emit('noiseWave', { x: x, y: y, r: r });
    s.guards.forEach(function (g) {
      if (g.state === 'ko' || g.state === 'alert') return;
      if (dist(g.x, g.y, x, y) < r) { g.state = 'suspicious'; g.noise = [x, y]; g.look = 0; g.path = null; }
    });
  };
  S.shake_ = function (v) { this.shake = Math.max(this.shake, v); };

  /* ================= alarma ================= */
  S.triggerAlarm = function (why) {
    var s = this; if (s.alarm.on) return;
    s.alarm.on = true; s.alarm.t = 0; s.alarm.reason = why; s.slowT = 1.1; s.shake_(3);
    s.emit('alarm', { why: why }); s.say('¡ALARMA! (' + why + '). La policía viene en ~' + Math.round(s.eta) + 's', 'bad');
  };

  /* ================= escaneo / intro ================= */
  S.scout = function () {
    var s = this, i = 0;
    s.guards.forEach(function (g) { s.intel.push({ t: 1.0 + i * .28, kind: 'guard', x: g.x, y: g.y, label: 'GUARDIA' }); i++; });
    s.cams.forEach(function (c) { s.intel.push({ t: 1.0 + i * .28, kind: 'cam', x: c.x, y: c.y, label: 'CÁMARA' }); i++; });
    if (s.panel) s.intel.push({ t: 1.0 + i++ * .28, kind: 'panel', x: cen(s.panel.tx), y: cen(s.panel.ty), label: 'ALARMA' });
    s.staff.forEach(function (e) { s.intel.push({ t: 1.0 + i * .28, kind: 'staff', x: e.x, y: e.y, label: 'EMPLEADO' }); i++; });
    s.objs.filter(function (o) { return o.kind === 'safe' || o.kind === 'gold'; }).forEach(function (o) { s.intel.push({ t: 1.0 + i * .28, kind: 'loot', x: cen(o.tx), y: cen(o.ty), label: o.kind === 'gold' ? 'BÓVEDA' : 'CAJA FUERTE' }); i++; });
    s.intelEnd = 1.0 + i * .28;
  };

  /* ================= mapa de peligro ================= */
  function markCone(s, ox, oy, ang, fov, range, w) {
    var rays = fov >= TAU - .1 ? 40 : 18, a0 = ang - fov / 2;
    for (var r = 0; r <= rays; r++) {
      var a = a0 + fov * r / rays, dx = Math.cos(a), dy = Math.sin(a);
      for (var d = 4; d < range; d += 5) {
        var x = ox + dx * d, y = oy + dy * d, tx = tc(x), ty = tc(y);
        if (opaqueT(s, tx, ty)) break;
        var i = ty * W + tx; if (s.danger[i] < w) s.danger[i] = w;
      }
    }
  }
  function updateDanger(s) {
    s.danger.fill(0); s.dangerEmp.fill(0);
    s.guards.forEach(function (g) { if (g.state === 'patrol' || g.state === 'suspicious') markCone(s, g.x, g.y, g.face, 1.25, 8.5 * TS, 1); });
    s.staff.forEach(function (e) { if (e.state === 'idle') { markCone(s, e.x, e.y, 0, TAU, 6.5 * TS, .8); var sv = s.danger; s.danger = s.dangerEmp; markCone(s, e.x, e.y, 0, TAU, 6.5 * TS, .8); s.danger = sv; } });
    if (!s.panelOff) s.cams.forEach(function (c) { markCone(s, c.x, c.y, c.ang, .9, 7 * TS, .9); });
    if (s.pcar.active) markCone(s, s.pcar.x, s.pcar.y, 0, TAU, 9 * TS, .8);
  }

  /* ================= daño / disparos ================= */
  function damage(s, tgt, dmg, from, kind) {
    if (tgt.hp <= 0) return; tgt.hp -= dmg;
    if (kind === 'thief') tgt.lastHurtT = s.t;
    s.spark(tgt.x, tgt.y - 3, '#ff4d6a', 4, 30, .35);
    if (tgt.hp > 0) return;
    if (kind === 'thief') {
      tgt.state = 'down'; tgt.downT = s.t; tgt.hp = 0; tgt.task = null; tgt.path = null; tgt.work = null; s.stats.downs++;
      if (tgt.bag.length) { s.drops.push({ x: tgt.x, y: tgt.y, items: tgt.bag, claimed: null }); tgt.bag = []; }
      s.emit('down', { x: tgt.x, y: tgt.y }); s.slowT = 1.2; s.shake_(4);
      s.say(tgt.name + ' ha caído!', 'bad'); s.float(tgt.x, tgt.y - 10, '¡CAÍDO!', '#ff4d6a');
    } else { tgt.state = 'ko'; tgt.koT = 999; s.stats.kos++; s.spark(tgt.x, tgt.y, '#ffffff', 5, 25, .3); }
  }
  function fire(s, from, to, dmg, acc, color, kind) {
    from.lastShotT = s.t; // presentation-only recoil timestamp
    var d = dist(from.x, from.y, to.x, to.y), hit = s.rnd() < acc * (1 - clamp(d / (16 * TS), 0, 1) * .55);
    var ex = to.x + (hit ? 0 : (s.rnd() - .5) * 18), ey = to.y + (hit ? 0 : (s.rnd() - .5) * 18);
    s.bullets.push({ x1: from.x, y1: from.y - 3, x2: ex, y2: ey - 3, life: .1, max: .1, color: color });
    s.flashes.push({ x: from.x, y: from.y, life: .08, max: .08, r: 34, color: color });
    s.emit('sfx', { n: 'shot', x: from.x, y: from.y });
    if (s.shotAlarmT < 0 && !s.alarm.on) s.shotAlarmT = 2.5;
    s.stats.shots++; s.shake_(.8);
    s.staff.forEach(function (e) { if (e.state === 'idle' || e.state === 'held') e.state = 'cowered'; });
    s.noise(from.x, from.y, 13);
    if (hit) damage(s, to, dmg * (from.dmgMul || 1), from, kind);
  }

  /* ================= bucle principal ================= */
  S.update = function (dt) {
    var s = this;
    if (s.slowT > 0) s.slowT -= dt;
    if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 14);
    updateFx(s, dt);
    if (s.phase === 'intro') {
      s.introT += dt;
      if (s.introT > 4.7 && !s.thieves[0].mask) { s.thieves.forEach(function (t) { t.mask = true; }); s.flash = 1; s.emit('sfx', { n: 'mask' }); s.say('Máscaras puestas. Que empiece el golpe.', 'good'); }
      if (s.introT >= INTRO_T) { s.phase = 'heist'; s.emit('phase', { p: 'heist' }); updateDanger(s); }
      return;
    }
    if (s.phase === 'chase') { updateChase(s, dt); return; }
    if (s.phase !== 'heist') return;
    s.t += dt;
    s.dangerT -= dt; if (s.dangerT <= 0) { s.dangerT = .45; updateDanger(s); }
    if (s.alarm.on) s.alarm.t += dt;
    if (s.shotAlarmT >= 0) { s.shotAlarmT -= dt; if (s.shotAlarmT < 0) s.triggerAlarm('disparos'); }
    if (!s.alarm.on && s.t > 105) s.triggerAlarm('cambio de turno');
    updateStaff(s, dt); updateGuards(s, dt); updateCams(s, dt); updatePcar(s, dt);
    s.thieves.forEach(function (t) { updateThief(s, t, dt); });
    updatePolice(s, dt); updateRivals(s, dt); updateCar(s, dt);
    for (var i = s.bullets.length - 1; i >= 0; i--) { s.bullets[i].life -= dt; if (s.bullets[i].life <= 0) s.bullets.splice(i, 1); }
    for (var j = s.flashes.length - 1; j >= 0; j--) { s.flashes[j].life -= dt; if (s.flashes[j].life <= 0) s.flashes.splice(j, 1); }
    for (var k = s.floaters.length - 1; k >= 0; k--) { var f = s.floaters[k]; f.life -= dt; f.y -= dt * 9; if (f.life <= 0) s.floaters.splice(k, 1); }
    for (var q = s.decoys.length - 1; q >= 0; q--) { s.decoys[q].t -= dt; if (s.decoys[q].t <= 0) s.decoys.splice(q, 1); }
    checkEnd(s, dt);
  };

  function updateFx(s, dt) {
    for (var i = s.fx.length - 1; i >= 0; i--) {
      var p = s.fx[i]; p.life -= dt; if (p.life <= 0) { s.fx.splice(i, 1); continue; }
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= (1 - dt * 1.2);
    }
    if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 1.6);
  }

  /* ---------- empleados ---------- */
  function updateStaff(s, dt) {
    s.staff.forEach(function (e) {
      if (e.state === 'cowered' || e.state === 'held') {
        if (e.state === 'held') { e.hold -= dt; if (e.hold <= 0) { e.state = 'cowered'; s.stats.held++; } }
        return;
      }
      var seen = false;
      s.thieves.forEach(function (t) {
        if (!t.mask || t.state === 'down' || t.state === 'arrested' || t.state === 'inCar') return;
        if (dist(e.x, e.y, t.x, t.y) < 6.5 * TS && los(s, e.x, e.y, t.x, t.y)) { seen = true; e.face = Math.atan2(t.y - e.y, t.x - e.x); }
      });
      if (seen) {
        e.aware += dt;
        if (e.aware > 1.25 * s.ctrlDelay) {
          if (!s.panelOff) { s.triggerAlarm('empleado'); s.float(e.x, e.y - 10, '¡SOCORRO!', '#ff4d6a'); }
          e.state = 'cowered';
        }
      } else e.aware = Math.max(0, e.aware - dt * .6);
    });
  }

  /* ---------- guardias ---------- */
  function updateGuards(s, dt) {
    s.guards.forEach(function (g) {
      if (g.state === 'ko') { g.koT -= dt; if (g.koT <= 0) { g.state = 'patrol'; g.hp = g.maxHp; g.path = null; g.aware = 0; } return; }
      g.shootCd -= dt;
      /* visión: busca ladrones enmascarados */
      var target = null, bd = 1e9;
      s.thieves.forEach(function (t) {
        if (!t.mask || t.state === 'down' || t.state === 'arrested' || t.state === 'inCar') return;
        var d = dist(g.x, g.y, t.x, t.y);
        if (d > 9 * TS || d > bd) return;
        var a = Math.atan2(t.y - g.y, t.x - g.x), inCone = (g.state === 'alert') || Math.abs(angDiff(a, g.face)) < .62 || d < 1.6 * TS;
        if (inCone && los(s, g.x, g.y, t.x, t.y)) { bd = d; target = t; }
      });
      if (target && g.state !== 'alert') {
        g.aware += dt;
        if (g.aware > .7 * s.ctrlDelay) {
          g.state = 'alert'; g.path = null; s.float(g.x, g.y - 12, '¡EH!', '#ffd23f'); s.emit('sfx', { n: 'alert', x: g.x, y: g.y });
          s.triggerAlarm('guardia'); s.slowT = Math.max(s.slowT, .7);
        }
      } else if (!target && g.state === 'patrol') g.aware = Math.max(0, g.aware - dt);

      if (g.state === 'alert') {
        if (target) {
          g.face = Math.atan2(target.y - g.y, target.x - g.x); g.lastSeen = [target.x, target.y];
          var d2 = dist(g.x, g.y, target.x, target.y);
          if (d2 > 6.5 * TS) stepToward(s, g, target.x, target.y, 27, dt, 0);
          if (g.shootCd <= 0 && d2 < 11 * TS) { fire(s, g, target, 10, .55, '#ffb347', 'thief'); g.shootCd = 1.0 + s.rnd() * .5; }
        } else if (g.lastSeen) {
          if (dist(g.x, g.y, g.lastSeen[0], g.lastSeen[1]) > 6) stepToward(s, g, g.lastSeen[0], g.lastSeen[1], 24, dt, 0);
          else { g.lastLook = (g.lastLook || 0) + dt; if (g.lastLook > 4) { g.state = 'patrol'; g.aware = 0; g.lastLook = 0; g.path = null; } }
        }
        return;
      }
      if (g.state === 'suspicious') {
        if (g.noise && dist(g.x, g.y, g.noise[0], g.noise[1]) > 8) stepToward(s, g, g.noise[0], g.noise[1], 20, dt, 0);
        else { g.look += dt; g.face += dt * 2.2 * Math.sin(g.look * 2.5); if (g.look > 3.6) { g.state = 'patrol'; g.noise = null; g.path = null; } }
        return;
      }
      /* patrulla */
      if (g.pause > 0) { g.pause -= dt; g.face += Math.sin(s.t * 1.7 + g.id) * dt * .9; return; }
      var wp = g.route[g.wp];
      if (dist(g.x, g.y, wp[0], wp[1]) < 4) { g.wp = (g.wp + 1) % g.route.length; g.pause = .9; g.path = null; return; }
      stepToward(s, g, wp[0], wp[1], g.speed, dt, 0);
    });
  }
  /* movimiento genérico por A* (agentes simples) */
  function stepToward(s, a, tx, ty, spd, dt, caution) {
    a.repath = (a.repath || 0) - dt;
    if (!a.path || a.repath <= 0 || a.pi >= a.path.length) {
      a.path = astar(s, tc(a.x), tc(a.y), tc(tx), tc(ty), caution, a.canDoor); a.pi = 0; a.repath = .8 + s.rnd() * .4;
      if (!a.path) { a.path = []; }
    }
    var wp = a.path[a.pi] || [tx, ty], d = dist(a.x, a.y, wp[0], wp[1]);
    if (d < 1.5) { a.pi++; return; }
    var ang = Math.atan2(wp[1] - a.y, wp[0] - a.x);
    a.face = a.face + clamp(angDiff(ang, a.face), -dt * 7, dt * 7);
    a.x += Math.cos(ang) * spd * dt; a.y += Math.sin(ang) * spd * dt; a.walk = (a.walk || 0) + dt * spd;
  }

  /* ---------- cámaras ---------- */
  function updateCams(s, dt) {
    s.cams.forEach(function (c) {
      c.on = !s.panelOff; if (!c.on) return;
      c.ang = c.base + Math.sin(s.t * .55 + c.ph) * c.sw;
      var seen = false;
      s.thieves.forEach(function (t) {
        if (!t.mask || t.state === 'down' || t.state === 'arrested' || t.state === 'inCar') return;
        var d = dist(c.x, c.y, t.x, t.y), a = Math.atan2(t.y - c.y, t.x - c.x);
        if (d < 7 * TS && Math.abs(angDiff(a, c.ang)) < .42 && los(s, c.x, c.y, t.x, t.y)) seen = true;
      });
      if (seen) { c.aware += dt; if (c.aware > 1.7 * s.ctrlDelay && !s.alarm.on) { s.triggerAlarm('cámara'); } } else c.aware = Math.max(0, c.aware - dt * .7);
    });
  }

  /* ---------- coche patrulla de paso ---------- */
  function updatePcar(s, dt) {
    var p = s.pcar;
    if (!p.active) {
      p.next -= dt;
      if (p.next <= 0 && !s.alarm.on) { p.active = true; p.dir = s.rnd() < .5 ? 1 : -1; p.x = p.dir > 0 ? -20 : W * TS + 20; p.seen = 0; s.emit('sfx', { n: 'pcar' }); }
      return;
    }
    p.x += p.dir * 52 * dt;
    s.thieves.forEach(function (t) {
      if (!t.mask || t.state === 'down' || t.state === 'arrested' || t.state === 'inCar') return;
      if (dist(p.x, p.y, t.x, t.y) < 6.2 * TS && !insideBuilding(s, t) && los(s, p.x, p.y, t.x, t.y)) { p.seen += dt; if (p.seen > 1.0) { s.triggerAlarm('patrulla de paso'); } }
    });
    if (p.x < -40 || p.x > W * TS + 40) { p.active = false; p.next = 24 + s.rnd() * 18; }
  }
  function insideBuilding(s, t) { return s.tiles[tc(t.y)] && s.tiles[tc(t.y)][tc(t.x)] !== ',' && s.tiles[tc(t.y)][tc(t.x)] !== '='; }

  /* ================= LADRONES ================= */
  function threatNear(s, th, rangeT) {
    var best = null, bd = rangeT * TS;
    function chk(e) { var d = dist(th.x, th.y, e.x, e.y); if (d < bd && los(s, th.x, th.y, e.x, e.y)) { bd = d; best = e; } }
    s.guards.forEach(function (g) { if (g.state === 'alert') chk(g); });
    s.cops.forEach(function (c) { if (c.hp > 0) chk(c); });
    s.rivals.forEach(function (c) { if (c.hp > 0) chk(c); });
    return best;
  }
  function bagWeight(th) { var w = 0; th.bag.forEach(function (i) { w += i.weight; }); return w; }

  /* Lista de tareas disponibles */
  function gatherTasks(s, th) {
    var list = [], sk = th.def.skill, tr = th.def.trait, st = s.style;
    var free = th.bagCap - bagWeight(th);
    if (s.panel && !s.panel.done && (!s.panel.claimed || s.panel.claimed === th.id)) {
      var base = 120 * (.4 + sk.hack) * (st.id === 'sigilo' ? 1.5 : st.id === 'rapido' ? .85 : .45) * (.5 + tr.caution);
      if (s.alarm.on) base *= .35;
      list.push({ kind: 'panel', ref: s.panel, tx: s.panel.tx, ty: s.panel.ty, score: base, id: 'panel' });
    }
    s.objs.forEach(function (o) {
      if (o.taken || (o.claimed && o.claimed !== th.id)) return;
      if (o.def.weight > free) return;
      var v = o.def.value, t = quietLoot(s, o) ? o.def.quietTime : o.def.time;
      var skm = (o.kind === 'safe' || o.kind === 'gold') ? (.5 + Math.max(sk.hack, sk.pick)) : (quietLoot(s, o) ? .6 + sk.pick * .8 : 1);
      var gm = s.gear.ganzuas ? 1.6 : 1; t = t / (skm * gm);
      var sc = (v / 22) * (.55 + tr.greed) / (1 + t * .09);
      if (s.alarm.on) sc *= .8;
      list.push({ kind: 'loot', ref: o, tx: o.tx, ty: o.ty, score: sc, time: t, id: 'loot' + o.tx + '_' + o.ty });
    });
    s.staff.forEach(function (e) {
      if (e.state !== 'idle' || (e.claimed && e.claimed !== th.id)) return;
      var sc = 85 * (.35 + sk.fight) + tr.brave * 35; if (st.id === 'sigilo') sc *= .85;
      list.push({ kind: 'control', ref: e, tx: tc(e.x), ty: tc(e.y), score: sc, id: 'ctl' + e.id });
    });
    s.guards.forEach(function (g) {
      if (g.state === 'ko' || g.state === 'alert' || (g.claimed && g.claimed !== th.id)) return;
      var sc = 50 * (.25 + sk.stealth) + 25 * sk.stealth * sk.stealth; if (st.id === 'agresivo') sc *= .5; if (st.id === 'sigilo') sc *= 1.4;
      sc *= (th.def.id === 'mimi' ? 1.8 : 1);
      list.push({ kind: 'takedown', ref: g, tx: tc(g.x), ty: tc(g.y), score: sc, id: 'td' + g.id });
    });
    s.thieves.forEach(function (o) {
      if (o === th || o.state !== 'down' || (o.rescuer && o.rescuer !== th.id)) return;
      var sc = 110 * (.3 + tr.loyal); if (s.cops.some(function (c) { return c.hp > 0 && dist(c.x, c.y, o.x, o.y) < 5 * TS; })) sc *= .4;
      list.push({ kind: 'rescue', ref: o, tx: tc(o.x), ty: tc(o.y), score: sc, id: 'rs' + o.id });
    });
    s.drops.forEach(function (d, i) {
      if (d.claimed && d.claimed !== th.id) return;
      var w = 0, val = 0; d.items.forEach(function (it) { w += it.weight; val += it.value; });
      if (w > free) return;
      list.push({ kind: 'recover', ref: d, tx: tc(d.x), ty: tc(d.y), score: val / 18 * (.5 + tr.greed), id: 'rc' + i });
    });
    return list;
  }
  function quietLoot(s, o) { return s.style.quiet && o.def.noise > 0 && !s.alarm.on; }

  function chooseTask(s, th) {
    var list = gatherTasks(s, th), best = null, bs = -1e9;
    var caution = s.style.caution * (.55 + th.def.trait.caution * .8);
    list.forEach(function (t) {
      var ap = (t.kind === 'control' || t.kind === 'takedown') ? [cen(t.tx), cen(t.ty)] : approachTile(s, t.tx, t.ty, th.x, th.y);
      if (!ap) return;
      var d = dist(th.x, th.y, ap[0], ap[1]) / TS;
      var dg = s.danger[tc(ap[1]) * W + tc(ap[0])] || 0;
      var sc = t.score - d * (1.6 - th.def.trait.greed * .5) - dg * caution * 5;
      if ((t.kind === 'loot' || t.kind === 'panel') && s.dangerEmp[tc(ap[1]) * W + tc(ap[0])] > 0) sc *= (s.style.id === 'sigilo' ? .12 : s.style.id === 'rapido' ? .6 : 1);
      if (th.lastTask === t.id) sc += 12;
      if (sc > bs) { bs = sc; best = t; best.ap = ap; }
    });
    return bs > 4 ? best : null;
  }

  function releaseTask(s, th) {
    var t = th.task; if (!t) return;
    if (t.ref && t.ref.claimed === th.id) t.ref.claimed = null;
    if (t.kind === 'rescue' && t.ref.rescuer === th.id) t.ref.rescuer = null;
    th.task = null; th.work = null; th.manual = false;
  }
  function claim(s, th, t) {
    if (t.kind === 'rescue') t.ref.rescuer = th.id; else if (t.ref) t.ref.claimed = th.id;
    th.task = t; th.lastTask = t.id; th.path = null; th.pi = 0; th.work = null;
  }

  function setPath(s, th, x, y) {
    var caution = s.style.caution * (.55 + th.def.trait.caution * .8);
    var p = astar(s, tc(th.x), tc(th.y), tc(x), tc(y), caution, true);
    th.path = p || []; th.pi = 0; th.dest = [x, y];
  }

  function evacCheck(s) {
    if (s.evac) return;
    var act = s.thieves.filter(function (t) { return t.state !== 'down' && t.state !== 'arrested' && t.state !== 'inCar'; });
    if (!act.length) return;
    var remaining = false;
    act.forEach(function (th) { if (gatherTasks(s, th).some(function (t) { return t.kind === 'loot' || t.kind === 'panel' || t.kind === 'recover'; })) remaining = true; });
    var why = null;
    if (s.planB) why = 'Plan B';
    else if (!remaining && act.every(function (t) { return !t.task || t.task.kind === 'toCar'; })) why = 'Todo recogido';
    else if (s.alarm.on && s.style.leave === 0 && s.alarm.t > 4) why = 'Alarma: sin margen';
    else if (s.alarm.on && s.alarm.t > s.style.leave + 6 && s.cops.length) why = 'La policía aprieta';
    else if (s.alarm.on && s.alarm.t > s.eta + s.style.leave + 18) why = 'Se acaba el tiempo';
    else if (act.length <= 1 && s.thieves.length > 1 && s.alarm.on) why = 'Quedan pocos';
    else if (s.t > 175) why = 'Demasiado tiempo';
    if (why) { s.evac = true; s.evacT = 0; s.say('¡A salir! (' + why + ')', 'warn'); s.emit('evac', { why: why }); }
  }

  function updateThief(s, th, dt) {
    if (th.state === 'down' || th.state === 'arrested' || th.state === 'inCar' || th.state === 'gone') return;
    th.shootCd -= dt; th.think -= dt;
    if (th.state === 'work') {
      th.work.t += dt; var sp = th.work.speed || 1;
      th.work.prog = clamp(th.work.t / th.work.total, 0, 1);
      if ((th.work.kind === 'lock' || th.work.kind === 'quiet') && Math.random() < dt * 8) s.spark(th.work.x, th.work.y, '#ffd23f', 1, 15, .25);
      if (th.work.kind === 'hack' && Math.random() < dt * 6) s.spark(th.x, th.y - 6, '#38e8ff', 1, 20, .3, -20);
      if (th.work.kind === 'drill' && Math.random() < dt * 12) s.spark(th.work.x, th.work.y, '#ffb347', 1, 30, .25);
      if (th.work.t >= th.work.total) { finishWork(s, th); if (!th.work) { th.think = 0; return; } }
      /* interrumpir si hay amenaza cerca */
      var thr0 = threatNear(s, th, 9);
      if (thr0 && th.work.kind !== 'aim' && th.def.trait.brave * 1 > .35 + s.rnd() * .01 && th.work.t > .4 && th.work.kind !== 'revive' && th.work.kind !== 'lock') { th.foe = thr0; }
      else if (thr0 && th.work.kind === 'aim') th.foe = thr0;
      if (th.foe && th.foe.hp > 0 && th.work && th.work.kind !== 'aim' && th.work.kind !== 'hack' && th.work.kind !== 'drill') { releaseWorkOnly(th); }
      if (th.state === 'work') { combatFace(th); return; }
    }
    /* combate */
    var foe = threatNear(s, th, 11);
    th.foe = foe;
    if (foe) {
      var d = dist(th.x, th.y, foe.x, foe.y), tr = th.def.trait, fightish = s.style.engage || tr.brave > .55 || d < 5 * TS;
      if (th.def.id === 'vega' && !s.style.engage && d > 3 * TS) fightish = false;
      th.face = Math.atan2(foe.y - th.y, foe.x - th.x);
      if (fightish) {
        th.state = 'fight';
        if (th.shootCd <= 0) { fire(s, th, foe, 13 * (.7 + th.def.skill.fight * .6) * (s.upg.armas ? 1.25 : 1), .62 + th.def.skill.fight * .2, '#8cf3ff', 'foe'); th.shootCd = 1.0 - th.def.skill.fight * .35 + s.rnd() * .25; }
        if (d > 7 * TS && tr.brave > .7) moveThief(s, th, foe.x, foe.y, dt, 0.8);
        return;
      } else if (!s.evac && d < 8 * TS) { s.evac = false; th.flee = true; }
    } else th.flee = false;
    if (th.state === 'fight') th.state = 'idle';

    /* decisión periódica */
    if (th.think <= 0 && th.state !== 'work') {
      th.think = .4 + s.rnd() * .25;
      evacCheck(s);
      if (s.evac || th.flee) { if (!th.task || th.task.kind !== 'toCar') { releaseTask(s, th); th.task = { kind: 'toCar', id: 'car' }; th.path = null; } }
      else {
        var cur = th.task, bag = bagWeight(th);
        if (bag >= th.bagCap - .5 && (!cur || cur.kind !== 'toCar')) { releaseTask(s, th); th.task = { kind: 'toCar', id: 'car' }; th.path = null; }
        else if (!cur || (cur.kind === 'toCar' && bag === 0 && !th.manual) || !validTask(s, th, cur)) {
          releaseTask(s, th);
          var nt = chooseTask(s, th);
          if (nt) claim(s, th, nt);
          else if (bag > 0) { th.task = { kind: 'toCar', id: 'car' }; th.path = null; }
          else th.task = null;
        } else if (!th.manual && (cur.kind === 'loot' || cur.kind === 'control')) {
          /* reconsiderar si hay algo mucho mejor */
          var alt = chooseTask(s, th); if (alt && alt.id !== cur.id && alt.score > cur.score * 1.6 + 25 && th.state !== 'work') { releaseTask(s, th); claim(s, th, alt); }
        }
      }
    }
    if (!th.task) { th.state = 'idle'; if (!s.evac && th.think > .5) th.think = .3; return; }
    execTask(s, th, dt);
  }
  function releaseWorkOnly(th) { th.work = null; th.state = 'idle'; }
  function combatFace(th) { if (th.work && th.work.faceTo) th.face = Math.atan2(th.work.faceTo[1] - th.y, th.work.faceTo[0] - th.x); }

  function validTask(s, th, t) {
    switch (t.kind) {
      case 'panel': return !s.panel.done;
      case 'loot': return !t.ref.taken && bagWeight(th) + t.ref.def.weight <= th.bagCap;
      case 'control': return t.ref.state === 'idle';
      case 'takedown': return t.ref.state !== 'ko' && t.ref.state !== 'alert';
      case 'rescue': return t.ref.state === 'down';
      case 'recover': return s.drops.indexOf(t.ref) >= 0;
      case 'toCar': case 'goto': return true;
    }
    return false;
  }

  function moveThief(s, th, x, y, dt, mul) {
    var need = !th.path || th.pi >= th.path.length || !th.dest || dist(th.dest[0], th.dest[1], x, y) > 14;
    th.repath = (th.repath || 0) - dt;
    if (need || th.repath <= 0) { setPath(s, th, x, y); th.repath = 1.2; }
    var wp = th.path[th.pi];
    if (!wp) { return true; }
    var d = dist(th.x, th.y, wp[0], wp[1]);
    /* puerta cerrada en el camino */
    var tx = tc(wp[0]), ty = tc(wp[1]);
    if (s.tiles[ty][tx] === '+') {
      if (d < 9) { startWork(s, th, 'lock', lockTime(s, th), { x: wp[0], y: wp[1], tx: tx, ty: ty, faceTo: [wp[0], wp[1]] }); return false; }
    }
    if (d < 1.6) { th.pi++; return th.pi >= th.path.length; }
    var ang = Math.atan2(wp[1] - th.y, wp[0] - th.x);
    th.face = th.face + clamp(angDiff(ang, th.face), -dt * 9, dt * 9);
    var spd = th.speed * (mul || 1) * (th.bag.length > 2 ? .93 : 1);
    th.x += Math.cos(ang) * spd * dt; th.y += Math.sin(ang) * spd * dt; th.walk += dt * spd; th.state = 'move';
    return false;
  }
  function lockTime(s, th) { return 3.4 / ((.35 + th.def.skill.pick) * (s.gear.ganzuas ? 1.6 : 1)); }
  function startWork(s, th, kind, total, extra) {
    th.state = 'work'; th.work = { kind: kind, t: 0, total: total, prog: 0 };
    if (extra) for (var k in extra) th.work[k] = extra[k];
    if (kind === 'lock') s.emit('sfx', { n: 'lock', x: th.x, y: th.y });
    if (kind === 'hack') s.emit('sfx', { n: 'hack', x: th.x, y: th.y });
    if (kind === 'drill') s.emit('sfx', { n: 'drill', x: th.x, y: th.y });
  }

  function execTask(s, th, dt) {
    var t = th.task;
    switch (t.kind) {
      case 'goto': {
        if (!t.arrived) { if (dist(th.x, th.y, t.x, t.y) < 3.5) { t.arrived = true; t.wait = 7; th.state = 'idle'; } else { moveThief(s, th, t.x, t.y, dt, 1.05); } }
        else { th.state = 'idle'; t.wait -= dt; if (t.wait <= 0) { releaseTask(s, th); th.think = 0; } }
        return;
      }
      case 'toCar': {
        var c = s.car;
        if (s.car.state !== 'parked') { return; }
        if (dist(th.x, th.y, c.x, c.y) < 15) {
          if (th.bag.length) { th.bag.forEach(function (i) { s.secured.push(i); }); s.float(c.x, c.y - 12, '+$' + th.bag.reduce(function (a, b) { return a + b.value; }, 0), '#7dff6a'); s.emit('sfx', { n: 'cash' }); th.bag = []; }
          if (s.evac) { th.state = 'inCar'; s.emit('log', { txt: th.name + ' sube al coche', tone: 'info' }); } else { th.task = null; th.state = 'idle'; }
        } else moveThief(s, th, c.x, c.y + 0, dt, 1.12);
        return;
      }
      case 'panel': case 'loot': {
        var ap = approachTile(s, t.tx, t.ty, th.x, th.y); if (!ap) { releaseTask(s, th); return; }
        if (dist(th.x, th.y, ap[0], ap[1]) < 3) {
          var targetX = t.kind === 'loot' ? G.lootCenterX(t.ref) : cen(t.tx);
          th.face = Math.atan2(cen(t.ty) - th.y, targetX - th.x);
          if (t.kind === 'panel') startWork(s, th, 'hack', 5.2 / ((.3 + th.def.skill.hack) * (s.gear.inhibidor ? 2 : 1)), { faceTo: [cen(t.tx), cen(t.ty)] });
          else {
            var o = t.ref, q = quietLoot(s, o), kind = (o.kind === 'gold') ? 'drill' : (o.kind === 'safe' ? 'hack' : (q ? 'quiet' : 'smash'));
            startWork(s, th, kind, t.time || o.def.time, { faceTo: [targetX, cen(t.ty)], x: targetX, y: cen(t.ty) });
            if (kind === 'drill') s.noise(cen(t.tx), cen(t.ty), o.def.noise);
          }
        } else moveThief(s, th, ap[0], ap[1], dt, 1);
        return;
      }
      case 'control': {
        var e = t.ref, d = dist(th.x, th.y, e.x, e.y);
        th.face = Math.atan2(e.y - th.y, e.x - th.x);
        if (d < 5.2 * TS && los(s, th.x, th.y, e.x, e.y)) { startWork(s, th, 'aim', 1.8 + s.rnd() * .7, { faceTo: [e.x, e.y], emp: e }); e.state = 'held'; e.hold = 99; e.face = Math.atan2(th.y - e.y, th.x - e.x); s.float(e.x, e.y - 10, '¡AL SUELO!', '#ffd23f'); }
        else moveThief(s, th, e.x, e.y, dt, 1.05);
        return;
      }
      case 'takedown': {
        var g = t.ref, d2 = dist(th.x, th.y, g.x, g.y);
        if (d2 < 11) {
          if (g.state === 'alert') { releaseTask(s, th); return; }
          g.state = 'ko'; g.koT = 30; g.path = null; s.stats.takedowns++;
          s.emit('takedown', { x: g.x, y: g.y }); s.slowT = Math.max(s.slowT, .8); s.noise(g.x, g.y, 2.2);
          s.float(g.x, g.y - 12, '¡FUERA!', '#b78cff'); s.say(th.name + ' deja KO a un guardia', 'good'); s.spark(g.x, g.y, '#b78cff', 8, 35, .4);
          releaseTask(s, th); th.think = 0;
        } else moveThief(s, th, g.x, g.y, dt, 1.0);
        return;
      }
      case 'rescue': {
        var o2 = t.ref, d3 = dist(th.x, th.y, o2.x, o2.y);
        if (d3 < 12) { startWork(s, th, 'revive', 2.6, { faceTo: [o2.x, o2.y], tgt: o2 }); }
        else moveThief(s, th, o2.x, o2.y, dt, 1.12);
        return;
      }
      case 'recover': {
        var dr = t.ref;
        if (dist(th.x, th.y, dr.x, dr.y) < 8) {
          dr.items.forEach(function (i) { th.bag.push(i); }); th.pickupT=s.t; s.drops.splice(s.drops.indexOf(dr), 1); s.float(th.x, th.y - 10, 'RECUPERADO', '#7dff6a'); releaseTask(s, th);
        } else moveThief(s, th, dr.x, dr.y, dt, 1.1);
        return;
      }
    }
  }

  function finishWork(s, th) {
    var w = th.work, t = th.task; if(w.kind==='smash')th.lastSmashT=s.t; th.work = null; th.state = 'idle';
    switch (w.kind) {
      case 'lock': {
        s.tiles[w.ty][w.tx] = 'o'; s.solid[w.ty * W + w.tx] = 0; s.opaque[w.ty * W + w.tx] = 0; s.spark(w.x, w.y, '#ffd23f', 8, 30, .4);
        s.emit('sfx', { n: 'open', x: w.x, y: w.y }); s.emit('door', { tx: w.tx, ty: w.ty }); th.path = null; th.repath = 0;
        if (t && t.kind === 'loot' && t.ref && !t.ref.taken && w.x === t.x) { takeLoot(s, th, t.ref); }
        break;
      }
      case 'hack': {
        if (t && t.kind === 'panel') { s.panel.done = true; s.panelOff = true; s.say(th.name + ' desactiva la alarma y las cámaras', 'good'); s.float(th.x, th.y - 12, 'ALARMA OFF', '#38e8ff'); s.emit('sfx', { n: 'hackok' }); s.emit('panelOff'); releaseTask(s, th); }
        else if (t && t.kind === 'loot') takeLoot(s, th, t.ref);
        break;
      }
      case 'smash': case 'drill': case 'quiet': if (t && t.kind === 'loot') takeLoot(s, th, t.ref); break;
      case 'aim': if (w.emp && w.emp.state === 'held') { w.emp.hold = 0.01; } if (t) releaseTask(s, th); th.think = 0; break;
      case 'revive': w.tgt.revivedT = s.t; /* presentation only */ w.tgt.state = 'idle'; w.tgt.hp = w.tgt.maxHp * .4; w.tgt.rescuer = null; s.say(th.name + ' levanta a ' + w.tgt.name, 'good'); s.float(w.tgt.x, w.tgt.y - 10, '¡ARRIBA!', '#7dff6a'); if (t) releaseTask(s, th); th.think = 0; break;
    }
  }
  function takeLoot(s, th, o) {
    if (o.taken) return; o.taken = true; th.bag.push({ kind: o.kind, name: o.def.name, value: o.def.value, weight: o.def.weight });
    var cx = G.lootCenterX(o), cy = cen(o.ty);
    if (o.kind === 'jewel') { o.takenT = s.t; s.stats.smashed++; s.spark(cx, cy - 6, '#e8fbff', 16, 80, .8, 70); s.spark(cx, cy - 6, '#9fd8f0', 12, 60, .7, 70); s.spark(cx, cy - 6, '#ffd23f', 8, 70, 1.0, 90); s.spark(cx, cy - 6, '#ff9ad0', 4, 62, 1.0, 90); s.spark(cx, cy - 6, '#8fe8ff', 4, 62, 1.0, 90); s.spark(cx, cy - 6, '#ffffff', 8, 45, .5); s.noise(cx, cy, o.def.noise * (th.task && quietLoot(s, o) ? 0 : 1)); s.emit('sfx', { n: 'glass', x: cx, y: cy }); s.shake_(1.5); }
    else if (o.kind === 'cash' || o.kind === 'chips') { s.spark(cx, cy, '#7dff6a', 8, 50, .8, 40); s.emit('sfx', { n: 'cash' }); }
    else { s.spark(cx, cy, '#ffd23f', 18, 70, .8); s.emit('sfx', { n: 'cash' }); s.shake_(2); s.slowT = Math.max(s.slowT, .5); }
    s.float(cx, cy - 8, '+$' + o.def.value, '#ffd23f'); releaseTask(s, th); th.think = 0;
    if (o.ch === 'T') s.tiles[o.ty][o.tx] = 'T';
  }

  /* ================= POLICÍA ================= */
  function updatePolice(s, dt) {
    if (s.alarm.on) {
      var t = s.alarm.t, waves = [s.eta, s.eta + 20, s.eta + 42];
      while (s.alarm.wave < 3 && t >= waves[s.alarm.wave]) { spawnCops(s, s.alarm.wave); s.alarm.wave++; }
    }
    s.cops.forEach(function (c) { if (c.hp > 0) updateCop(s, c, dt); });
  }
  function spawnCops(s, wave) {
    var swat = wave === 2, n = 2 + (s.notoriety >= 3 ? 1 : 0), side = s.rnd() < .5 ? 0 : 1;
    for (var i = 0; i < n; i++) {
      s.cops.push({ x: side ? W * TS + 6 + i * 7 : -6 - i * 7, y: (19.2 + (i % 2) * 1.2) * TS, hp: swat ? 130 : 70, maxHp: swat ? 130 : 70, swat: swat, shootCd: 1 + i * .3, face: side ? PI : 0, path: null, pi: 0, state: 'go', speed: swat ? 30 : 27, arrestT: 0, canDoor: true });
    }
    s.emit('police', { swat: swat }); s.emit('sfx', { n: 'siren' }); s.slowT = Math.max(s.slowT, .9);
    s.say(swat ? '¡Llega el GRUPO ESPECIAL!' : '¡Llega la policía!', 'bad');
  }
  function updateCop(s, c, dt) {
    c.shootCd -= dt;
    var tgt = null, bd = 1e9;
    s.thieves.forEach(function (t) {
      if (t.state === 'down' || t.state === 'arrested' || t.state === 'inCar' || t.state === 'gone') return;
      var d = dist(c.x, c.y, t.x, t.y); if (d < 10.5 * TS && d < bd && los(s, c.x, c.y, t.x, t.y)) { bd = d; tgt = t; }
    });
    if (tgt) {
      c.face = Math.atan2(tgt.y - c.y, tgt.x - c.x);
      if (c.shootCd <= 0) { fire(s, c, tgt, c.swat ? 12 : 9, c.swat ? .6 : .5, '#ff9a9a', 'thief'); c.shootCd = (c.swat ? .75 : 1.1) + s.rnd() * .4; }
      if (bd > 7 * TS) stepCop(s, c, tgt.x, tgt.y, dt);
      return;
    }
    /* arrestar caídos */
    var down = null, dd = 1e9;
    s.thieves.forEach(function (t) { if (t.state === 'down') { var d = dist(c.x, c.y, t.x, t.y); if (d < dd) { dd = d; down = t; } } });
    if (down && dd < 14 * TS) {
      if (dd < 12) { c.arrestT += dt; if (c.arrestT > 2.4) { down.state = 'arrested'; s.drops = s.drops.filter(function (x) { return dist(x.x, x.y, down.x, down.y) > 4; }); s.say(down.name + ' ha sido detenido/a', 'bad'); s.float(down.x, down.y - 10, 'DETENIDO', '#ff4d6a'); c.arrestT = 0; } }
      else stepCop(s, c, down.x, down.y, dt);
      return;
    }
    /* ir hacia el coche / ladrón más cercano */
    var best = null, b2 = 1e9;
    s.thieves.forEach(function (t) { if (t.state === 'gone' || t.state === 'inCar' || t.state === 'arrested') return; var d = dist(c.x, c.y, t.x, t.y); if (d < b2) { b2 = d; best = t; } });
    if (best) stepCop(s, c, best.x, best.y, dt); else if (s.car.state === 'parked') stepCop(s, c, s.car.x, s.car.y, dt);
  }
  function stepCop(s, c, x, y, dt) {
    c.repath = (c.repath || 0) - dt;
    if (!c.path || c.pi >= c.path.length || c.repath <= 0) { c.path = astar(s, tc(c.x), tc(c.y), tc(x), tc(y), 0, true) || []; c.pi = 0; c.repath = 1.1; }
    var wp = c.path[c.pi]; if (!wp) return;
    var tx = tc(wp[0]), ty = tc(wp[1]);
    if (s.tiles[ty] && s.tiles[ty][tx] === '+') { s.tiles[ty][tx] = 'o'; s.solid[ty * W + tx] = 0; s.opaque[ty * W + tx] = 0; s.emit('door', { tx: tx, ty: ty }); s.emit('sfx', { n: 'kick', x: wp[0], y: wp[1] }); }
    var d = dist(c.x, c.y, wp[0], wp[1]); if (d < 1.5) { c.pi++; return; }
    var a = Math.atan2(wp[1] - c.y, wp[0] - c.x); c.face = a; c.x += Math.cos(a) * c.speed * dt; c.y += Math.sin(a) * c.speed * dt; c.walk = (c.walk || 0) + dt * c.speed;
  }

  /* ================= RIVALES ================= */
  function updateRivals(s, dt) {
    if (!s.rivalDone) {
      if (s.rivalT < 0) { var p = [0, 0, .3, .5, .65][s.notoriety]; s.rivalT = s.rnd() < p ? 28 + s.rnd() * 30 : 9999; }
      if (s.t > s.rivalT) {
        s.rivalDone = true; var side = s.rnd() < .5 ? 0 : 1;
        for (var i = 0; i < 3; i++) s.rivals.push({ x: side ? W * TS + 6 + i * 8 : -6 - i * 8, y: (20 + (i % 2)) * TS, hp: 80, maxHp: 80, shootCd: 1.2, face: 0, path: null, pi: 0, speed: 28, canDoor: true });
        s.say('¡Los Cuervos, una banda rival, quieren tu botín!', 'bad'); s.emit('rival'); s.slowT = .9;
      }
    }
    s.rivals.forEach(function (c) {
      if (c.hp <= 0) return; c.shootCd -= dt;
      var tgt = null, bd = 1e9;
      s.thieves.forEach(function (t) { if (t.state === 'down' || t.state === 'arrested' || t.state === 'inCar' || t.state === 'gone') return; var d = dist(c.x, c.y, t.x, t.y); if (d < 10 * TS && d < bd && los(s, c.x, c.y, t.x, t.y)) { bd = d; tgt = t; } });
      if (tgt) { c.face = Math.atan2(tgt.y - c.y, tgt.x - c.x); if (c.shootCd <= 0) { fire(s, c, tgt, 9, .5, '#d58bff', 'thief'); c.shootCd = 1.0 + s.rnd() * .5; } if (bd > 6 * TS) stepCop(s, c, tgt.x, tgt.y, dt); }
      else {
        var best = null, b2 = 1e9; s.thieves.forEach(function (t) { if (t.state === 'gone' || t.state === 'inCar' || t.state === 'arrested') return; var d = dist(c.x, c.y, t.x, t.y); if (d < b2) { b2 = d; best = t; } });
        if (best) stepCop(s, c, best.x, best.y, dt);
      }
    });
  }

  /* ================= COCHE Y FIN ================= */
  function updateCar(s, dt) {
    var c = s.car;
    if (c.state === 'parked') {
      var inside = s.thieves.filter(function (t) { return t.state === 'inCar'; }).length;
      var active = s.thieves.filter(function (t) { return t.state !== 'down' && t.state !== 'arrested' && t.state !== 'inCar' && t.state !== 'gone'; }).length;
      var driver = s.thieves.filter(function (t) { return t.def.id === 'tano' && t.state !== 'down' && t.state !== 'arrested'; })[0];
      var copNear = s.cops.some(function (p) { return p.hp > 0 && dist(p.x, p.y, c.x, c.y) < 5 * TS; }) || s.rivals.some(function (p) { return p.hp > 0 && dist(p.x, p.y, c.x, c.y) < 5 * TS; });
      if (s.evac) s.evacT += dt;
      var go = false, why = '';
      if (inside > 0 && active === 0) { go = true; }
      else if (inside > 0 && s.evacT > 14) { go = true; why = 'no esperan más'; }
      else if (inside > 0 && copNear && s.evacT > 3) { go = true; why = 'la policía está encima'; }
      if (inside === 0 && active === 0 && s.thieves.every(function (t) { return t.state === 'down' || t.state === 'arrested' || t.state === 'gone'; })) { endHeist(s, false, 'bust'); return; }
      if (go) {
        if (why) s.say('¡Arrancan! (' + why + ')', 'warn');
        c.state = 'leaving'; c.t = 0; s.emit('sfx', { n: 'car' }); s.shake_(2);
        s.thieves.forEach(function (t) { if (t.state === 'inCar') t.state = 'gone'; });
        s.leftBehind = s.thieves.filter(function (t) { return t.state !== 'gone'; }).map(function (t) { return t.id; });
      }
    } else if (c.state === 'leaving') {
      c.t += dt; c.y += (c.t * 55) * dt * .0 + 0; c.x += 0;
      c.vy = Math.min(120, c.vy + 70 * dt); c.y += c.vy * dt;
      if (c.t > 1.6) { startChase(s); }
    }
  }
  function checkEnd(s, dt) {
    if (s.t > 215 && s.car.state === 'parked') { s.thieves.forEach(function (t) { if (t.state !== 'down' && t.state !== 'arrested') t.state = 'arrested'; }); endHeist(s, false, 'bust'); }
  }

  /* ---------- persecución final (animación con resultado calculado) ---------- */
  function startChase(s) {
    var gone = s.thieves.filter(function (t) { return t.state === 'gone'; });
    var drv = s.thieves.filter(function (t) { return t.def.id === 'tano' && t.state === 'gone'; })[0];
    var copsAlive = s.cops.filter(function (c) { return c.hp > 0; }).length + s.rivals.filter(function (c) { return c.hp > 0; }).length;
    var dskill = drv ? drv.def.skill.drive : Math.max.apply(null, gone.map(function (t) { return t.def.skill.drive; })) * .8;
    var pc = clamp(.58 + dskill * .24 + (s.upg.garaje ? .12 : 0) - copsAlive * .055 - s.notoriety * .035 - (s.alarm.on ? .04 : -.1), .18, .96);
    var roll = s.rnd();
    var outcome = roll < pc ? 'clean' : (roll < pc + (1 - pc) * .6 ? 'crash' : 'caught');
    s.phase = 'chase'; s.chase = { t: 0, dur: 8.5, outcome: outcome, pc: pc, cops: Math.min(4, Math.max(1, copsAlive + (s.alarm.on ? 1 : 0))), hits: 0, scroll: 0 };
    s.emit('phase', { p: 'chase' }); s.say('Persecución! Probabilidad de huir: ' + Math.round(pc * 100) + '%', 'warn');
  }
  function updateChase(s, dt) {
    var c = s.chase; c.t += dt; c.scroll += dt * 140;
    if (c.t > c.dur * .45 && c.outcome !== 'clean' && !c.hit1) { c.hit1 = true; s.emit('chaseHit'); s.shake = 6; s.slowT = .6; }
    if (c.t > c.dur) { endHeist(s, c.outcome === 'clean', c.outcome); s.phase = 'done'; }
  }
  function endHeist(s, ok, outcome) {
    if (s.result) return;
    var items = s.secured.slice(), raw = items.reduce(function (a, b) { return a + b.value; }, 0), lost = 0;
    if (outcome === 'crash') { lost = Math.round(raw * .4); }
    if (outcome === 'caught' || outcome === 'bust') { lost = raw; }
    var captured = s.thieves.filter(function (t) { return t.state === 'down' || t.state === 'arrested' || (t.state === 'idle' && s.car.state !== 'parked') || (t.state !== 'gone' && s.car.state !== 'parked'); }).map(function (t) { return t.name; });
    if (outcome === 'caught') captured = captured.concat(s.thieves.filter(function (t) { return t.state === 'gone'; }).map(function (t) { return t.name; }));
    if (outcome === 'bust') captured = s.thieves.map(function (t) { return t.name; });
    var violence = s.stats.shots > 4;
    s.result = { outcome: outcome, success: outcome === 'clean' || outcome === 'crash', items: items, raw: raw, lost: lost, kept: raw - lost, captured: captured, bail: captured.length * 700, alarm: s.alarm.on, violence: violence, time: Math.round(s.t), why: s.alarm.reason, stats: s.stats, pc: s.chase ? s.chase.pc : 0, style: s.style.id, takedowns: s.stats.takedowns, held: s.stats.held };
    s.phase = 'done'; s.emit('end', { r: s.result });
  }

  /* ================= acciones del jugador ================= */
  /* orden manual a un ladrón: toca un objeto, empleado, guardia, el coche o el suelo */
  function wideOff(s, t) { return t.kind === 'loot' && t.ref ? ((t.ref.span || 1) - 1) * TS / 2 : 0; }
  S.order = function (id, x, y) {
    var s = this, th = s.thieves.filter(function (t) { return t.id === id; })[0];
    if (!th || s.phase !== 'heist' || s.evac) return null;
    if (th.state === 'down' || th.state === 'arrested' || th.state === 'inCar' || th.state === 'gone') return null;
    if (th.state === 'work' && th.work && (th.work.kind === 'aim' || th.work.kind === 'revive')) return 'Ocupado';
    var best = null, bd = 17;
    gatherTasks(s, th).forEach(function (t) {
      var tx = t.ref && t.ref.x !== undefined ? t.ref.x : cen(t.tx) + wideOff(s, t), ty = t.ref && t.ref.y !== undefined ? t.ref.y : cen(t.ty);
      var d = dist(x, y, tx, ty); if (d < bd) { bd = d; best = t; }
    });
    var label, tgt;
    if (best) {
      releaseWorkOnly(th); releaseTask(s, th); best.score = 999; claim(s, th, best); th.manual = true; th.think = 2;
      label = { loot: 'Va a por el botín', panel: 'Va a la alarma', control: 'Va a controlar', takedown: 'Va a por el guardia', rescue: 'Va a ayudar', recover: 'Va a por la bolsa' }[best.kind] || 'Obedece';
      tgt = best.ref && best.ref.x !== undefined ? [best.ref.x, best.ref.y] : [cen(best.tx) + wideOff(s, best), cen(best.ty)];
    } else if (dist(x, y, s.car.x, s.car.y) < 22 && s.car.state === 'parked') {
      releaseWorkOnly(th); releaseTask(s, th); th.task = { kind: 'toCar', id: 'car' }; th.path = null; th.manual = true; th.think = 2; label = 'Va al coche'; tgt = [s.car.x, s.car.y];
    } else {
      if (solidT(s, tc(x), tc(y))) return 'Ahí no se puede';
      releaseWorkOnly(th); releaseTask(s, th); th.task = { kind: 'goto', id: 'goto', x: x, y: y }; th.path = null; th.manual = true; th.think = 2; label = 'Se mueve y espera'; tgt = [x, y];
    }
    th.orderTgt = tgt; s.float(tgt[0], tgt[1] - 6, '▶', '#38e8ff'); s.emit('sfx', { n: 'ui' });
    return label;
  };
  S.useDecoy = function (x, y) {
    var s = this; if (s.decoyLeft <= 0 || s.phase !== 'heist') return false;
    s.decoyLeft--; s.decoys.push({ x: x, y: y, t: 3 }); s.noise(x, y, 10); s.emit('sfx', { n: 'decoy', x: x, y: y }); s.spark(x, y, '#ffd23f', 10, 40, .5);
    s.say('Señuelo lanzado', 'info'); return true;
  };
  S.callPlanB = function () {
    var s = this; if (s.phase !== 'heist' || s.evac) return;
    s.planB = true; s.evac = true; s.evacT = 0; s.thieves.forEach(function (t) { if (t.state === 'work' && t.work.kind !== 'revive') { t.work = null; t.state = 'idle'; } });
    s.say('¡PLAN B! Todos al coche', 'warn'); s.emit('evac', { why: 'Plan B' }); s.slowT = .7;
  };

  /* instalar métodos en cada sim creado */
  var __c = G.createSim;
  G.createSim = function (cfg) { var s = __c(cfg); install(s); s.scout(); return s; };
  G.INTRO_T = INTRO_T;
})();
