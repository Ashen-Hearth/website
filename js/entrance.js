// The entrance: the same film the game plays when it connects (cracks, shatter, slow motion).
// Copied from SKYMP/Characters/ui/index.html (ah4Cine*, "opening v4", smooth version of 2026-12-22 12:49).
// Only change: the size unit U also fits upright phone screens. js/site.js starts it with AshenEntrance.shatter().
// To refresh it after a change in the game: copy the same block again; nothing here is read by the game server.
(function () {
  'use strict';
  var state = { serverName: 'Ashen Hearth', state: 'list' }, isOpen = true, root = document.body;
  var onShatter = null, onEnd = null;
  function mode() { return 'site'; }
  // the game's menu is not here: these are the places where the film would talk to it
  function introEnd() {} function animeResetMenu() {} function l17Join() {} function ah4MenuTimeline() { return null; }
  function ah4AmbStop() {} function ah4AmbStart() { if (onShatter) { var f = onShatter; onShatter = null; f(); } }
  function fxBurstAt() {} function fxDust() {} function ah5Burst() {}

  var AH4_TEMPO = 1;      // 1 = normal; 1.2 = 20% slower, .85 = faster
  var AH4_AMB_FPS = 30;   // the living background: frames per second (each one is a full-frame copy for the game)
  var AH4 = { cine: null, spr: null, gpu: '' };
  var CINE_RUNES = 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ';
  function ah4Log(msg) {
    try { var sp = window.skyrimPlatform; if (sp && sp.sendMessage) sp.sendMessage('ashenhearth', 'log', String(msg)); else console.log('[v4] ' + msg); } catch (e) { }
  }
  function ah4Clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ah4Out(t, p) { t = ah4Clamp(t); return 1 - Math.pow(1 - t, p || 3); }
  function ah4In(t, p) { t = ah4Clamp(t); return Math.pow(t, p || 3); }
  function ah4InOut(t, p) { t = ah4Clamp(t); p = p || 3; return t < .5 ? Math.pow(2 * t, p) / 2 : 1 - Math.pow(2 - 2 * t, p) / 2; }
  function ah4Cv(w, h) { var c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }
  function ah4Rad(size, stops) {
    var c = ah4Cv(size, size), x = c.getContext('2d'), r = size / 2, g = x.createRadialGradient(r, r, 0, r, r, r);
    for (var i = 0; i < stops.length; i++) g.addColorStop(stops[i][0], stops[i][1]);
    x.fillStyle = g; x.fillRect(0, 0, size, size); return c;
  }
  // soften a picture without canvas filters: shrink it a lot, then scale it back up in two smooth steps
  function ah4Soft(src, f) {
    var w = Math.max(2, Math.round(src.width / f)), h = Math.max(2, Math.round(src.height / f));
    var a = ah4Cv(w, h), ax = a.getContext('2d'); ax.imageSmoothingEnabled = true; ax.imageSmoothingQuality = 'high'; ax.drawImage(src, 0, 0, w, h);
    var m = Math.sqrt(f), b = ah4Cv(Math.round(w * m), Math.round(h * m)), bx = b.getContext('2d'); bx.imageSmoothingEnabled = true; bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, b.width, b.height);
    var c = ah4Cv(src.width, src.height), cx = c.getContext('2d'); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, c.width, c.height);
    return c;
  }
  // light sprites, drawn once and reused (drawImage is the cheapest thing a canvas can do)
  function ah4Sprites() {
    if (AH4.spr) return AH4.spr;
    var s = {};
    s.dot = ah4Rad(64, [[0, 'rgba(255,253,240,1)'], [.14, 'rgba(255,234,180,.95)'], [.32, 'rgba(255,168,74,.42)'], [.62, 'rgba(255,110,30,.1)'], [1, 'rgba(255,90,20,0)']]);
    s.ember = ah4Rad(64, [[0, 'rgba(255,222,165,1)'], [.16, 'rgba(255,150,60,.75)'], [.42, 'rgba(225,85,22,.2)'], [1, 'rgba(180,50,10,0)']]);
    s.bokeh = ah4Rad(96, [[0, 'rgba(255,170,95,.16)'], [.66, 'rgba(255,165,85,.2)'], [.84, 'rgba(255,195,125,.27)'], [.93, 'rgba(255,170,90,.1)'], [1, 'rgba(255,150,70,0)']]);
    s.glow = ah4Rad(256, [[0, 'rgba(255,222,165,1)'], [.22, 'rgba(255,176,86,.5)'], [.5, 'rgba(226,116,44,.14)'], [1, 'rgba(160,60,20,0)']]);
    s.white = ah4Rad(256, [[0, 'rgba(255,255,255,1)'], [.28, 'rgba(255,244,220,.55)'], [.6, 'rgba(255,214,160,.14)'], [1, 'rgba(255,200,140,0)']]);
    s.ring = ah4Rad(512, [[0, 'rgba(255,200,120,0)'], [.78, 'rgba(255,200,120,0)'], [.87, 'rgba(255,214,150,.5)'], [.915, 'rgba(255,246,226,1)'], [.95, 'rgba(255,170,80,.32)'], [1, 'rgba(255,140,60,0)']]);
    s.glass = ah4Rad(32, [[0, 'rgba(255,255,255,1)'], [.3, 'rgba(255,246,225,.7)'], [1, 'rgba(255,230,190,0)']]);
    s.mote = ah4Rad(32, [[0, 'rgba(255,240,205,1)'], [.4, 'rgba(255,232,190,.4)'], [1, 'rgba(255,220,170,0)']]);
    s.orb = ah4Rad(64, [[0, 'rgba(250,150,70,1)'], [.5, 'rgba(245,130,58,.45)'], [1, 'rgba(240,120,50,0)']]);
    s.ash = ah4Rad(32, [[0, 'rgba(200,192,180,1)'], [.45, 'rgba(190,182,170,.85)'], [.8, 'rgba(190,182,170,.25)'], [1, 'rgba(190,182,170,0)']]);
    // god rays: thin wedges of light fading outwards, softened
    var R = 512, rc = ah4Cv(R * 2, R * 2), rx = rc.getContext('2d'), n = 40, i, a, w;
    var g = rx.createRadialGradient(R, R, 0, R, R, R);
    g.addColorStop(0, 'rgba(255,238,205,1)'); g.addColorStop(.16, 'rgba(255,214,150,.6)'); g.addColorStop(.46, 'rgba(255,170,90,.17)'); g.addColorStop(1, 'rgba(255,140,60,0)');
    rx.fillStyle = g; rx.beginPath();
    for (i = 0; i < n; i++) { a = i / n * 6.2832 + (Math.random() - .5) * .1; w = .01 + Math.random() * .032; rx.moveTo(R, R); rx.arc(R, R, R * (.62 + Math.random() * .38), a - w, a + w); rx.closePath(); }
    rx.fill();
    s.rays = ah4Soft(rc, 5);
    AH4.spr = s;
    return s;
  }

  // ---------------------------------------------------------------- sound (WebAudio): a compressor, a reverb, and a
  // low-pass on everything that closes in slow motion (the "underwater" moment)
  var SND = null;
  function ah4Impulse(ac, sec, decay) {
    var n = Math.round(ac.sampleRate * sec), b = ac.createBuffer(2, n, ac.sampleRate);
    for (var ch = 0; ch < 2; ch++) { var d = b.getChannelData(ch); for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, decay); }
    return b;
  }
  function ah4SndInit() {
    if (SND) return SND;
    SND = { ok: false, ac: null };
    try {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return SND;
      var ac = SND.ac = new AC();
      if (ac.state === 'suspended' && ac.resume) { try { var pr = ac.resume(); if (pr && pr.catch) pr.catch(function () { }); } catch (e) { } } // stays pending if the game blocks sound until a key
      var comp = ac.createDynamicsCompressor();
      comp.threshold.value = -16; comp.knee.value = 12; comp.ratio.value = 3.5; comp.attack.value = .004; comp.release.value = .25;
      comp.connect(ac.destination);
      var lp = SND.lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = .8; lp.connect(comp);
      var master = SND.master = ac.createGain(); master.gain.value = .8; master.connect(lp);
      var bus = SND.bus = ac.createGain(); bus.connect(master);
      var rv = ac.createConvolver(), rvg = ac.createGain(); rvg.gain.value = .3; rv.buffer = ah4Impulse(ac, 2.6, 2.6);
      bus.connect(rvg); rvg.connect(rv); rv.connect(master);
      var nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), nd = nb.getChannelData(0);
      for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      SND.noise = nb; SND.ok = true;
    } catch (e) { SND.ok = false; }
    return SND;
  }
  function ah4Live() { return !!(SND && SND.ok && SND.ac && SND.ac.state === 'running' && SND.bus); } // never queue sounds into a blocked context
  function ah4Tone(type, f0, f1, at, len, vol, att) {
    if (!ah4Live()) return;
    try {
      var ac = SND.ac, t = ac.currentTime + .01 + (at || 0), o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g); g.connect(SND.bus); o.start(t); o.stop(t + len + .05);
    } catch (e) { }
  }
  function ah4Noise(ft, f0, f1, at, len, vol, att, q) {
    if (!ah4Live()) return;
    try {
      var ac = SND.ac, t = ac.currentTime + .01 + (at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      s.buffer = SND.noise; s.loop = true; s.loopStart = Math.random();
      f.type = ft; f.Q.value = q || 1; f.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + len);
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || .01)); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      s.connect(f); f.connect(g); g.connect(SND.bus); s.start(t, Math.random() * 1.5); s.stop(t + len + .05);
    } catch (e) { }
  }
  function ah4Muffle(on, sec) { // slow motion: close the low-pass on everything; then open it again
    if (!ah4Live()) return;
    try { var f = SND.lp.frequency, t = SND.ac.currentTime; f.cancelScheduledValues(t); f.setValueAtTime(f.value, t); f.exponentialRampToValueAtTime(on ? 620 : 18000, t + (sec || .2)); } catch (e) { }
  }
  function ah4SndFade(sec) {
    if (!SND || !SND.ok || !SND.master) return;
    try { var g = SND.master.gain, t = SND.ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + (sec || .3)); } catch (e) { }
    var old = SND; SND = null; // the next opening (or a replay) builds a fresh graph
    setTimeout(function () { try { var pc = old.ac.close(); if (pc && pc.catch) pc.catch(function () { }); } catch (e) { } }, 1500);
  }
  var PENTA = [880, 1046.5, 1174.7, 1318.5, 1568, 1760, 2093];
  function ah4Sfx(k, arg) {
    var r = Math.random, i, f;
    if (!ah4Live()) return;
    if (k === 'drone') { // the dark: a low hum and wind, swelling slowly
      ah4Tone('sine', 55, 55, 0, 11, .12, 3); ah4Tone('sine', 82.4, 82.4, .3, 10.6, .06, 3.2); ah4Tone('triangle', 110, 109, .8, 10, .016, 3);
      ah4Noise('lowpass', 180, 520, 0, 11, .05, 3, .7);
    } else if (k === 'tick') { ah4Tone('sine', 2600, 1900, 0, .09, .05, .002); ah4Noise('highpass', 3000, 5000, 0, .05, .05, .002, .8); }
    else if (k === 'hiss') { ah4Noise('bandpass', 3400, 2600, 0, arg || 3, .022, .25, .7); } // the fuse burning
    else if (k === 'crackle') { f = 1600 + r() * 3600; ah4Noise('bandpass', f, f * .8, 0, .012 + r() * .026, .02 + r() * .035, .002, 2.5); }
    else if (k === 'beat') { ah4Tone('sine', 64, 40, 0, .32, .34, .006); ah4Noise('lowpass', 260, 120, 0, .18, .05, .004); }
    else if (k === 'ignite') {
      ah4Noise('lowpass', 220, 4200, 0, 1.1, .17, .09, .7); ah4Tone('sine', 118, 36, 0, 1.2, .38, .008);
      [220, 261.6, 329.6, 440, 523.3].forEach(function (fq, j) { ah4Tone(j % 2 ? 'sine' : 'triangle', fq, fq * 1.002, .02 * j, 4.2, .028, .7); }); // a warm chord that hangs
      [1318.5, 1760, 2637].forEach(function (fq, j) { ah4Tone('sine', fq, fq, .12 + j * .09, 1.6, .014, .01); });
    } else if (k === 'chime') { f = PENTA[arg % PENTA.length]; ah4Tone('sine', f, f, 0, 1.1, .02, .004); ah4Tone('sine', f * 2.76, f * 2.76, 0, .4, .005, .004); }
    else if (k === 'sweep') { ah4Noise('bandpass', 2400, 7200, 0, .9, .018, .4, 1.4); }
    else if (k === 'crack') { // glass giving way
      var n = 5 + (arg || 0) * 3;
      for (i = 0; i < n; i++) ah4Noise('highpass', 2400 + r() * 3000, 5800, i * .022 + r() * .02, .05 + r() * .04, .05 + (arg || 0) * .02, .002, 1);
      ah4Tone('sawtooth', 75 - (arg || 0) * 6, 52, 0, .32, .035 + (arg || 0) * .012, .01);
    } else if (k === 'tense') { ah4Noise('highpass', 500, 6400, 0, .55, .13, .5, .7); ah4Tone('sine', 70, 150, 0, .55, .08, .5); }
    else if (k === 'boom') {
      ah4Tone('sine', 72, 26, 0, 2.8, .62, .006); ah4Tone('triangle', 48, 30, 0, 2, .2, .01);
      ah4Noise('lowpass', 3200, 110, 0, 2, .36, .004, .7); ah4Noise('bandpass', 5200, 1900, 0, 1, .1, .004, .6);
      for (i = 0; i < 26; i++) { f = 1600 + r() * 3800; ah4Tone('sine', f, f * (.96 + r() * .06), .05 + r() * 1.9, .1 + r() * .3, .01 + r() * .02, .002); } // falling glass
    } else if (k === 'dive') { ah4Tone('sine', 190, 52, 0, 1.2, .09, .05); }
    else if (k === 'whoosh') { ah4Noise('bandpass', 280, 2800, 0, .6, .16, .42, 1.1); }
    else if (k === 'land') { ah4Tone('sine', 150, 52, 0, .36, .2, .005); ah4Noise('lowpass', 900, 200, 0, .26, .07, .005); ah4Noise('bandpass', 1300, 900, .02, .12, .03, .004, 1.5); }
    else if (k === 'seal') { ah4Tone('sine', 120, 60, 0, .3, .12, .005); ah4Tone('triangle', 660, 660, .05, .6, .012, .01); }
    else if (k === 'button') { [784, 1174.7, 1568].forEach(function (fq, j) { ah4Tone('triangle', fq, fq, .06 * j, 1.6, .034, .01); }); ah4Tone('sine', 2637, 2637, .2, .8, .01, .005); }
  }

  // ---------------------------------------------------------------- the dragon seal as a line the fuse can follow
  // (the SVG path is flattened here; asking the browser for 1400 points along it took over a second)
  function ah4Flatten(d) {
    var tk = String(d || '').match(/[A-Za-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [], i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, lcx = 0, lcy = 0, pts = [];
    function num() { return parseFloat(tk[i++]); }
    function cubic(x1, y1, x2, y2, x3, y3) {
      var l = Math.sqrt((x1 - x) * (x1 - x) + (y1 - y) * (y1 - y)) + Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)) + Math.sqrt((x3 - x2) * (x3 - x2) + (y3 - y2) * (y3 - y2));
      var n = Math.max(3, Math.min(48, Math.ceil(l / 4)));
      for (var j = 1; j <= n; j++) { var t = j / n, u = 1 - t; pts.push(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3); }
      lcx = x2; lcy = y2; x = x3; y = y3;
    }
    var guard = 0;
    while (i < tk.length && guard++ < 100000) {
      if (/[A-Za-z]/.test(tk[i])) cmd = tk[i++];
      if (!cmd) { i++; continue; }
      var rel = cmd !== cmd.toUpperCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
      if (C === 'M') { x = ox + num(); y = oy + num(); sx = x; sy = y; pts.push(NaN, NaN, x, y); cmd = rel ? 'l' : 'L'; lcx = x; lcy = y; }
      else if (C === 'L') { x = ox + num(); y = oy + num(); pts.push(x, y); lcx = x; lcy = y; }
      else if (C === 'H') { x = ox + num(); pts.push(x, y); lcx = x; lcy = y; }
      else if (C === 'V') { y = oy + num(); pts.push(x, y); lcx = x; lcy = y; }
      else if (C === 'C') { var a1 = ox + num(), b1 = oy + num(), a2 = ox + num(), b2 = oy + num(), a3 = ox + num(), b3 = oy + num(); cubic(a1, b1, a2, b2, a3, b3); }
      else if (C === 'S') { var r1 = 2 * x - lcx, s1 = 2 * y - lcy, c2 = ox + num(), d2 = oy + num(), c3 = ox + num(), d3 = oy + num(); cubic(r1, s1, c2, d2, c3, d3); }
      else if (C === 'Q') { var q1 = ox + num(), w1 = oy + num(), q2 = ox + num(), w2 = oy + num(); cubic(x + 2 / 3 * (q1 - x), y + 2 / 3 * (w1 - y), q2 + 2 / 3 * (q1 - q2), w2 + 2 / 3 * (w1 - w2), q2, w2); }
      else if (C === 'Z') { x = sx; y = sy; pts.push(x, y); lcx = x; lcy = y; cmd = ''; }
      else { i++; } // arcs are not in the seal
    }
    return pts;
  }
  function ah4SealGeom(W, H, U, o) { // o (the lobby): the connecting card's seal, so the glass starts at the same size
    var sym = document.getElementById('ch-logo'), pth = sym && sym.querySelector('path');
    var vb = ((sym && sym.getAttribute('viewBox')) || '142 65 486 917').split(/[\s,]+/).map(Number);
    var d = pth ? pth.getAttribute('d') : '';
    var hgt = o ? o.h : 34 * U, k = hgt / vb[3], cx = o ? o.cx : W / 2, top = o ? o.top : H / 2 - 26 * U;
    var g = { k: k, w: vb[2] * k, h: hgt, cx: cx, top: top, cy: top + hgt * .5, ox: cx - (vb[0] + vb[2] / 2) * k, oy: top - vb[1] * k, vb: vb, n: 0, len: 0 };
    var raw = ah4Flatten(d), n = raw.length / 2, xs = new Float32Array(n), ys = new Float32Array(n), cum = new Float32Array(n), L = 0;
    for (var i = 0; i < n; i++) {
      var px = raw[2 * i], py = raw[2 * i + 1];
      xs[i] = isNaN(px) ? NaN : g.ox + px * k; ys[i] = isNaN(py) ? NaN : g.oy + py * k;
      if (i > 0 && !isNaN(xs[i]) && !isNaN(xs[i - 1])) L += Math.sqrt((xs[i] - xs[i - 1]) * (xs[i] - xs[i - 1]) + (ys[i] - ys[i - 1]) * (ys[i] - ys[i - 1]));
      cum[i] = L;
    }
    g.xs = xs; g.ys = ys; g.cum = cum; g.n = n; g.len = L;
    try { g.p2d = d ? new Path2D(d) : null; } catch (e) { g.p2d = null; }
    // pictures of the seal, drawn once: the molten fill, its glow, and the glowing outline
    var pad = Math.ceil(hgt * .3), w = Math.ceil(g.w + pad * 2), h = Math.ceil(hgt + pad * 2), x0 = cx - g.w / 2 - pad, y0 = top - pad;
    g.ax = x0; g.ay = y0; g.aw = w; g.ah = h;
    var fill = ah4Cv(w, h), glow = ah4Cv(w, h), ol = ah4Cv(w, h);
    if (g.p2d) {
      var fx2 = fill.getContext('2d'); fx2.setTransform(k, 0, 0, k, g.ox - x0, g.oy - y0);
      var gr = fx2.createLinearGradient(0, vb[1], 0, vb[1] + vb[3]);
      gr.addColorStop(0, '#fff6dc'); gr.addColorStop(.3, '#f4d690'); gr.addColorStop(.66, '#d99d49'); gr.addColorStop(1, '#a75f1d');
      fx2.fillStyle = gr; fx2.fill(g.p2d); fx2.lineJoin = 'round'; fx2.strokeStyle = 'rgba(255,246,222,.92)'; fx2.lineWidth = 2.2 / k; fx2.stroke(g.p2d);
      var gx = glow.getContext('2d'); gx.setTransform(k, 0, 0, k, g.ox - x0, g.oy - y0); gx.fillStyle = '#ff9f45'; gx.fill(g.p2d); gx.lineJoin = 'round'; gx.lineWidth = 16 / k; gx.strokeStyle = '#ffb060'; gx.stroke(g.p2d);
      var ox2 = ol.getContext('2d'); ox2.setTransform(k, 0, 0, k, g.ox - x0, g.oy - y0); ox2.lineJoin = 'round'; ox2.lineWidth = 9 / k; ox2.strokeStyle = '#ffa850'; ox2.stroke(g.p2d);
    }
    g.fill = fill; g.glow = ah4Soft(glow, 9); g.oglow = ah4Soft(ol, 5);
    return g;
  }
  // the outline from length 'from' to 'upTo', into the current path
  function ah4Trace(x, g, from, upTo) {
    var xs = g.xs, ys = g.ys, cum = g.cum, pen = false;
    for (var i = 0; i < g.n; i++) {
      if (isNaN(xs[i])) { pen = false; continue; }
      if (cum[i] < from) continue;
      if (cum[i] > upTo) {
        if (pen && !isNaN(xs[i - 1])) { var t = (upTo - cum[i - 1]) / Math.max(1e-6, cum[i] - cum[i - 1]); x.lineTo(xs[i - 1] + (xs[i] - xs[i - 1]) * t, ys[i - 1] + (ys[i] - ys[i - 1]) * t); }
        break;
      }
      if (!pen) { x.moveTo(xs[i], ys[i]); pen = true; } else x.lineTo(xs[i], ys[i]);
    }
  }
  function ah4At(g, L) { // the point at length L along the outline (the fuse's tip)
    var lo = 1, hi = g.n - 1;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (g.cum[mid] < L) lo = mid + 1; else hi = mid; }
    var i = Math.max(1, lo);
    if (isNaN(g.xs[i - 1])) return [g.xs[i], g.ys[i]];
    var t = ah4Clamp((L - g.cum[i - 1]) / Math.max(1e-6, g.cum[i] - g.cum[i - 1]));
    return [g.xs[i - 1] + (g.xs[i] - g.xs[i - 1]) * t, g.ys[i - 1] + (g.ys[i] - g.ys[i - 1]) * t];
  }
  // ---------------------------------------------------------------- the server's name (runes -> letters) and "The realm awaits"
  function ah4NameGeom(text, U, g, o) {
    var fs = Math.round(o ? o.fs : 5.4 * U), font = '400 ' + fs + 'px Marcellus, "Palatino Linotype", Georgia, serif';
    var rfont = '400 ' + Math.round(fs * .95) + 'px "Segoe UI Historic", "Segoe UI Symbol", "Noto Sans Runic", serif';
    var m = ah4Cv(4, 4).getContext('2d'); m.font = font;
    var sp = fs * .34, ls = [], tw = 0, i, ch, mid = (text.length - 1) / 2;
    for (i = 0; i < text.length; i++) {
      ch = text.charAt(i);
      var w = ch === ' ' ? fs * .42 : m.measureText(ch).width;
      ls.push({ ch: ch, w: w, rune: ch === ' ' ? '' : CINE_RUNES.charAt((i * 7 + 3) % CINE_RUNES.length), ord: Math.abs(i - mid) });
      tw += w + (i < text.length - 1 ? sp : 0);
    }
    var x = g.cx - tw / 2, base = o ? o.base : g.top + g.h + 5 * U + fs * .74;
    for (i = 0; i < ls.length; i++) { ls[i].x = x + ls[i].w / 2; x += ls[i].w + sp; }
    var nm = { fs: fs, font: font, rfont: rfont, ls: ls, w: tw, x0: g.cx - tw / 2, base: base, top: base - fs * .82, h: fs * 1.12 };
    var pad = Math.ceil(fs * .9), c = ah4Cv(tw + pad * 2, nm.h + pad * 2), cx = c.getContext('2d');
    cx.font = font; cx.textAlign = 'center'; cx.fillStyle = '#ffae5c';
    for (i = 0; i < ls.length; i++) if (ls[i].ch !== ' ') cx.fillText(ls[i].ch, ls[i].x - nm.x0 + pad, base - nm.top + pad);
    nm.glow = ah4Soft(c, 7); nm.pad = pad; nm.gx = nm.x0 - pad; nm.gy = nm.top - pad;
    nm.sw = ah4Cv(c.width, c.height); // the light sweep is drawn through the letters' shape here
    nm.sub = 'THE REALM AWAITS'; nm.sfs = Math.max(11, Math.round(1.5 * U));
    nm.sfont = '500 ' + nm.sfs + 'px "Alegreya Sans", "Segoe UI", sans-serif';
    m.font = nm.sfont;
    var ssp = nm.sfs * .55, sw = 0, sub = [];
    for (i = 0; i < nm.sub.length; i++) { var cw = m.measureText(nm.sub.charAt(i)).width; sub.push({ ch: nm.sub.charAt(i), w: cw }); sw += cw + (i < nm.sub.length - 1 ? ssp : 0); }
    x = g.cx - sw / 2; for (i = 0; i < sub.length; i++) { sub[i].x = x + sub[i].w / 2; x += sub[i].w + ssp; }
    nm.subL = sub; nm.sy = base + 3.6 * U; nm.ly = nm.sy + 2.4 * U; nm.lw = 42 * U;
    return nm;
  }
  // ---------------------------------------------------------------- the glass: a spider-web fracture around the seal
  function ah4Glass(W, H, cx, cy, q) {
    var D = Math.sqrt(Math.pow(Math.max(cx, W - cx), 2) + Math.pow(Math.max(cy, H - cy), 2));
    var R = q >= 2 ? 18 : 14, RINGS = [0, .07, .125, .2, .31, .46, .66, .95, 1.4], r = Math.random, i, k;
    var ang = []; for (i = 0; i < R; i++) ang.push((i + (r() - .5) * .62) / R * 6.2832);
    var P = [null];
    for (k = 1; k < RINGS.length; k++) {
      var row = [];
      for (i = 0; i < R; i++) { var a = ang[i] + (r() - .5) * .1, rr = RINGS[k] * D * (1 + (r() - .5) * .18); row.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
      P.push(row);
    }
    var polys = [], edges = [], C = [cx, cy], M = 60;
    function on(p) { return p[0] > -M && p[0] < W + M && p[1] > -M && p[1] < H + M; }
    function edge(a, b) {
      if (!on(a) && !on(b)) return;
      var da = Math.sqrt((a[0] - cx) * (a[0] - cx) + (a[1] - cy) * (a[1] - cy)), db = Math.sqrt((b[0] - cx) * (b[0] - cx) + (b[1] - cy) * (b[1] - cy));
      if (db < da) { var t = a; a = b; b = t; t = da; da = db; db = t; }
      var dn = da / D, when = dn < .16 ? dn / .16 * 190 : dn < .42 ? 340 + (dn - .16) / .26 * 250 : 690 + Math.min(1, (dn - .42) / .55) * 300;
      edges.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], t: when + r() * 55 });
    }
    for (i = 0; i < R; i++) { var n1 = (i + 1) % R; polys.push([C, P[1][i], P[1][n1]]); edge(C, P[1][i]); }
    for (k = 1; k < RINGS.length; k++) for (i = 0; i < R; i++) edge(P[k][i], P[k][(i + 1) % R]);
    for (k = 1; k < RINGS.length - 1; k++) for (i = 0; i < R; i++) {
      var j = (i + 1) % R, a0 = P[k][i], a1 = P[k][j], b1 = P[k + 1][j], b0 = P[k + 1][i];
      edge(a0, b0);
      if (k >= 4) {
        if (r() < .5) { polys.push([a0, a1, b1]); polys.push([a0, b1, b0]); edge(a0, b1); }
        else { polys.push([a0, a1, b0]); polys.push([a1, b1, b0]); edge(a1, b0); }
      } else polys.push([a0, a1, b1, b0]);
    }
    var keep = [];
    polys.forEach(function (pl) {
      var x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      pl.forEach(function (p) { x1 = Math.min(x1, p[0]); y1 = Math.min(y1, p[1]); x2 = Math.max(x2, p[0]); y2 = Math.max(y2, p[1]); });
      if (x2 < 0 || y2 < 0 || x1 > W || y1 > H) return;
      keep.push(pl);
    });
    edges.sort(function (a, b) { return a.t - b.t; });
    return { polys: keep, edges: edges, D: D, cx: cx, cy: cy };
  }

  // ---------------------------------------------------------------- particles: one pool, made once (no garbage while it plays)
  //   k: 0 ember (rises and sways)  4 big soft ember (near the camera)  1 spark (falls, leaves a streak)  2 glass glitter  3 dust
  //      5 dust in the light (drifts, never dies)  6 ash (falls)  7 big faint glow (drifts up)  8 crumb of wax, paper or ash
  function ah4Pool(n) {
    var a = new Array(n);
    for (var i = 0; i < n; i++) a[i] = { on: false, k: 0, x: 0, y: 0, vx: 0, vy: 0, v0: 0, life: 0, max: 1, s: 1, a: 1, ph: 0, f: 0, sw: 0, g: 330, dr: 1.3, col: 0 };
    return { a: a, i: 0, live: 0, cap: n };
  }
  function ah4New(P) {
    if (P.live >= P.cap) return null;
    var a = P.a, n = a.length;
    for (var c = 0; c < n; c++) { var j = P.i; P.i = (P.i + 1) % n; if (!a[j].on) { var p = a[j]; p.on = true; p.life = 0; P.live++; return p; } }
    return null;
  }
  function ah4Ember(P, W, H, x, y) {
    var p = ah4New(P); if (!p) return null;
    var r = Math.random, z = r();
    p.k = z > .93 ? 4 : 0; p.x = x === undefined ? r() * W : x; p.y = y === undefined ? H + 10 + r() * 40 : y;
    p.v0 = -(p.k === 4 ? 55 + r() * 45 : 12 + z * 48); p.vy = p.v0; p.vx = (r() - .5) * 8;
    p.s = p.k === 4 ? 1 + r() * 1.3 : .55 + z * 1.4; p.a = p.k === 4 ? .5 : .45 + z * .55;
    p.sw = 6 + r() * 26; p.f = .4 + r() * 1.3; p.ph = r() * 6.3; p.max = 7 + r() * 7;
    return p;
  }
  function ah4Spark(P, x, y, vx, vy, s, max, g, dr) { // g: gravity, dr: air drag (defaults: heavy molten sparks)
    var p = ah4New(P); if (!p) return null;
    p.k = 1; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.s = s; p.max = max; p.a = 1; p.g = g === undefined ? 330 : g; p.dr = dr === undefined ? 1.3 : dr; return p;
  }
  function ah4PartStep(P, dt, att) {
    var a = P.a, live = 0, nE = 0, nA = 0, i, p, d, dx, dy, f, k, W = P.W || 1920, H = P.H || 1080;
    for (i = 0; i < a.length; i++) {
      p = a[i]; if (!p.on) continue;
      p.life += dt; if (p.life >= p.max) { p.on = false; continue; }
      k = p.k;
      if (k === 0 || k === 4) {
        if (att && att.k > 0) {
          dx = att.x - p.x; dy = att.y - p.y; d = Math.sqrt(dx * dx + dy * dy) + 1;
          if (d < att.r) { p.on = false; continue; } // drawn into the seal
          f = att.k * 520000 / Math.max(9000, d * d) + att.k * 60; p.vx += dx / d * f * dt; p.vy += dy / d * f * dt;
          p.vx *= 1 - Math.min(.9, 1.1 * dt); p.vy *= 1 - Math.min(.9, 1.1 * dt);
        } else { p.vx *= 1 - Math.min(.9, .9 * dt); p.vy += (p.v0 - p.vy) * Math.min(1, .9 * dt); }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < -40) { p.on = false; continue; }
        nE++;
      } else if (k === 1) { p.vy += p.g * dt; f = 1 - Math.min(.9, p.dr * dt); p.vx *= f; p.vy *= f; p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (k === 2) { p.vy += 24 * dt; p.vx *= 1 - Math.min(.9, .5 * dt); p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (k === 3) { p.vy += 430 * dt; p.vx *= 1 - Math.min(.9, 2.2 * dt); p.x += p.vx * dt; p.y += p.vy * dt; }
      else if (k === 5) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.x < -10) p.x += W + 20; else if (p.x > W + 10) p.x -= W + 20;
        if (p.y < -10) p.y += H + 20; else if (p.y > H + 10) p.y -= H + 20;
      } else if (k === 6) { p.y += p.vy * dt; if (p.y > H + 20) { p.on = false; continue; } nA++; }
      else if (k === 7) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.y < -p.s) { p.y = H + p.s * .5; p.x = Math.random() * W; } }
      else { p.vy += 430 * dt; p.vx *= 1 - Math.min(.9, .6 * dt); p.x += p.vx * dt; p.y += p.vy * dt; }
      live++;
    }
    P.live = live; P.nE = nE; P.nA = nA;
  }
  var AH4_CRUMB = ['rgb(120,26,12)', 'rgb(214,192,150)', 'rgb(70,64,58)']; // wax, paper dust, ash
  function ah4PartDraw(x, P, spr, t, sc, gain) { // sc: scale for sizes (1 = CSS pixels); gain: brighter for a moment (the old fx.flare)
    var a = P.a, i, p, u, al, s, px, solid = 0, sg;
    gain = gain || 1; sg = 1 + (gain - 1) * .5;
    x.globalCompositeOperation = 'lighter';
    for (i = 0; i < a.length; i++) {
      p = a[i]; if (!p.on) continue;
      if (p.k === 6 || p.k === 8) { solid++; continue; }
      u = p.life / p.max;
      if (p.k === 0 || p.k === 4) {
        al = p.a * Math.min(1, p.life / .7) * (1 - u) * (.68 + .32 * Math.sin(t * 9 + p.ph * 3)) * gain;
        px = p.x + Math.sin(t * p.f + p.ph) * p.sw;
        s = (p.k === 4 ? p.s * 12 : p.s * 7) * sc * sg;
        if (al < .01) continue;
        x.globalAlpha = al > 1 ? 1 : al; x.drawImage(p.k === 4 ? spr.bokeh : spr.ember, px - s / 2, p.y - s / 2, s, s);
      } else if (p.k === 1) {
        al = 1 - u; s = p.s * 7 * sc;
        x.globalAlpha = al; x.drawImage(spr.dot, p.x - s / 2, p.y - s / 2, s, s);
        x.globalAlpha = al * .7; x.strokeStyle = '#ffcf8a'; x.lineWidth = Math.max(.6, p.s * .9 * sc);
        x.beginPath(); x.moveTo(p.x - p.vx * .032, p.y - p.vy * .032); x.lineTo(p.x, p.y); x.stroke();
      } else if (p.k === 2) {
        al = p.a * (1 - u) * (.35 + .65 * Math.abs(Math.sin(t * 7 + p.ph))); s = p.s * 6 * sc;
        if (al < .01) continue;
        x.globalAlpha = al; x.drawImage(spr.glass, p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.k === 3) {
        al = p.a * (1 - u); s = p.s * 4 * sc;
        x.globalAlpha = al; x.drawImage(spr.mote, p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.k === 5) {
        al = p.a * (.5 + .5 * Math.sin(t * 1.3 + p.ph)) * Math.min(1, p.life / 1.2); if (al < .01) continue;
        s = p.s * 5 * sc; x.globalAlpha = al; x.drawImage(spr.mote, p.x - s / 2, p.y - s / 2, s, s);
      } else if (p.k === 7) {
        al = p.a * (.6 + .4 * Math.sin(t * .7 + p.ph)) * Math.min(1, p.life / 2) * gain; if (al < .004) continue;
        s = p.s * sc; x.globalAlpha = al > 1 ? 1 : al; x.drawImage(spr.orb, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    if (solid) { // not light: ash flakes and crumbs, drawn normally
      x.globalCompositeOperation = 'source-over';
      for (i = 0; i < a.length; i++) {
        p = a[i]; if (!p.on) continue;
        if (p.k === 6) {
          al = p.a * Math.min(1, p.life / 1.5); px = p.x + Math.sin(t * p.f + p.ph) * p.sw; s = p.s * sc;
          x.globalAlpha = al; x.drawImage(spr.ash, px - s * 1.9, p.y - s * 1.2, s * 3.8, s * 2.4);
        } else if (p.k === 8) {
          x.globalAlpha = .9 * (1 - p.life / p.max); x.fillStyle = AH4_CRUMB[p.col] || AH4_CRUMB[0]; x.fillRect(p.x, p.y, p.s * sc, p.s * .8 * sc);
        }
      }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  // ---------------------------------------------------------------- the opening
  function ah4Ready() { return !!state && (state.state || 'list') !== 'loading'; }
  function ah4CineStart(opt) { // opt.lobby (2026-12-19): only the film's ending - cracks, shatter, slow motion - over the 3D lobby
    ah4CineStop(false);
    if (!(opt && opt.lobby)) ah4AmbStop(); // the dark covers the menu until the shatter; the background starts again there
    var W = window.innerWidth || 1280, H = window.innerHeight || 720, dpr = window.devicePixelRatio || 1;
    var U = Math.min(H / 100, W / 72), px = W * H * dpr * dpr;
    var cs = dpr * Math.min(1, Math.sqrt(2400000 / px)); // the canvas never has more than ~2.4 million pixels (1080p is full size)
    var cv = document.createElement('canvas');
    cv.id = 'ch-cine'; cv.width = Math.round(W * cs); cv.height = Math.round(H * cs);
    cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:2147482000;pointer-events:none;';
    var x = null; // opaque until the shatter: the browser then does not draw the covered menu at all, frame after frame
    try { x = cv.getContext('2d', { alpha: false }); } catch (e) { x = null; }
    if (!x) { try { x = cv.getContext('2d'); } catch (e) { x = null; } }
    if (!x) return false;
    if (opt && opt.lobby) cv.style.zIndex = '2147482600'; // over the lobby's own screen (#ah17), under the connecting card
    (opt && opt.lobby ? document.body : root).appendChild(cv); // the lobby: the menu's root is closed then
    var t0 = performance.now(), spr = ah4Sprites(), lo = opt && opt.lobby && opt.at, g = ah4SealGeom(W, H, U, lo ? lo.seal : null);
    var name = String((state && state.serverName) || 'Ashen Hearth').toUpperCase(), nm = ah4NameGeom(name, U, g, lo ? lo.name : null);
    var K = AH4_TEMPO, S = {
      SPARK: 1700 * K, FUSE0: 1900 * K, FUSE1: 5000 * K, BEAT1: 5150 * K, BEAT2: 5450 * K, IGN: 5750 * K,
      RUNES: 6050 * K, MORPH: 6450 * K, SUB: 7650 * K, SWEEP: 8000 * K, CRACK: 9000 * K, TENSE: 9650 * K, SHATTER: 10150 * K
    };
    S.SLOW_IN = S.SHATTER + 150; S.SLOW0 = S.SHATTER + 320; S.SLOW1 = S.SHATTER + 1400 * K; S.FAST = S.SLOW1 + 420;
    S.SEAL = S.SLOW1 - 150 * K; S.TITLE = S.SLOW1 + 80 * K;
    var q = px > 4200000 ? 1 : 2, c = AH4.cine = {
      cv: cv, x: x, W: W, H: H, U: U, cs: cs, q: q, qMax: q, S: S, g: g, nm: nm, nmCount: name.replace(/ /g, '').length || 1,
      T: 0, tau: 0, last: 0, warm: 0, frames: 0, sum: 0, worst: 0, long: 0, ema: 16.7, qAt: 0, gated: 0,
      cues: [], dom: null, domAt: -1, P: ah4Pool(900), cam: { s: 1, x: 0, y: 0 }, kicks: [], att: { x: 0, y: 0, k: 0, r: 3 * U },
      emAcc: 0, spAcc: 0, crAcc: 0, dead: false, built: false, ready: false, glass: null, shards: null, pat: null, ix: W / 2, iy: H / 2, END: 1e9, mtx: null, order: []
    };
    c.P.cap = q >= 2 ? 800 : 450;
    try { document.fonts.load(nm.font); document.fonts.load(nm.sfont); } catch (e) { }
    // sound
    var snd = ah4SndInit();
    c.cues.push({ t: 0, fn: function () { if (ah4Live()) ah4Sfx('drone'); else c.lateDrone = true; } }); // the context can take a moment to start
    c.cues.push({ t: S.SPARK, fn: function () { ah4Sfx('tick'); ah4Kick(c, 1.2, 120); } });
    c.cues.push({ t: S.FUSE0, fn: function () { ah4Sfx('hiss', (S.FUSE1 - S.FUSE0) / 1000); } });
    c.cues.push({ t: S.BEAT1, fn: function () { ah4Sfx('beat'); ah4Kick(c, 1.8, 200); } });
    c.cues.push({ t: S.BEAT2, fn: function () { ah4Sfx('beat'); ah4Kick(c, 2.6, 220); } });
    c.cues.push({ t: S.IGN, fn: function () { ah4Sfx('ignite'); ah4Kick(c, 9, 260); ah4Ignite(c); } });
    var ords = {}; nm.ls.forEach(function (l) { if (l.ch !== ' ') ords[l.ord] = 1; });
    Object.keys(ords).forEach(function (o, i) { c.cues.push({ t: S.MORPH + o * 105 * K, fn: function () { ah4Sfx('chime', i); } }); });
    c.cues.push({ t: S.SWEEP, fn: function () { ah4Sfx('sweep'); } });
    [0, 340, 690].forEach(function (ms, i) { c.cues.push({ t: S.CRACK + ms * K, fn: function () { ah4Sfx('crack', i); ah4Kick(c, 4 + i * 2.5, 240); } }); });
    c.cues.push({ t: S.TENSE, fn: function () { ah4Sfx('tense'); } });
    c.cues.push({ t: S.SHATTER, fn: function () { ah4Sfx('boom'); ah4Shatter(c); } });
    c.cues.push({ t: S.SLOW_IN, fn: function () { ah4Muffle(true, .22); ah4Sfx('dive'); } });
    c.cues.push({ t: S.SLOW1, fn: function () { ah4Muffle(false, .45); ah4Sfx('whoosh'); } });
    if (!(opt && opt.lobby)) c.cues.push({ t: S.TITLE + 1200 * K, fn: function () { l17Join(); } }); // v17: into the 3D lobby
    c.cues.sort(function (a, b) { return a.t - b.t; });
    if (opt && opt.lobby) { // start just before the cracks: the seal and the name are lit, as on the connecting card
      var T0 = S.CRACK - 700 * K; c.lobby = true;
      c.T = T0; c.ready = true; c.built = true; c.dom = null; c.END = S.FAST + 1600;
      c.fadeIn = 1400; c.hold = 450; c.born = performance.now(); // 2026-12-22 (Stascu: "suddenly there's light"): the light rises out of the black, the film waits a moment first
      c.glass = ah4Glass(W, H, g.cx, g.cy, c.q);
      c.cues = c.cues.filter(function (q2) { return q2.t >= T0; });
      x.fillStyle = '#000'; x.fillRect(0, 0, cv.width, cv.height);
    }
    ah4Log('opening v4: ' + W + 'x' + H + ' dpr ' + dpr + ', canvas ' + cv.width + 'x' + cv.height + ', quality ' + q + ', setup ' + Math.round(performance.now() - t0) + ' ms, sound ' + (snd && snd.ok ? snd.ac.state : 'off'));
    c.raf = requestAnimationFrame(ah4CineFrame);
    return true;
  }
  function T0ok(c) { return c.T > 2500; }
  function ah4Kick(c, amp, ms) { c.kicks.push({ t: c.T, a: amp, d: ms }); }
  function ah4Speed(c, T) { // the world's speed after the shatter: a burst, slow motion, then rushing on
    var S = c.S;
    if (T < S.SLOW_IN) return 1;
    if (T < S.SLOW0) return 1 - .88 * ah4InOut((T - S.SLOW_IN) / (S.SLOW0 - S.SLOW_IN), 2);
    if (T < S.SLOW1) return .12;
    if (T < S.FAST) return .12 + 1.68 * ah4In((T - S.SLOW1) / (S.FAST - S.SLOW1), 2);
    return 1.8;
  }
  function ah4CamAt(c, x, y) { var m = c.cam; return [c.W / 2 + (x - c.W / 2) * m.s + m.x, c.H / 2 + (y - c.H / 2) * m.s + m.y]; }
  function ah4Cam(c, T) {
    var S = c.S, s = 1 + (c.lobby ? 0 : .055 * ah4InOut(T / S.IGN, 2)), amp = 0, i, k; // the lobby: no zoom, the seal keeps the card's size
    if (T > S.IGN) { var e = (T - S.IGN) / 1000; s += .028 * Math.exp(-e * 3.2) * Math.cos(e * 8); }
    if (T > S.TENSE) s += .035 * ah4In((T - S.TENSE) / (S.SHATTER - S.TENSE), 2);
    for (i = c.kicks.length - 1; i >= 0; i--) { k = c.kicks[i]; var age = T - k.t; if (age > k.d * 5) { c.kicks.splice(i, 1); continue; } amp += k.a * Math.exp(-age / k.d); }
    if (T > S.TENSE && T < S.SHATTER) amp += 4 * ah4In((T - S.TENSE) / (S.SHATTER - S.TENSE), 2);
    c.cam.s = s;
    c.cam.x = amp * (Math.sin(T * .071) * .6 + Math.sin(T * .133 + 1.3) * .4);
    c.cam.y = amp * (Math.sin(T * .087 + 2.1) * .6 + Math.sin(T * .151) * .4);
  }
  function ah4CineBuild(c) { // once the list is here: the glass, the menu's own animation, the pictures decoded
    c.built = true; var b0 = performance.now();
    c.glass = ah4Glass(c.W, c.H, c.g.cx, c.g.cy, c.q);
    Array.prototype.forEach.call(document.querySelectorAll('#ch-root img'), function (im) { try { if (im.decode) im.decode().catch(function () { }); } catch (e) { } });
    c.dom = ah4MenuTimeline(c);
    if (!c.dom) c.END = c.S.FAST + 1600;
    c.buildMs = Math.round(performance.now() - b0);
  }
  function ah4CineFrame() {
    var c = AH4.cine; if (!c || c.dead) return;
    if (!c.lobby && (!isOpen || mode() !== 'menu')) { introEnd(); return; } // the screen closed or turned into the in-game one
    c.raf = requestAnimationFrame(ah4CineFrame);
    var now = performance.now(), raw = c.last ? now - c.last : 16.7; c.last = now; c.js0 = now;
    if (c.warm < 3) { c.warm++; raw = 16.7; } else { c.frames++; c.sum += raw; if (raw > c.worst) c.worst = raw; if (raw > 50) c.long++; }
    c.ema = c.ema * .92 + Math.min(raw, 200) * .08;
    // a single slow frame only moves the film on 40 ms (a hitch never skips a moment); on a machine that is slow all the
    // time the film keeps to real time instead of turning into slow motion
    var dt = Math.min(raw, Math.max(40, Math.min(250, c.ema * 1.5))), S = c.S;
    // far too slow (under ~8 frames a second for over a second): a slideshow is no opening; go straight to the menu
    if (c.warm >= 3) { if (raw > 120) c.slowRun = (c.slowRun || 0) + 1; else c.slowRun = 0; }
    if (c.lobby && c.slowRun >= 10) { ah4CineStop(true); return; }
    if (c.slowRun >= 10 && T0ok(c)) { c.tooSlow = true; ah4Log('opening v4: this machine draws it at under 8 frames a second, so straight to the menu'); introEnd(); return; }
    if (!c.ready) { c.ready = ah4Ready() || c.gated > 6000; if (!c.ready && c.T + dt >= S.FUSE0 - 1) { c.gated += dt; dt = Math.max(0, S.FUSE0 - 1 - c.T); } } // wait for the list (6 s at most)
    if (c.lateDrone && ah4Live()) { c.lateDrone = false; if (c.T < S.FUSE1) ah4Sfx('drone'); }
    if (c.ready && !c.built && c.T + dt >= S.FUSE0 - 300) ah4CineBuild(c);
    if (c.hold > 0) { c.hold -= dt; dt = 0; }
    c.T += dt; var T = c.T;
    if (T > 1500 && now - c.qAt > 1400 && c.ema > 30 && c.q > 0) { c.q--; c.qAt = now; c.P.cap = c.q ? 450 : 220; }
    while (c.cues.length && c.cues[0].t <= T) { var cue = c.cues.shift(); try { cue.fn(c); } catch (e) { } if (c.dead) return; }
    var sp = ah4Speed(c, T);
    if (T >= S.SHATTER) c.tau += dt / 1000 * sp;
    if (T < S.SHATTER) ah4Cam(c, T);
    ah4CineEmit(c, T, dt / 1000);
    ah4PartStep(c.P, dt / 1000 * (T >= S.SHATTER && T < S.FAST ? Math.min(1, sp) : 1), c.att.k > 0 ? c.att : null);
    if (c.dom && (T >= S.SHATTER - 60 || c.domAt < 0)) { try { c.dom.seek(T); } catch (e) { } c.domAt = T; }
    ah4CineDraw(c, T);
    if (c.fadeIn) { var fa = (now - c.born) / c.fadeIn; if (fa >= 1) c.fadeIn = 0; else { var cx2 = c.x; cx2.save(); cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.globalAlpha = 1 - ah4InOut(Math.max(0, fa), 2); cx2.fillStyle = '#000'; cx2.fillRect(0, 0, c.cv.width, c.cv.height); cx2.restore(); } }
    var js = performance.now() - c.js0; c.jsSum = (c.jsSum || 0) + js; c.jsN = (c.jsN || 0) + 1; if (js > (c.jsMax || 0)) c.jsMax = js;
    if (T >= c.END && c.lobby) { ah4CineStop(true); return; }
    if (T >= c.END) { ah4CineStats(c); animeResetMenu(); introEnd(); }
  }
  function ah4CineEmit(c, T, dt) {
    var S = c.S, qf = [.45, .7, 1][c.q], g = c.g, r = Math.random, n, p;
    // embers rising through the dark (the menu's own embers take over after the shatter)
    var rate = T < S.SHATTER ? (T < 1600 ? 3 + 10 * T / 1600 : 13) * qf : 0;
    c.emAcc += rate * dt; while (c.emAcc >= 1) { c.emAcc--; ah4Ember(c.P, c.W, c.H); }
    // the fuse's tip throws molten sparks; the crackle of the fuse
    if (T >= S.FUSE0 && T < S.FUSE1) {
      var L = g.len * ah4InOut((T - S.FUSE0) / (S.FUSE1 - S.FUSE0), 1.7), tp = ah4At(g, L), sc = ah4CamAt(c, tp[0], tp[1]);
      c.spAcc += 46 * qf * dt;
      while (c.spAcc >= 1) { c.spAcc--; ah4Spark(c.P, sc[0], sc[1], (r() - .5) * 150, -15 - r() * 95, .5 + r() * .8, .3 + r() * .6); }
      c.crAcc += 24 * dt; while (c.crAcc >= 1) { c.crAcc--; ah4Sfx('crackle'); }
    }
    // the seal breathes in: embers are pulled into it
    if (T >= S.FUSE1 && T < S.IGN) {
      var sc2 = ah4CamAt(c, g.cx, g.cy); c.att.x = sc2[0]; c.att.y = sc2[1]; c.att.k = ah4In((T - S.FUSE1) / (S.IGN - S.FUSE1), 2);
      c.emAcc += 26 * qf * dt; // more embers to draw in
    } else c.att.k = 0;
  }
  function ah4Ignite(c) { // the seal catches: embers blown outwards, a burst of sparks
    var g = c.g, sc = ah4CamAt(c, g.cx, g.cy), a = c.P.a, r = Math.random, i, p, qf = [.45, .7, 1][c.q];
    for (i = 0; i < a.length; i++) { p = a[i]; if (!p.on || (p.k !== 0 && p.k !== 4)) continue; var dx = p.x - sc[0], dy = p.y - sc[1], d = Math.sqrt(dx * dx + dy * dy) + 1, f = 300 + r() * 380; p.vx += dx / d * f; p.vy += dy / d * f; }
    for (i = 0; i < 90 * qf; i++) { var an = r() * 6.2832, v = 180 + r() * 520; ah4Spark(c.P, sc[0], sc[1] + c.g.h * .05, Math.cos(an) * v, Math.sin(an) * v - 80, .6 + r() * .9, .6 + r() * 1); }
    for (i = 0; i < 18 * qf; i++) { p = ah4Ember(c.P, c.W, c.H, sc[0] + (r() - .5) * 40, sc[1] + (r() - .5) * 40); if (p) { var an2 = r() * 6.2832, v2 = 120 + r() * 260; p.vx = Math.cos(an2) * v2; p.vy = Math.sin(an2) * v2; } }
  }
  function ah4Sparks(c, x, y, n, sp) { // sparks somewhere on the menu (on the opening's canvas while it is up)
    if (!c || c.dead) { fxBurstAt(x, y, n, sp); return; }
    var r = Math.random;
    for (var i = 0; i < n; i++) { var a = r() * 6.2832, v = (120 + r() * 260) * (sp || 1); ah4Spark(c.P, x, y, Math.cos(a) * v, Math.sin(a) * v - 120 * (sp || 1), .5 + r() * .7, .5 + r() * .8); }
  }
  function ah4Dust(c, left, right, bottom) { // a card lands: dust and a few sparks along its bottom edge
    if (!c || c.dead) { for (var j = 0; j < 5; j++) fxDust(left + (right - left) * (.1 + j * .2), bottom - 4, 5, 'dust'); return; }
    var r = Math.random, i, p;
    for (i = 0; i < 26; i++) {
      p = ah4New(c.P); if (!p) break;
      p.k = 3; p.x = left + (right - left) * r(); p.y = bottom - 2; p.vx = (r() - .5) * 220; p.vy = -(40 + r() * 140); p.s = .8 + r() * 1.4; p.max = .5 + r() * .6; p.a = .55;
    }
    ah4Sparks(c, left + 6, bottom - 6, 7, .5); ah4Sparks(c, right - 6, bottom - 6, 7, .5);
  }
  function ah4Shatter(c) {
    // the dark as it is this moment becomes the glass's picture (drawn fresh, without the particles)
    var s0 = performance.now(), snap = ah4Cv(c.cv.width, c.cv.height), sx = snap.getContext('2d');
    ah4Dark(c, sx, c.T);
    // from here the menu shows through: a see-through canvas takes the opaque one's place
    var cv2 = document.createElement('canvas'), x2 = null;
    cv2.id = 'ch-cine'; cv2.width = c.cv.width; cv2.height = c.cv.height; cv2.style.cssText = c.cv.style.cssText;
    try { x2 = cv2.getContext('2d'); } catch (e) { x2 = null; }
    if (x2 && c.cv.parentNode) { c.cv.parentNode.insertBefore(cv2, c.cv); c.cv.parentNode.removeChild(c.cv); c.cv = cv2; c.x = x2; }
    c.snap = snap; c.pat = c.x.createPattern(snap, 'no-repeat');
    try { c.mtx = new DOMMatrix(); } catch (e) { c.mtx = null; c.pat = null; }
    var cam = c.cam, W = c.W, H = c.H, cs = c.cs, r = Math.random, gl = c.glass || (c.glass = ah4Glass(W, H, c.g.cx, c.g.cy, c.q));
    var tr = function (p) { return [W / 2 + (p[0] - W / 2) * cam.s + cam.x, H / 2 + (p[1] - H / 2) * cam.s + cam.y]; };
    var im = tr([gl.cx, gl.cy]); c.ix = im[0]; c.iy = im[1];
    var b0 = tr([c.nm.x0 - c.U * 4, c.g.top - c.U * 6]), b1 = tr([c.nm.x0 + c.nm.w + c.U * 4, c.nm.ly + c.U * 3]); // the bright part of the picture
    var bx0 = Math.min(b0[0], tr([c.g.cx - c.g.w, 0])[0]), bx1 = Math.max(b1[0], tr([c.g.cx + c.g.w, 0])[0]);
    c.shards = gl.polys.map(function (pl) {
      var pts = pl.map(tr), cx = 0, cy = 0, x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      pts.forEach(function (p) { cx += p[0]; cy += p[1]; x1 = Math.min(x1, p[0]); y1 = Math.min(y1, p[1]); x2 = Math.max(x2, p[0]); y2 = Math.max(y2, p[1]); });
      cx /= pts.length; cy /= pts.length;
      var dx = cx - c.ix, dy = cy - c.iy, dist = Math.sqrt(dx * dx + dy * dy) || 1, nd = Math.min(1, dist / gl.D), near = 1 - nd, spd = (240 + r() * 360) * (.5 + near * 1.2);
      return {
        cx: cx, cy: cy, v: pts.map(function (p) { return [p[0] - cx, p[1] - cy]; }), src: pts.map(function (p) { return [p[0] * cs, p[1] * cs]; }),
        vx: dx / dist * spd, vy: dy / dist * spd - r() * 80, vz: -(280 + r() * 800) * (.45 + near * 1.3),
        wx: (r() - .5) * 7.5, wy: (r() - .5) * 7.5, wz: (r() - .5) * 4.5, delay: nd * .06,
        tex: x2 > bx0 && x1 < bx1 && y2 > b0[1] && y1 < b1[1], pr: new Float32Array(pts.length * 2), z: 0, glint: 0, back: false, fade: 1
      };
    });
    // glitter and sparks; the embers of the dark go out behind the flash (the menu's own embers are there now)
    var qf = [.45, .7, 1][c.q], i, p;
    for (i = 0; i < c.P.a.length; i++) { p = c.P.a[i]; if (p.on && (p.k === 0 || p.k === 4)) { p.on = false; c.P.live--; } }
    for (i = 0; i < 150 * qf; i++) { var a = r() * 6.2832, v = 250 + r() * 700; ah4Spark(c.P, c.ix, c.iy, Math.cos(a) * v, Math.sin(a) * v - 60, .6 + r() * 1, .7 + r() * .9); }
    for (i = 0; i < 150 * qf; i++) {
      p = ah4New(c.P); if (!p) break;
      var gx = c.ix + (r() - .5) * W * 1.1, gy = c.iy + (r() - .5) * H * 1.1, ddx = gx - c.ix, ddy = gy - c.iy, dd = Math.sqrt(ddx * ddx + ddy * ddy) + 1;
      p.k = 2; p.x = gx; p.y = gy; p.vx = ddx / dd * (60 + r() * 220); p.vy = ddy / dd * (60 + r() * 220) - 30; p.s = .5 + r() * 1.3; p.max = 1.6 + r() * 2.4; p.a = .6 + r() * .4; p.ph = r() * 6.3;
    }
    ah4AmbStart(); // the menu's fire, fog and embers come up behind the glass
    c.shatterMs = Math.round(performance.now() - s0);
  }

  // ---------------------------------------------------------------- drawing the opening
  function ah4CineDraw(c, T) {
    var x = c.x, S = c.S, cs = c.cs, spr = AH4.spr;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    if (T < S.SHATTER) ah4Dark(c, x, T);
    else { x.clearRect(0, 0, c.cv.width, c.cv.height); if (c.shards) ah4ShardsDraw(c, x); }
    x.setTransform(cs, 0, 0, cs, 0, 0);
    ah4PartDraw(x, c.P, spr, T / 1000, 1);
    if (T >= S.SHATTER) { // the flash
      var ft = T - S.SHATTER, fl = Math.exp(-ft / 120) + Math.exp(-ft / 600) * .05; // a hard white flash that is gone fast (a long tail greyed the slow motion)
      if (fl > .01) {
        x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, fl); x.fillStyle = '#fff1d6'; x.fillRect(0, 0, c.W, c.H);
        var R = 95 * c.U; x.globalAlpha = Math.min(1, fl * 1.3); x.drawImage(spr.white, c.ix - R, c.iy - R, R * 2, R * 2);
        x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
      }
    }
  }
  // everything before the shatter: the dark, the haze, the rays, the seal, the name and the cracks (also used for the glass's picture)
  function ah4Dark(c, x, T) {
    var S = c.S, g = c.g, spr = AH4.spr, cs = c.cs, W = c.W, H = c.H, U = c.U, m = c.cam, s = m.s;
    x.setTransform(cs, 0, 0, cs, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
    x.setTransform(cs * s, 0, 0, cs * s, cs * (W / 2 * (1 - s) + m.x), cs * (H / 2 * (1 - s) + m.y));
    x.globalCompositeOperation = 'lighter';
    var fuse = ah4Clamp((T - S.FUSE0) / (S.FUSE1 - S.FUSE0)), ign = T >= S.IGN ? T - S.IGN : -1;
    var crackP = T >= S.CRACK ? ah4Clamp((T - S.CRACK) / (S.SHATTER - S.CRACK)) : 0;
    var haze = .09 * ah4Out(T / 2200) + .12 * fuse + (ign >= 0 ? .45 * Math.exp(-ign / 600) + .18 : 0) + .32 * crackP;
    var HR = (44 + 30 * fuse + (ign >= 0 ? 22 : 0) + 20 * crackP) * U;
    x.globalAlpha = Math.min(1, haze); x.drawImage(spr.glow, g.cx - HR, g.cy - HR, HR * 2, HR * 2);
    if (ign >= 0) {
      var ra = Math.min(1, ign / 500) * (.4 + .35 * Math.exp(-ign / 700)) * (1 + .6 * crackP), rs = (.55 + .45 * ah4Out(ign / 1100, 3)) * 76 * U;
      x.save(); x.translate(g.cx, g.cy); x.rotate(ign * .00005 + .3); x.globalAlpha = Math.min(1, ra); x.drawImage(spr.rays, -rs, -rs, rs * 2, rs * 2);
      if (c.q >= 1) { x.rotate(-ign * .00012 - .5); x.globalAlpha = Math.min(1, ra * .5); x.drawImage(spr.rays, -rs * .78, -rs * .78, rs * 1.56, rs * 1.56); }
      x.restore();
      for (var i = 0; i < 3; i++) { var rt = ign - i * 170; if (rt <= 0 || rt > 1800) continue; var rp = ah4Out(rt / 1800, 3), rr = (5 + 90 * rp) * U; x.globalAlpha = (1 - rp) * .8; x.drawImage(spr.ring, g.cx - rr, g.cy - rr, rr * 2, rr * 2); }
    }
    ah4SealDraw(c, x, T);
    if (T >= S.RUNES) ah4NameDraw(c, x, T);
    if (T >= S.CRACK && c.glass) ah4CracksDraw(c, x, T);
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  function ah4SealDraw(c, x, T) {
    var S = c.S, g = c.g, spr = AH4.spr;
    if (T < S.SPARK || !g.n) return;
    if (T < S.FUSE0) { var p0 = ah4At(g, 0), a0 = ah4Clamp((T - S.SPARK) / 160) * (.8 + .2 * Math.sin(T * .08)); x.globalAlpha = a0; x.drawImage(spr.dot, p0[0] - 12, p0[1] - 12, 24, 24); x.globalAlpha = a0 * .4; x.drawImage(spr.glow, p0[0] - 30, p0[1] - 30, 60, 60); return; }
    var L = g.len * ah4InOut((T - S.FUSE0) / (S.FUSE1 - S.FUSE0), 1.7), ign = T - S.IGN, lit = ign >= 0;
    var oa = lit ? Math.max(.3, 1 - ign / 900) : 1;
    x.lineJoin = 'round'; x.lineCap = 'round';
    x.beginPath(); ah4Trace(x, g, 0, L);
    if (c.q >= 1) { x.globalAlpha = .16 * oa; x.strokeStyle = '#ff7a2a'; x.lineWidth = 14; x.stroke(); }
    x.globalAlpha = .5 * oa; x.strokeStyle = '#ffa04a'; x.lineWidth = 4.5; x.stroke();
    x.globalAlpha = .9 * oa; x.strokeStyle = '#ffe2ae'; x.lineWidth = 1.7; x.stroke();
    if (T < S.FUSE1) {
      x.beginPath(); ah4Trace(x, g, Math.max(0, L - g.len * .06), L); x.globalAlpha = .95; x.strokeStyle = '#fffaf0'; x.lineWidth = 2.6; x.stroke();
      var tp = ah4At(g, L), fl = .8 + .2 * Math.sin(T * .09);
      x.globalAlpha = fl; x.drawImage(spr.dot, tp[0] - 16, tp[1] - 16, 32, 32);
      x.globalAlpha = .45 * fl; x.drawImage(spr.glow, tp[0] - 46, tp[1] - 46, 92, 92);
    } else if (!lit) {
      var b = Math.max(T >= S.BEAT1 ? Math.exp(-(T - S.BEAT1) / 170) : 0, T >= S.BEAT2 ? Math.exp(-(T - S.BEAT2) / 170) * 1.3 : 0);
      x.globalAlpha = Math.min(1, .3 + .6 * b + .35 * ah4Clamp((T - S.FUSE1) / (S.IGN - S.FUSE1))); x.drawImage(g.oglow, g.ax, g.ay, g.aw, g.ah);
    }
    if (lit) {
      var bump = 1 + .07 * Math.exp(-ign / 260) * Math.cos(ign / 95), fa = ah4Out(ign / 520, 2);
      x.save(); x.translate(g.cx, g.cy); x.scale(bump, bump); x.translate(-g.cx, -g.cy);
      x.globalAlpha = Math.min(1, (.55 + .9 * Math.exp(-ign / 500)) * fa + .08 * Math.sin(T * .002)); x.drawImage(g.glow, g.ax, g.ay, g.aw, g.ah);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = fa; x.drawImage(g.fill, g.ax, g.ay, g.aw, g.ah);
      x.globalCompositeOperation = 'lighter';
      if (ign < 800) { x.globalAlpha = (1 - ign / 800) * .9; x.drawImage(g.oglow, g.ax, g.ay, g.aw, g.ah); }
      x.restore();
    }
  }
  function ah4NameDraw(c, x, T) {
    var S = c.S, nm = c.nm, spr = AH4.spr, K = AH4_TEMPO, i, l, avg = 0, ra = ah4Clamp((T - S.RUNES) / 450);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    var fill = x.createLinearGradient(0, nm.top, 0, nm.base + nm.fs * .1); fill.addColorStop(0, '#fff5d8'); fill.addColorStop(1, '#dcb670');
    for (i = 0; i < nm.ls.length; i++) {
      l = nm.ls[i]; if (l.ch === ' ') continue;
      var mp = ah4Clamp((T - (S.MORPH + l.ord * 105 * K)) / (420 * K)); avg += mp;
      if (mp < 1 && ra > 0) { x.globalCompositeOperation = 'lighter'; x.font = nm.rfont; x.globalAlpha = ra * (1 - mp) * (.72 + .28 * Math.sin(T * .02 + i)); x.fillStyle = '#ffbf6a'; x.fillText(l.rune, l.x, nm.base - mp * nm.fs * .12); }
      if (mp > 0) {
        x.globalCompositeOperation = 'source-over'; x.font = nm.font; x.globalAlpha = ah4Out(mp, 2); x.fillStyle = fill; x.fillText(l.ch, l.x, nm.base + (1 - ah4Out(mp, 3)) * nm.fs * .16);
        if (mp < 1) { x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.sin(mp * 3.1416) * .65; var fr = nm.fs * .85; x.drawImage(spr.white, l.x - fr, nm.base - nm.fs * .38 - fr, fr * 2, fr * 2); }
      }
    }
    avg /= c.nmCount;
    x.globalCompositeOperation = 'lighter';
    if (avg > 0) { x.globalAlpha = Math.max(0, .5 * avg + .08 * Math.sin(T * .0025)); x.drawImage(nm.glow, nm.gx, nm.gy); }
    var swp = (T - S.SWEEP) / (950 * K);
    if (swp > 0 && swp < 1) { // a light runs over the letters
      var sw = nm.sw, sx = sw.getContext('2d');
      sx.setTransform(1, 0, 0, 1, 0, 0); sx.globalCompositeOperation = 'source-over'; sx.globalAlpha = 1; sx.clearRect(0, 0, sw.width, sw.height);
      sx.font = nm.font; sx.textAlign = 'center'; sx.fillStyle = '#fff';
      for (i = 0; i < nm.ls.length; i++) if (nm.ls[i].ch !== ' ') sx.fillText(nm.ls[i].ch, nm.ls[i].x - nm.x0 + nm.pad, nm.base - nm.top + nm.pad);
      sx.globalCompositeOperation = 'source-in';
      var bx = -nm.fs * 2 + (sw.width + nm.fs * 4) * ah4InOut(swp, 2), gr = sx.createLinearGradient(bx - nm.fs * 1.5, 0, bx + nm.fs * 1.5, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,252,240,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      sx.fillStyle = gr; sx.fillRect(0, 0, sw.width, sw.height);
      x.globalAlpha = .9; x.drawImage(sw, nm.gx, nm.gy);
    }
    if (T >= S.SUB) { // "The realm awaits" and a gold line drawing out from the middle
      var sa = ah4Out((T - S.SUB) / (800 * K), 2);
      x.globalCompositeOperation = 'source-over'; x.font = nm.sfont; x.fillStyle = '#cdb583'; x.globalAlpha = sa;
      for (i = 0; i < nm.subL.length; i++) x.fillText(nm.subL[i].ch, nm.subL[i].x, nm.sy + (1 - sa) * 6);
      var lp = ah4InOut((T - S.SUB - 250 * K) / (900 * K), 3);
      if (lp > 0) {
        var lw = nm.lw * lp, lg = x.createLinearGradient(c.g.cx - nm.lw / 2, 0, c.g.cx + nm.lw / 2, 0);
        lg.addColorStop(0, 'rgba(231,196,126,0)'); lg.addColorStop(.5, 'rgba(231,196,126,1)'); lg.addColorStop(1, 'rgba(231,196,126,0)');
        x.globalAlpha = .9; x.fillStyle = lg; x.fillRect(c.g.cx - lw / 2, nm.ly, lw, Math.max(1, c.U * .14));
      }
    }
  }
  function ah4CracksDraw(c, x, T) {
    var S = c.S, E = c.glass.edges, tt = (T - S.CRACK) / AH4_TEMPO, n = 0, i, e, gp;
    var ten = T > S.TENSE ? ah4In((T - S.TENSE) / (S.SHATTER - S.TENSE), 2) : 0, pulse = 1 + ten * (.7 + .3 * Math.sin(T * .05));
    x.beginPath();
    for (i = 0; i < E.length; i++) { e = E[i]; if (e.t > tt) break; gp = ah4Clamp((tt - e.t) / 110); x.moveTo(e.x0, e.y0); x.lineTo(e.x0 + (e.x1 - e.x0) * gp, e.y0 + (e.y1 - e.y0) * gp); n++; }
    if (!n) return;
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    if (c.q >= 1) { x.globalAlpha = Math.min(1, .17 * pulse); x.strokeStyle = '#ff8a34'; x.lineWidth = 7; x.stroke(); }
    x.globalAlpha = Math.min(1, .5 * pulse); x.strokeStyle = '#ffc47a'; x.lineWidth = 2.2; x.stroke();
    x.globalAlpha = Math.min(1, .92 * pulse); x.strokeStyle = '#fff6e2'; x.lineWidth = .9; x.stroke();
  }
  // the glass in flight: every shard is projected in 3D; the ones carrying the seal and the name carry its picture
  function ah4ShardsDraw(c, x) {
    var W = c.W, H = c.H, cs = c.cs, F = 1.45 * H, CX = W / 2, CY = H / 2, tau = c.tau, list = c.shards, order = c.order, i, j, sh;
    var Lx = -.36, Ly = -.56, Lz = -.75;
    order.length = 0;
    for (i = 0; i < list.length; i++) {
      sh = list[i]; if (sh.gone) continue;
      var ts = Math.max(0, tau - sh.delay), px = sh.cx + sh.vx * ts, py = sh.cy + sh.vy * ts + 160 * ts * ts, pz = sh.vz * ts;
      if (pz < -.86 * F) { sh.gone = true; continue; }
      var ax = sh.wx * ts, ay = sh.wy * ts, az = sh.wz * ts, cX = Math.cos(ax), sX = Math.sin(ax), cY = Math.cos(ay), sY = Math.sin(ay), cZ = Math.cos(az), sZ = Math.sin(az);
      var x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      for (j = 0; j < sh.v.length; j++) {
        var vx = sh.v[j][0], vy = sh.v[j][1], ry = vy * cX, rz = vy * sX, qx = vx * cY + rz * sY, qz = -vx * sY + rz * cY;
        var ux = qx * cZ - ry * sZ, uy = qx * sZ + ry * cZ, k = F / (F + pz + qz);
        var sx = (CX + (px + ux - CX) * k) * cs, sy = (CY + (py + uy - CY) * k) * cs;
        sh.pr[2 * j] = sx; sh.pr[2 * j + 1] = sy;
        if (sx < x1) x1 = sx; if (sx > x2) x2 = sx; if (sy < y1) y1 = sy; if (sy > y2) y2 = sy;
      }
      if (x2 < 0 || y2 < 0 || x1 > W * cs || y1 > H * cs) { if (ts > .3) sh.gone = true; continue; }
      var nx = -cX * sY * cZ - sX * sZ, ny = -cX * sY * sZ + sX * cZ, nz = -cX * cY;
      sh.glint = Math.pow(Math.abs(nx * Lx + ny * Ly + nz * Lz), 14); sh.back = nz > 0; sh.z = pz;
      sh.fade = pz < -.62 * F ? Math.max(0, 1 - (-.62 * F - pz) / (.24 * F)) : 1;
      order.push(sh);
    }
    order.sort(function (a, b) { return b.z - a.z; });
    var et = Math.max(0, 1 - tau / 1.4), m = c.mtx, pat = c.pat, n, t;
    x.setTransform(1, 0, 0, 1, 0, 0); x.lineJoin = 'round';
    for (i = 0; i < order.length; i++) {
      sh = order[i]; n = sh.v.length; var P = sh.pr;
      if (sh.fade <= 0) continue;
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = sh.fade;
      if (sh.tex && !sh.back && pat && m) {
        for (t = 1; t < n - 1; t++) {
          if (!ah4Affine(m, sh.src[0], sh.src[t], sh.src[t + 1], P[0], P[1], P[2 * t], P[2 * t + 1], P[2 * t + 2], P[2 * t + 3])) continue;
          pat.setTransform(m); x.fillStyle = pat;
          x.beginPath(); x.moveTo(P[0], P[1]); x.lineTo(P[2 * t], P[2 * t + 1]); x.lineTo(P[2 * t + 2], P[2 * t + 3]); x.closePath(); x.fill();
        }
        x.beginPath(); x.moveTo(P[0], P[1]); for (j = 1; j < n; j++) x.lineTo(P[2 * j], P[2 * j + 1]); x.closePath();
      } else {
        x.beginPath(); x.moveTo(P[0], P[1]); for (j = 1; j < n; j++) x.lineTo(P[2 * j], P[2 * j + 1]); x.closePath();
        x.fillStyle = sh.back ? '#0c0906' : '#060403'; x.fill();
      }
      x.globalCompositeOperation = 'lighter';
      if (et > 0) { x.globalAlpha = et * .5 * sh.fade; x.strokeStyle = '#ff9a40'; x.lineWidth = 2.4 * cs; x.stroke(); }
      x.globalAlpha = Math.min(1, (.16 + .84 * sh.glint) * sh.fade); x.strokeStyle = '#ffeacb'; x.lineWidth = 1.1 * cs; x.stroke();
      if (sh.glint > .12) { x.globalAlpha = sh.glint * .45 * sh.fade; x.fillStyle = '#fff3dc'; x.fill(); }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  // the 2D affine transform taking triangle (s0, s1, s2) of the picture onto the screen triangle (u0,v0), (u1,v1), (u2,v2)
  function ah4Affine(m, s0, s1, s2, u0, v0, u1, v1, u2, v2) {
    var x0 = s0[0], y0 = s0[1], x1 = s1[0] - x0, y1 = s1[1] - y0, x2 = s2[0] - x0, y2 = s2[1] - y0, det = x1 * y2 - x2 * y1;
    if (Math.abs(det) < 1e-6) return false;
    var du1 = u1 - u0, du2 = u2 - u0, dv1 = v1 - v0, dv2 = v2 - v0;
    var a = (du1 * y2 - du2 * y1) / det, cc = (du2 * x1 - du1 * x2) / det, b = (dv1 * y2 - dv2 * y1) / det, d = (dv2 * x1 - dv1 * x2) / det;
    m.a = a; m.b = b; m.c = cc; m.d = d; m.e = u0 - a * x0 - cc * y0; m.f = v0 - b * x0 - d * y0;
    return true;
  }
  function ah4CineStats(c) {
    if (c.logged) return; c.logged = true;
    var fps = c.frames ? 1000 / (c.sum / c.frames) : 0;
    ah4Log('opening v4 ' + (c.T >= c.END ? 'played to the end' : 'skipped at ' + (c.T / 1000).toFixed(1) + ' s') + ': ' + fps.toFixed(0) + ' fps on average, slowest frame ' + Math.round(c.worst) +
      ' ms, ' + c.long + ' slow frames (over 50 ms), quality ' + c.q + ' of ' + c.qMax + ', our drawing ' + ((c.jsSum || 0) / Math.max(1, c.jsN || 0)).toFixed(1) + ' ms a frame (most ' + Math.round(c.jsMax || 0) + ' ms)' +
      ', getting the menu ready ' + (c.buildMs || 0) + ' ms, the shatter ' + (c.shatterMs || 0) + ' ms' + (c.gated > 0 ? ', waited ' + (c.gated / 1000).toFixed(1) + ' s for the character list' : ''));
  }
  function ah4CineStop(fade) {
    var c = AH4.cine; if (!c) return;
    AH4.cine = null; c.dead = true; if (c.raf) cancelAnimationFrame(c.raf);
    ah4CineStats(c);
    ah4SndFade(fade ? .35 : .12);
    if (c.dom && c.dom.pause) { try { c.dom.pause(); } catch (e) { } }
    var cv = c.cv;
    if (fade && cv.parentNode && c.T < c.END) { cv.style.transition = 'opacity .35s ease-out'; cv.style.opacity = '0'; setTimeout(function () { if (cv.parentNode) cv.parentNode.removeChild(cv); }, 420); }
    else if (cv.parentNode) cv.parentNode.removeChild(cv);
    var sc = document.querySelector('#ch-root .ch-scroll'); if (sc) sc.style.removeProperty('will-change');
    if (isOpen && mode() === 'menu') ah4AmbStart();
  }
  window.AshenEntrance = {
    // at: { seal: {h, top, cx}, name: {fs, base} } = where the card's seal and name are, so the glass starts exactly there
    shatter: function (at, shattered, ended) {
      onShatter = shattered; onEnd = ended;
      var ok = false; try { ok = ah4CineStart({ lobby: true, at: at }); } catch (e) { ok = false; try { ah4CineStop(false); } catch (e2) { } }
      if (ok) (function wait() { if (AH4.cine) return setTimeout(wait, 120); if (onShatter) ah4AmbStart(); if (onEnd) { var f = onEnd; onEnd = null; f(); } })();
      return ok;
    },
    skip: function () { ah4CineStop(true); },
    playing: function () { return !!AH4.cine; },
    time: function () { return AH4.cine ? AH4.cine.T : -1; }
  };
})();
