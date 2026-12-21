/* PLAN B - audio sintetizado con WebAudio (sin archivos) */
(function () {
  var G = globalThis.G, A = G.audio = { ctx: null, muted: false, on: false, alarm: null, bpm: 104, step: 0, next: 0, intensity: 0, timer: null, rain: null };
  var ac = null, master = null, sfxBus = null, musBus = null;

  A.init = function () {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); A.ctx = ac;
      var comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.connect(ac.destination);
      master = ac.createGain(); master.gain.value = A.muted ? 0 : .7; master.connect(comp);
      sfxBus = ac.createGain(); sfxBus.gain.value = .9; sfxBus.connect(master);
      musBus = ac.createGain(); musBus.gain.value = .5; musBus.connect(master);
      A.noiseBuf = noiseBuffer(1.5);
      startRain();
    } catch (e) { ac = null; }
  };
  function noiseBuffer(sec) { var n = ac.sampleRate * sec, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; return b; }
  A.setMute = function (m) { A.muted = m; if (master) master.gain.value = m ? 0 : .7; };

  function startRain() {
    var src = ac.createBufferSource(); src.buffer = A.noiseBuf; src.loop = true;
    var f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3200; f.Q.value = .4; var g = ac.createGain(); g.gain.value = .05;
    src.connect(f); f.connect(g); g.connect(master); src.start(); A.rain = g;
  }
  function env(g, t, a, d, peak) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); }
  function tone(type, f0, f1, dur, vol, when, bus) {
    if (!ac) return; var t = ac.currentTime + (when || 0), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    env(g, t, .005, dur, vol); o.connect(g); g.connect(bus || sfxBus); o.start(t); o.stop(t + dur + .05);
  }
  function noise(dur, vol, f0, f1, type, when, bus) {
    if (!ac) return; var t = ac.currentTime + (when || 0), s = ac.createBufferSource(); s.buffer = A.noiseBuf; var f = ac.createBiquadFilter(); f.type = type || 'lowpass';
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); var g = ac.createGain(); env(g, t, .004, dur, vol);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus); s.start(t, Math.random()); s.stop(t + dur + .05);
  }

  var SFX = {
    shot: function () { noise(.12, .5, 3500, 300, 'lowpass'); tone('square', 180, 50, .09, .25); },
    glass: function () { noise(.35, .35, 9000, 3000, 'highpass'); for (var i = 0; i < 5; i++) tone('triangle', 2400 + Math.random() * 3000, 0, .08, .08, Math.random() * .15); },
    lock: function () { for (var i = 0; i < 6; i++) tone('square', 1800 + Math.random() * 400, 0, .02, .07, i * .12 + Math.random() * .04); },
    open: function () { tone('sine', 140, 60, .18, .5); noise(.1, .2, 800, 200, 'lowpass'); },
    kick: function () { tone('sine', 120, 40, .25, .8); noise(.15, .4, 1500, 200, 'lowpass'); },
    hack: function () { for (var i = 0; i < 10; i++) tone('square', 700 + (i % 4) * 220, 0, .04, .05, i * .09); },
    hackok: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone('triangle', f, 0, .18, .22, i * .07); }); },
    drill: function () { noise(.9, .25, 500, 1400, 'bandpass'); tone('sawtooth', 90, 140, .9, .12); },
    cash: function () { tone('triangle', 1318, 0, .09, .22); tone('triangle', 1760, 0, .2, .22, .07); },
    down: function () { tone('sawtooth', 200, 40, .5, .35); noise(.3, .3, 600, 100, 'lowpass'); },
    takedown: function () { noise(.12, .5, 700, 150, 'lowpass'); tone('sine', 90, 40, .2, .6); },
    alert: function () { tone('square', 440, 0, .08, .2); tone('square', 660, 0, .14, .22, .09); },
    decoy: function () { tone('sine', 1600, 800, .3, .25); tone('triangle', 2400, 1200, .2, .1, .05); },
    mask: function () { tone('sawtooth', 100, 600, .5, .22); noise(.4, .2, 400, 4000, 'bandpass'); },
    car: function () { tone('sawtooth', 70, 220, 1.4, .35); noise(1.2, .25, 300, 1400, 'lowpass'); },
    siren: function () { for (var i = 0; i < 4; i++) { tone('sine', 700, 0, .25, .14, i * .5); tone('sine', 520, 0, .25, .14, i * .5 + .25); } },
    pcar: function () { for (var i = 0; i < 3; i++) { tone('sine', 760, 0, .2, .07, i * .4); tone('sine', 560, 0, .2, .07, i * .4 + .2); } },
    planb: function () { tone('sawtooth', 220, 0, .3, .3); tone('sawtooth', 330, 0, .35, .3, .12); },
    ui: function () { tone('square', 880, 0, .04, .09); },
    good: function () { [392, 523, 659].forEach(function (f, i) { tone('triangle', f, 0, .15, .2, i * .08); }); },
    bad: function () { [330, 262, 196].forEach(function (f, i) { tone('sawtooth', f, 0, .2, .18, i * .12); }); },
    win: function () { [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone('triangle', f, 0, .25, .22, i * .1); }); }
  };
  A.play = function (n) { if (!ac || A.muted) return; if (ac.state === 'suspended') ac.resume(); (SFX[n] || function () { })(); };

  /* alarma continua */
  A.setAlarm = function (on) {
    if (!ac) return;
    if (on && !A.alarm) {
      var o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'square'; o.frequency.value = 820; l.frequency.value = 2.2; lg.gain.value = 140; l.connect(lg); lg.connect(o.frequency); g.gain.value = .06;
      var f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1800; o.connect(f); f.connect(g); g.connect(sfxBus); o.start(); l.start(); A.alarm = { o: o, l: l, g: g };
    } else if (!on && A.alarm) { try { A.alarm.g.gain.value = 0; A.alarm.o.stop(); A.alarm.l.stop(); } catch (e) { } A.alarm = null; }
  };

  /* música: bajo + percusión que sube con la tensión */
  var BASS = [55, 0, 55, 0, 65.4, 0, 55, 0, 49, 0, 49, 0, 73.4, 0, 65.4, 0];
  var ARP = [220, 261.6, 329.6, 261.6, 196, 246.9, 293.7, 246.9];
  A.music = function (on, intensity) {
    A.intensity = intensity || 0;
    if (!ac) return;
    if (on && !A.on) { A.on = true; A.step = 0; A.next = ac.currentTime + .1; loop(); }
    else if (!on) { A.on = false; clearTimeout(A.timer); }
  };
  function loop() {
    if (!A.on || !ac) return;
    var spb = 60 / A.bpm / 4 / (1 + A.intensity * .25);
    while (A.next < ac.currentTime + .25) {
      var st = A.step % 16, t = A.next - ac.currentTime;
      var b = BASS[st]; if (b) { tone('sawtooth', b, 0, spb * 1.6, .22, t, musBus); tone('sine', b / 2, 0, spb * 1.6, .35, t, musBus); }
      if (st % 4 === 0) { tone('sine', 110, 45, .14, .5 + A.intensity * .15, t, musBus); }
      if (A.intensity > 0 && st % 2 === 1) noise(.04, .11, 7000, 0, 'highpass', t, musBus);
      if (A.intensity > .4 && (st === 4 || st === 12)) noise(.12, .22, 2500, 0, 'bandpass', t, musBus);
      if (A.intensity > .7) tone('square', ARP[A.step % 8], 0, spb * .8, .06, t, musBus);
      else if (st % 2 === 0) tone('triangle', ARP[(A.step >> 1) % 8] * .5, 0, spb * 1.4, .05, t, musBus);
      A.step++; A.next += spb;
    }
    A.timer = setTimeout(loop, 60);
  }
})();
