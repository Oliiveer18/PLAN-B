/* PLAN B - interfaz, economía y bucle del juego */
(function () {
  var G = globalThis.G, $ = function (id) { return document.getElementById(id); };
  var SAVE_KEY = 'planb_save_v1', save = null, screen = 'title', sim = null, rend = null, attractR = null, demo = null, T = 0, last = 0, speed = 1, selId = null, armed = false, resultShown = false, lastShotSfx = 0;

  function h(tag, props) {
    var e = document.createElement(tag), k;
    if (props) for (k in props) { if (k === 'cls') e.className = props[k]; else if (k === 'html') e.innerHTML = props[k]; else if (k === 'text') e.textContent = props[k]; else if (k === 'on') { for (var ev in props.on) e.addEventListener(ev, props.on[ev]); } else e.setAttribute(k, props[k]); }
    for (var i = 2; i < arguments.length; i++) { var c = arguments[i]; if (c == null || c === false) continue; e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); }
    return e;
  }
  function money(n) { return '$' + Math.round(n).toLocaleString('es-ES'); }
  function newSave() { return { money: 2500, day: 1, week: 1, notoriety: 0, owned: ['kay', 'vega', 'nico', 'brisa', 'tano'], upg: {}, legacy: 0, earnedWeek: 0, earnedTotal: 0, heists: 0, best: 0, target: 0, style: 'rapido', crew: ['kay', 'vega', 'brisa', 'tano'], gear: {} }; }
  function load() { try { var r = localStorage.getItem(SAVE_KEY); if (r) { var o = JSON.parse(r); if (o && o.owned) return o; } } catch (e) { } return null; }
  function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { } }
  function show(id) { screen = id; ['title', 'hub', 'game', 'result'].forEach(function (s) { $(s).classList.toggle('active', s === id); }); window.scrollTo(0, 0); }
  function sfx(n) { G.audio.play(n); }
  function crewDef(id) { return G.CREW.filter(function (c) { return c.id === id; })[0]; }

  /* ================= título + demo automática ================= */
  function newDemo() {
    var crews = [['vega', 'nico', 'brisa', 'tano'], ['vega', 'mimi', 'brisa', 'tano'], ['brisa', 'rex', 'nico', 'tano']];
    demo = G.createSim({ target: 1, style: ['rapido', 'agresivo', 'sigilo'][Math.floor(Math.random() * 3)], seed: Math.floor(Math.random() * 9999), crew: crews[Math.floor(Math.random() * 3)], gear: { bolsas: true }, notoriety: 1, upgrades: {} });
    attractR.setSim(demo);
  }
  function initTitle() {
    G.title.init($('attract'));
    $('btnContinue').style.display = save ? '' : 'none';
    $('btnContinue').onclick = function () { G.audio.init(); sfx('ui'); enterHub(); };
    $('btnNew').onclick = function () {
      G.audio.init(); sfx('ui');
      var go = function () { save = newSave(); persist(); enterHub(true); };
      if (save) askConfirm('¿Empezar una partida nueva? Se borra todo tu progreso.', go); else go();
    };
  }

  function askConfirm(msg, yes) {
    var ov = h('div', { cls: 'overlay' }, h('div', { cls: 'modal' }, h('h2', { text: 'CONFIRMAR' }), h('p', { text: msg }),
      h('div', { style: 'display:flex;gap:10px;flex-wrap:wrap;margin-top:10px' },
        h('button', { cls: 'btn red', text: 'SÍ, EMPEZAR', on: { click: function () { ov.remove(); yes(); } } }),
        h('button', { cls: 'btn', text: 'CANCELAR', on: { click: function () { sfx('ui'); ov.remove(); } } }))));
    document.body.appendChild(ov);
  }

  /* ================= guarida ================= */
  function enterHub(first) {
    show('hub'); G.audio.music(true, 0); renderHub();
    if (first) welcome();
  }
  function welcome() {
    var ov = h('div', { cls: 'overlay' }, h('div', { cls: 'modal' },
      h('h2', { text: 'BIENVENIDO A TU GUARIDA' }),
      h('p', { html: 'Elige <b style="color:#ffcf33">objetivo</b>, <b style="color:#ffcf33">estilo</b> y <b style="color:#ffcf33">banda</b>. Después tus ladrones lo hacen todo solos: reconocen, se enmascaran, controlan a los empleados, desactivan la alarma y se llevan el botín.' }),
      h('p', { html: 'Tú solo decides en el momento clave: lanza un <b style="color:#38e8ff">señuelo</b> o grita <b style="color:#ff4d6a">PLAN B</b>.' }),
      h('p', { html: 'Cada golpe gasta un día. Al día 7 llega <b style="color:#ff4fa3">el barrido</b>: te roban parte del dinero y ganas legado.' }),
      h('button', { cls: 'btn pink big', text: 'ENTENDIDO', on: { click: function () { sfx('ui'); ov.remove(); } } })));
    document.body.appendChild(ov);
  }
  function gearCost() { var c = 0; G.GEAR.forEach(function (g) { if (save.gear[g.id]) c += g.cost; }); return c; }
  function renderHeader() {
    $('stDay').textContent = save.day + '/7'; $('stMoney').textContent = money(save.money); $('stLegacy').textContent = '×' + (1 + save.legacy * .05).toFixed(2);
    var ph = $('stHeat'); ph.innerHTML = ''; var p = h('div', { cls: 'pips', title: G.NOTORIETY[save.notoriety].name });
    for (var i = 0; i < 5; i++) p.appendChild(h('i', { cls: 'pip' + (i < save.notoriety ? ' on' + (save.notoriety >= 3 ? ' h3' : '') : '') }));
    ph.appendChild(p);
    ph.appendChild(h('div', { style: 'font-family:var(--body);font-size:17px;margin-top:3px;color:#ffe;white-space:nowrap', text: G.NOTORIETY[save.notoriety].name + ' · ×' + G.NOTORIETY[save.notoriety].mult }));
  }
  function skillBar(v) { return h('div', { cls: 'skbar' }, h('i', { style: 'width:' + Math.round(v * 100) + '%' })); }

  function renderHub() {
    renderHeader();
    var main = $('hubMain'); main.innerHTML = '';
    var bn = h('canvas', { cls: 'hubbanner' }); G.drawHubBanner(bn); main.appendChild(bn);
    /* objetivos */
    main.appendChild(h('div', { cls: 'sec' }, h('i', { text: '1' }), 'ELIGE EL GOLPE'));
    var gt = h('div', { cls: 'grid g3' });
    G.TARGETS.forEach(function (t, i) {
      var cv = h('canvas', { cls: 'thumb' }); G.drawThumb(cv, t);
      var card = h('button', { cls: 'card' + (save.target === i ? ' sel' : ''), on: { click: function () { save.target = i; sfx('ui'); persist(); renderHub(); } } },
        h('div', { cls: 'badge', text: t.payHint }), cv, h('h3', { text: t.name }), h('p', { text: t.sub }),
        h('div', { cls: 'kv' }, h('span', { cls: 'diff', text: '★'.repeat(t.diff) + '☆'.repeat(3 - t.diff) }), h('span', { text: t.staffN + ' empleados' }), t.guardN ? h('span', { text: t.guardN + ' guardias' }) : null));
      gt.appendChild(card);
    });
    main.appendChild(gt);
    /* estilo */
    main.appendChild(h('div', { cls: 'sec' }, h('i', { text: '2' }), 'ELIGE EL ESTILO'));
    var gs = h('div', { cls: 'grid g3' });
    Object.keys(G.STYLES).forEach(function (k) {
      var st = G.STYLES[k];
      gs.appendChild(h('button', { cls: 'card' + (save.style === k ? ' sel' : ''), on: { click: function () { save.style = k; sfx('ui'); persist(); renderHub(); } } }, h('h3', { text: st.icon + ' ' + st.name.toUpperCase() }), h('p', { text: st.desc })));
    });
    main.appendChild(gs);
    /* banda */
    main.appendChild(h('div', { cls: 'sec' }, h('i', { text: '3' }), 'FORMA LA BANDA · ' + save.crew.length + '/4'));
    var gc = h('div', { cls: 'grid g2' });
    G.CREW.forEach(function (d) {
      var owned = save.owned.indexOf(d.id) >= 0, sel = save.crew.indexOf(d.id) >= 0;
      var cv = h('canvas', { width: 64, height: 76 }); G.portrait(cv, d, 4);
      var sk = d.skill, labels = [['HACKEO', sk.hack], ['CERRAJERÍA', sk.pick], ['PELEA', sk.fight], ['CONDUCIR', sk.drive], ['SIGILO', sk.stealth]];
      var skills = h('div', { cls: 'skills' }); labels.forEach(function (l) { skills.appendChild(h('span', { text: l[0].toLowerCase() })); skills.appendChild(skillBar(l[1])); });
      var card = h('button', { cls: 'card' + (sel ? ' sel' : '') + (owned ? '' : ' locked'), on: { click: function () {
        if (!owned) {
          if (save.money >= d.cost) { save.money -= d.cost; save.owned.push(d.id); sfx('cash'); persist(); renderHub(); } else toastHub('Te faltan ' + money(d.cost - save.money));
          return;
        }
        var i = save.crew.indexOf(d.id); if (i >= 0) save.crew.splice(i, 1); else if (save.crew.length < 4) save.crew.push(d.id); else { toastHub('Máximo 4 ladrones'); return; }
        sfx('ui'); persist(); renderHub();
      } } },
        owned ? h('div', { cls: 'chk', text: sel ? '✓' : '' }) : h('div', { cls: 'badge', text: 'CONTRATAR ' + money(d.cost) }),
        h('div', { cls: 'crewcard' }, cv, h('div', {}, h('div', { cls: 'role', text: d.role.toUpperCase() }), h('h3', { text: d.name, style: 'margin:4px 0' }), h('p', { text: d.bio }))), skills);
      gc.appendChild(card);
    });
    main.appendChild(gc);
    var tip = tipFor(); if (tip) main.appendChild(h('div', { cls: 'tipbox', text: tip }));
    /* equipo */
    main.appendChild(h('div', { cls: 'sec' }, h('i', { text: '4' }), 'EQUIPO PARA ESTE GOLPE'));
    var ge = h('div', { cls: 'grid g4' });
    G.GEAR.forEach(function (g) {
      var on = !!save.gear[g.id];
      ge.appendChild(h('button', { cls: 'card' + (on ? ' sel' : ''), on: { click: function () { save.gear[g.id] = !on; sfx('ui'); persist(); renderHub(); } } }, h('div', { cls: 'chk', text: on ? '✓' : '' }), h('h3', { text: g.name }), h('p', { text: g.desc }), h('div', { cls: 'kv' }, h('span', { cls: 'gold', text: money(g.cost) }))));
    });
    main.appendChild(ge);
    /* guarida */
    main.appendChild(h('div', { cls: 'sec' }, h('i', { text: '★' }), 'MEJORAS DE LA GUARIDA'));
    var gu = h('div', { cls: 'grid g4' });
    G.UPGRADES.forEach(function (u) {
      var has = !!save.upg[u.id];
      gu.appendChild(h('button', { cls: 'card' + (has ? ' sel' : ''), on: { click: function () {
        if (has) return; if (save.money < u.cost) { toastHub('Te faltan ' + money(u.cost - save.money)); return; }
        save.money -= u.cost; save.upg[u.id] = true; sfx('good'); persist(); renderHub();
      } } }, has ? h('div', { cls: 'chk', text: '✓' }) : h('div', { cls: 'badge', text: money(u.cost) }), h('h3', { text: u.name }), h('p', { text: u.desc })));
    });
    main.appendChild(gu);
    main.appendChild(h('p', { cls: 'hint', text: 'Semana ' + save.week + ' · Has ganado ' + money(save.earnedTotal) + ' en total · ' + save.heists + ' golpes' }));

    /* pie */
    var foot = $('hubFoot'); foot.innerHTML = '';
    var cost = gearCost(), tg = G.TARGETS[save.target], ok = save.crew.length === 4 && save.money >= cost;
    foot.appendChild(h('div', { cls: 'sum', html: '<b>' + tg.name + '</b> · ' + G.STYLES[save.style].name + ' · equipo ' + money(cost) + (save.crew.length !== 4 ? ' · <span class="neg">elige 4 ladrones</span>' : (save.money < cost ? ' · <span class="neg">sin fondos</span>' : '')) }));
    foot.appendChild(h('button', { cls: 'btn', text: 'ESCONDERSE (−1 NOTORIEDAD)', on: { click: function () { sfx('ui'); layLow(); } } }));
    var go = h('button', { cls: 'btn pink big', text: 'EMPEZAR GOLPE', on: { click: startHeist } }); if (!ok) go.setAttribute('disabled', ''); foot.appendChild(go);
  }
  function tipFor() {
    var c = save.crew, st = save.style, t = G.TARGETS[save.target];
    if (st === 'sigilo' && c.indexOf('mimi') < 0 && t.guardN) return 'Consejo: con sigilo y guardias de por medio, Mimi puede dejarlos KO por la espalda.';
    if (st === 'agresivo' && c.indexOf('brisa') < 0 && c.indexOf('rex') < 0) return 'Consejo: un golpe agresivo sin Brisa ni Rex acaba en tiroteo perdido.';
    if (c.indexOf('tano') < 0) return 'Consejo: sin Tano al volante la fuga es mucho más arriesgada.';
    if (c.indexOf('vega') < 0 && st === 'sigilo') return 'Consejo: sin Vega la alarma tardará más en caer.';
    if (save.notoriety >= 3) return 'Eres muy conocido: el perista paga más, pero la policía llega antes y puede aparecer una banda rival.';
    return '';
  }
  var toastTm = null;
  function toastHub(msg) { var o = $('hubFoot').querySelector('.sum'); if (!o) return; var old = o.innerHTML; o.innerHTML = '<span class="neg">' + msg + '</span>'; sfx('bad'); clearTimeout(toastTm); toastTm = setTimeout(function () { if (screen === 'hub') renderHub(); }, 1300); }
  function layLow() {
    save.notoriety = Math.max(0, save.notoriety - 1); advanceDay();
  }
  function advanceDay() {
    save.day++; persist();
    if (save.day > 7) return wipe();
    renderHub();
  }

  /* ================= el barrido ================= */
  function wipe() {
    var lost = Math.round(save.money * (save.upg.caja ? .35 : .7)), keep = save.money - lost, gain = Math.floor(save.earnedWeek / 10000);
    var ov = h('div', { cls: 'overlay' }, h('div', { cls: 'modal' },
      h('h2', { text: 'EL BARRIDO · SEMANA ' + save.week }),
      h('p', { text: 'Una banda rival asalta tu guarida durante la noche.' }),
      h('div', { cls: 'row' }, h('span', { text: 'Dinero robado' }), h('b', { cls: 'neg', text: '−' + money(lost) })),
      h('div', { cls: 'row' }, h('span', { text: 'Te queda' }), h('b', { cls: 'gold', text: money(keep) })),
      h('div', { cls: 'row' }, h('span', { text: 'Ganado esta semana' }), h('b', { text: money(save.earnedWeek) })),
      h('div', { cls: 'row' }, h('span', { text: 'Legado ganado' }), h('b', { cls: 'pos', text: '+' + gain + ' (+' + gain * 5 + '% de botín para siempre)' })),
      save.upg.caja ? h('p', { cls: 'hint', text: 'Tu caja fuerte salvó la mitad del dinero.' }) : h('p', { cls: 'hint', text: 'Con la Caja fuerte perderías mucho menos.' }),
      h('button', { cls: 'btn pink big', text: 'NUEVA SEMANA', on: { click: function () {
        sfx('ui'); save.legacy += gain; save.money = keep + 1500; save.day = 1; save.week++; save.notoriety = 0; save.earnedWeek = 0; persist(); ov.remove(); renderHub();
      } } })));
    document.body.appendChild(ov); sfx('bad');
  }

  /* ================= golpe ================= */
  function startHeist() {
    var cost = gearCost(); if (save.crew.length !== 4 || save.money < cost) return;
    G.audio.init(); sfx('ui'); save.money -= cost; persist();
    sim = G.createSim({ target: save.target, style: save.style, seed: (Math.random() * 1e6) | 0, crew: save.crew.slice(), gear: JSON.parse(JSON.stringify(save.gear)), notoriety: save.notoriety, upgrades: save.upg });
    if (!rend) rend = new G.Renderer($('screen')); rend.setSim(sim);
    resultShown = false; speed = 1; armed = false; selId = null; rend.selId = null; rend.camInit = false; rend.lupa = false; $('stage').classList.remove('armed'); T = 0;
    document.querySelectorAll('.speed .btn').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-sp') === '1'); });
    buildCrewHud(); $('log').innerHTML = ''; show('game'); setView($('stage').clientWidth > $('stage').clientHeight * 1.3 ? 'heist' : 'follow'); G.audio.music(true, .2);
    logLine('Objetivo: ' + sim.T.name + ' · estilo ' + sim.style.name, 'warn');
  }
  function buildCrewHud() {
    var row = $('crewRow'); row.innerHTML = ''; sim.thieves.forEach(function (t) {
      var cv = h('canvas', { width: 34, height: 42 }); G.portrait(cv, t.def, 2);
      var c = h('div', { cls: 'cm', id: 'cm_' + t.id }, cv, h('div', { style: 'min-width:0' }, h('div', { cls: 'nm', text: t.name.toUpperCase(), style: 'color:' + t.color }), h('div', { cls: 'stt', id: 'st_' + t.id, text: '—' }), h('div', { cls: 'hp' }, h('i', { id: 'hp_' + t.id })), h('div', { cls: 'bag', id: 'bg_' + t.id, text: '' })));
      c.onclick = function () { selectThief(t.id); }; row.appendChild(c);
    });
  }
  function logLine(txt, tone) {
    var l = $('log'); l.insertBefore(h('div', { cls: tone || '', text: txt }), l.firstChild); while (l.children.length > 5) l.removeChild(l.lastChild);
  }
  var toastT2 = null;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT2); toastT2 = setTimeout(function () { t.classList.remove('show'); }, 1800); }

  var WK = { hack: 'Hackeando la alarma', smash: 'Rompiendo vitrina', quiet: 'Abriendo en silencio', lock: 'Forzando cerradura', drill: 'Taladrando la bóveda', aim: 'Apuntando a un empleado', revive: 'Levantando a un compañero' };
  function statusText(t) {
    if (t.state === 'down') return '¡CAÍDO!'; if (t.state === 'arrested') return 'Detenido'; if (t.state === 'inCar' || t.state === 'gone') return 'En el coche';
    if (t.state === 'work' && t.work) return WK[t.work.kind] || 'Trabajando';
    if (t.state === 'fight') return 'Disparando';
    var k = t.task && t.task.kind; if (!k) return sim.phase === 'intro' ? 'Preparando…' : 'Esperando';
    return { loot: 'Va a por botín', control: 'Va a controlar', takedown: 'Acecha a un guardia', panel: 'Va al panel', toCar: 'Va al coche', rescue: 'Va a ayudar', recover: 'Recupera la bolsa' }[k] || '…';
  }
  function fmt(t) { var m = Math.floor(t / 60), s = Math.floor(t % 60); return m + ':' + (s < 10 ? '0' : '') + s; }
  function updateHud() {
    var s = sim, sec = 0, car = 0; s.secured.forEach(function (i) { sec += i.value; }); s.thieves.forEach(function (t) { t.bag.forEach(function (i) { car += i.value; }); });
    $('hLoot').textContent = money(sec) + (car ? ' +' + money(car) : '');
    $('hTime').textContent = fmt(s.t);
    var box = $('hStatusBox'), st = $('hStatus'); box.className = 'gcell grow';
    if (s.phase === 'intro') { st.textContent = s.introT < 4.7 ? 'RECONOCIENDO…' : 'ENMASCARÁNDOSE'; box.classList.add('cool'); }
    else if (s.phase === 'chase') { st.textContent = 'PERSECUCIÓN · ' + Math.round(s.chase.pc * 100) + '% DE HUIR'; box.classList.add('alarm'); }
    else if (s.phase === 'done') { st.textContent = 'TERMINADO'; }
    else if (s.alarm.on) {
      var left = Math.max(0, s.eta - s.alarm.t); box.classList.add('alarm');
      st.textContent = (s.cops.some(function (c) { return c.hp > 0; }) ? 'POLICÍA EN EL LUGAR' : 'ALARMA · POLICÍA EN ' + Math.ceil(left) + 's') + (s.evac ? ' · SALIENDO' : '');
    } else if (s.panelOff) { st.textContent = 'ALARMA DESACTIVADA'; box.classList.add('cool'); }
    else { st.textContent = s.evac ? 'SALIENDO' : 'SIGILO · SIN ALARMA'; box.classList.add('ok'); }
    s.thieves.forEach(function (t) {
      var b = $('bg_' + t.id), hp = $('hp_' + t.id), c = $('cm_' + t.id), tx = $('st_' + t.id); if (!b) return;
      var v = 0; t.bag.forEach(function (i) { v += i.value; }); b.textContent = v ? '👜 ' + money(v) : '';
      hp.style.width = Math.max(0, t.hp / t.maxHp * 100) + '%'; hp.style.background = t.hp / t.maxHp > .4 ? '#7dff6a' : '#ff4d6a';
      tx.textContent = statusText(t); c.classList.toggle('down', t.state === 'down'); c.classList.toggle('out', t.state === 'gone' || t.state === 'arrested' || t.state === 'inCar');
    });
    $('decoyN').textContent = '×' + s.decoyLeft;
    $('btnDecoy').disabled = !(s.phase === 'heist' && s.decoyLeft > 0);
    $('btnPlanB').disabled = !(s.phase === 'heist' && !s.evac);
  }

  function drain() {
    var ev = sim.events; sim.events = [];
    ev.forEach(function (e) {
      switch (e.type) {
        case 'sfx': if (e.n === 'shot') { var n = performance.now(); if (n - lastShotSfx < 70) return; lastShotSfx = n; } sfx(e.n); break;
        case 'log': logLine(e.txt, e.tone); break;
        case 'alarm': G.audio.setAlarm(true); G.audio.music(true, .8); toast('¡ALARMA!'); break;
        case 'police': sfx('siren'); break;
        case 'down': sfx('down'); break;
        case 'takedown': sfx('takedown'); toast('¡GUARDIA FUERA!'); break;
        case 'evac': sfx('planb'); G.audio.music(true, 1); break;
        case 'panelOff': G.audio.setAlarm(false); break;
        case 'rival': sfx('bad'); toast('BANDA RIVAL'); break;
        case 'phase': if (e.p === 'heist') { G.audio.music(true, .3); toast('¡EMPIEZA EL GOLPE!'); } if (e.p === 'chase') { G.audio.setAlarm(false); sfx('car'); G.audio.music(true, 1); } break;
        case 'end': G.audio.setAlarm(false); break;
      }
    });
  }

  /* ================= resultado ================= */
  function showResult() {
    resultShown = true; var r = sim.result, mult = G.NOTORIETY[save.notoriety].mult, lg = 1 + save.legacy * .05;
    var gross = Math.round(r.kept * mult * lg), net = gross - r.bail;
    var title, col, sub;
    if (r.outcome === 'clean' && !r.alarm) { title = 'GOLPE LIMPIO'; col = '#7dff6a'; sub = 'Nadie supo que estuvisteis allí.'; sfx('win'); }
    else if (r.outcome === 'clean') { title = 'FUGA DE PELÍCULA'; col = '#ffcf33'; sub = 'Con la policía pisándoos los talones.'; sfx('win'); }
    else if (r.outcome === 'crash') { title = 'CHOQUE EN LA FUGA'; col = '#ff9a3d'; sub = 'Habéis perdido parte del botín por el camino.'; sfx('bad'); }
    else if (r.outcome === 'caught') { title = 'ATRAPADOS'; col = '#ff4d6a'; sub = 'La policía os cortó el paso.'; sfx('bad'); }
    else { title = 'OPERACIÓN FALLIDA'; col = '#ff4d6a'; sub = 'No hubo forma de salir con nada.'; sfx('bad'); }
    var tally = {}; r.items.forEach(function (i) { tally[i.name] = tally[i.name] || { n: 0, v: 0 }; tally[i.name].n++; tally[i.name].v += i.value; });
    var box = $('resultBox'); box.innerHTML = '';
    box.appendChild(h('div', { cls: 'rtitle', style: 'color:' + col, text: title })); box.appendChild(h('div', { cls: 'rsub', text: sub + ' · ' + sim.T.name }));
    var b1 = h('div', { cls: 'box' }); Object.keys(tally).forEach(function (k) { b1.appendChild(h('div', { cls: 'row dim' }, h('span', { text: tally[k].n + '× ' + k }), h('span', { text: money(tally[k].v) }))); });
    if (!r.items.length) b1.appendChild(h('div', { cls: 'row dim', text: 'Sin botín.' }));
    b1.appendChild(h('div', { cls: 'row' }, h('span', { text: 'Botín bruto' }), h('b', { text: money(r.raw) })));
    if (r.lost) b1.appendChild(h('div', { cls: 'row' }, h('span', { text: r.outcome === 'crash' ? 'Perdido en el choque' : 'Confiscado' }), h('b', { cls: 'neg', text: '−' + money(r.lost) })));
    b1.appendChild(h('div', { cls: 'row' }, h('span', { text: 'Perista (' + G.NOTORIETY[save.notoriety].name + ') ×' + mult }), h('b', { cls: 'pos', text: money(Math.round(r.kept * mult)) })));
    if (save.legacy) b1.appendChild(h('div', { cls: 'row' }, h('span', { text: 'Legado ×' + lg.toFixed(2) }), h('b', { cls: 'pos', text: money(gross) })));
    if (r.captured.length) b1.appendChild(h('div', { cls: 'row' }, h('span', { text: 'Fianza (' + r.captured.join(', ') + ')' }), h('b', { cls: 'neg', text: '−' + money(r.bail) })));
    var tot = h('div', { cls: 'row tot' }, h('span', { text: 'GANANCIA NETA' }), h('b', { cls: 'count ' + (net >= 0 ? 'pos' : 'neg'), text: (net >= 0 ? '+' : '−') + money(Math.abs(net)) })); b1.appendChild(tot); box.appendChild(b1);
    var b2 = h('div', { cls: 'box' }), ch = h('div', { cls: 'chips' });
    ch.appendChild(h('span', { cls: 'chip', text: '⏱ ' + fmt(r.time) })); if (r.takedowns) ch.appendChild(h('span', { cls: 'chip', text: r.takedowns + ' guardia(s) KO' })); if (r.held) ch.appendChild(h('span', { cls: 'chip', text: r.held + ' empleado(s) al suelo' }));
    if (r.stats.smashed) ch.appendChild(h('span', { cls: 'chip', text: r.stats.smashed + ' vitrina(s)' })); ch.appendChild(h('span', { cls: 'chip', text: r.alarm ? 'Alarma: ' + r.why : 'Sin alarma' })); if (r.stats.shots) ch.appendChild(h('span', { cls: 'chip', text: r.stats.shots + ' disparos' }));
    b2.appendChild(ch); box.appendChild(b2);
    /* aplicar economía */
    var add = r.alarm ? 1 : 0; if (r.violence) add++; var oldN = save.notoriety; save.notoriety = Math.min(4, save.notoriety + add);
    save.money = Math.max(0, save.money + net); save.earnedWeek += Math.max(0, gross); save.earnedTotal += Math.max(0, gross); save.heists++; save.best = Math.max(save.best, net);
    if (save.notoriety > oldN) box.appendChild(h('div', { cls: 'tipbox', text: 'Notoriedad: ' + G.NOTORIETY[oldN].name + ' → ' + G.NOTORIETY[save.notoriety].name + '. El perista pagará más, pero la policía llegará antes.' }));
    save.day++; persist();
    box.appendChild(h('button', { cls: 'btn pink big', text: save.day > 7 ? 'LLEGA EL BARRIDO' : 'VOLVER A LA GUARIDA', style: 'margin-top:14px', on: { click: function () { sfx('ui'); G.audio.music(true, 0); show('hub'); if (save.day > 7) { renderHeader(); wipe(); } else renderHub(); } } }));
    show('result'); window.scrollTo(0, 0);
  }

  /* ================= entrada del jugador ================= */
  var VIEWS = { heist: 'ATRACO', follow: 'SEGUIR', close: 'CERCA', all: 'TODO' }, view = 'follow';
  function setView(v) {
    view = v; rend.mode = v === 'close' ? 'follow' : v; rend.zoomK = v === 'close' ? 1.7 : 1; rend.camInit = false;
    $('game').classList.toggle('heist', v === 'heist'); $('btnView').textContent = 'VISTA: ' + VIEWS[v]; $('btnLupa').classList.toggle('on', rend.lupa);
  }
  /* cuánto tapa el HUD por cada lado de la escena, en píxeles CSS (0 si va fuera de ella) */
  function hudInsets() {
    var st = $('stage').getBoundingClientRect();
    function box(el) { var r = el.getBoundingClientRect(); return r.right > st.left && r.left < st.right && r.bottom > st.top && r.top < st.bottom ? r : null; }
    var top = box(document.querySelector('#game .gtop')), crew = box($('crewRow')), ctr = box(document.querySelector('#game .ctrls'));
    return { l: crew ? crew.right - st.left : 0, t: top ? top.bottom - st.top : 0, r: ctr ? st.right - ctr.left : 0, b: 0 };
  }
  function selectThief(id) {
    selId = id; if (rend) rend.selId = id; sfx('ui');
    document.querySelectorAll('.cm').forEach(function (c) { c.classList.toggle('sel', !!id && c.id === 'cm_' + id); });
    if (id && sim) { var th = sim.thieves.filter(function (t) { return t.id === id; })[0]; if (th) toast(th.name.toUpperCase() + ' · toca algo para darle una orden'); }
  }
  function initGame() {
    $('btnDecoy').onclick = function () { if (sim.phase !== 'heist' || sim.decoyLeft <= 0) return; armed = !armed; $('stage').classList.toggle('armed', armed); sfx('ui'); };
    $('btnPlanB').onclick = function () { if (sim) { sim.callPlanB(); armed = false; $('stage').classList.remove('armed'); } };
    document.querySelectorAll('.speed .btn').forEach(function (b) { b.onclick = function () { speed = +b.getAttribute('data-sp'); document.querySelectorAll('.speed .btn').forEach(function (x) { x.classList.toggle('on', x === b); }); sfx('ui'); }; });
    $('screen').addEventListener('pointerdown', function (e) {
      if (!sim || !rend || screen !== 'game') return; e.preventDefault();
      var w = rend.toWorld(e.clientX, e.clientY), x = w[0], y = w[1];
      if (armed) { if (sim.useDecoy(x, y)) { armed = false; $('stage').classList.remove('armed'); } return; }
      if (sim.phase !== 'heist') return;
      var near = null, bd = 13; sim.thieves.forEach(function (t) { if (t.state === 'gone' || t.state === 'inCar' || t.state === 'arrested') return; var d = Math.hypot(t.x - x, (t.y - 5) - y); if (d < bd) { bd = d; near = t; } });
      if (near) { selectThief(near.id === selId ? null : near.id); return; }
      if (!selId) { toast('Toca un ladrón para darle órdenes'); return; }
      var r = sim.order(selId, x, y); if (r) { var th = sim.thieves.filter(function (t) { return t.id === selId; })[0]; toast(th.name.toUpperCase() + ': ' + r); }
    });
    $('btnView').onclick = function () { var order = ['heist', 'follow', 'close', 'all']; setView(order[(order.indexOf(view) + 1) % order.length]); sfx('ui'); };
    $('btnLupa').onclick = function () { rend.lupa = !rend.lupa; $('btnLupa').classList.toggle('on', rend.lupa); sfx('ui'); };
    ['btnMute', 'btnMute2'].forEach(function (id) { $(id).onclick = function () { G.audio.init(); G.audio.setMute(!G.audio.muted); ['btnMute', 'btnMute2'].forEach(function (j) { $(j).textContent = G.audio.muted ? '✕' : '♪'; }); }; });
    document.addEventListener('keydown', function (e) { if (screen !== 'game' || !sim) return; if (e.key === ' ') { e.preventDefault(); $('btnPlanB').click(); } if (e.key === 'd' || e.key === 'D') $('btnDecoy').click(); });
  }

  /* ================= bucle ================= */
  function frame(ts) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (ts - last) / 1000 || 0); last = ts; T += dt;
    if (screen === 'title') {
      G.title.draw(T);
    } else if (screen === 'game' && sim) {
      var scale = speed * (sim.slowT > 0 ? .4 : 1), sdt = dt * scale, k = Math.max(1, Math.ceil(sdt / (1 / 30)));
      if (!resultShown && sdt > 0) for (var j = 0; j < k; j++) sim.update(sdt / k);
      drain(); rend._dt = dt; if (view === 'heist') rend.insets = hudInsets(); rend.padL = (window.matchMedia && matchMedia('(orientation:landscape) and (max-height:540px)').matches) ? .17 : 0;
      if (sim.phase === 'chase' || (sim.phase === 'done' && sim.chase)) rend.drawChase(sim, T); else { rend.draw(sim, T); rend.present(sim, T); } rend.blit(sim);
      updateHud();
      if (sim.phase === 'done' && sim.result && !resultShown) { resultShown = true; setTimeout(showResult, 900); }
    }
  }

  function boot() {
    G.loadSprites(function () {
      if (screen === 'hub') renderHub();
      if (screen === 'game' && rend && sim) { rend.setSim(sim); buildCrewHud(); document.querySelectorAll('.cm').forEach(function (c) { c.classList.toggle('sel', !!selId && c.id === 'cm_' + selId); }); }
      if (G.title && G.title.refresh) G.title.refresh();
    });
    save = load(); initTitle(); initGame(); show('title'); requestAnimationFrame(frame);
    window.__planb = { get sim() { return sim; }, get save() { return save; }, show: show, hub: function () { if (!save) { save = newSave(); } enterHub(); }, startHeist: startHeist };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
