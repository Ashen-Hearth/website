// The map: drag, zoom, click a hold, or drop a marker to see which temple you wake in.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, H = window.AH_HOLDS, T = window.AH_TOWNS, K = Object.keys(H);
  var W = 2368, HH = 1792, stage = $('stage'), land = $('land'), shapes = $('shapes'), marks = $('marks'), sheet = $('sheet'), hint = $('hint');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(pointer: coarse)').matches;
  var v = { x: 0, y: 0, k: 1 }, fit = 1, way = 'see', chosen = '', hot = '', awake = false, anim = 0, fall = null;
  var NS = 'http://www.w3.org/2000/svg';

  // holds as shapes; the glow sits on top so the border reads over its neighbours
  shapes.innerHTML = K.map(function (k) { return '<path class="hold" data-k="' + k + '" d="' + H[k].d + '" style="--t:' + H[k].tint + '"/>'; }).join('') + '<path id="glow" d=""/><path id="walk" d=""/>';
  var glow = $('glow'), walk = $('walk');

  // names and towns are real text, so they stay sharp and the same size at every zoom
  var M = [];
  function mark(cls, html, x, y, min, tag) {
    var e = document.createElement(tag || 'span'); e.className = 'mk ' + cls; e.innerHTML = html; if (tag === 'button') e.type = 'button';
    marks.appendChild(e); M.push({ e: e, x: x, y: y, min: min }); return e;
  }
  K.forEach(function (k) {
    var h = H[k], b = mark('cap', '<i>' + (k === 'bruma' || k === 'solstheim' ? '' : '<img src="assets/holds/' + k + '.png" alt="">') + '</i><b>' + h.town + '</b>', h.x, h.y, 0, 'button');
    b.dataset.k = k; b.setAttribute('aria-label', h.town + ', ' + h.name);
  });
  T.forEach(function (t) { mark('town', '<i></i><b>' + t[0] + '</b>', t[1], t[2], 1.75); });
  var grave = mark('grave', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg>', 0, 0, 0), graveM = M[M.length - 1]; grave.hidden = true;

  function size() { return { w: stage.clientWidth, h: stage.clientHeight }; }
  function free() { return innerWidth >= 1000 ? Math.min(430, stage.clientWidth * .33) : 0; } // the sheet covers this much on the right
  function clamp(o) {
    var s = size(), w = W * o.k, h = HH * o.k, r = free(), mx = s.w * .3, my = s.h * .3;
    o.k = Math.max(fit, Math.min(fit * 7, o.k));
    o.x = Math.min(mx, Math.max(s.w - r - mx - w, o.x)); o.y = Math.min(my, Math.max(s.h - my - h, o.y));
    return o;
  }
  function draw() {
    land.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.k + ')';
    var z = v.k / fit;
    stage.style.setProperty('--px', 1 / v.k); stage.classList.toggle('near', z > 1.05);
    M.forEach(function (m) { m.e.style.transform = 'translate(' + (v.x + m.x * v.k).toFixed(1) + 'px,' + (v.y + m.y * v.k).toFixed(1) + 'px)'; m.e.classList.toggle('far', z < m.min); });
  }
  function ease(t) { return 1 - Math.pow(1 - t, 3); }
  function fly(to, ms) {
    cancelAnimationFrame(anim); clamp(to);
    if (calm || !ms) { v = to; return draw(); }
    // zoom about the point that stays still, so the way there is one smooth curve
    var a = { x: v.x, y: v.y, k: v.k }, t0 = performance.now();
    (function f(t) { var p = ease(Math.min(1, Math.max(0, (t - t0) / ms))), k = a.k * Math.pow(to.k / a.k, p), q = Math.abs(to.k - a.k) < 1e-6 ? p : (k - a.k) / (to.k - a.k); v = { k: k, x: a.x + (to.x - a.x) * q, y: a.y + (to.y - a.y) * q }; draw(); if (p < 1) anim = requestAnimationFrame(f); })(t0);
  }
  function whole(ms) { var s = size(), w = s.w - free(); fit = Math.min(w / 2280, s.h / 1760); fly({ k: fit, x: (w - 2230 * fit) / 2 - 100 * fit, y: (s.h - HH * fit) / 2 }, ms); }
  function zoomAt(px, py, f, ms) { var k = Math.max(fit, Math.min(fit * 7, v.k * f)), r = k / v.k; if (k <= fit * 1.001) return whole(ms); fly({ k: k, x: px - (px - v.x) * r, y: py - (py - v.y) * r }, ms); }
  function goto(box, ms) {
    var s = size(), w = s.w - free(), bw = box[2] - box[0], bh = box[3] - box[1], k = Math.min(w * .82 / bw, s.h * .82 / bh, fit * 3.4);
    fly({ k: k, x: w / 2 - (box[0] + bw / 2) * k, y: s.h / 2 - (box[1] + bh / 2) * k }, ms);
  }

  // ---- what the sheet says
  function pic(k) { return 'assets/art/hold-' + k + '.webp'; }
  var bd = $('backdrop'), last = '';
  function backdrop(k) {
    if (k === last) return; last = k; var i = document.createElement('i'); if (k) i.style.backgroundImage = 'url(' + pic(k) + ')';
    bd.appendChild(i); void i.offsetWidth; i.className = 'on'; while (bd.children.length > 3) bd.removeChild(bd.firstChild);
    [].forEach.call(bd.children, function (c) { if (c !== i) c.className = ''; });
  }
  function write(html) { sheet.innerHTML = html; sheet.classList.remove('in'); void sheet.offsetWidth; sheet.classList.add('in'); sheet.scrollTop = 0; }
  function index() {
    write('<h3>' + (way === 'fall' ? 'Click where you fell' : 'All of it is open') + '</h3><p>' + (way === 'fall' ? 'Every land has its own temple. Put a mark anywhere on the map and see where you would open your eyes again.' : 'Nine holds, with Bruma across the southern border and the island of Solstheim.') + '</p><ul class="lands">' +
      K.map(function (k) { return '<li><button type="button" data-k="' + k + '"><span>' + H[k].name + '</span><small>' + H[k].town + '</small></button></li>'; }).join('') + '</ul>');
  }
  function choose(k, ms) {
    chosen = k; fall = null; grave.hidden = true; walk.setAttribute('d', ''); paint();
    if (!k) { index(); backdrop(''); return whole(ms); }
    var h = H[k], near = T.filter(function (t) { return t[3] === k; }).map(function (t) { return t[0]; });
    write('<figure><img src="' + pic(k) + '" alt=""></figure><h3>' + h.name + '</h3><p>' + h.text + '</p><dl><div><dt>Main town</dt><dd>' + h.town + '</dd></div><div><dt>You wake in</dt><dd>' + h.temple + '</dd></div>' + (h.stable ? '<div><dt>Stable</dt><dd>' + h.stable + '</dd></div>' : '') + (near.length ? '<div><dt>Also here</dt><dd>' + near.join(', ') + '</dd></div>' : '') + '</dl>' + steps(k));
    backdrop(k); goto(h.box, ms);
  }
  function steps(k) { var i = K.indexOf(k), n = K[(i + 1) % K.length], p = K[(i + K.length - 1) % K.length]; return '<div class="turn"><button type="button" data-k="' + p + '">\u2039 ' + H[p].name + '</button><button type="button" data-k="">All</button><button type="button" data-k="' + n + '">' + H[n].name + ' \u203a</button></div>'; }
  function paint() { [].forEach.call(shapes.querySelectorAll('.hold'), function (p) { p.classList.toggle('on', p.dataset.k === chosen); }); light(); [].forEach.call(marks.querySelectorAll('.cap'), function (b) { b.classList.toggle('on', b.dataset.k === chosen); }); stage.classList.toggle('picked', !!chosen); }
  function light() { var k = hot || chosen; glow.setAttribute('d', k ? H[k].d : ''); }
  function hover(k) { if (k === hot) return; hot = k; light(); [].forEach.call(marks.querySelectorAll('.cap'), function (b) { b.classList.toggle('hot', b.dataset.k === k); }); }
  function mourn(k, x, y) {
    chosen = k; paint(); var h = H[k], dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy) || 1, bend = Math.min(90, d * .22);
    graveM.x = x; graveM.y = y; grave.hidden = false; draw();
    walk.setAttribute('d', 'M' + x + ',' + y + 'Q' + (x + dx / 2 + dy / d * bend) + ',' + (y + dy / 2 - dx / d * bend) + ' ' + h.x + ',' + h.y);
    walk.style.animation = 'none'; void walk.getBoundingClientRect(); walk.style.animation = '';
    write('<figure><img src="' + pic(k) + '" alt=""></figure><h3>You fell in ' + h.name.replace('The ', 'the ') + '</h3><p>You lie there for three minutes, hoping for someone with a Heal Other spell. If nobody comes, you wake in the ' + h.temple + ', ' + h.town + '. It is a long walk back.</p><p class="soft">Click anywhere else to try another spot.</p>');
    backdrop(k);
  }
  function setWay(w) {
    way = w; [].forEach.call($('ways').children, function (b) { b.setAttribute('aria-pressed', b.dataset.w === w); }); stage.classList.toggle('falling', w === 'fall');
    chosen = ''; grave.hidden = true; walk.setAttribute('d', ''); paint(); index(); backdrop(''); tell(); whole(700);
  }
  function tell() { hint.textContent = way === 'fall' ? 'Click the map to place your mark' : touch ? 'Tap a hold. Pinch to zoom.' : awake ? 'Scroll to zoom, drag to move' : innerWidth < 1000 ? 'Click a hold to open it' : 'Drag to move. Click, then scroll to zoom.'; }

  // ---- hands on the map
  var P = {}, moved = 0, start = null;
  function ids() { return Object.keys(P); }
  function at(e) { var r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function under(e) { var t = document.elementFromPoint(e.clientX, e.clientY); return t && t.dataset && t.dataset.k ? t.dataset.k : t && t.closest && t.closest('[data-k]') ? t.closest('[data-k]').dataset.k : ''; }
  stage.addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('.zoom')) return;
    P[e.pointerId] = at(e); if (ids().length === 1) { moved = 0; start = at(e); cancelAnimationFrame(anim); }
  });
  addEventListener('pointermove', function (e) {
    var p = P[e.pointerId]; if (!p) { if (e.pointerType === 'mouse' && stage.contains(e.target)) hover(under(e)); return; }
    var n = at(e), all = ids();
    if (all.length === 2) {
      var o = P[all[0] == e.pointerId ? all[1] : all[0]], d0 = Math.hypot(p.x - o.x, p.y - o.y), d1 = Math.hypot(n.x - o.x, n.y - o.y), f = d1 / (d0 || 1), mx = (n.x + o.x) / 2, my = (n.y + o.y) / 2, k = Math.max(fit, Math.min(fit * 7, v.k * f)); f = k / v.k;
      v = clamp({ k: k, x: mx - ((p.x + o.x) / 2 - v.x) * f, y: my - ((p.y + o.y) / 2 - v.y) * f }); moved = 99; draw();
    } else if (all.length === 1) {
      moved = Math.max(moved, Math.hypot(n.x - start.x, n.y - start.y));
      if (moved > 5 && (e.pointerType === 'mouse' || v.k > fit * 1.05)) { stage.classList.add('drag'); v = clamp({ k: v.k, x: v.x + n.x - p.x, y: v.y + n.y - p.y }); draw(); }
    }
    P[e.pointerId] = n;
  });
  function up(e) {
    if (!P[e.pointerId]) return; delete P[e.pointerId]; stage.classList.remove('drag');
    if (e.type === 'pointercancel' || moved > 5 || ids().length) return;
    if (!awake) { awake = true; tell(); }
    var k = under(e); if (!k) return chosen && way === 'see' ? choose('', 800) : 0;
    if (way === 'fall') { var q = at(e); return mourn(k, Math.round((q.x - v.x) / v.k), Math.round((q.y - v.y) / v.k)); }
    choose(k === chosen ? '' : k, 900);
  }
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  stage.addEventListener('pointerleave', function () { hover(''); awake = false; tell(); });
  stage.addEventListener('wheel', function (e) { if (!awake && !e.ctrlKey) return; e.preventDefault(); var p = at(e); zoomAt(p.x, p.y, Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), 0); }, { passive: false });
  marks.addEventListener('click', function (e) { var b = e.target.closest('.cap'); if (b && e.detail === 0) choose(b.dataset.k, 900); }); // from the keyboard
  stage.addEventListener('keydown', function (e) {
    var s = size(), d = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key], c = [(s.w - free()) / 2, s.h / 2];
    if (d) fly({ k: v.k, x: v.x + d[0], y: v.y + d[1] }, 200); else if (e.key === '+' || e.key === '=') zoomAt(c[0], c[1], 1.5, 250); else if (e.key === '-') zoomAt(c[0], c[1], 1 / 1.5, 250); else if (e.key === 'Escape' && chosen) choose('', 700); else return;
    e.preventDefault();
  });
  function mid(f) { var s = size(); zoomAt((s.w - free()) / 2, s.h / 2, f, 350); }
  $('zin').addEventListener('click', function () { mid(1.7); }); $('zout').addEventListener('click', function () { mid(1 / 1.7); }); $('zall').addEventListener('click', function () { way === 'see' ? choose('', 700) : whole(700); });
  sheet.addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; if (way === 'fall' && b.dataset.k) { var h = H[b.dataset.k], c = [(h.box[0] + h.box[2]) / 2, (h.box[1] + h.box[3]) / 2]; return mourn(b.dataset.k, Math.round(c[0]), Math.round(c[1])); } choose(b.dataset.k, 900); });
  sheet.addEventListener('pointerover', function (e) { var b = e.target.closest('.lands [data-k]'); if (e.pointerType === 'mouse') hover(b ? b.dataset.k : ''); }); sheet.addEventListener('pointerleave', function () { hover(''); });
  $('ways').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) setWay(b.dataset.w); });
  var rw = 0; addEventListener('resize', function () { if (innerWidth === rw) return; rw = innerWidth; whole(0); if (chosen && way === 'see') goto(H[chosen].box, 0); }); rw = innerWidth;
  land.style.width = W + 'px'; land.style.height = HH + 'px';
  index(); tell(); whole(0); addEventListener('load', function () { if (!chosen) whole(0); });
  window.AshenMap = { choose: choose, view: function () { return v; } };
})();
