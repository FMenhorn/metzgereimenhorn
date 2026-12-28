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

// Aktuelle Zeit in Ehingen (unabhängig von der Zeitzone des Besuchers)
function localNow() {
  try {
    var d = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Berlin' }));
    if (!isNaN(d)) return d;
  } catch (e) {}
  return new Date();
}
function isoDay(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

// Gesetzlicher Feiertag in Bayern → Name, sonst ''. Mariä Himmelfahrt (15.8.) gilt nicht in
// jeder Gemeinde und fehlt deshalb bewusst; bei Bedarf als Schließzeit im CMS eintragen.
function holidayName(d) {
  var fixed = { '1-1': 'Neujahr', '1-6': 'Heilige Drei Könige', '5-1': 'Tag der Arbeit', '10-3': 'Tag der Deutschen Einheit',
                '11-1': 'Allerheiligen', '12-25': '1. Weihnachtstag', '12-26': '2. Weihnachtstag' };
  var f = fixed[(d.getMonth() + 1) + '-' + d.getDate()];
  if (f) return f;
  // Ostersonntag (gregorianische Osterformel)
  var y = d.getFullYear(), a = y % 19, b = Math.floor(y / 100), c = y % 100;
  var h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  var n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  var month = Math.floor(n / 31) - 1, day = (n % 31) + 1;
  var moving = { '-2': 'Karfreitag', '1': 'Ostermontag', '39': 'Christi Himmelfahrt', '50': 'Pfingstmontag', '60': 'Fronleichnam' };
  for (var off in moving) if (isoDay(new Date(y, month, day + Number(off))) === isoDay(d)) return moving[off];
  return '';
}

// Uhrzeit "13.00" oder "13:00" → Minuten seit Mitternacht, sonst null
function timeToMin(t) {
  var r = /^\s*(\d{1,2})[.:](\d{2})/.exec(t || '');
  return r ? +r[1] * 60 + +r[2] : null;
}
function minToTime(m) { return Math.floor(m / 60) + '.' + String(m % 60).padStart(2, '0'); }

// Schließzeiten aus dem CMS (site.closures: text, from, to als JJJJ-MM-TT; optional
// timeFrom/timeTo: dann nur in diesem Zeitraum des Tages geschlossen, sonst ganztägig)
function siteClosures() {
  return (window.SITE_CLOSURES || []).map(function (c) {
    var from = String(c.from || '').slice(0, 10), to = String(c.to || c.from || '').slice(0, 10);
    var a = timeToMin(c.timeFrom), b = timeToMin(c.timeTo);
    return { text: (c.text || '').trim(), from: from, to: to, allDay: a === null && b === null,
             start: a === null ? 0 : a, end: b === null ? 1440 : b };
  }).filter(function (c) { return /^\d{4}-\d{2}-\d{2}$/.test(c.from) && c.to >= c.from; });
}

// Öffnungsstatus live aus Öffnungszeiten, Feiertagen und Schließzeiten (jede Minute aktualisiert)
(function () {
  var els = document.querySelectorAll('[data-openstatus]');
  if (!els.length) return;
  function update() {
    var now = localNow();
    var today = isoDay(now);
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
    var closures = siteClosures().filter(function (c) { return today >= c.from && today <= c.to; });
    var fullDay = closures.filter(function (c) { return c.allDay; })[0];
    var partial = closures.filter(function (c) { return !c.allDay; });
    var reason = fullDay ? fullDay.text : holidayName(now);
    var closedToday = !!fullDay || !!reason;
    var current = intervals.filter(function (iv) { return m >= iv[0] && m < iv[1]; })[0];
    var open = !closedToday && !!current && !partial.some(function (c) { return m >= c.start && m < c.end; });
    // Schließt heute früher als üblich? Dann dazuschreiben.
    var early = open ? partial.filter(function (c) { return c.start > m && c.start < current[1]; }).map(function (c) { return c.start; }).sort(function (a, b) { return a - b; })[0] : undefined;
    if (today.slice(5) === '12-24' && m >= 14 * 60) open = false; // Heiligabend: Ladenschluss 14 Uhr
    var label = open ? 'Jetzt geöffnet' + (early !== undefined ? ' · schließt um ' + minToTime(early) + ' Uhr' : '')
      : closedToday ? 'Heute geschlossen' + (reason ? ' · ' + reason : '') : 'Aktuell geschlossen';
    els.forEach(function (el) {
      var text = el.querySelector('[data-openstatus-text]');
      var dot = el.querySelector('[data-openstatus-dot]');
      if (text) text.textContent = label;
      if (dot) dot.style.background = open ? '#3a9b5c' : '#b07a52';
    });
  }
  update();
  setInterval(update, 60000);
})();

// Hinweis auf Betriebsurlaub: ab 14 Tage vorher bis zum letzten Schließtag
(function () {
  var els = document.querySelectorAll('[data-closure-notice]');
  if (!els.length) return;
  var now = localNow(), today = isoDay(now);
  var soon = isoDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 14));
  function de(iso, year) { var p = iso.split('-'); return p[2] + '.' + p[1] + '.' + (year ? p[0] : ''); }
  var lines = siteClosures().filter(function (c) { return c.to >= today && c.from <= soon; })
    .sort(function (a, b) { return a.from < b.from ? -1 : 1; })
    .map(function (c) {
      var days = c.from === c.to ? 'am ' + de(c.from, true) : 'vom ' + de(c.from, c.from.slice(0, 4) !== c.to.slice(0, 4)) + ' bis ' + de(c.to, true);
      var time = c.allDay ? '' : c.end === 1440 ? ' ab ' + minToTime(c.start) + ' Uhr' : c.start === 0 ? ' bis ' + minToTime(c.end) + ' Uhr'
        : ' von ' + minToTime(c.start) + ' bis ' + minToTime(c.end) + ' Uhr';
      return (c.text ? c.text + ': ' + days : days.charAt(0).toUpperCase() + days.slice(1)) + time + ' geschlossen.';
    });
  if (!lines.length) return;
  els.forEach(function (el) { el.textContent = lines.join(' '); el.hidden = false; });
})();

// Wochenangebote nach Ablauf (offers.validUntil, JJJJ-MM-TT) ausblenden
(function () {
  var el = document.querySelector('[data-valid-until]');
  if (!el) return;
  var until = el.getAttribute('data-valid-until');
  if (!/^\d{4}-\d{2}-\d{2}/.test(until)) return;
  var today = isoDay(localNow());
  if (today <= until.slice(0, 10)) return;
  document.querySelectorAll('[data-offers-current]').forEach(function (e) { e.hidden = true; e.style.display = 'none'; });
  document.querySelectorAll('[data-offers-expired]').forEach(function (e) { e.hidden = false; });
})();
