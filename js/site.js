// Ashen Hearth website. No build step: edit this file, css/site.css and index.html directly.
(function () {
  'use strict';
  // Put the Discord invite here and the "Join the Discord" button appears by itself.
  var DISCORD_INVITE = '';

  var doc = document.documentElement, $ = function (id) { return document.getElementById(id); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tellMotion(what, x) { dispatchEvent(new CustomEvent('ah:' + what, { detail: x })); } // js/motion.js listens; without it everything still works

  // ------------------------------------------------------------ the entrance
  var veil = $('veil'), E = window.AshenEntrance, entered = false, run = 0;
  function lit() { doc.classList.add('lit'); }
  function done() { entered = true; lit(); veil.classList.remove('on'); veil.classList.add('off'); doc.classList.remove('entering'); }
  function shatter() {
    var s = $('veil-seal').getBoundingClientRect(), n = $('veil-name'), r = n.getBoundingClientRect(), fs = parseFloat(getComputedStyle(n).fontSize), ok = false;
    if (E) ok = E.shatter({ seal: { h: s.height, top: s.top, cx: s.left + s.width / 2 }, name: { fs: fs, base: r.top + r.height * .78 } }, lit, done);
    if (!ok) return done();
    requestAnimationFrame(function () { veil.classList.remove('on'); veil.classList.add('off'); });
  }
  function enter(least) {
    var me = ++run, t0 = performance.now(), go = false;
    entered = false;
    function start() { if (go || entered || me !== run) return; go = true; setTimeout(function () { if (!entered && me === run) shatter(); }, Math.max(0, least - (performance.now() - t0))); }
    var imgs = [new Promise(function (res) { var i = new Image(); i.onload = i.onerror = res; i.src = 'assets/art/hero.webp'; })];
    var fonts = document.fonts ? ['500 40px Cinzel', '40px Marcellus', '20px "Alegreya Sans"'].map(function (f) { return document.fonts.load(f); }) : [];
    Promise.all(imgs.concat(fonts)).then(start, start);
    setTimeout(start, 7000); // a very slow connection still gets in
  }
  function skip() { if (E && E.playing()) E.skip(); done(); }
  $('skip').addEventListener('click', skip);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !entered) skip(); });
  if (calm || (location.hash && location.hash !== '#hero')) done(); // a link to a section goes straight there
  else { scrollTo(0, 0); enter(2600); }
  $('again').addEventListener('click', function () {
    if (calm) return scrollTo(0, 0);
    doc.classList.remove('lit'); doc.classList.add('entering'); doc.style.scrollBehavior = 'auto'; scrollTo(0, 0); doc.style.scrollBehavior = '';
    veil.classList.remove('off'); veil.classList.add('on');
    var c = veil.querySelector('.card'); c.replaceWith(c.cloneNode(true)); // the card rises in again
    $('skip').focus({ preventScroll: true });
    enter(2600);
  });

  // ------------------------------------------------------------ the top bar
  var top = $('top'), burger = $('burger');
  burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', top.classList.toggle('open')); });
  $('nav').addEventListener('click', function () { top.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });

  // ------------------------------------------------------------ the first sight: the painting is dark, and the pointer carries a light through it
  var hero = $('hero'), paint = $('paint'), mx = .62, my = .42, cx = .62, cy = .42, ticking = false, moved = 0;
  function heroFrame() {
    ticking = false;
    var y = scrollY, h = hero.offsetHeight;
    top.classList.toggle('solid', y > h * .55);
    if (y > h) return;
    cx += (mx - cx) * .1; cy += (my - cy) * .1;
    paint.style.setProperty('--x', (cx * 100).toFixed(2) + '%'); paint.style.setProperty('--y', (cy * 100).toFixed(2) + '%');
    paint.style.transform = 'translate3d(' + ((.5 - cx) * 26).toFixed(2) + 'px,' + ((.5 - cy) * 14 + y * .32).toFixed(2) + 'px,0)';
    if (Math.abs(mx - cx) + Math.abs(my - cy) > .0008) ask();
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(heroFrame); } }
  if (!calm) {
    addEventListener('scroll', ask, { passive: true });
    hero.addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth; my = Math.max(0, Math.min(1, e.clientY / hero.offsetHeight)); moved = performance.now(); ask(); });
  } else addEventListener('scroll', function () { top.classList.toggle('solid', scrollY > hero.offsetHeight * .55); }, { passive: true });
  heroFrame();

  // a few embers over the plain; the canvas sleeps when the valley is off screen
  (function () {
    if (calm) return;
    var cv = $('embers'), x = cv.getContext('2d'), P = [], W, H, on = false, last = 0;
    function size() { W = cv.width = hero.offsetWidth; H = cv.height = hero.offsetHeight; }
    function born(p, any) { p.x = Math.random() * W; p.y = any ? H * (.35 + Math.random() * .65) : H + 10; p.v = 9 + Math.random() * 26; p.r = .7 + Math.random() * 1.5; p.f = Math.random() * 6.3; return p; }
    size(); addEventListener('resize', size);
    for (var i = 0; i < 46; i++) P.push(born({}, true));
    function frame(t) {
      if (!on) return; requestAnimationFrame(frame);
      var dt = Math.min(.05, (t - last) / 1000); last = t; x.clearRect(0, 0, W, H);
      if (!doc.classList.contains('lit')) return;
      P.forEach(function (p) {
        p.y -= p.v * dt; if (p.y < H * .3) born(p);
        var a = Math.min(1, (p.y - H * .3) / (H * .3)) * (.45 + .35 * Math.sin(t / 420 + p.f));
        x.globalAlpha = Math.max(0, a); x.fillStyle = '#ffb765'; x.beginPath(); x.arc(p.x + Math.sin(t / 1500 + p.f) * 14, p.y, p.r, 0, 6.3); x.fill();
      });
    }
    new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(frame); } else if (!v) on = false; }).observe(hero);
  })();

  // crossfading paintings, one on top of the other
  function stack(el, names, first) {
    el.innerHTML = names.map(function (n) { return '<i data-src="' + n + '"></i>'; }).join('');
    function load(i) { var c = el.children[i]; if (c && c.dataset.src) { c.style.backgroundImage = 'url(assets/art/' + c.dataset.src + '.webp)'; delete c.dataset.src; } }
    function show(i) { load(i); [].forEach.call(el.children, function (c, j) { c.classList.toggle('on', j === i); }); setTimeout(function () { load(i + 1); if (i) load(i - 1); }, 500); }
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); show(el.now === undefined ? first : el.now); } }, { rootMargin: '600px' }); io.observe(el);
    return function (i) { el.now = i; show(i); };
  }

  // ------------------------------------------------------------ lives: a painting, a sentence, and a real plan of 18 memory
  var LIVES = [
    ['warrior', 'Soldier', 'You hold the line when everyone else steps back. A shield, one good sword, and people who sleep better because you are awake.', { 'One-Handed': 5, 'Heavy Armor': 4, Shield: 3, Block: 2 }],
    ['mage', 'Mage', 'Years of study for a few seconds of fire. Villagers are polite to you, and they stand a little further away.', { Spellcasting: 5, Destruction: 4, Enchanting: 3, Alchemy: 2 }],
    ['thief', 'Thief', 'Doors are a matter of patience. You know which guard is lazy, which dog is not, and who will buy a ring without asking.', { Thievery: 5, Agility: 4, 'Light Armor': 3, 'One-Handed': 2 }],
    ['smith', 'Smith', 'Every soldier, hunter and thief in the hold needs you sooner or later. You hear all the news and your fire never goes out.', { Smithing: 5, Mining: 4, Leatherworking: 3, Woodworking: 2 }],
    ['hunter', 'Hunter', 'Days alone with the wind in your face, then a night in the tavern with meat to sell and stories to trade.', { Archery: 5, Hunting: 4, Leatherworking: 3, Agility: 2 }],
    ['healer', 'Healer', 'You learn herbs, prayers and how to keep your hands steady. When someone falls, you have three minutes to reach them. Both sides of every quarrel know the way to your door.', { Restoration: 5, Spellcasting: 4, Alchemy: 3, Herbalism: 2 }],
    ['bard', 'Bard', 'You carry songs, gossip and the occasional secret from town to town. You eat for free wherever they remember your name.', { Musicianship: 5, Cooking: 4, Agility: 3, Herbalism: 2 }]
  ], lives = $('lives'), life = 0, lifeArt = stack($('stack'), LIVES.map(function (l) { return 'path-' + l[0]; }), 0);
  $('lifetabs').innerHTML = LIVES.map(function (l, i) { return '<button type="button" data-i="' + i + '"><img loading="lazy" src="assets/art/path-' + l[0] + '.webp" alt=""><span>' + l[1] + '</span></button>'; }).join('');
  function live(i, quiet) {
    life = (i + LIVES.length) % LIVES.length; var l = LIVES[life]; if (!quiet) lifeArt(life);
    [].forEach.call($('lifetabs').children, function (b, j) { b.setAttribute('aria-pressed', j === life); });
    if (!quiet) { var t = $('lifetabs'), b = t.children[life]; t.scrollTo({ left: b.offsetLeft - (t.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' }); }
    $('lifetext').innerHTML = '<h3>' + l[1] + '</h3><p>' + l[2] + '</p><ul class="kit">' + Object.keys(l[3]).map(function (s) { return '<li><span>' + s + '</span><em>' + TIERS[l[3][s]][0] + '</em><b>' + TIERS[l[3][s]][1] + '</b></li>'; }).join('') + '<li class="sum"><span>Memory spent</span><em></em><b>18</b></li></ul><button type="button" class="enter" id="take">Start my plan from this</button>'; if (!quiet) tellMotion('life');
  }
  $('lifetabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) live(+b.dataset.i); });
  lives.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); live(life + (e.key === 'ArrowRight' ? 1 : -1)); } });
  (function () { var x0 = null; lives.addEventListener('touchstart', function (e) { x0 = e.target.closest('.tabs7') ? null : e.touches[0].clientX; }, { passive: true }); lives.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 60) live(life + (d < 0 ? 1 : -1)); }); })();
  lives.addEventListener('click', function (e) {
    if (e.target.id !== 'take') return;
    plan = {}; Object.keys(LIVES[life][3]).forEach(function (s) { plan[s] = LIVES[life][3][s]; }); keep();
    var f = Object.keys(plan)[0]; GROUPS.forEach(function (g, i) { if (g.s.indexOf(f) >= 0) group = i; }); shelf(); $('skills').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });

  // ------------------------------------------------------------ the ten peoples
  var FOLK = [
    ['nord', 'Nord', 'Children of the snow. This is their home, and they will tell you so.', 42], ['imperial', 'Imperial', 'Traders, soldiers and diplomats from the heart of the Empire.', 43],
    ['breton', 'Breton', 'Quick minds from High Rock, with magic in the blood.', 47], ['redguard', 'Redguard', 'Sword-hands of the Hammerfell desert, beholden to nobody.', 46],
    ['altmer', 'High Elf', 'Proud, long-lived and gifted. Many in Skyrim mistrust them.', 48], ['bosmer', 'Wood Elf', 'Hunters from Valenwood who rarely miss.', 58],
    ['dunmer', 'Dark Elf', 'Exiles from Morrowind, still carrying the ash with them.', 42], ['orsimer', 'Orc', 'Raised by stronghold law, and the best smiths you will meet.', 48],
    ['khajiit', 'Khajiit', 'Caravan cats, seldom let inside the walls and always near them.', 38], ['argonian', 'Argonian', 'A long way from Black Marsh, on the cold docks of Windhelm.', 52]
  ], row = $('row');
  row.innerHTML = FOLK.map(function (f) { return '<article class="folk"><img loading="lazy" src="assets/art/folk-' + f[0] + '.webp" alt="" style="--p:' + f[3] + '%"><div><h3>' + f[1] + '</h3><p>' + f[2] + '</p></div></article>'; }).join('');
  function open(el) { [].forEach.call(row.children, function (c) { c.classList.toggle('open', c === el); }); }
  open(row.children[0]);
  row.addEventListener('pointerover', function (e) { var a = e.target.closest('.folk'); if (a && e.pointerType === 'mouse') open(a); });
  row.addEventListener('click', function (e) { var a = e.target.closest('.folk'); if (a) open(a); });
  row.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; e.preventDefault();
    var c = [].slice.call(row.children), i = c.indexOf(row.querySelector('.open')) + (e.key === 'ArrowRight' ? 1 : -1); i = Math.max(0, Math.min(c.length - 1, i)); open(c[i]);
    row.scrollTo({ left: c[i].offsetLeft - (row.clientWidth - c[i].clientWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
  });

  // ------------------------------------------------------------ voice: metres, drawn to scale (85 m = 285). You can be dragged.
  var WHO = [['Your friend', 15, -90], ['A stranger', 19, 173], ['The guard', 26, 70], ['A merchant', 46, 205], ['A hunter', 63, -28], ['Someone on the road', 74, 98]], K = 285 / 85, reach = $('reach'), me = { x: 0, y: 0 }, loud = 30, SAY = { 7: 'whisper', 30: 'voice', 85: 'shout' };
  WHO = WHO.map(function (w) { var a = w[2] * Math.PI / 180; return { n: w[0], x: Math.cos(a) * w[1], y: Math.sin(a) * w[1] }; });
  reach.innerHTML = '<defs><radialGradient id="wave"><stop offset="0" stop-color="#f3dc94" stop-opacity=".42"/><stop offset="1" stop-color="#d9b26a" stop-opacity=".08"/></radialGradient></defs><g id="me"><circle class="wave" id="wv" r="100"/><circle class="ring" id="ring" r="0"/></g>' +
    WHO.map(function (w) { return '<g class="who" text-anchor="middle" transform="translate(' + (w.x * K).toFixed(1) + ' ' + (w.y * K).toFixed(1) + ')"><circle r="7"/><text y="-15">' + w.n + '</text><text class="m" y="24"></text></g>'; }).join('') + '<g class="you" id="you" tabindex="0" role="slider" aria-label="You. Drag, or use the arrow keys, to move." aria-valuetext=""><circle r="26" class="grip"/><circle r="11"/><text y="38">You</text></g>';
  function listen() {
    var on = [], g = reach.querySelectorAll('.who');
    WHO.forEach(function (w, i) { var d = Math.hypot(w.x - me.x, w.y - me.y), h = d <= loud; g[i].classList.toggle('hears', h); g[i].querySelector('.m').textContent = Math.round(d) + ' m'; if (h) on.push(w.n); });
    ['me', 'you'].forEach(function (i) { $(i).setAttribute('transform', 'translate(' + (me.x * K).toFixed(1) + ' ' + (me.y * K).toFixed(1) + ')'); });
    var names = on.map(function (n, i) { return i ? n.replace(/^(Your|A|The|Someone)/, function (m) { return m.toLowerCase(); }) : n; }), t = !on.length ? 'Nobody hears you.' : on.length === WHO.length ? 'Everyone hears you.' : names.length === 1 ? names[0] + ' hears you.' : names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] + ' hear you.';
    $('heard').textContent = 'Your ' + SAY[loud] + ' carries about ' + loud + ' metres. ' + t; $('you').setAttribute('aria-valuetext', t);
  }
  function speak(m) {
    loud = m; [].forEach.call($('modes').children, function (b) { b.setAttribute('aria-pressed', +b.dataset.m === m); });
    $('wv').style.r = m * K + 'px'; $('wv').setAttribute('r', m * K);
    tellMotion('speak', m * K);
    if (!calm && $('ring').animate) $('ring').animate([{ r: '10px', opacity: .9 }, { r: m * K + 'px', opacity: 0 }], { duration: 900, easing: 'cubic-bezier(.2,.7,.3,1)' });
    listen();
  }
  function walkTo(x, y) { var d = Math.hypot(x, y), m = 80; if (d > m) { x *= m / d; y *= m / d; } me.x = x; me.y = y; listen(); }
  $('modes').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) speak(+b.dataset.m); });
  (function () {
    var hold = false;
    function at(e) { var m = reach.getScreenCTM().inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); walkTo(p.x / K, p.y / K); }
    $('you').addEventListener('pointerdown', function (e) { hold = true; $('you').setPointerCapture(e.pointerId); reach.classList.add('drag'); });
    $('you').addEventListener('pointermove', function (e) { if (hold) at(e); });
    ['pointerup', 'pointercancel'].forEach(function (n) { $('you').addEventListener(n, function () { hold = false; reach.classList.remove('drag'); }); });
    $('you').addEventListener('keydown', function (e) { var d = { ArrowLeft: [-4, 0], ArrowRight: [4, 0], ArrowUp: [0, -4], ArrowDown: [0, 4] }[e.key]; if (d) { e.preventDefault(); walkTo(me.x + d[0], me.y + d[1]); } });
    var near = false; new IntersectionObserver(function (e) { near = e[0].isIntersecting; }, { threshold: .3 }).observe($('voice'));
    addEventListener('keydown', function (e) { if (near && (e.key === 'b' || e.key === 'B') && !e.ctrlKey && !e.metaKey && !e.altKey) speak(loud === 7 ? 30 : loud === 30 ? 85 : 7); });
  })();
  speak(30);

  // ------------------------------------------------------------ skills: names and prices from SKYMP/Skills (skills-data.json, config.json)
  var TIERS = [['', 0, 0], ['Novice', 1, 19], ['Apprentice', 2, 39], ['Adept', 3, 59], ['Expert', 5, 79], ['Master', 8, 99]], MEMORY = 18;
  // [group, its painting, [skill, what makes it grow]]. The order is the order of the pictures in assets/art/skills.webp (6 in a row).
  var GROUPS = [
    ['Gathering', 0, [['Mining', 'Ore and gems you dig out of a vein.'], ['Fishing', 'Every fish you catch.'], ['Hunting', 'Pelts, meat and trophies from animals you bring down.'], ['Herbalism', 'Every plant, flower and mushroom you pick.'], ['Woodworking', 'Firewood you split and things you build at the bench.'], ['Farming', 'Crops you harvest and hives you empty.'], ['Animal Taming', 'Nothing to tame yet, so it does not grow for now.']]],
    ['Crafting and trades', 1, [['Smithing', 'Ingots, weapons, armor and jewelry you make or improve.'], ['Leatherworking', 'Leather and strips from the tanning rack.'], ['Tailoring', 'Every piece of clothing you make.'], ['Cooking', 'Meals you cook and drinks you brew.']]],
    ['Combat styles', 6, [['One-Handed', 'Blows with a dagger, mace, sword or war axe.'], ['Two-Handed', 'Blows with a greatsword, battleaxe or warhammer.'], ['Dual Wield', 'Blows with a weapon in each hand.'], ['Archery', 'Every arrow or bolt that hits.'], ['Unarmed', 'Blows with your bare fists.']]],
    ['Armor', 3, [['Light Armor', 'Blows you take in light armor.'], ['Heavy Armor', 'Blows you take in heavy armor.'], ['Block', 'Every blow you block, with anything.'], ['Shield', 'Blows you block with a shield.']]],
    ['Movement and stealth', 5, [['Thievery', 'Locks and pockets you pick. Hard locks teach more.'], ['Agility', 'Sneaking, running and every jump.']]],
    ['Magic', 4, [['Spellcasting', 'Every spell you cast, of any school.'], ['Alchemy', 'Potions and poisons you mix.'], ['Conjuration', 'Conjuration spells you cast.'], ['Enchanting', 'Items you enchant or break down.'], ['Alteration', 'Alteration spells you cast.'], ['Destruction', 'Destruction spells you cast.'], ['Illusion', 'Illusion spells you cast.'], ['Restoration', 'Restoration spells you cast.']]],
    ['Performance', 7, [['Musicianship', 'No instruments to train on yet, so it does not grow for now.']]],
    ['Supernatural', 8, [['Vampirism', 'Time spent as a vampire lord.'], ['Lycanthropy', 'Time spent in beast form.']]]
  ], INFO = {}, nth = 0;
  GROUPS = GROUPS.map(function (g) { return { n: g[0], art: g[1], s: g[2].map(function (s) { INFO[s[0]] = { grows: s[1], x: nth % 6 * 20, y: Math.floor(nth / 6) * 20 }; nth++; return s[0]; }) }; });
  var plan = {}, group = 1;
  try { plan = JSON.parse(localStorage.getItem('ah-plan')) || {}; } catch (e) { }
  function known(s) { return GROUPS.some(function (g) { return g.s.indexOf(s) >= 0; }); }
  Object.keys(plan).forEach(function (s) { if (!known(s) || !TIERS[plan[s]] || !plan[s]) delete plan[s]; });
  function spent() { return Object.keys(plan).reduce(function (n, s) { return n + TIERS[plan[s]][1]; }, 0); }
  if (spent() > MEMORY) plan = {};
  $('tabs').innerHTML = GROUPS.map(function (g, i) { return '<button type="button" role="tab" data-g="' + i + '" aria-controls="shelf">' + g.n + '</button>'; }).join('');
  function keep() { try { localStorage.setItem('ah-plan', JSON.stringify(plan)); } catch (err) { } }
  var skillArt = stack($('skillart'), GROUPS.map(function (g, i) { return 'sk-' + g.art; }), group), shown = group;
  function shelf() {
    var was = +$('left').textContent;
    if (shown !== group) { shown = group; skillArt(group); }
    var left = MEMORY - spent();
    [].forEach.call($('tabs').children, function (b, i) { b.setAttribute('aria-selected', i === group); });
    var tb = $('tabs'), now = tb.children[group]; if (tb.scrollWidth > tb.clientWidth) tb.scrollTo({ left: now.offsetLeft - tb.offsetLeft - (tb.clientWidth - now.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    $('shelf').innerHTML = GROUPS[group].s.map(function (s) {
      var t = plan[s] || 0, up = t < 5 && TIERS[t + 1][1] - TIERS[t][1] <= left;
      return '<div class="sk' + (t ? ' has' : '') + '"><i style="background-position:' + INFO[s].x + '% ' + INFO[s].y + '%"></i><span>' + s + '</span><small>' + INFO[s].grows + '</small><em>' + (t ? TIERS[t][0] : 'Not learned') + '</em><button type="button" data-s="' + s + '" data-d="-1" aria-label="Lower ' + s + '"' + (t ? '' : ' disabled') + '>\u2212</button><b aria-label="cost">' + TIERS[t][1] + '</b><button type="button" data-s="' + s + '" data-d="1" aria-label="Raise ' + s + '"' + (up ? '' : ' disabled') + '>+</button></div>';
    }).join('');
    $('left').textContent = left; if (left !== was) tellMotion('memory', { from: was, to: left });
    $('pips').innerHTML = Array.apply(null, Array(MEMORY)).map(function (_, i) { return '<i' + (i < left ? ' class="on"' : '') + '></i>'; }).join('');
    var names = Object.keys(plan).sort(function (a, b) { return plan[b] - plan[a] || a.localeCompare(b); });
    $('picks').innerHTML = names.map(function (s) { return '<li><span>' + s + '</span><span>' + TIERS[plan[s]][0] + ', to ' + TIERS[plan[s]][2] + '</span></li>'; }).join('');
    var magic = ['Conjuration', 'Alteration', 'Destruction', 'Illusion', 'Restoration'].filter(function (s) { return plan[s]; });
    $('note').textContent = !names.length ? 'Raise a skill to start your plan.' : magic.length && !plan.Spellcasting ? magic[0] + ' works best with Spellcasting beside it.' : left ? 'You still have memory to spend.' : 'All your memory is spent. This is who you are.';
  }
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { group = +b.dataset.g; shelf(); tellMotion('shelf'); } });
  $('shelf').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var s = b.dataset.s, d = +b.dataset.d, t = (plan[s] || 0) + d; if (t) plan[s] = t; else delete plan[s];
    keep(); shelf();
    var again = $('shelf').querySelector('[data-s="' + s + '"][data-d="' + d + '"]'); if (again && again.disabled) again = $('shelf').querySelector('[data-s="' + s + '"][data-d="' + -d + '"]'); if (again) again.focus();
  });
  $('reset').addEventListener('click', function () { plan = {}; try { localStorage.removeItem('ah-plan'); } catch (e) { } shelf(); });
  shelf();
  live(0, true);

  // ------------------------------------------------------------ the first evening: a strip to drag
  (function () {
    var f = $('film'), idx = 0, x0 = 0, s0 = 0, hold = false, far = 0;
    function step(d) { var c = f.children, w = c[1].offsetLeft - c[0].offsetLeft; idx = Math.max(0, Math.min(c.length - 1, idx + d)); f.scrollTo({ left: idx * w, behavior: calm ? 'auto' : 'smooth' }); }
    function ends() { clearTimeout(ends.t); ends.t = setTimeout(function () { var c = f.children; idx = Math.round(f.scrollLeft / (c[1].offsetLeft - c[0].offsetLeft)); }, 200); $('prev').disabled = f.scrollLeft < 8; $('next').disabled = f.scrollLeft > f.scrollWidth - f.clientWidth - 8; }
    $('prev').addEventListener('click', function () { step(-1); }); $('next').addEventListener('click', function () { step(1); });
    f.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button) return; hold = true; x0 = e.clientX; s0 = f.scrollLeft; far = 0; });
    addEventListener('pointermove', function (e) { if (!hold) return; far = e.clientX - x0; if (Math.abs(far) > 4) f.classList.add('drag'); f.scrollLeft = s0 - far; });
    addEventListener('pointerup', function () { if (!hold) return; hold = false; f.classList.remove('drag'); if (Math.abs(far) > 50) { f.scrollLeft = s0; step(far < 0 ? 1 : -1); } });
    f.addEventListener('dragstart', function (e) { e.preventDefault(); }); f.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); addEventListener('load', ends); ends();
  })();

  // ------------------------------------------------------------ joining: steps you can tick, remembered on this computer
  (function () {
    var done = {}, li = [].slice.call($('steps').children); try { done = JSON.parse(localStorage.getItem('ah-steps')) || {}; } catch (e) { }
    li.forEach(function (l, i) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tick'; b.innerHTML = '<span>' + (i + 1) + '</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>'; l.insertBefore(b, l.firstChild);
      function set() { l.classList.toggle('done', !!done[i]); b.setAttribute('aria-pressed', !!done[i]); b.setAttribute('aria-label', 'Step ' + (i + 1) + ' is done'); }
      b.addEventListener('click', function () { done[i] = !done[i]; set(); try { localStorage.setItem('ah-steps', JSON.stringify(done)); } catch (e) { } }); set();
    });
  })();

  if (DISCORD_INVITE) { var d = $('discord'); d.href = DISCORD_INVITE; d.hidden = false; }
})();
