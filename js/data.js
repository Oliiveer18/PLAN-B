/* PLAN B - datos del juego: mapas, banda, estilos, equipo, mejoras, fuente pixel */
var G = globalThis.G || (globalThis.G = {});
G.TS = 10; G.W = 40; G.H = 22;

G.mulberry = function (a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
};

/* ---------- constructor de mapas ---------- */
function buildMap(fn) {
  var g = []; for (var y = 0; y < G.H; y++) { g.push([]); for (var x = 0; x < G.W; x++) g[y].push(','); }
  var api = {
    fill: function (x0, y0, x1, y1, ch) { for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) g[y][x] = ch; },
    put: function (x, y, ch) { g[y][x] = ch; },
    box: function (x0, y0, x1, y1) { this.fill(x0, y0, x1, y1, '#'); this.fill(x0 + 1, y0 + 1, x1 - 1, y1 - 1, '.'); },
    row: function (y, xs, ch) { for (var i = 0; i < xs.length; i++) g[y][xs[i]] = ch; },
    span: function (y, a, b, ch) { for (var x = a; x <= b; x++) g[y][x] = ch; },
    displays: {}, guards: [], staff: [], cams: [], lamps: [], signs: [], car: null, panel: null
  };
  fn(api);
  api.tiles = g.map(function (r) { return r.join(''); });
  return api;
}

/* ---------- JOYERÍA ---------- */
var joy = buildMap(function (m) {
  m.fill(0, 18, 39, 21, '=');
  m.box(8, 4, 31, 15);
  m.fill(9, 8, 30, 8, '#'); m.put(20, 8, 'o'); m.put(21, 8, 'o');
  m.fill(10, 15, 18, 15, 'w'); m.put(19, 15, '#'); m.put(20, 15, 'o'); m.put(21, 15, 'o'); m.put(22, 15, '#'); m.fill(23, 15, 29, 15, 'w');
  m.put(31, 12, '+');
  /* Same eight jewel targets. A broad top silhouette is not a two-tile base. */
  function display(x, y, variant, span) {
    m.put(x, y, 'C'); if (span === 2) m.put(x + 1, y, 'c');
    m.displays[x + ',' + y] = { variant: variant, span: span };
  }
  [10, 12, 26, 28].forEach(function (x) { display(x, 10, 'vertical', 1); });
  [10, 12, 26].forEach(function (x) { display(x, 13, 'horizontal', 2); });
  display(29, 13, 'pedestal', 1);
  m.put(20, 11, 'R'); m.put(21, 11, 'R');
  m.put(12, 6, 'S'); m.put(31, 10, 'A');
  m.panel = [30, 10];
  m.staff = [[19, 12], [24, 12]];
  m.cams = [{ x: 10, y: 14, a: -0.78, sw: 0.6 }, { x: 26, y: 14, a: -2.0, sw: 0.5 }];
  m.lamps = [[15, 11, 62, '#ffd9a0'], [26, 11, 62, '#ffd9a0'], [14, 6, 48, '#ffe6bd'], [26, 6, 48, '#ffe6bd'], [4, 16, 70, '#9fd2ff'], [36, 16, 70, '#9fd2ff'], [35, 7, 50, '#9fd2ff']];
  m.signs = [{ x: 20.5, y: 16.15, text: 'JOYAS', color: '#ff4fa3' }];
  m.put(9, 9, 'p'); m.put(30, 9, 'p'); m.put(9, 14, 'p'); m.put(30, 14, 'p');
  m.car = [34, 12];
});

/* ---------- CASINO ---------- */
var cas = buildMap(function (m) {
  m.fill(0, 18, 39, 21, '=');
  m.box(3, 3, 36, 15);
  /* despacho de seguridad (arriba izq) */
  m.fill(4, 9, 11, 9, '#'); m.fill(11, 4, 11, 8, '#'); m.put(11, 6, '+');
  m.put(6, 5, 'S'); m.put(3, 13, 'A'); m.panel = [4, 13];
  /* caja (abajo izq) */
  m.fill(11, 10, 11, 14, '#'); m.put(11, 12, '+'); m.put(3, 11, '+');
  m.put(5, 11, 'R'); m.put(6, 11, 'R'); m.put(7, 11, 'R'); m.put(5, 13, 'S');
  /* cámara acorazada (arriba der) */
  m.fill(28, 8, 35, 8, '#'); m.put(31, 8, '+'); m.fill(28, 4, 28, 7, '#'); m.put(28, 6, '+');
  m.put(33, 5, 'V'); m.put(30, 5, 'S'); m.put(34, 7, 'S');
  /* salón: tragaperras y mesas */
  m.span(6, 14, 18, 'T'); m.span(6, 21, 25, 'T'); m.span(10, 14, 18, 'T'); m.span(10, 21, 25, 'T');
  m.put(30, 11, 'U'); m.put(31, 11, 'U'); m.put(30, 13, 'U'); m.put(31, 13, 'U'); m.put(34, 12, 'U');
  /* entrada */
  m.put(18, 15, '#'); m.put(19, 15, 'o'); m.put(20, 15, 'o'); m.put(21, 15, '#');
  m.fill(4, 15, 10, 15, 'w'); m.fill(12, 15, 17, 15, 'w'); m.fill(22, 15, 27, 15, 'w'); m.fill(29, 15, 35, 15, 'w');
  m.staff = [[32, 10], [32, 13], [8, 12], [27, 12]];
  m.guards = [
    { route: [[13, 8], [26, 8], [26, 12], [13, 12]] },
    { route: [[29, 10], [34, 10], [34, 14], [28, 14]] },
    { route: [[13, 5], [13, 14], [20, 14], [20, 5]] }
  ];
  m.cams = [{ x: 12, y: 5, a: 0.5, sw: 0.8 }, { x: 35, y: 14, a: -2.6, sw: 0.7 }, { x: 22, y: 14, a: -1.57, sw: 0.9 }];
  m.lamps = [[16, 8, 70, '#ff9aa8'], [24, 8, 70, '#ffc27a'], [16, 12, 60, '#ff9aa8'], [26, 12, 60, '#ffd27a'], [32, 12, 55, '#8cffb3'], [7, 6, 40, '#9fd2ff'], [7, 12, 40, '#ffe6bd'], [32, 6, 42, '#ffe6bd'], [4, 17, 70, '#9fd2ff'], [36, 17, 70, '#9fd2ff'], [1, 11, 40, '#9fd2ff']];
  m.signs = [{ x: 20, y: 16.15, text: 'CASINO', color: '#ffcf33' }];
  m.put(17, 4, 'p'); m.put(24, 4, 'p'); m.put(12, 14, 'p'); m.put(27, 14, 'p'); m.put(4, 4, 'p'); m.put(10, 14, 'p');
  m.car = [1, 11];
});

/* ---------- BANCO ---------- */
var ban = buildMap(function (m) {
  m.fill(0, 18, 39, 21, '=');
  m.box(6, 3, 33, 15);
  m.fill(7, 9, 32, 9, '#'); m.put(19, 9, '+'); m.put(20, 9, '+');
  m.fill(16, 4, 16, 8, '#'); m.put(16, 6, '+'); m.fill(24, 4, 24, 8, '#'); m.put(24, 6, '+');
  m.put(11, 5, 'V'); m.put(8, 7, 'S'); m.put(14, 7, 'S'); m.put(31, 7, 'S');
  m.put(28, 5, 'S'); m.put(33, 10, 'A'); m.panel = [32, 10];
  m.span(11, 10, 14, 'R'); m.span(11, 25, 29, 'R');
  m.put(18, 15, '#'); m.put(19, 15, 'o'); m.put(20, 15, 'o'); m.put(21, 15, '#');
  m.fill(7, 15, 17, 15, 'w'); m.fill(22, 15, 32, 15, 'w');
  m.put(33, 12, '+');
  m.staff = [[12, 10], [14, 10], [27, 10], [29, 10]];
  m.guards = [
    { route: [[9, 13], [30, 13], [30, 14], [9, 14]] },
    { route: [[18, 5], [22, 5], [22, 8], [18, 8]] }
  ];
  m.cams = [{ x: 8, y: 14, a: -0.5, sw: 0.7 }, { x: 24, y: 14, a: -2.2, sw: 0.6 }, { x: 20, y: 10, a: 1.57, sw: 0.8 }];
  m.lamps = [[14, 12, 65, '#bfe3ff'], [26, 12, 65, '#bfe3ff'], [20, 6, 50, '#bfe3ff'], [11, 6, 45, '#8cffcf'], [28, 6, 45, '#bfe3ff'], [4, 17, 70, '#9fd2ff'], [36, 17, 70, '#9fd2ff'], [37, 8, 45, '#9fd2ff']];
  m.signs = [{ x: 20, y: 16.15, text: 'BANCO', color: '#59f0c4' }];
  m.put(7, 10, 'p'); m.put(7, 14, 'p'); m.put(32, 14, 'p'); m.put(8, 10, 'k'); m.put(17, 10, 'k'); m.put(22, 10, 'k'); m.put(31, 10, 'k');
  m.car = [36, 12];
});

G.TARGETS = [
  { id: 'joyeria', name: 'Joyería Brillante', sub: 'Vitrinas, caja fuerte y mucha prisa', diff: 1, theme: 'joy', map: joy, payHint: '$8k-14k', staffN: 2, guardN: 0 },
  { id: 'casino', name: 'Casino Dorado', sub: 'Guardias, cámaras y una cámara acorazada', diff: 2, theme: 'cas', map: cas, payHint: '$16k-30k', staffN: 4, guardN: 3 },
  { id: 'banco', name: 'Banco Central', sub: 'Puertas blindadas y bóveda gigante', diff: 3, theme: 'ban', map: ban, payHint: '$24k-45k', staffN: 4, guardN: 2 }
];
/* Logical display dimensions in tiles (body, not detached shards).
   Shared by art, lighting and selection at every render density. */
G.DISPLAY_BODY = {
  vertical: { w: 1.4, h: 77/60, span: 1 },
  horizontal: { w: 105/60, h: 69/60, span: 2 },
  pedestal: { w: 38/60, h: 1.4, span: 1 }
};
G.lootCenterX = function (o) { return (o.tx + (o.span || 1)/2) * G.TS; };
G.displayBody = function (o) { return G.DISPLAY_BODY[o.variant] || G.DISPLAY_BODY.vertical; };
G.TARGETS.forEach(function (t, i) { t.index = i; t.tiles = t.map.tiles; });

/* ---------- banda ---------- */
G.CREW = [
  { id: 'kay', weaponVisual: 'pistol', look: { sprite: 'kay' }, name: 'Kay', role: 'Cerebro', color: '#c8322a', mask: 'bandana', hp: 105, cost: 0, skill: { hack: .75, pick: .75, fight: .6, drive: .5, stealth: .75 }, trait: { greed: .4, brave: .6, caution: .65, loyal: .85 }, bio: 'El que lo planea todo. Sereno, rápido con las manos y fiel a su gente.' },
  { id: 'vega', look: { skin: '#d9a97c', hair: '#1a1a2e', style: 'bun', pants: '#1e2a44', shoes: '#38e8ff', glasses: '#38e8ff' }, name: 'Vega', role: 'Hacker', color: '#38e8ff', mask: 'visor', hp: 90, cost: 0, skill: { hack: 1.0, pick: .6, fight: .4, drive: .3, stealth: .7 }, trait: { greed: .3, brave: .25, caution: .95, loyal: .6 }, bio: 'Desactiva alarmas en la mitad de tiempo. Odia los tiroteos.' },
  { id: 'nico', look: { skin: '#8d5a3b', hair: '#111111', style: 'afro', pants: '#3a3358', shoes: '#ffd23f', chain: '#ffd23f' }, name: 'Nico', role: 'Ganzúa', color: '#ffd23f', mask: 'bandana', hp: 95, cost: 0, skill: { hack: .6, pick: 1.0, fight: .45, drive: .4, stealth: .75 }, trait: { greed: .95, brave: .4, caution: .5, loyal: .3 }, bio: 'Abre cualquier cosa y llena la bolsa antes que nadie.' },
  { id: 'brisa', look: { skin: '#e8b894', hair: '#ff4d8d', style: 'mohawk', pants: '#1c1c24', shoes: '#ff4d8d', tattoo: '#ff4d8d', bulk: 1 }, name: 'Brisa', role: 'Músculo', color: '#ff4d8d', mask: 'skull', hp: 130, cost: 0, skill: { hack: .2, pick: .4, fight: 1.0, drive: .4, stealth: .3 }, trait: { greed: .45, brave: .9, caution: .3, loyal: .8 }, bio: 'Controla a los empleados y aguanta los tiros.' },
  { id: 'tano', look: { skin: '#b8825a', hair: '#1a1a1a', style: 'cap', cap: '#2f7a28', pants: '#2b3a2b', shoes: '#7dff6a', chain: '#d8e8d8', gloves: 1 }, name: 'Tano', role: 'Conductor', color: '#7dff6a', mask: 'hood', hp: 100, cost: 0, skill: { hack: .3, pick: .4, fight: .55, drive: 1.0, stealth: .5 }, trait: { greed: .35, brave: .5, caution: .6, loyal: 1.0 }, bio: 'Nunca abandona a nadie. Casi nunca.' },
  { id: 'mimi', look: { skin: '#f0c8a8', hair: '#b78cff', style: 'ponytail', pants: '#2a2040', shoes: '#b78cff' }, name: 'Mimi', role: 'Infiltrada', color: '#b78cff', mask: 'cat', hp: 85, cost: 3500, skill: { hack: .5, pick: .7, fight: .5, drive: .3, stealth: 1.0 }, trait: { greed: .5, brave: .5, caution: .8, loyal: .5 }, bio: 'Neutraliza guardias por la espalda sin que se enteren.' },
  { id: 'rex', look: { skin: '#f0c090', hair: '#ff8a3d', style: 'spiky', pants: '#4a2a1a', shoes: '#ff8a3d', tattoo: '#222222', bulk: 1 }, name: 'Rex', role: 'Temerario', color: '#ff8a3d', mask: 'clown', hp: 120, cost: 5000, skill: { hack: .2, pick: .3, fight: .95, drive: .5, stealth: .2 }, trait: { greed: .7, brave: 1.0, caution: .05, loyal: .4 }, bio: 'Entra por la puerta grande. Siempre. Da mucho que hablar.' }
];

G.STYLES = {
  sigilo: { id: 'sigilo', name: 'Sigilo', desc: 'Puerta trasera, ganzúas y cero ruido. Lento pero limpio.', caution: 7, quiet: true, leave: 12, speed: .88, engage: false, icon: '◐' },
  rapido: { id: 'rapido', name: 'Rápido', desc: 'Entrar, coger y salir. Rompe vitrinas y no espera a nadie.', caution: 2.2, quiet: false, leave: 20, speed: 1.08, engage: false, icon: '»' },
  agresivo: { id: 'agresivo', name: 'Agresivo', desc: 'Puerta principal y tiros. Más botín, más notoriedad.', caution: .5, quiet: false, leave: 55, speed: 1.0, engage: true, icon: '✹' }
};

G.GEAR = [
  { id: 'ganzuas', name: 'Ganzúas pro', cost: 600, desc: 'Cerraduras y cajas ×1.6 más rápido' },
  { id: 'inhibidor', name: 'Inhibidor', cost: 900, desc: 'El panel de alarma cae el doble de rápido' },
  { id: 'bolsas', name: 'Bolsas grandes', cost: 500, desc: '+3 de capacidad por ladrón' },
  { id: 'chaleco', name: 'Chalecos', cost: 700, desc: '+35% de vida' }
];

G.UPGRADES = [
  { id: 'garaje', name: 'Garaje', cost: 4000, desc: 'Coche mejorado: +12% de éxito en la fuga' },
  { id: 'armas', name: 'Armería', cost: 3500, desc: 'El daño de tu banda sube un 25%' },
  { id: 'caja', name: 'Caja fuerte', cost: 4500, desc: 'Guarda el 50% del dinero en el barrido' },
  { id: 'control', name: 'Sala de control', cost: 3000, desc: 'Empleados y guardias tardan más en reaccionar' }
];

G.NOTORIETY = [
  { name: 'Anónimo', mult: 1.0, eta: 78 },
  { name: 'Sospechoso', mult: 1.12, eta: 66 },
  { name: 'Buscado', mult: 1.25, eta: 56 },
  { name: 'Peligroso', mult: 1.38, eta: 46 },
  { name: 'Enemigo público', mult: 1.5, eta: 37 }
];

G.LOOT = {
  C: { kind: 'jewel', name: 'Joyas', value: 700, weight: 1, time: 1.3, quietTime: 3.2, noise: 7 },
  R: { kind: 'cash', name: 'Efectivo', value: 650, weight: 1, time: 1.1, quietTime: 1.6, noise: 0 },
  S: { kind: 'safe', name: 'Caja fuerte', value: 4200, weight: 3, time: 7.5, quietTime: 7.5, noise: 3 },
  V: { kind: 'gold', name: 'Lingotes', value: 10500, weight: 5, time: 15, quietTime: 15, noise: 9 },
  T: { kind: 'chips', name: 'Fichas', value: 420, weight: 1, time: 2.2, quietTime: 2.2, noise: 0 }
};

/* ---------- fuente pixel 3x5 ---------- */
(function () {
  var raw = {
    A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111', F: '111100110100100',
    G: '011100101101011', H: '101101111101101', I: '111010010010111', J: '001001001101010', K: '101101110101101', L: '100100100100111',
    M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100', Q: '010101101111011', R: '110101110101101',
    S: '011100010001110', T: '111010010010010', U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101',
    Y: '101101010010010', Z: '111001010100111', '0': '111101101101111', '1': '010110010010111', '2': '110001010100111', '3': '110001110001110',
    '4': '101101111001001', '5': '111100110001110', '6': '011100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001110',
    '$': '011110010011110', ':': '000010000010000', '.': '000000000000010', '!': '010010010000010', '-': '000000111000000', '+': '000010111010000',
    '%': '101001010100101', ' ': '000000000000000', '/': '001001010100100', '?': '110001010000010', 'x': '000101010101000'
  };
  G.FONT = {};
  for (var k in raw) G.FONT[k] = raw[k];
  G.textWidth = function (t, sc) { return (String(t).length * 4 - 1) * (sc || 1); };
  G.drawText = function (ctx, t, x, y, color, sc) {
    sc = sc || 1; ctx.fillStyle = color; t = String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
    for (var i = 0; i < t.length; i++) {
      var gl = G.FONT[t[i]] || G.FONT['?'];
      for (var j = 0; j < 15; j++) if (gl[j] === '1') ctx.fillRect(Math.round(x + (i * 4 + (j % 3)) * sc), Math.round(y + Math.floor(j / 3) * sc), sc, sc);
    }
  };
})();
