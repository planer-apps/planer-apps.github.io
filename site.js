(function () {
  var root = document.documentElement;

  var lang = root.getAttribute('data-lang') || 'de';
  root.setAttribute('data-lang', lang);
  var EN = window.PA_EN || {}, X = window.PA_L || {};
  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function look(k) {
    if (lang === 'de') return '';
    if (lang === 'en') return EN[k] || '';
    return X[k] || (EN[k] ? X[EN[k]] || EN[k] : '');
  }
  window.paT = function (s, vars) {
    var r = look(s) || s;
    if (vars) for (var k in vars) r = r.split('{' + k + '}').join(vars[k]);
    return r;
  };
  window.paMissing = [];

  var own = root.getAttribute('data-pa-pagelang');
  var NAMEN = /^(Planer-Apps|Schätzmeister|Estimaster|AzubiPlaner|SchulPlaner|Scanuro|Deutsch|[\w.-]+@[\w.]+|[\w-]+\.example)$/;
  var NACHWEIS = /Gerd Eichmann|Tuxyso|Luca Galuzzi \(Lucag\)|CC BY-SA [\d.]+|Wikimedia Commons/g;
  function fehlt(k) {
    if (NAMEN.test(k) || !/[a-zA-Z]{3}/.test(k.replace(NACHWEIS, '')) && k.search(NACHWEIS) >= 0) return false;
    if (lang === 'en') return !own && !EN[k] && /[äöüßÄÖÜ]|\b(und|der|die|das|mit|für|ist|du|dein|deine|ohne|oder)\b/.test(k);
    return EN[k] ? !X[EN[k]] : /[a-zA-Zäöüß]{3}/.test(k) && !X[k];
  }
  function translate(el) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, k, v;
    while ((n = w.nextNode())) {
      if (n.parentElement && n.parentElement.closest('script,style,noscript,.pa-langs,code')) continue;
      k = norm(n.nodeValue);
      if (!k) continue;
      v = look(k);
      if (v) n.nodeValue = n.nodeValue.match(/^\s*/)[0] + v + n.nodeValue.match(/\s*$/)[0];
      if (fehlt(k)) window.paMissing.push(k);
    }
    var attrs = ['alt', 'aria-label', 'placeholder', 'title', 'data-alt', 'data-name'];
    el.querySelectorAll('[alt],[aria-label],[placeholder],[title],[data-alt],[data-name]').forEach(function (e) {
      attrs.forEach(function (a) {
        var v = e.getAttribute(a); if (!v) return;
        v = norm(v);
        if (look(v)) e.setAttribute(a, look(v)); else if (fehlt(v)) window.paMissing.push(v);
      });
    });
  }

  var bar = document.querySelector('.pa-bar');
  if (lang !== 'de') {
    var legal = document.body.hasAttribute('data-pa-legal') || !!document.querySelector('a.back');
    var ganz = !legal && !(own && lang === 'en');
    translate(ganz ? document.body : (bar || document.body));
    if (ganz) {
      root.setAttribute('lang', lang);
      if (look(norm(document.title))) document.title = look(norm(document.title));
      var md = document.querySelector('meta[name="description"]');
      if (md && look(norm(md.content))) md.content = look(norm(md.content));
    } else if (bar) bar.setAttribute('lang', lang);
    document.querySelectorAll('[data-en-src]').forEach(function (e) { e.setAttribute('src', e.getAttribute('data-en-src')); });
    document.querySelectorAll('[data-en-href]').forEach(function (e) { e.setAttribute('href', e.getAttribute('data-en-href')); });
    var planer = /\/(azubiplaner|schulplaner)\/(index\.html)?$/.exec(location.pathname), closed = false;
    try { closed = sessionStorage.getItem('pa_note') === '1'; } catch (e) {}
    var N = window.PA_EN_NOTE || {}, text = legal ? (own ? (lang === 'en' ? '' : N.legalEn) : N.legal) : planer && !closed ? N.apps : '';
    if (bar && text) {
      var note = document.createElement('div');
      note.className = 'pa-note'; note.setAttribute('lang', lang);
      note.innerHTML = '<div class="pa-note-in"><b>DE</b><span></span><button type="button">×</button></div>';
      note.querySelector('span').textContent = X[text] || text;
      note.querySelector('button').setAttribute('aria-label', X['Close'] || 'Close');
      var hide = function () {
        if (note.classList.contains('pa-hide')) return;
        note.classList.add('pa-hide');
        if (!legal) try { sessionStorage.setItem('pa_note', '1'); } catch (e) {}
        setTimeout(function () { note.remove(); }, 700);
      };
      note.querySelector('button').addEventListener('click', hide);
      setTimeout(hide, 10000);
      bar.parentNode.insertBefore(note, bar.nextSibling);
    }
    document.querySelectorAll('.pa-menu .nur-de, footer .nur-de, .apps .nur-de, option.nur-de').forEach(function (e) { e.parentNode.appendChild(e); });
    if (planer && !legal) {
      var ziel = document.querySelector('.hero .cta-note');
      if (ziel) { var w = document.createElement('div'); w.className = 'pa-wunsch'; w.setAttribute('data-app', planer[1]); ziel.parentNode.insertBefore(w, ziel.nextSibling); wunsch(w); }
    }
    if (window.paMissing.length && window.console) console.info('Planer-Apps: ' + window.paMissing.length + ' Texte ohne Übersetzung → window.paMissing');
  }
  root.classList.remove('pa-tr');

  function wunsch(box) {
    var app = box.getAttribute('data-app'), name = app === 'azubiplaner' ? 'AzubiPlaner' : 'SchulPlaner', key = 'pa_wunsch_' + app, da = false;
    function en(s) { return (X[s] || s).replace('{app}', name); }
    try { da = localStorage.getItem(key) === '1'; } catch (e) {}
    box.innerHTML = '<p></p><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg><span></span></button><small role="status"></small>';
    var b = box.querySelector('button'), s = box.querySelector('small');
    box.querySelector('p').textContent = en('Would you like {app} for your language and country too?');
    function fertig() { box.classList.add('danke'); b.disabled = true; b.querySelector('span').textContent = en('Thanks, your vote counts!'); s.textContent = ''; }
    if (da) { fertig(); return; }
    b.querySelector('span').textContent = en('Yes, I’d like that');
    var a = document.createElement('a');
    a.textContent = en('Anonymous, one tap is enough.');
    a.href = '../datenschutz-website.html#wunsch';
    s.appendChild(a);
    b.addEventListener('click', function () {
      var land = /-([a-z]{2})\b/i.exec(navigator.language || '');
      b.disabled = true;
      fetch('https://puoyspztavdkwrmhdsio.supabase.co/rest/v1/app_wishes', {
        method: 'POST',
        headers: { 'apikey': 'sb_publishable_cVo28TV9g1TDlOONPWqn3g_Jj3bhKNY', 'Content-Type': 'application/json', 'Prefer': 'return=minimal' },
        body: JSON.stringify({ app: app, lang: lang, country: land ? land[1].toUpperCase() : null })
      }).then(function (r) {
        if (!r.ok) throw new Error(r.status);
        try { localStorage.setItem(key, '1'); } catch (e) {}
        fertig();
      }).catch(function () { b.disabled = false; s.textContent = en('That didn’t work. Please try again later.'); });
    });
  }

  var cur = document.querySelector('.pa-lang .pa-cur');
  if (cur) cur.textContent = lang.toUpperCase();
  document.querySelectorAll('.pa-lang [data-lang]').forEach(function (b) {
    if (b.getAttribute('data-lang') === lang) b.setAttribute('aria-current', 'true');
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-lang');
      try { localStorage.setItem('pa_lang', l); } catch (e) { window.name = 'pa_lang=' + l; }
      if (l !== lang) location.reload();
    });
  });

  var MARKEN = [['probieren', 'try'], ['funktionen', 'features'], ['datenschutz', 'privacy'], ['vorschau', 'preview'], ['fragen', 'faq'], ['bald', 'soon']];
  var marke = location.hash.slice(1);
  if (own && marke && !document.getElementById(marke)) MARKEN.forEach(function (m) {
    var i = m.indexOf(marke), z = i >= 0 && document.getElementById(m[1 - i]);
    if (z) location.replace('#' + z.id);
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[lang]');
    if (!a || a.closest('.pa-bar')) return;
    var l = a.getAttribute('lang');
    if (l === 'de' || (l === 'en' && lang === 'de')) try { localStorage.setItem('pa_lang', l); } catch (er) { window.name = 'pa_lang=' + l; }
  });

  var menus = document.querySelectorAll('.pa-bar details');
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setOrigin(m) {
    var box = m.querySelector('.pa-menu'), s = m.querySelector('summary');
    if (!box || !s) return;
    box.style.animation = 'none';
    var br = box.getBoundingClientRect(), sr = s.getBoundingClientRect();
    box.style.transformOrigin = (sr.left + sr.width / 2 - br.left) + 'px ' + (sr.top + sr.height / 2 - br.top) + 'px';
    void box.offsetWidth;
    box.style.animation = '';
  }
  function closeMenu(m) {
    if (!m.open || m.classList.contains('pa-closing')) return;
    if (still) { m.open = false; return; }
    m.classList.add('pa-closing');
    setTimeout(function () { m.open = false; m.classList.remove('pa-closing'); }, 150);
  }
  menus.forEach(function (m) {
    m.querySelector('summary').addEventListener('click', function (e) {
      e.preventDefault();
      if (m.open) { closeMenu(m); return; }
      menus.forEach(function (o) { if (o !== m) closeMenu(o); });
      m.open = true; setOrigin(m);
    });
  });
  document.querySelectorAll('.pa-menu a').forEach(function (a) { a.addEventListener('click', function () { closeMenu(a.closest('details')); }); });
  document.addEventListener('click', function (e) { menus.forEach(function (m) { if (m.open && !m.contains(e.target)) closeMenu(m); }); });
  document.addEventListener('keydown', function (e) { 
    if (e.key !== 'Escape') return;
    menus.forEach(function (m) {
      if (m.open && m.contains(document.activeElement)) m.querySelector('summary').focus();
      closeMenu(m);
    });
  });

  window.paSwap = function (img, src) {
    if (img.getAttribute('src') === src) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { img.src = src; return; }
    var token = (img._paT = (img._paT || 0) + 1);
    img.classList.add('pa-swap', 'pa-swap-out');
    var slow = setTimeout(function () { if (img._paT === token) img.classList.add('pa-swap-wait'); }, 380);
    var pre = new Image();
    pre.onload = pre.onerror = function () {
      setTimeout(function () {
        if (img._paT !== token) return;
        clearTimeout(slow);
        img.src = src;
        img.classList.remove('pa-swap-wait');
        setTimeout(function () { if (img._paT === token) img.classList.remove('pa-swap-out'); }, 30);
      }, 180);
    };
    pre.src = src;
  };

  root.setAttribute('data-theme', 'dark');
  try { localStorage.removeItem('theme'); } catch (e) {}

  var items = document.querySelectorAll('.reveal');
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || calm) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }
})();
