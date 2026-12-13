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
    var intervals = [];
    if (day === 1) intervals = [[420, 780]];                  // Mo 7–13
    else if (day >= 2 && day <= 5) intervals = [[420, 780], [900, 1080]]; // Di–Fr 7–13, 15–18
    else if (day === 6) intervals = [[420, 720]];             // Sa 7–12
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
