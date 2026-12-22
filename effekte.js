(function () {
  var fx = window.paFx, root = document.documentElement;
  if (!fx) return;
  var T = window.paT || function (s) { return s; };
  var en = root.getAttribute('lang') === 'en', sm = root.classList.contains('pa-sm');
  var recht = document.body.hasAttribute('data-pa-legal') || !!document.querySelector('a.back');
  var maus = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var hero = document.querySelector('.hero');
  var $$ = function (s, el) { return [].slice.call((el || document).querySelectorAll(s)); };
  function zahl(v, dez) { return new Intl.NumberFormat(en ? 'en-US' : 'de-DE', { maximumFractionDigits: dez || 0 }).format(v); }
  function sichtbar(el, cb, opt) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (e) { cb(e[e.length - 1].isIntersecting); }, opt || {}).observe(el);
  }
  function proBild(f) {
    var wartet = false;
    return function () { if (wartet) return; wartet = true; requestAnimationFrame(function () { wartet = false; f(); }); };
  }

  function licht() {
    if (!hero || !maus) return;
    var handys = $$('.fan', hero).concat($$(':scope > .phone', hero)), spot = document.createElement('div');
    spot.className = 'fx-spot'; spot.setAttribute('aria-hidden', 'true');
    var ebene = document.createElement('div'), wirt = hero.querySelector('.slides') ? hero : document.body;
    ebene.className = 'fx-bg'; ebene.appendChild(spot); wirt.insertBefore(ebene, wirt.firstChild);
    var zx = 0, zy = 0, x = 0, y = 0, lx = 0, ly = 0, sx = 0, sy = 0, laeuft = false, drin = false;
    function schritt() {
      x += (zx - x) * .09; y += (zy - y) * .09; sx += (lx - sx) * .16; sy += (ly - sy) * .16;
      var t = 'rotateY(' + (x * 26).toFixed(2) + 'deg) rotateX(' + (-y * 18).toFixed(2) + 'deg)';
      handys.forEach(function (h) { h.style.transform = t; });
      spot.style.transform = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)';
      if (Math.abs(zx - x) + Math.abs(zy - y) > .002 || Math.abs(lx - sx) + Math.abs(ly - sy) > .5) requestAnimationFrame(schritt);
      else laeuft = false;
    }
    function los() { if (!laeuft) { laeuft = true; requestAnimationFrame(schritt); } }
    hero.addEventListener('pointermove', function (e) {
      var handy = hero.querySelector('.slide.on .fan') || hero.querySelector(':scope > .phone');
      if (handy) {
        var r = handy.getBoundingClientRect(), bz = handy.classList.contains('fan') ? 256 : handy.offsetWidth;
        zx = .5 * Math.tanh((e.clientX - r.left - r.width / 2) / (bz * .6)); zy = .5 * Math.tanh((e.clientY - r.top - r.height / 2) / (r.height * .6));
      }
      var q = ebene.getBoundingClientRect(); lx = e.clientX - q.left; ly = e.clientY - q.top;
      if (!drin) { drin = true; sx = lx; sy = ly; spot.classList.add('an'); }
      var folie = hero.querySelector('.slide.on');
      spot.style.setProperty('--fx-c', folie ? getComputedStyle(folie).getPropertyValue('--hc') : (sm ? '#8B6CFF' : '#2CC9B0'));
      los();
    });
    hero.addEventListener('pointerleave', function () { drin = false; zx = zy = 0; spot.classList.remove('an'); los(); });
  }

  function zaehler() {
    $$('.stat b, .score').forEach(function (el) {
      var text = el.textContent, m = text.match(/\d[\d.,]*/);
      if (!m) return;
      var ziel = parseInt(m[0].replace(/\D/g, ''), 10), fertig = false;
      var start = ziel === 0 ? 99 : 0, dauer = ziel > 0 && ziel < 10 ? 900 : 1500;
      function setze(v) { el.textContent = text.replace(m[0], zahl(v)); }
      setze(start);
      sichtbar(el, function (da) {
        if (!da || fertig) return;
        fertig = true;
        var t0 = null;
        requestAnimationFrame(function s(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / dauer), e = 1 - Math.pow(1 - p, 4);
          setze(Math.round(start + (ziel - start) * e));
          if (p < 1) requestAnimationFrame(s); else { el.textContent = text; el.classList.add('fx-fertig'); }
        });
        setTimeout(function () { el.textContent = text; }, dauer + 1500);
      }, { threshold: .6 });
    });
  }

  function story() {
    var tour = document.querySelector('.tour');
    if (!tour) return;
    var punkte = $$('.tour-item', tour), liste = tour.querySelector('.tour-list'), handy = tour.querySelector('.phone'), bild = handy.querySelector('img'), akt = -1;
    var h = tour.parentNode.querySelector('h2'), sub = tour.parentNode.querySelector('p.sub');
    if (h) h.textContent = en ? 'Scroll through' : 'Scroll dich durch';
    if (sub) sub.textContent = en ? 'Just keep scrolling. The phone always shows the matching screen.' : 'Scroll einfach weiter. Das Handy zeigt dir immer den passenden Bereich.';
    tour.classList.add('fx-tour');
    var halter = document.createElement('div'); halter.className = 'fx-halter'; tour.appendChild(halter); halter.appendChild(handy);
    var linie = document.createElement('div'); linie.className = 'fx-linie'; liste.appendChild(linie);
    var stapel = document.createElement('div'); stapel.className = 'fx-stapel'; stapel.setAttribute('aria-hidden', 'true');
    var bilder = punkte.map(function (p, i) {
      var b = new Image(); b.alt = ''; if (i === 0) { b.src = p.getAttribute('data-img'); b.className = 'da'; }
      stapel.appendChild(b); return b;
    });
    handy.appendChild(stapel);
    sichtbar(tour, function (da) { if (da) punkte.forEach(function (p, i) {
      if (!bilder[i].getAttribute('src')) bilder[i].src = p.getAttribute('data-img');
      if (bilder[i].decode) bilder[i].decode().catch(function () {});
    }); }, { rootMargin: '900px 0px' });
    function pruefe() {
      var r = liste.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      var schmal = innerWidth <= 860, mitte = innerHeight * (schmal ? .8 : .54), best = 0, abst = 1e9;
      punkte.forEach(function (p, i) { var q = p.getBoundingClientRect(), d = Math.abs(q.top + q.height / 2 - mitte); if (d < abst) { abst = d; best = i; } });
      linie.style.transform = 'scaleY(' + Math.max(0, Math.min(1, (mitte - r.top) / r.height)) + ')';
      if (best === akt) return;
      akt = best;
      punkte.forEach(function (p, i) {
        p.setAttribute('aria-selected', String(i === akt));
        bilder[i].className = i === akt ? 'da' : (i < akt ? 'weg' : '');
      });
      bild.alt = punkte[akt].querySelector('strong').textContent;
    }
    punkte.forEach(function (p) {
      p.addEventListener('click', function (e) {
        e.stopImmediatePropagation();
        var q = p.getBoundingClientRect(), mitte = innerHeight * (innerWidth <= 860 ? .8 : .54);
        scrollTo({ top: scrollY + q.top + q.height / 2 - mitte, behavior: 'smooth' });
      }, true);
    });
    addEventListener('scroll', proBild(pruefe), { passive: true });
    addEventListener('resize', proBild(pruefe));
    pruefe();
  }

  function karten() {
    if (!maus) return;
    $$('.grid, .values, #apps, #download').forEach(function (g) {
      var k = $$('.card, .val-card, .app', g), px = 0, py = 0;
      if (!k.length) return;
      var male = proBild(function () {
        k.forEach(function (c) {
          var r = c.getBoundingClientRect(), x = px - r.left, y = py - r.top;
          var drauf = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
          var nah = x > -160 && y > -160 && x < r.width + 160 && y < r.height + 160;
          c.classList.toggle('fx-nah', nah); c.classList.toggle('fx-drauf', drauf);
          if (nah) { c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px'); }
          if (c.classList.contains('app') || c.classList.contains('dl')) return;
          if (drauf) {
            var a = -(y / r.height - .5), b = x / r.width - .5, l = Math.sqrt(a * a + b * b) || .001;
            c.style.rotate = (a / l).toFixed(3) + ' ' + (b / l).toFixed(3) + ' 0 ' + (l * 13).toFixed(2) + 'deg';
          } else c.style.rotate = '';
        });
      });
      g.addEventListener('pointermove', function (e) { px = e.clientX; py = e.clientY; male(); });
      g.addEventListener('pointerleave', function () { px = py = -9999; male(); });
    });
  }

  function roller() {
    var ziel = sm && hero && hero.querySelector('.cta-note');
    if (!ziel || !window.SM_DEMO) return;
    var wahl = [['Wie hoch ist der Eiffelturm', 300], ['Wie lang war die Titanic', 310], ['Wie hoch ist die Zugspitze', 2700], ['Wie lang kann ein Blauwal', 28], ['Wie hoch ist der Berliner Fernsehturm', 367]];
    var fragen = [];
    wahl.forEach(function (w) { SM_DEMO.forEach(function (q) { if (q.q.de.indexOf(w[0]) === 0 && fragen.length < 5) fragen.push({ q: q, g: w[1] }); }); });
    if (!fragen.length) return;
    var L = en ? 'en' : 'de', K = Math.log(1000 / 800) / Math.log(1.1), W = en
      ? { k: 'How it works', g: 'Estimate', p: 'points', b: 'Perfect landing!' } : { k: 'So läuft es in der App', g: 'Schätzung', p: 'Punkte', b: 'Punktlandung!' };
    var d = document.createElement('div');
    d.className = 'fx-rolle'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<small></small><div class="f"></div><div class="z"><i style="font-style:normal"></i><span></span></div><div class="u"><em style="font-style:normal"></em><b></b></div>';
    ziel.parentNode.appendChild(d);
    var f = d.querySelector('.f'), z = d.querySelector('.z'), n = d.querySelector('.z i'), u = d.querySelector('.z span'), g = d.querySelector('.u em'), b = d.querySelector('.u b');
    d.querySelector('small').textContent = W.k;
    var i = 0, da = false, wartet = true;
    function weiter() {
      if (!da || document.hidden) { wartet = true; return; }
      wartet = false;
      var x = fragen[i % fragen.length], a = x.q.a, e = x.q.u[L] || '';
      d.classList.remove('zeigt');
      f.style.opacity = 0;
      setTimeout(function () {
        f.textContent = x.q.q[L]; f.style.opacity = 1; n.textContent = '?'; u.textContent = e;
        g.textContent = W.g + ': ' + zahl(x.g, 2) + ' ' + e;
      }, 300);
      setTimeout(function () {
        var t0 = null; z.classList.add('ratter');
        requestAnimationFrame(function s(t) {
          if (t0 === null) t0 = t;
          var p = Math.min(1, (t - t0) / 1700), k = 1 - Math.pow(1 - p, 4), st = a / 1000;
          n.textContent = p < 1 ? zahl(st * Math.pow(a / st, k), k > .75 ? 0 : 1) : zahl(a, x.q.dec);
          z.style.transform = 'scale(' + (1 + .04 * Math.sin(p * 31) * (1 - p)).toFixed(3) + ')'; z.style.transformOrigin = 'left center';
          if (p < 1) { requestAnimationFrame(s); return; }
          z.classList.remove('ratter');
          var pkt = Math.min(1000, Math.round(1000 * Math.exp(-K * Math.abs(Math.log(x.g / a)))));
          b.textContent = (Math.abs(x.g - a) / a < .01 ? W.b + ' ' : '') + '+' + zahl(pkt) + ' ' + W.p;
          d.classList.add('zeigt');
          i++;
          if (i < fragen.length * 3) setTimeout(weiter, 3400);
        });
      }, 1900);
    }
    f.textContent = fragen[0].q.q[L]; n.textContent = '?';
    sichtbar(d, function (v) { da = v; if (v && wartet) weiter(); }, { threshold: .3 });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && da && wartet) weiter(); });
  }

  window.paKonfetti = function (el) {
    if (!fx.an('aufloesung')) return;
    var c = document.createElement('canvas'), w = el.clientWidth, h = el.clientHeight + 160, f = Math.min(2, devicePixelRatio || 1);
    c.className = 'fx-konfetti'; c.setAttribute('aria-hidden', 'true'); c.width = w * f; c.height = h * f; c.style.height = h + 'px';
    el.style.position = 'relative'; el.appendChild(c);
    var x = c.getContext('2d'), farben = ['#FFC53D', '#FF9F1C', '#8B6CFF', '#3DDC97', '#FFFFFF'], teile = [], t0 = null;
    x.scale(f, f);
    for (var i = 0; i < 110; i++) teile.push({ x: w * (.2 + Math.random() * .6), vx: (Math.random() - .5) * w * .9, vy: -(150 + Math.random() * 250) });
    requestAnimationFrame(function s(t) {
      if (t0 === null) t0 = t;
      var p = (t - t0) / 1900;
      if (p >= 1 || !c.isConnected) { c.remove(); return; }
      x.clearRect(0, 0, w, h); x.globalAlpha = 1 - p;
      teile.forEach(function (k, i) {
        x.save(); x.translate(k.x + k.vx * p, 110 + k.vy * p + 500 * p * p); x.rotate(p * 8 + i);
        x.fillStyle = farben[i % 5]; x.fillRect(-5, -2.5, 10, 5); x.restore();
      });
      requestAnimationFrame(s);
    });
  };

  function helfer() {
    var leiste = document.querySelector('.pa-bar');
    if (!leiste) return;
    var b = document.createElement('div'); b.className = 'fx-balken'; b.setAttribute('aria-hidden', 'true'); leiste.appendChild(b);
    var k = document.createElement('button'); k.type = 'button'; k.className = 'fx-hoch'; k.setAttribute('aria-label', T('Nach oben')); k.title = T('Nach oben');
    k.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
    k.addEventListener('click', function () { scrollTo({ top: 0, behavior: 'smooth' }); });
    document.body.appendChild(k);
    var male = proBild(function () {
      var max = root.scrollHeight - innerHeight;
      b.style.transform = 'scaleX(' + (max > 40 ? Math.min(1, scrollY / max) : 0) + ')';
      k.classList.toggle('an', scrollY > 700);
    });
    addEventListener('scroll', male, { passive: true }); addEventListener('resize', male); male();
    if (maus) $$('.play').forEach(function (p) {
      p.addEventListener('pointermove', function (e) {
        var r = p.getBoundingClientRect(), g = function (v) { return Math.max(-10, Math.min(10, v * .22)); };
        p.classList.add('zieht'); p.style.translate = g(e.clientX - r.left - r.width / 2) + 'px ' + g(e.clientY - r.top - r.height / 2) + 'px';
      });
      p.addEventListener('pointerleave', function () { p.classList.remove('zieht'); p.style.translate = ''; });
    });
  }

  function hintergrund() {
    if (recht) return;
    var karussell = hero && hero.querySelector('.slides'), wirt = karussell ? hero : document.body;
    var d = document.createElement('div'); d.className = 'fx-bg'; d.setAttribute('aria-hidden', 'true');
    d.innerHTML = '<canvas></canvas><canvas></canvas>';
    wirt.insertBefore(d, wirt.firstChild);
    var cw = d.children[0], ct = d.children[1], w = cw.getContext('2d'), t = ct.getContext('2d');
    var PAL = [[[15, 159, 140], [30, 79, 168], [59, 44, 143], [44, 201, 176]], [[91, 61, 245], [184, 107, 0], [59, 44, 143], [139, 108, 255]], [[30, 79, 168], [15, 159, 140], [43, 79, 184], [111, 164, 255]]];
    var PUNKT = [[127, 227, 211], [255, 197, 61], [169, 200, 255]];
    var ZEICHEN = [['✓', '1,8', '✓', 'A+'], ['≈', '42', '?', '1.000', '330 m'], ['✓', '1+', 'A', 'B']];
    if (en) { ZEICHEN[0][1] = '✓'; ZEICHEN[1][3] = '1,000'; }
    var akt = sm ? 1 : 0, farbe = PAL[akt].map(function (f) { return f.slice(); }), pf = PUNKT[akt].slice();
    var B = 0, H = 0, f = 1, teile = [], mx = -999, my = -999, an = false, id = 0, letzt = 0;
    function groesse() {
      B = d.clientWidth; H = d.clientHeight; f = Math.min(1.5, devicePixelRatio || 1);
      cw.width = Math.max(40, Math.round(B / 14)); cw.height = Math.max(30, Math.round(H / 14));
      ct.width = B * f; ct.height = H * f; t.setTransform(f, 0, 0, f, 0, 0);
      var soll = Math.round(Math.min(74, Math.max(26, B * H / 15000)));
      while (teile.length < soll) teile.push({ x: Math.random() * B, y: Math.random() * H, vx: (Math.random() - .5) * 16, vy: -4 - Math.random() * 12, r: .8 + Math.random() * 1.8, z: teile.length % 7 === 3 ? teile.length : -1, a: .25 + Math.random() * .5 });
      teile.length = soll;
      teile.forEach(function (p) { if (p.x > B) p.x = Math.random() * B; });
    }
    function rgb(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')'; }
    function male(jetzt) {
      if (!an) { id = 0; return; }
      id = requestAnimationFrame(male);
      if (jetzt - letzt < 30) return;
      var dt = Math.min(.06, (jetzt - letzt) / 1000); letzt = jetzt;
      if (karussell) akt = +(hero.getAttribute('data-s') || 0);
      var s = jetzt / 1000, k, i, j;
      for (i = 0; i < 4; i++) for (j = 0; j < 3; j++) farbe[i][j] += (PAL[akt][i][j] - farbe[i][j]) * .04;
      for (j = 0; j < 3; j++) pf[j] += (PUNKT[akt][j] - pf[j]) * .05;
      var b = cw.width, h = cw.height, R = Math.max(b, h);
      w.globalCompositeOperation = 'source-over'; w.clearRect(0, 0, b, h); w.globalCompositeOperation = 'lighter';
      [[.12 + .16 * Math.sin(s * .19), .15 + .2 * Math.cos(s * .23), .44, .62], [.85 + .14 * Math.cos(s * .17), .4 + .26 * Math.sin(s * .21), .4, .6],
        [.5 + .28 * Math.sin(s * .13 + 2), .95 + .18 * Math.cos(s * .16), .42, .55], [.6 + .3 * Math.cos(s * .11 + 1), .05 + .2 * Math.sin(s * .27), .26, .3]].forEach(function (o, n) {
        var g = w.createRadialGradient(o[0] * b, o[1] * h, 0, o[0] * b, o[1] * h, o[2] * R);
        g.addColorStop(0, rgb(farbe[n], o[3])); g.addColorStop(.5, rgb(farbe[n], o[3] * .35)); g.addColorStop(1, rgb(farbe[n], 0));
        w.fillStyle = g; w.fillRect(0, 0, b, h);
      });
      t.clearRect(0, 0, B, H);
      for (i = 0; i < teile.length; i++) {
        var p = teile[i], dx = p.x - mx, dy = p.y - my, q = dx * dx + dy * dy;
        if (q < 19600 && q > 1) { k = (1 - Math.sqrt(q) / 140) * 90 * dt / Math.sqrt(q); p.x += dx * k; p.y += dy * k; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < -20) { p.y = H + 15; p.x = Math.random() * B; } if (p.x < -30) p.x = B + 25; if (p.x > B + 30) p.x = -25; if (p.y > H + 25) p.y = -15;
        if (p.z >= 0) {
          t.font = '700 ' + (13 + p.z % 5 * 2) + 'px system-ui, sans-serif'; t.fillStyle = rgb(pf, .2);
          t.fillText(ZEICHEN[akt][p.z % ZEICHEN[akt].length], p.x, p.y); continue;
        }
        t.fillStyle = rgb(pf, p.a * (.75 + .25 * Math.sin(s * 2 + i))); t.beginPath(); t.arc(p.x, p.y, p.r, 0, 6.3); t.fill();
        for (j = i + 1; j < teile.length; j++) {
          var o = teile[j]; if (o.z >= 0) continue;
          var ex = p.x - o.x, ey = p.y - o.y, l = ex * ex + ey * ey;
          if (l < 12100) { t.strokeStyle = rgb(pf, .16 * (1 - Math.sqrt(l) / 110)); t.lineWidth = 1; t.beginPath(); t.moveTo(p.x, p.y); t.lineTo(o.x, o.y); t.stroke(); }
        }
      }
    }
    var imBild = true;
    function start() { an = imBild && !document.hidden; if (an && !id) { letzt = performance.now(); id = requestAnimationFrame(male); } }
    groesse();
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (d.clientWidth !== B || Math.abs(d.clientHeight - H) > 80) groesse(); }).observe(d);
    sichtbar(d, function (v) { imBild = v; start(); });
    document.addEventListener('visibilitychange', start);
    if (maus) addEventListener('pointermove', function (e) { if (!an) return; var r = d.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; }, { passive: true });
  }

  function woerter() {
    if (!recht) $$('h1, h2').forEach(function (h) {
      if (h.closest('.pa-bar, .smd')) return;
      var i = 0;
      function teile(k) {
        [].slice.call(k.childNodes).forEach(function (c) {
          if (c.nodeType === 1) {
            if (c.classList.contains('grad')) { c.classList.add('fx-w'); c.style.setProperty('--i', i); i += 3; }
            else teile(c);
          } else if (c.nodeType === 3 && c.nodeValue.trim()) {
            var neu = document.createDocumentFragment();
            c.nodeValue.split(/([ \n\r\t]+)/).forEach(function (w) {
              if (!w) return;
              if (/^[ \n\r\t]+$/.test(w)) { neu.appendChild(document.createTextNode(' ')); return; }
              var s = document.createElement('fx-w'); s.className = 'fx-w'; s.style.setProperty('--i', i++); s.textContent = w; neu.appendChild(s);
            });
            k.replaceChild(neu, c);
          }
        });
      }
      teile(h);
      var folie = h.closest('.slide');
      if (folie) {
        h.style.setProperty('--fx-v', '150ms');
        var schau = function () { h.classList.toggle('fx-los', folie.classList.contains('on')); };
        var war = folie.classList.contains('on'); schau();
        new MutationObserver(function () { var on = folie.classList.contains('on'); if (on !== war) { war = on; if (on) schau(); else setTimeout(function () { if (!folie.classList.contains('on')) schau(); }, 700); } }).observe(folie, { attributes: true, attributeFilter: ['class'] });
      } else {
        var los = false;
        sichtbar(h, function (v) { if (v && !los) { los = true; h.classList.add('fx-los'); } }, { rootMargin: '0px 0px -6% 0px' });
      }
    });
    root.classList.remove('fx-warten');
  }

  function testfenster() {
    var offen = /[?&]effekte\b/.test(location.search);
    try { if (offen) sessionStorage.setItem('pa_fx_test', '1'); else offen = sessionStorage.getItem('pa_fx_test') === '1'; } catch (e) {}
    if (!offen) return;
    var me = document.querySelector('script[src*="effekte.js"]'), wurzel = me.src.replace(/effekte\.js.*$/, '');
    var app = wurzel + 'azubiplaner/index.html', spiel = wurzel + 'schaetzmeister/' + (en ? 'en/' : '') + 'index.html', start = wurzel + 'index.html';
    var L = [['licht', 'Lichtschein und 3D-Handys', start, '.hero'], ['zaehler', 'Zahlen zählen hoch', start, '.stats'], ['story', 'Scroll-Story', app, '#vorschau'], ['karten', 'Leuchtende Karten', app, '#funktionen'],
      ['roller', 'Zahlen-Roller', spiel, '.fx-rolle'], ['aufloesung', 'Spannende Auflösung', spiel, '#smDemo'], ['seiten', 'Weiche Seitenwechsel', wurzel + 'kontakt.html', 'h1'],
      ['helfer', 'Kleine Helfer', app, '#download'], ['hintergrund', 'Lebendiger Hintergrund', start, '.hero'], ['woerter', 'Überschriften Wort für Wort', app, '#funktionen h2']];
    var d = document.createElement('div'); d.className = 'fx-test'; d.setAttribute('lang', 'de');
    d.innerHTML = '<div class="kopf"><span>Effekte testen</span><button type="button" class="klein">Kleiner</button><button type="button" class="weg">Beenden</button></div>' +
      '<p>Gilt nur in deinem Browser. Besucher sehen weder dieses Fenster noch deine Änderungen.' + (fx.ruhig ? ' <b>Achtung: Dein Gerät hat „Bewegung reduzieren“ an, deshalb sind alle Effekte aus.</b>' : '') + '</p>';
    var eigene = {}; try { eigene = JSON.parse(localStorage.getItem('pa_fx2') || '{}') || {}; } catch (e) {}
    function geh(sel) { var z = document.querySelector(sel); if (z) scrollTo({ top: Math.max(0, z.getBoundingClientRect().top + scrollY - 130), behavior: 'auto' }); }
    L.forEach(function (l, i) {
      var r = document.createElement('div'); r.className = 'r';
      r.innerHTML = '<span></span><button type="button">Zeigen</button><button type="button" role="switch"></button>';
      r.children[0].textContent = (i + 1) + '. ' + l[1];
      r.children[1].addEventListener('click', function () { try { sessionStorage.setItem('pa_fx_ziel', l[3]); sessionStorage.setItem('pa_fx_zu', '1'); } catch (e) {} if (location.href.split(/[?#]/)[0] === l[2]) location.reload(); else location.href = l[2]; });
      var s = r.children[2]; s.setAttribute('aria-label', l[1]); s.setAttribute('aria-checked', String(fx.gewaehlt(l[0])));
      s.addEventListener('click', function () {
        eigene[l[0]] = s.getAttribute('aria-checked') !== 'true';
        s.setAttribute('aria-checked', String(eigene[l[0]]));
        try { localStorage.setItem('pa_fx2', JSON.stringify(eigene)); } catch (e) {}
        setTimeout(function () { location.reload(); }, 280);
      });
      d.appendChild(r);
    });
    var kl = d.querySelector('.klein'), zu = false; try { zu = sessionStorage.getItem('pa_fx_zu') === '1'; } catch (e) {}
    function zeig() { d.classList.toggle('zu', zu); kl.textContent = zu ? 'Größer' : 'Kleiner'; }
    kl.addEventListener('click', function () { zu = !zu; try { sessionStorage.setItem('pa_fx_zu', zu ? '1' : '0'); } catch (e) {} zeig(); }); zeig();
    d.querySelector('.weg').addEventListener('click', function () {
      try { sessionStorage.removeItem('pa_fx_test'); localStorage.removeItem('pa_fx2'); } catch (e) {}
      location.href = location.href.split(/[?#]/)[0];
    });
    document.body.appendChild(d);
    var ziel = null; try { ziel = sessionStorage.getItem('pa_fx_ziel'); sessionStorage.removeItem('pa_fx_ziel'); } catch (e) {}
    if (ziel) { history.scrollRestoration = 'manual'; var hin = function () { root.style.scrollBehavior = 'auto'; geh(ziel); root.style.scrollBehavior = ''; }; if (document.readyState === 'complete') hin(); else addEventListener('load', hin); }
  }

  var alle = { hintergrund: hintergrund, licht: licht, story: story, woerter: woerter, zaehler: zaehler, karten: karten, roller: roller, helfer: helfer };
  for (var k in alle) if (fx.an(k)) try { alle[k](); } catch (e) { if (window.console) console.error('Effekt ' + k, e); }
  root.classList.remove('fx-warten');
  testfenster();
})();
