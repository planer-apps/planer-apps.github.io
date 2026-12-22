(function () {
  var AN = {
    licht: true,
    zaehler: false,
    story: true,
    karten: true,
    roller: true,
    aufloesung: true,
    seiten: true,
    helfer: true,
    hintergrund: true,
    woerter: true       // 10 Überschriften Wort für Wort
  };
  var root = document.documentElement, eigene = {};
  try { eigene = JSON.parse(localStorage.getItem('pa_fx2') || '{}') || {}; } catch (e) {}
  var ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.paFx = {
    ruhig: ruhig,
    standard: AN,
    gewaehlt: function (k) { return typeof eigene[k] === 'boolean' ? eigene[k] : AN[k]; },
    an: function (k) { return !ruhig && this.gewaehlt(k); }
  };
  for (var k in AN) if (window.paFx.an(k)) root.classList.add('fx-' + k);
  if (window.paFx.an('woerter')) {
    root.classList.add('fx-warten');
    setTimeout(function () { root.classList.remove('fx-warten'); }, 1500);
  }
  if (window.paFx.an('seiten')) {
    var s = document.createElement('style');
    s.textContent = '@view-transition{navigation:auto}';
    document.head.appendChild(s);
    if (!('onpagereveal' in window)) root.classList.add('fx-seiten-einfach');
  }
})();
