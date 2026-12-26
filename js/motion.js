// Ashen Hearth website: movement. Uses Anime.js 5.1 (js/lib, MIT, https://animejs.com).
// The effects follow ideas from React Bits by David Haz (https://reactbits.dev, MIT + Commons Clause), written again here
// without React: BlurText, SplitText, DecryptedText, CountUp, SpotlightCard, TiltedCard, Magnet, ClickSpark, AnimatedList.
// Nothing here is needed to read or use the page: without this file, or with reduced motion, everything is simply in place.
(function () {
  'use strict';
  var A = window.anime, doc = document.documentElement, $ = function (id) { return document.getElementById(id); };
  if (!A || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var go = A.animate, stagger = A.stagger, mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  doc.classList.add('mo');
  function all(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  function hear(n, fn) { addEventListener('ah:' + n, function (e) { fn(e.detail); }); }
  // hide something that is still below the screen, and play it once when it comes in
  function reveal(el, hide, play, part) {
    if (!el || el.getBoundingClientRect().top < innerHeight) return;
    hide(); var io = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; io.disconnect(); play(); }, { threshold: part || .25, rootMargin: '0px 0px -6% 0px' }); io.observe(el);
  }
  function clean(list) { return function () { list.forEach(function (x) { ['opacity', 'transform', 'filter', 'translate', 'scale'].forEach(function (p) { x.style.removeProperty(p); }); }); }; }

  // ---- the title: letters rise out of the plain when the glass breaks, then one gleam runs over them
  (function () {
    var h = document.querySelector('h1'), s = h.firstElementChild, text = s.textContent, on = false, rest = all('.intro p, .acts');
    s.setAttribute('aria-hidden', 'true'); h.setAttribute('aria-label', text);
    s.innerHTML = text.split(' ').map(function (w) { return '<span style="display:inline-block;white-space:nowrap">' + w.split('').map(function (c) { return '<span class="ch">' + c + '</span>'; }).join('') + '</span>'; }).join(' ');
    var ch = all('.ch', s);
    function set() {
      var lit = doc.classList.contains('lit'); if (lit === on) return; on = lit;
      if (!lit) { A.set(ch, { translateY: '115%' }); return A.set(rest, { opacity: 0 }); }
      go(ch, { translateY: ['115%', '0%'], rotate: [7, 0], duration: 1500, delay: stagger(65, { start: 650 }), ease: 'out(4)' });
      go(rest, { opacity: [0, 1], translateY: [18, 0], duration: 1100, delay: stagger(180, { start: 1750 }), ease: 'out(3)' });
      go(ch, { filter: ['brightness(1)', 'brightness(1.9)', 'brightness(1)'], duration: 700, delay: stagger(70, { start: 2700 }), ease: 'inOut(2)', onComplete: function () { ch.forEach(function (c) { c.style.filter = ''; }); } });
    }
    if (!doc.classList.contains('lit')) { A.set(ch, { translateY: '115%' }); A.set(rest, { opacity: 0 }); }
    new MutationObserver(set).observe(doc, { attributes: true, attributeFilter: ['class'] }); set();
  })();

  // ---- headings come into focus word by word
  all('main h2').forEach(function (h) {
    var t = h.textContent; if (h.getBoundingClientRect().top < innerHeight) return;
    h.innerHTML = t.split(' ').map(function (w) { return '<span class="wd">' + w + '</span>'; }).join(' ');
    var w = all('.wd', h);
    reveal(h, function () { A.set(w, { opacity: 0 }); }, function () {
      go(w, { opacity: [0, 1], translateY: ['.5em', '0em'], filter: ['blur(12px)', 'blur(0px)'], duration: 900, delay: stagger(85), ease: 'out(3)', onComplete: function () { h.textContent = t; } });
    }, .6);
  });

  // ---- lists and cards arrive one after another
  function arrive(box, sel, from, step) {
    var el = typeof box === 'string' ? $(box) || document.querySelector(box) : box, list = all(sel, el);
    reveal(el, function () { A.set(list, { opacity: 0 }); }, function () {
      var o = { opacity: [0, 1], duration: 800, delay: stagger(step || 70), ease: 'out(3)', onComplete: clean(list) }; for (var k in from) o[k] = from[k]; go(list, o);
    }, .15);
  }
  arrive('lifetabs', 'button', { translateY: [40, 0] }, 60);
  arrive('sheet', '.lands li', { translateX: [26, 0] }, 45);
  arrive('horses', 'button', { translateX: [30, 0] }, 60);
  arrive('cloths', 'button', { scale: [.4, 1] }, 35);
  arrive('.cards', '.card4', { translateY: [70, 0], rotateY: [-16, 0] }, 120);
  arrive('row', '.folk', { translateY: [60, 0] }, 50);
  arrive('film', 'figure', { translateX: [90, 0] }, 130);

  // ---- the map: the borders draw themselves, then the towns light up
  (function () {
    var holds = all('#shapes .hold'), caps = all('#marks .cap i'), names = all('#marks .cap b');
    reveal($('stage'), function () { A.set(caps, { scale: 0 }); A.set(names, { opacity: 0 }); A.set(holds, { strokeOpacity: 0 }); }, function () {
      var d = A.svg.createDrawable(holds);
      A.set(holds, { strokeOpacity: .9 });
      go(d, { draw: ['0 0', '0 1'], duration: 2200, delay: stagger(110), ease: 'inOut(2)', onComplete: function () {
        holds.forEach(function (p) { ['pathLength', 'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap'].forEach(function (a) { p.removeAttribute(a); p.style.removeProperty(a); }); });
        go(holds, { strokeOpacity: [.9, .34], duration: 900, ease: 'out(2)', onComplete: function () { holds.forEach(function (p) { p.style.removeProperty('stroke-opacity'); }); } });
      } });
      go(caps, { scale: [0, 1], duration: 900, delay: stagger(90, { start: 500 }), ease: 'outBack(2.2)', onComplete: clean(caps) });
      go(names, { opacity: [0, 1], duration: 600, delay: stagger(90, { start: 750 }), ease: 'out(2)', onComplete: clean(names) });
    }, .3);
  })();

  // ---- a life changes: its words follow one another
  hear('life', function () {
    var l = $('lifetext'); go(all('h3, p, .kit li, .enter', l), { opacity: [0, 1], translateX: [-22, 0], duration: 620, delay: stagger(45), ease: 'out(3)' });
  });

  // ---- the stranger's list, and the moment their name turns from Stranger into a name
  hear('talk', function (d) {
    var t = $('talk');
    if (d.view !== d.from) { go(all(':scope > *', t), { opacity: [0, 1], translateY: [14, 0], duration: 420, delay: stagger(45), ease: 'out(3)' }); if (d.view === 'done') go(all('.good', t), { scale: [.5, 1], rotate: [-10, 0], duration: 900, delay: stagger(110, { start: 150 }), ease: 'outBack(2)' }); }
    if (d.named) { var b = $('plate').querySelector('b'); b.textContent = 'Stranger'; go(b, { innerHTML: A.scrambleText({ text: d.named, chars: 'a-z', settleDuration: 520, revealRate: 9 }), onComplete: function () { b.textContent = d.named; } }); }
  });

  // ---- the wheel opens slice by slice
  (function () {
    var s = all('#wheel .slice');
    reveal($('wheel'), function () { A.set(s, { opacity: 0 }); }, function () { go(s, { opacity: [0, 1], scale: [.6, 1], duration: 700, delay: stagger(55), ease: 'outBack(1.4)', onComplete: clean(s) }); }, .35);
  })();

  // ---- your voice: rings go out from you, as far as you are loud
  (function () {
    var me = $('me'), far = 100, seen = false, NS = 'http://www.w3.org/2000/svg', rings = [0, 1, 2].map(function () { var c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'ring'); me.appendChild(c); return c; });
    function say() { if (seen) rings.forEach(function (c, i) { go(c, { r: [12, far], opacity: [.6, 0], duration: 1700, delay: i * 260, ease: 'out(2)' }); }); }
    hear('speak', function (r) { far = r; say(); });
    far = +$('wv').getAttribute('r'); new IntersectionObserver(function (e) { var was = seen; seen = e[0].isIntersecting; if (seen && !was) say(); }, { threshold: .5 }).observe($('reach'));
    setInterval(function () { if (!document.hidden) say(); }, 4200);
  })();

  // ---- the horse walks round once when you arrive, and turns when you pick another
  (function () {
    var S = window.AshenStable, run = null;
    function turn(by, ms) { if (run) run.pause(); var o = { p: S.frame() + by }, to = Math.round(S.frame()); run = go(o, { p: to, duration: ms, ease: 'out(3)', onUpdate: function () { if (S.held()) return run && run.pause(); S.set(o.p); } }); }
    $('turntable').addEventListener('pointerdown', function () { if (run) run.pause(); }); $('turntable').addEventListener('keydown', function () { if (run) run.pause(); });
    reveal($('turntable'), function () { }, function () { turn(18, 2600); }, .4);
    hear('horse', function (old) {
      turn(9, 1300); all('#about dd').forEach(function (d, i) {
        var end = d.textContent, n = parseInt(end.replace('\u2212', '-'), 10); if (isNaN(n)) return; var o = { v: old[i] };
        go(o, { v: n, duration: 800, ease: 'out(3)', onUpdate: function () { var v = Math.round(o.v); d.textContent = i === 2 ? (v < 0 ? '\u2212' : '+') + Math.abs(v) + '%' : v; }, onComplete: function () { d.textContent = end; } });
      });
    });
  })();

  // ---- memory: the number runs and the squares follow
  hear('memory', function (m) {
    var n = $('left'), o = { v: m.from }, p = [].slice.call($('pips').children).slice(Math.min(m.from, m.to), Math.max(m.from, m.to));
    go(o, { v: m.to, duration: 450, ease: 'out(2)', onUpdate: function () { n.textContent = Math.round(o.v); }, onComplete: function () { n.textContent = $('pips').querySelectorAll('.on').length; } });
    go(p, { scaleY: [2.2, 1], opacity: [.2, 1], duration: 480, delay: stagger(28), ease: 'out(3)' });
  });
  hear('shelf', function () { go(all('#shelf .sk'), { opacity: [0, 1], translateY: [22, 0], duration: 480, delay: stagger(40), ease: 'out(3)' }); });

  // ---- how to join: a gold thread runs down the steps as you read
  (function () {
    var ol = $('steps'), t = document.createElement('li'); t.className = 'thread'; t.setAttribute('role', 'presentation'); t.setAttribute('aria-hidden', 'true'); ol.insertBefore(t, ol.firstChild);
    go(t, { scaleY: [0, 1], ease: 'linear', autoplay: A.onScroll({ target: ol, enter: '70% top', leave: '70% bottom', sync: .4 }) });
  })();

  // ---- where you are: the mark in the top bar slides to the section you are in
  (function () {
    var links = all('#nav a'), mark = $('here'), now = null;
    function look() {
      var y = innerHeight * .4, id = '', cur = null; all('main > section').forEach(function (s) { if (s.getBoundingClientRect().top <= y) id = s.id; }); links.forEach(function (a) { if (a.getAttribute('href') === '#' + id) cur = a; });
      if (cur === now) return; var first = !now; now = cur; links.forEach(function (a) { if (a === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (!cur) return go(mark, { opacity: 0, duration: 250 });
      if (first) A.set(mark, { left: cur.offsetLeft, width: cur.offsetWidth });
      go(mark, { left: cur.offsetLeft, width: cur.offsetWidth, opacity: 1, duration: 520, ease: 'out(4)' });
    }
    var q = 0; function ask() { if (!q) q = requestAnimationFrame(function () { q = 0; look(); }); }
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', function () { now = null; ask(); }); look();
  })();

  // ---- sparks jump off the red buttons
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.enter'); if (!b || b.disabled || !e.detail) return;
    for (var i = 0; i < 16; i++) (function () {
      var s = document.createElement('i'), a = -Math.PI * Math.random(), d = 40 + Math.random() * 90; s.className = 'spark'; s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px'; document.body.appendChild(s);
      go(s, { translateX: Math.cos(a) * d, translateY: [{ to: Math.sin(a) * d, ease: 'out(3)', duration: 380 }, { to: Math.sin(a) * d + 90, ease: 'in(2)', duration: 520 }], opacity: [1, 1, 0], scale: [1.4, .3], duration: 900, onComplete: function () { s.remove(); } });
    })();
  });
  if (!mouse) return;

  // ---- with a mouse: a warm light under the pointer, cards that lean, buttons that lean towards you
  all('.card4, .market, .plan, #steps').forEach(function (c) { var g = document.createElement(c.id === 'steps' ? 'li' : 'i'); g.className = 'glow'; g.setAttribute('aria-hidden', 'true'); if (c.id === 'steps') g.setAttribute('role', 'presentation'); c.appendChild(g); });
  document.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.card4, .market, .plan, #steps'); if (!c) return; var r = c.getBoundingClientRect(), g = c.querySelector(':scope > .glow'); g.style.setProperty('--gx', e.clientX - r.left + 'px'); g.style.setProperty('--gy', e.clientY - r.top + 'px'); }, { passive: true });
  all('.card4').forEach(function (c) {
    var t = null;
    c.addEventListener('pointermove', function (e) { t = t || A.createAnimatable(c, { rotateX: 350, rotateY: 350, ease: 'out(3)' }); var r = c.getBoundingClientRect(); t.rotateY(((e.clientX - r.left) / r.width - .5) * 9); t.rotateX(((e.clientY - r.top) / r.height - .5) * -7); });
    c.addEventListener('pointerleave', function () { if (t) { t.rotateX(0); t.rotateY(0); } });
  });
  all('.acts a, #discord, #again').forEach(function (b) {
    var m = A.createAnimatable(b, { translateX: 450, translateY: 450, ease: 'out(3)' });
    b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); m.translateX((e.clientX - r.left - r.width / 2) * .16); m.translateY((e.clientY - r.top - r.height / 2) * .3); });
    b.addEventListener('pointerleave', function () { m.translateX(0); m.translateY(0); });
  });
})();
