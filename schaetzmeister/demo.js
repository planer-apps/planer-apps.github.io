(function () {
  var box = document.getElementById('smDemo');
  if (!box || !window.SM_DEMO) return;
  var L = document.documentElement.getAttribute('data-lang') || ((document.documentElement.lang || 'de').toLowerCase().indexOf('en') === 0 ? 'en' : 'de');
  var en = L !== 'de';
  var X = window.PA_L || {}, P = function (s) { return X[s] || s; };
  var LOC = { de: 'de-DE', en: 'en-US' }[L] || L;
  var nf = function (v, dec) { return new Intl.NumberFormat(LOC, { maximumFractionDigits: dec }).format(v); };
  var T = en ? {
    q: 'Question {i} of 5', pts: 'points', guess: 'Your estimate', go: 'Estimate', next: 'Next question', last: 'See result',
    right: 'Correct answer', yours: 'Your estimate', high: 'too high', low: 'too low', bull: 'Bullseye!',
    src: 'Source', again: 'Play another round', app: 'Get the app', total: 'Your result', of: 'of 5,000 points',
    sus: 'The correct answer is …', skip: 'Tap to skip',
    empty: 'Please enter a number.', neg: 'Please enter a number greater than 0.'
  } : {
    q: 'Frage {i} von 5', pts: 'Punkte', guess: 'Deine Schätzung', go: 'Schätzen', next: 'Nächste Frage', last: 'Zum Ergebnis',
    right: 'Richtig', yours: 'Deine Schätzung', high: 'zu hoch', low: 'zu niedrig', bull: 'Punktlandung!',
    src: 'Quelle', again: 'Neue Runde spielen', app: 'Zur App', total: 'Dein Ergebnis', of: 'von 5.000 Punkten',
    sus: 'Die richtige Antwort ist …', skip: 'Tippen zum Überspringen',
    empty: 'Bitte gib eine Zahl ein.', neg: 'Bitte gib eine Zahl größer als 0 ein.'
  };
  if (en) for (var tk in T) T[tk] = P(T[tk]);
  var CAT = {
    autos: ['Autos & Fahrzeuge', 'Cars & vehicles'], technik: ['Technik', 'Technology'], natur: ['Tiere & Natur', 'Animals & nature'],
    geografie: ['Geografie', 'Geography'], wissen: ['Allgemeinwissen', 'General knowledge'], wohnen: ['Bauwerke & Wohnen', 'Buildings & living'],
    sport: ['Sport', 'Sports'], geschichte: ['Geschichte & Rekorde', 'History & records']
  };
  var K = Math.log(1000 / 800) / Math.log(1.1);
  function points(g, a) { if (!(g > 0) || !(a > 0)) return 0; return Math.min(1000, Math.round(1000 * Math.exp(-K * Math.abs(Math.log(g / a))))); }
  function verdict(p) {
    var v = [[980, 'Volltreffer!', 'Direct hit!'], [900, 'Fast perfekt!', 'Almost perfect!'], [800, 'Treffer!', 'Hit!'],
      [600, 'Gut geschätzt', 'Good estimate'], [400, 'Ganz ordentlich', 'Not bad'], [200, 'Daneben', 'Off the mark'], [0, 'Weit daneben', 'Way off']];
    for (var i = 0; i < v.length; i++) if (p >= v[i][0]) return en ? P(v[i][2]) : v[i][1];
  }
  function message(t) {
    var m = [[4500, 'Legendär! Du bist der Schätzmeister.', 'Legendary! You are the Estimaster.'],
      [4000, 'Heute bist du ein echter Schätzmeister!', 'Today you are a true Estimaster!'],
      [3000, 'Starke Runde, gutes Gespür!', 'Strong round, good instincts!'], [2000, 'Solide geschätzt.', 'Solid estimating.'],
      [1000, 'Da geht noch was.', 'There is room for more.'], [0, 'Nächste Runde wird besser!', 'The next round will be better!']];
    for (var i = 0; i < m.length; i++) if (t >= m[i][0]) return en ? P(m[i][2]) : m[i][1];
  }
  var DEC = '.', GRP = ',';
  try { new Intl.NumberFormat(LOC).formatToParts(1234567.8).forEach(function (x) { if (x.type === 'decimal') DEC = x.value; if (x.type === 'group') GRP = x.value; }); }
  catch (e) { if (!en) { DEC = ','; GRP = '.'; } }
  function parse(s) {
    s = String(s).replace(/[\s ']/g, '');
    if (!s) return NaN;
    if (DEC === '.') {
      if (/^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
      else s = s.replace(',', '.');
    } else {
      if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
      else if (GRP === '.' && /^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    }
    return /^\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN;
  }
  function liveFormat(input) {
    var v = input.value, pos = input.selectionStart == null ? v.length : input.selectionStart;
    var clean = '', before = 0, hasDec = false;
    for (var i = 0; i < v.length; i++) {
      var c = v.charAt(i); if ((c === '.' || c === ',') && c !== GRP) c = DEC;
      var keep = /\d/.test(c) || (c === DEC && !hasDec);
      if (c === DEC && keep) hasDec = true;
      if (keep) { clean += c; if (i < pos) before++; }
    }
    var parts = clean.split(DEC);
    var out = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, GRP) + (hasDec ? DEC + parts[1] : '');
    if (out === v) return;
    input.value = out;
    var p = 0;
    for (var n = 0; p < out.length && n < before; p++) if (out.charAt(p) !== GRP) n++;
    try { input.setSelectionRange(p, p); } catch (e) {}
  }
  function bindFormat(input) {
    input.addEventListener('input', function () { liveFormat(input); });
    input.addEventListener('keydown', function (e) {
      var s = input.selectionStart, v = input.value;
      if (s == null || s !== input.selectionEnd) return;
      if (e.key === 'Backspace' && v.charAt(s - 1) === GRP) input.setSelectionRange(s - 1, s - 1);
      if (e.key === 'Delete' && v.charAt(s) === GRP) input.setSelectionRange(s + 1, s + 1);
    });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var all = window.SM_DEMO, seen = {}, round = [], idx = 0, total = 0, results = [], started = false;

  function newRound() {
    var free = all.map(function (q, i) { return i; }).filter(function (i) { return !seen[i]; });
    if (free.length < 5) { seen = {}; free = all.map(function (q, i) { return i; }); }
    for (var i = free.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = free[i]; free[i] = free[j]; free[j] = t; }
    var cats = {}, pick = [];
    free.forEach(function (i) { if (pick.length < 5 && !cats[all[i].cat]) { cats[all[i].cat] = 1; pick.push(i); } });
    free.forEach(function (i) { if (pick.length < 5 && pick.indexOf(i) < 0) pick.push(i); });
    pick.forEach(function (i) { seen[i] = 1; });
    round = pick.map(function (i) { return all[i]; });
    idx = 0; total = 0; results = [];
    ask();
  }

  function head(answered) {
    var dots = '';
    for (var i = 0; i < 5; i++) dots += '<i class="' + (i < idx || (answered && i === idx) ? 'done' : i === idx ? 'now' : '') + '"></i>';
    return '<div class="smd-top"><span>' + T.q.replace('{i}', idx + 1) + '</span><span class="smd-dots">' + dots + '</span><b>' + nf(total, 0) + ' ' + T.pts + '</b></div>';
  }

  function ask() {
    var q = round[idx];
    box.innerHTML = head() +
      '<div class="smd-cat">' + esc(CAT[q.cat] ? (en ? P(CAT[q.cat][1]) : CAT[q.cat][0]) : q.cat) + '</div>' +
      '<h3 class="smd-q">' + esc(q.q[L]) + '</h3>' +
      '<form class="smd-form" novalidate><label class="smd-in"><input inputmode="decimal" autocomplete="off" placeholder="' + T.guess + '" aria-label="' + T.guess + '">' +
      (q.u[L] ? '<span>' + esc(q.u[L]) + '</span>' : '') + '</label><button type="submit">' + T.go + '</button></form>' +
      '<p class="smd-err" role="status"></p>';
    var form = box.querySelector('form'), input = box.querySelector('input');
    bindFormat(input);
    if (started) input.focus({ preventScroll: true });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var g = parse(input.value);
      if (isNaN(g)) { box.querySelector('.smd-err').textContent = T.empty; return; }
      if (g <= 0) { box.querySelector('.smd-err').textContent = T.neg; return; }
      started = true;
      if (window.paFx && paFx.an('aufloesung')) suspense(q, g); else reveal(q, g);
    });
  }

  function suspense(q, g) {
    var u = q.u[L] ? ' ' + esc(q.u[L]) : '', fertig = false, t0 = null, start = q.a / 1000;
    box.innerHTML = head() + '<h3 class="smd-q small">' + esc(q.q[L]) + '</h3>' +
      '<button type="button" class="smd-sus"><small>' + T.sus + '</small><b aria-hidden="true"></b><span>' + u + '</span>' +
      '<em>' + T.yours + ': ' + nf(g, 3) + u + '</em><i>' + T.skip + '</i></button>';
    var btn = box.querySelector('.smd-sus'), z = btn.querySelector('b');
    function ende() { if (fertig) return; fertig = true; clearTimeout(netz); reveal(q, g, true); }
    var netz = setTimeout(ende, 2600);
    btn.addEventListener('click', ende);
    btn.focus({ preventScroll: true });
    requestAnimationFrame(function s(t) {
      if (fertig) return;
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / 1700), v = start * Math.pow(q.a / start, 1 - Math.pow(1 - p, 4));
      z.textContent = nf(p < 1 ? v : q.a, p < 1 && v >= 100 ? 0 : q.dec);
      z.style.transform = 'scale(' + (1 + 0.04 * Math.sin(p * Math.PI * 10) * (1 - p)).toFixed(3) + ')';
      if (p < 1) requestAnimationFrame(s); else setTimeout(ende, 350);
    });
  }

  function hoch(el, ziel, dauer) {
    var t0 = null;
    el.textContent = '0';
    requestAnimationFrame(function s(t) {
      if (t0 === null) t0 = t;
      var p = Math.min(1, (t - t0) / dauer);
      el.textContent = nf(Math.round(ziel * (1 - Math.pow(1 - p, 3))), 0);
      if (p < 1) requestAnimationFrame(s);
    });
    setTimeout(function () { el.textContent = nf(ziel, 0); }, dauer + 400);
  }

  function reveal(q, g, spannend) {
    var p = points(g, q.a), dev = (g - q.a) / q.a * 100;
    total += p;
    results.push({ q: q, g: g, p: p });
    var u = q.u[L] ? ' ' + esc(q.u[L]) : '';
    var devTxt = Math.abs(dev) < 1 ? T.bull : nf(Math.abs(dev), Math.abs(dev) < 10 ? 1 : 0) + (/^(en|zh|it|pt|nl|id|tr)$/.test(L) ? '% ' : ' % ') + (dev > 0 ? T.high : T.low);
    box.innerHTML = head(true) +
      '<h3 class="smd-q small">' + esc(q.q[L]) + '</h3>' +
      '<div class="smd-res"><div class="smd-pts"><b>' + nf(p, 0) + '</b> ' + T.pts + '<span>' + verdict(p) + '</span></div>' +
      '<div class="smd-meter"><i style="width:' + (p / 10) + '%"></i></div>' +
      '<div class="smd-vals"><div><small>' + T.right + '</small><b>' + nf(q.a, q.dec) + u + '</b></div>' +
      '<div><small>' + T.yours + '</small><b>' + nf(g, 3) + u + '</b><em>' + devTxt + '</em></div></div>' +
      (q.ex[L] ? '<p class="smd-ex">' + esc(q.ex[L].replace(/ [\u2013\u2014] /g, ', ')) + '</p>' : '') +
      (q.src ? '<p class="smd-src">' + T.src + ': ' + esc(q.src) + '</p>' : '') +
      '<button type="button" class="smd-next">' + (idx < 4 ? T.next : T.last) + '</button></div>';
    var btn = box.querySelector('.smd-next');
    btn.focus({ preventScroll: true });
    if (spannend) {
      hoch(box.querySelector('.smd-pts b'), p, 800);
      if (Math.abs(dev) < 1 && window.paKonfetti) window.paKonfetti(box);
    }
    btn.addEventListener('click', function () { idx++; if (idx < 5) ask(); else end(); });
  }

  function end() {
    var list = results.map(function (r) {
      return '<li><span>' + esc(r.q.q[L]) + '</span><b>' + nf(r.p, 0) + '</b></li>';
    }).join('');
    box.innerHTML = '<div class="smd-end"><small>' + T.total + '</small><div class="smd-sum">' + nf(total, 0) + '</div>' +
      '<div class="smd-of">' + T.of + '</div><p class="smd-msg">' + message(total) + '</p><ol>' + list + '</ol>' +
      '<div class="smd-btns"><button type="button" class="smd-again">' + T.again + '</button><a href="#bald" class="smd-app">' + T.app + '</a></div></div>';
    var soon = document.getElementById('bald') || document.getElementById('soon');
    if (soon) box.querySelector('.smd-app').setAttribute('href', '#' + soon.id);
    box.querySelector('.smd-again').addEventListener('click', newRound);
    box.querySelector('.smd-again').focus({ preventScroll: true });
  }

  var css = document.createElement('style');
  css.textContent =
    '.cta-try{display:inline-flex;align-items:center;margin:0 0 0 10px;padding:14px 20px;border-radius:14px;border:1px solid var(--border);' +
    'color:var(--text);text-decoration:none;font-weight:700;transition:border-color .15s,background .15s}' +
    '.cta-try:hover{border-color:var(--accent);background:var(--muted)}' +
    '@media (max-width:560px){.cta-try{margin:10px 0 0}}' +
    '.smd{background:var(--surface);border:1px solid var(--border);border-radius:24px;padding:26px;box-shadow:0 30px 70px -40px rgba(0,0,0,.7)}' +
    '.smd-top{display:flex;align-items:center;gap:14px;font-size:14px;color:var(--text-2);font-weight:600;margin-bottom:20px}' +
    '.smd-top b{margin-left:auto;color:var(--accent);font-size:15px}' +
    '.smd-dots{display:flex;gap:6px}.smd-dots i{width:9px;height:9px;border-radius:50%;background:var(--muted)}' +
    '.smd-dots i.done{background:var(--accent)}.smd-dots i.now{background:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 30%,transparent)}' +
    '.smd-cat{display:inline-block;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent);margin-bottom:8px}' +
    '.smd-q{font-size:clamp(21px,3vw,27px);line-height:1.3;margin:0 0 22px}.smd-q.small{font-size:18px;color:var(--text-2);font-weight:600;margin-bottom:16px}' +
    '.smd-form{display:flex;gap:10px;flex-wrap:wrap}' +
    '.smd-in{flex:1 1 240px;min-width:0;display:flex;align-items:center;gap:10px;background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:0 16px}' +
    '.smd-in:focus-within{border-color:var(--accent)}' +
    '.smd-in input{flex:1;min-width:0;background:none;border:0;outline:0;color:var(--text);font-family:inherit;font-size:22px;font-weight:700;line-height:1;padding:15px 0}' +
    '.smd-in span{color:var(--text-2);font-weight:700;white-space:nowrap}' +
    '@media (max-width:560px){.smd-in span{white-space:normal;max-width:45%;text-align:right;font-size:14px;line-height:1.2;overflow-wrap:anywhere}}' +
    '.smd button,.smd .smd-app{border:0;border-radius:14px;padding:14px 22px;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;cursor:pointer;text-decoration:none;' +
    'background:linear-gradient(90deg,var(--accent),var(--accent-2,var(--accent)));color:var(--on-accent,#1A1300)}' +
    '.smd button:focus-visible,.smd .smd-app:focus-visible{outline:2px solid var(--text);outline-offset:2px}' +
    '.smd .smd-sus{display:block;width:100%;padding:24px 20px 18px;text-align:center;background:var(--bg);color:var(--text);border:1px solid color-mix(in srgb,var(--accent) 60%,transparent);border-radius:18px}' +
    '.smd-sus small{display:block;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}' +
    '.smd-sus b{display:block;min-height:1.15em;margin:12px 0 2px;font-size:clamp(34px,8vw,56px);line-height:1.15;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums}' +
    '.smd-sus span{color:var(--text-2);font-size:18px}.smd-sus em{display:block;margin-top:14px;font-style:normal;font-weight:600;font-size:15px;color:var(--text-2)}' +
    '.smd-sus i{display:block;margin-top:8px;font-style:normal;font-weight:500;font-size:13px;color:var(--text-2)}' +
    '.smd-err{min-height:1.3em;margin:10px 0 0;color:#FF8A7A;font-size:14px}' +
    '.smd-pts{display:flex;align-items:baseline;gap:8px;color:var(--text-2);font-weight:600}' +
    '.smd-pts b{font-size:48px;line-height:1;color:var(--accent);letter-spacing:-.02em}' +
    '.smd-pts span{margin-left:auto;font-size:18px;font-weight:800;color:var(--text)}' +
    '.smd-meter{height:8px;border-radius:99px;background:var(--muted);margin:14px 0 20px;overflow:hidden}' +
    '.smd-meter i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--accent-2,var(--accent)),var(--accent));animation:smd-grow .7s ease-out}' +
    '@keyframes smd-grow{from{width:0}}' +
    '.smd-vals{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}' +
    '.smd-vals div{background:var(--bg);border:1px solid var(--border);border-radius:14px;padding:12px 14px}' +
    '.smd-vals small{display:block;color:var(--text-2);font-size:13px}.smd-vals b{font-size:19px}' +
    '.smd-vals em{display:block;font-style:normal;font-size:13px;color:var(--text-2);margin-top:2px}' +
    '.smd-ex{margin:0 0 6px;color:var(--text)}.smd-src{margin:0 0 18px;font-size:13px;color:var(--text-2)}' +
    '.smd-end{text-align:center}.smd-end small{color:var(--text-2);font-weight:600}' +
    '.smd-sum{font-size:64px;font-weight:800;line-height:1.1;color:var(--accent);letter-spacing:-.03em}' +
    '.smd-of{color:var(--text-2)}.smd-msg{font-size:20px;font-weight:700;margin:14px 0 18px}' +
    '.smd-end ol{list-style:none;padding:0;margin:0 0 22px;text-align:left;display:grid;gap:6px}' +
    '.smd-end li{display:flex;gap:12px;justify-content:space-between;background:var(--bg);border:1px solid var(--border);border-radius:12px;padding:10px 14px;font-size:14px}' +
    '.smd-end li span{color:var(--text-2)}.smd-end li b{color:var(--accent);white-space:nowrap}' +
    '.smd-btns{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}' +
    '.smd .smd-app{background:var(--muted);color:var(--text)}' +
    '@media (max-width:560px){.smd{padding:20px;border-radius:20px}.smd-vals{grid-template-columns:1fr}.smd-pts b{font-size:40px}.smd-form button{flex:1 1 100%}}';
  document.head.appendChild(css);
  box.classList.add('smd');
  function los() {
    var x = window.SM_DEMO_L;
    if (L !== 'de' && L !== 'en') {
      if (x) all.forEach(function (q, i) { if (x[i]) { q.q[L] = x[i][0]; q.u[L] = x[i][1]; q.ex[L] = x[i][2]; } });
      if (x) all = all.filter(function (q) { return q.q[L]; }); else L = 'en';
    }
    newRound();
  }
  if (L === 'de' || L === 'en') los();
  else {
    var s = document.createElement('script');
    s.src = (document.documentElement.getAttribute('data-pa-pagelang') === 'de' ? '' : '../') + 'fragen/' + L + '.js';
    s.onload = s.onerror = los;
    document.head.appendChild(s);
  }
})();
