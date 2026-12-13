// Mobiles Hamburger-Menü (Toggle + a11y)
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;
  function setOpen(open) {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
  }
  toggle.addEventListener('click', function () {
    setOpen(!nav.classList.contains('is-open'));
  });
  // Schließen bei Klick auf einen Link
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  // Schließen mit Escape
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setOpen(false);
  });
})();

// Foto-Slider auf der Startseite (Crossfade, Auto-Advance alle 3800 ms)
(function () {
  var slides = document.querySelectorAll('[data-slide]');
  var dots = document.querySelectorAll('[data-dot]');
  if (slides.length < 2) return;
  var idx = 0;
  setInterval(function () {
    idx = (idx + 1) % slides.length;
    slides.forEach(function (s, i) { s.style.opacity = i === idx ? '1' : '0'; });
    dots.forEach(function (d, i) {
      d.style.width = i === idx ? '22px' : '8px';
      d.style.background = i === idx ? '#fff' : 'rgba(255,255,255,.45)';
    });
  }, 3800);
})();

// Öffnungsstatus live aus den Öffnungszeiten berechnen (aktualisiert jede Minute)
(function () {
  var els = document.querySelectorAll('[data-openstatus]');
  if (!els.length) return;
  function update() {
    var now = new Date();
    var day = now.getDay();                       // 0 = So, 1 = Mo, ...
    var m = now.getHours() * 60 + now.getMinutes();
    // Zeiten kommen aus src/_data/site.json (window.SITE_HOURS, im Layout eingebettet).
    // Format je Zeitspanne z. B. "7.00 – 13.00 Uhr"; Zeilen ohne Uhrzeit = geschlossen.
    var intervals = [];
    (window.SITE_HOURS || []).forEach(function (row) {
      var days = (row.days || []).map(Number);
      if (days.indexOf(day) === -1) return;
      (row.times || []).forEach(function (t) {
        var r = /(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/.exec(t);
        if (r) intervals.push([+r[1] * 60 + +r[2], +r[3] * 60 + +r[4]]);
      });
    });
    var open = intervals.some(function (iv) { return m >= iv[0] && m < iv[1]; });
    els.forEach(function (el) {
      var text = el.querySelector('[data-openstatus-text]');
      var dot = el.querySelector('[data-openstatus-dot]');
      if (text) text.textContent = open ? 'Jetzt geöffnet' : 'Aktuell geschlossen';
      if (dot) dot.style.background = open ? '#3a9b5c' : '#b07a52';
    });
  }
  update();
  setInterval(update, 60000);
})();

// Google Maps erst nach Klick laden (Zwei-Klick-Lösung, Datenschutz)
(function () {
  document.querySelectorAll('[data-map-load]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.closest('[data-map]');
      var iframe = document.createElement('iframe');
      iframe.src = btn.getAttribute('data-src');
      iframe.title = 'Karte: Standort der Metzgerei Menhorn';
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      box.innerHTML = '';
      box.appendChild(iframe);
    });
  });
})();
