// Ashen Hearth website: meeting a stranger, the wheel of gestures, the stable.
// Facts come from SKYMP/Introductions, Trade, Emotes (emotes.json) and Stables (catalogue.js, config.js, locations.js) as of 2026-12-26.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); }, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function near(el, fn, margin) { var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); fn(); } }, { rootMargin: margin || '700px' }); io.observe(el); }

  // ------------------------------------------------------------ figures: sheets of 12 pictures a second, rendered from the game (cell width, height, columns, pictures, loops)
  var FILM = { IdleWave: [92, 185, 7, 24, 0], IdleSilentBow: [88, 184, 11, 60, 0], IdleApplaud2: [97, 184, 11, 60, 1], IdleLaugh: [75, 184, 11, 45, 0], IdlePointFar_01: [66, 186, 9, 26, 0], IdleSitCrossLeggedEnter: [158, 184, 5, 24, 0], OffsetArmsCrossedStart: [62, 184, 11, 40, 0], IdlePray: [86, 184, 10, 48, 0], IdleLuteStart: [118, 184, 10, 60, 1], IdleCiceroDance1: [138, 185, 9, 60, 0], IdleWarmHandsStanding: [70, 184, 11, 48, 0], IdleSalute: [76, 184, 6, 16, 0], IdleGive: [82, 184, 8, 28, 0] };
  function Actor(el, scale, big) { // big: the sheet made twice as large, same cells
    var clock = 0, now = '', me = this;
    function put(id, n) { var f = FILM[id], k = scale(); el.style.backgroundPosition = -(n % f[2]) * f[0] * k + 'px ' + -Math.floor(n / f[2]) * f[1] * k + 'px'; }
    me.play = function (id, then) {
      var f = FILM[id], src = 'assets/emotes/' + id + (big ? '2x' : '') + '.webp', im = new Image(), k = scale(); now = id; clearInterval(clock);
      im.onload = function () {
        if (now !== id) return; var n = 0;
        el.style.width = f[0] * k + 'px'; el.style.height = f[1] * k + 'px'; el.style.backgroundImage = 'url(' + src + ')'; el.style.backgroundSize = f[0] * f[2] * k + 'px auto';
        if (calm) return put(id, Math.floor(f[3] / 2)), then && then();
        put(id, 0); clearInterval(clock);
        clock = setInterval(function () { if (++n >= f[3]) { if (f[4]) n = 0; else { clearInterval(clock); if (then) then(); return; } } put(id, n); }, 1000 / 12);
      };
      im.src = src;
    };
    me.still = function (id, n) { me.play(id); var im = new Image(); im.onload = function () { clearInterval(clock); put(id, n); }; im.src = 'assets/emotes/' + id + (big ? '2x' : '') + '.webp'; };
    me.stop = function () { clearInterval(clock); now = ''; };
  }

  // ------------------------------------------------------------ a stranger: E, a small list, a name, a trade
  (function () {
    var scene = $('scene'), talk = $('talk'), plate = $('plate'), told = $('told'), man = new Actor($('stranger'), function () { return innerWidth < 900 ? 1.35 : innerWidth < 1700 ? 1.6 : 1.95; }, true);
    var known = false, view = '', wait = 0, give = {}, mine = false, theirs = false, NAME = 'Hrothmund';
    var GOODS = [['gold', 'Septims', 15], ['bread', 'Bread', 2], ['dagger', 'Iron Dagger', 1], ['pelt', 'Wolf Pelt', 1]];
    function who() { return known ? NAME : 'Stranger'; }
    function later(fn, ms) { clearTimeout(wait); wait = setTimeout(fn, ms); }
    function slot(g, sel, tag) { return '<' + tag + (tag === 'button' ? ' type="button" data-g="' + g[0] + '" aria-pressed="' + !!sel + '"' : '') + ' class="good"><img src="assets/items/' + g[0] + '.webp" alt=""><span>' + g[1] + '</span><small>' + g[2] + '</small></' + tag + '>'; }
    function show(v, focus) {
      var from = view, wasKnown = plate.classList.contains('known'); view = v; talk.className = 'talk ' + v; plate.querySelector('b').textContent = who(); plate.classList.toggle('known', known);
      if (v === 'tip') talk.innerHTML = '<button type="button" class="tip" data-do="list"><kbd>E</kbd> Interact</button>';
      if (v === 'list') talk.innerHTML = '<h3>' + who() + '</h3><small>ID 645-210</small><button type="button" class="opt" data-do="ask"' + (known ? ' disabled' : '') + '><span>' + (known ? 'Acquainted' : 'Get acquainted') + '</span><kbd>1</kbd></button><button type="button" class="opt" data-do="trade"><span>Trade</span><kbd>2</kbd></button><button type="button" class="opt shut" data-do="tip"><kbd>Esc</kbd><span>Close</span></button>';
      if (v === 'wait') talk.innerHTML = '<h3>Asking</h3><p>The other player sees your request and has 20 seconds to accept or decline.</p>';
      if (v === 'met') talk.innerHTML = '<h3>You have been introduced</h3><p>This is ' + NAME + '. The next time you meet, you will know.</p><button type="button" class="opt" data-do="trade"><span>Trade</span><kbd>2</kbd></button><button type="button" class="opt shut" data-do="again"><span>Meet as strangers again</span></button>';
      if (v === 'trade') {
        var both = mine && theirs, any = Object.keys(give).length;
        talk.innerHTML = '<h3>Trade with ' + (known ? NAME : 'a stranger') + '</h3><div class="side"><h4>You give <em>' + (mine ? 'Locked' : 'Open') + '</em></h4><div class="goods">' + GOODS.map(function (g) { return slot(g, give[g[0]], 'button'); }).join('') + '</div></div><div class="side"><h4>You receive <em>' + (theirs ? 'Locked' : 'Open') + '</em></h4><div class="goods">' + slot(['salmon', 'Salmon Meat', 3], 0, 'div') + slot(['mead', 'Nord Mead', 1], 0, 'div') + '</div></div>' +
          '<button type="button" class="enter" data-do="' + (both ? 'accept' : 'lock') + '"' + (mine && !theirs || !any ? ' disabled' : '') + '>' + (both ? 'Accept' : mine ? 'Waiting for them' : 'Lock offer') + '</button><button type="button" class="opt shut" data-do="tip"><kbd>Esc</kbd><span>Close</span></button>';
      }
      if (v === 'done') talk.innerHTML = '<h3>Trade complete</h3><div class="goods">' + slot(['salmon', 'Salmon Meat', 3], 0, 'div') + slot(['mead', 'Nord Mead', 1], 0, 'div') + '</div><p>Both sides changed hands at the same moment.</p><button type="button" class="opt shut" data-do="tip"><span>Close</span></button>';
      dispatchEvent(new CustomEvent('ah:talk', { detail: { view: v, from: from, named: known && !wasKnown ? NAME : '' } }));
      if (focus) { var b = talk.querySelector('button:not(:disabled)'); if (b) b.focus({ preventScroll: true }); }
    }
    function tell(t) { told.textContent = t; }
    function act(a, key) {
      clearTimeout(wait);
      if (a === 'tip') { mine = theirs = false; give = {}; tell(known ? 'You know ' + NAME + ' now.' : 'Someone is standing in the street.'); return show('tip', key); }
      if (a === 'list') { tell('A small list opens beside them.'); return show('list', key); }
      if (a === 'ask') { show('wait'); tell('You ask for a name.'); return later(function () { known = true; man.play('IdleGive', rest); show('met', key); tell('Now ' + NAME + ' knows your name too.'); }, calm ? 500 : 1700); }
      if (a === 'again') { known = false; man.play('IdleWave', rest); return act('tip', key); }
      if (a === 'trade') { mine = theirs = false; give = {}; tell('Pick what you give, then lock your offer.'); return show('trade', key); }
      if (a === 'lock') { mine = true; show('trade', key); tell('Your side is locked. They look it over.'); return later(function () { theirs = true; show('trade', key); tell('Both sides are locked. Change anything now and both open again.'); }, calm ? 500 : 1300); }
      if (a === 'accept') { man.play('IdleGive', rest); show('done', key); tell('Nobody could take the goods and run.'); }
    }
    function rest() { man.still('IdleWave', 0); }
    talk.addEventListener('click', function (e) {
      var b = e.target.closest('button'), key = e.detail === 0; if (!b || b.disabled) return;
      if (b.dataset.do) return act(b.dataset.do, key);
      var g = b.dataset.g, was = mine; clearTimeout(wait); if (give[g]) delete give[g]; else give[g] = 1; mine = theirs = false; show('trade'); tell(was ? 'You changed your offer, so both locks opened.' : 'Pick what you give, then lock your offer.');
      if (key) talk.querySelector('[data-g=' + g + ']').focus({ preventScroll: true });
    });
    var here = false; new IntersectionObserver(function (e) { here = e[0].isIntersecting; }, { threshold: .45 }).observe($('meet'));
    addEventListener('keydown', function (e) {
      if (!here || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return; var k = e.key.toLowerCase();
      if (k === 'e' && view === 'tip') act('list'); else if (k === 'e' && view === 'list' || k === 'escape' && view !== 'tip' && view !== 'wait') act('tip');
      else if (view === 'list' && k === '1' && !known) act('ask'); else if ((view === 'list' || view === 'met') && k === '2') act('trade');
    });
    act('tip'); near($('meet'), function () { rest(); var once = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { once.disconnect(); man.play('IdleWave', rest); } }, { threshold: .7 }); once.observe($('stranger')); });
  })();

  // ------------------------------------------------------------ the wheel of gestures
  (function () {
    var W = [['Wave', 'IdleWave'], ['Bow', 'IdleSilentBow'], ['Applaud', 'IdleApplaud2'], ['Laugh', 'IdleLaugh'], ['Point far', 'IdlePointFar_01'], ['Sit down', 'IdleSitCrossLeggedEnter'], ['Arms crossed', 'OffsetArmsCrossedStart'], ['Pray', 'IdlePray'], ['Play the lute', 'IdleLuteStart'], ['Dance', 'IdleCiceroDance1'], ['Warm hands', 'IdleWarmHandsStanding'], ['Salute', 'IdleSalute']];
    var wheel = $('wheel'), you = new Actor($('doer'), function () { return Math.min(1.45, wheel.clientWidth / 440); }), cur = -1, R = 292, r = 158;
    function pt(a, d) { return (Math.cos(a) * d).toFixed(1) + ' ' + (Math.sin(a) * d).toFixed(1); }
    wheel.innerHTML = W.map(function (w, i) {
      var s = Math.PI / 6, m = i * s - Math.PI / 2, a = m - s / 2 + .012, b = m + s / 2 - .012, x = Math.cos(m) * 226, y = Math.sin(m) * 226, words = w[0].split(' '); if (words.length === 3) words = [words[0], words[1] + ' ' + words[2]];
      return '<g class="slice" data-i="' + i + '" tabindex="0" role="button" aria-label="' + w[0] + '"><path d="M' + pt(a, r) + 'L' + pt(a, R) + 'A' + R + ' ' + R + ' 0 0 1 ' + pt(b, R) + 'L' + pt(b, r) + 'A' + r + ' ' + r + ' 0 0 0 ' + pt(a, r) + 'Z"/><text text-anchor="middle" x="' + x.toFixed(1) + '" y="' + (y + 6 - (words.length - 1) * 11).toFixed(1) + '">' + words.map(function (t, j) { return '<tspan x="' + x.toFixed(1) + '" dy="' + (j ? 22 : 0) + '">' + t + '</tspan>'; }).join('') + '</text></g>';
    }).join('');
    function pick(i, again) { if (i === cur && !again) return; cur = i; [].forEach.call(wheel.children, function (g, j) { g.classList.toggle('on', j === i); }); $('deed').textContent = W[i][0]; you.play(W[i][1]); }
    function of(e) { var g = e.target.closest('.slice'); return g ? +g.dataset.i : -1; }
    wheel.addEventListener('pointerover', function (e) { var i = of(e); if (i >= 0 && e.pointerType === 'mouse') pick(i); });
    wheel.addEventListener('click', function (e) { var i = of(e); if (i >= 0) pick(i, true); });
    wheel.addEventListener('focusin', function (e) { var i = of(e); if (i >= 0 && e.target.matches(':focus-visible')) pick(i); });
    wheel.addEventListener('keydown', function (e) { var i = of(e); if (i < 0) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(i, true); } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); wheel.children[(i + (e.key === 'ArrowRight' ? 1 : 11)) % 12].focus(); } });
    near($('emotes'), function () { pick(9); }, '-120px');
  })();

  // ------------------------------------------------------------ the stable: 36 pictures round each horse, the cloth is its own sheet on top
  (function () {
    var HORSES = [
      ['farm_horse', 'Farm Horse', 1000, 'A patient worker from the farms of Whiterun Hold. Slow to hurry, but it carries a full load without complaint.', 250, 200, -10, 200, 'nor'],
      ['riding_horse', 'Riding Horse', 1500, 'An even-tempered horse for the open road. A sensible first companion for any traveller.', 300, 250, 0, 150, 'nor'],
      ['mountain_horse', 'Mountain Horse', 2500, 'Bred on the steep paths of the Reach. Sure-footed, tireless, and used to thin air and snow.', 350, 300, 5, 180, 'nor'],
      ['imperial_horse', 'Imperial Horse', 4000, "A courser from the Colovian highlands, trained for the Legion's messengers.", 400, 350, 10, 160, 'bay'],
      ['war_horse', 'War Horse', 6000, 'Heavy, fearless and hard to bring down. It stands its ground when steel is drawn.', 600, 400, 5, 250, 'imp'],
      ['black_stallion', 'Black Stallion', 8000, 'A powerful stallion valued for its speed and endurance. Few horses in Skyrim can keep pace with it.', 450, 500, 20, 150, 'imp']
    ], HOLDS = [['whiterun', 'Whiterun', 'whiterun'], ['haafingar', 'Haafingar', 'solitude'], ['eastmarch', 'Eastmarch', 'windhelm'], ['rift', 'The Rift', 'riften'], ['reach', 'The Reach', 'markarth'], ['falkreath', 'Falkreath', 'falkreath'], ['hjaalmarch', 'Hjaalmarch', 'morthal'], ['pale', 'The Pale', 'dawnstar'], ['winterhold', 'Winterhold', 'winterhold']];
    // where the cloth's pictures sit on the horse's, measured by the packing script: left, top, right, bottom in the 720 x 560 originals
    var BOX = [17, 43, 698, 550], CLOTH = { nor: [115, 140, 605, 346], bay: [115, 138, 605, 347], imp: [115, 138, 605, 347] };
    var tt = $('turntable'), hEl = $('horse'), cEl = $('cloth'), pos = 5, h = 5, c = '', job = 0, spin = 0;
    function face() { var n = ((Math.round(pos) % 36) + 36) % 36, p = n % 6 * 20 + '% ' + Math.floor(n / 6) * 20 + '%'; hEl.style.backgroundPosition = cEl.style.backgroundPosition = p; tt.setAttribute('aria-valuenow', n); }
    function dress() {
      var id = ++job, set = HORSES[h][8], b = CLOTH[set], w = BOX[2] - BOX[0], t = BOX[3] - BOX[1], hs = 'assets/stable/' + HORSES[h][0] + '.webp', cs = c ? 'assets/stable/' + set + '-' + c + '.webp' : '';
      tt.classList.add('busy');
      Promise.all([hs, cs].map(function (s) { return s ? new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = ok; i.src = s; }) : 0; })).then(function () {
        if (id !== job) return; tt.classList.remove('busy'); hEl.style.backgroundImage = 'url(' + hs + ')'; cEl.style.backgroundImage = cs ? 'url(' + cs + ')' : 'none';
        cEl.style.left = (b[0] - BOX[0]) / w * 100 + '%'; cEl.style.top = (b[1] - BOX[1]) / t * 100 + '%'; cEl.style.width = (b[2] - b[0]) / w * 100 + '%'; cEl.style.height = (b[3] - b[1]) / t * 100 + '%'; face();
      });
    }
    function say() {
      var o = HORSES[h]; [].forEach.call($('horses').children, function (b, i) { b.setAttribute('aria-pressed', i === h); }); [].forEach.call($('cloths').children, function (b) { b.setAttribute('aria-pressed', b.dataset.c === c); });
      $('about').innerHTML = '<p>' + o[3] + '</p><dl><div><dt>Health</dt><dd>' + o[4] + '</dd></div><div><dt>Stamina</dt><dd>' + o[5] + '</dd></div><div><dt>Speed</dt><dd>' + (o[6] ? (o[6] > 0 ? '+' : '\u2212') + Math.abs(o[6]) + '%' : 'Normal') + '</dd></div><div><dt>Carries</dt><dd>' + o[7] + '</dd></div></dl>';
    }
    $('horses').innerHTML = HORSES.map(function (o, i) { return '<button type="button" data-i="' + i + '"><span>' + o[1] + '</span><small>' + o[2].toLocaleString('en-US') + ' septims</small></button>'; }).join('');
    $('cloths').innerHTML = '<button type="button" data-c="" title="No cloth" aria-label="No cloth"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' + HOLDS.map(function (o) { return '<button type="button" data-c="' + o[0] + '" title="' + o[1] + '" aria-label="Cloth of ' + o[1] + '"><img loading="lazy" src="assets/holds/' + o[2] + '.png" alt=""></button>'; }).join('');
    $('horses').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b && h !== +b.dataset.i) { var old = HORSES[h]; h = +b.dataset.i; say(); dress(); dispatchEvent(new CustomEvent('ah:horse', { detail: old.slice(4, 8) })); } });
    $('cloths').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { c = b.dataset.c; say(); dress(); } });
    var last = null, v = 0;
    function glide() { pos += v; v *= .93; face(); if (Math.abs(v) > .03) spin = requestAnimationFrame(glide); }
    tt.addEventListener('pointerdown', function (e) { if (e.button) return; last = e.clientX; v = 0; cancelAnimationFrame(spin); tt.setPointerCapture(e.pointerId); tt.classList.add('drag'); });
    tt.addEventListener('pointermove', function (e) { if (last === null) return; var d = (e.clientX - last) / tt.clientWidth * -26; last = e.clientX; v = d; pos += d; face(); });
    ['pointerup', 'pointercancel'].forEach(function (n) { tt.addEventListener(n, function () { if (last === null) return; last = null; tt.classList.remove('drag'); if (!calm) glide(); }); });
    tt.addEventListener('keydown', function (e) { var d = { ArrowLeft: 1, ArrowRight: -1 }[e.key]; if (d) { e.preventDefault(); cancelAnimationFrame(spin); pos += d; face(); } });
    say(); near($('stable'), dress);
    window.AshenStable = { frame: function () { return pos; }, held: function () { return last !== null; }, set: function (p) { cancelAnimationFrame(spin); pos = p; face(); } };
  })();
})();
