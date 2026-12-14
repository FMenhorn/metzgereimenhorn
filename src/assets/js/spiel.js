/* Theken-Spiel „Darf’s a bissel mehr sei?" — Metzgerei Menhorn
 *
 * Modus „theke" (Hauptspiel): Du bist der Metzger. Halten = schneiden, loslassen = servieren.
 *   Zu viel auf der Waage? Dann fragt der Metzger „Derf’s a weng mehr sei?" — Kunde sagt ja/nein.
 * Modus „kunde" (Bonus): Du bist der Kunde. Der Metzger schneidet stückweise und fragt jedes Mal;
 *   rechtzeitig „Na, langt!" sagen, sonst is der Geldbeutel leer.
 *
 * Alles im Browser: Canvas (320×200, Pixel-Look), WebAudio-Töne, Highscore im localStorage.
 */
(function () {
  'use strict';
  var root = document.getElementById('game');
  if (!root) return;

  // ---------- DOM ----------
  function q(s) { return root.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  var cv = q('[data-canvas]');
  var ctx = cv.getContext('2d');
  var W = 320, H = 200;
  ctx.imageSmoothingEnabled = false;
  var stage = q('.game-stage');
  var bubbleC = q('[data-bubble-customer]');
  var bubbleB = q('[data-bubble-butcher]');
  var floatEl = q('[data-float]');
  var hudL = [q('[data-hud-label-1]'), q('[data-hud-label-2]'), q('[data-hud-label-3]')];
  var hudV = [q('[data-hud-1]'), q('[data-hud-2]'), q('[data-hud-3]')];
  var btnSlice = q('[data-control="slice"]');
  var answerBox = q('[data-control="answer"]');
  var answerBtns = qa('[data-answer]');
  var timerBox = q('[data-answer-timer]');
  var timerFill = q('[data-answer-timer-fill]');
  var gaugeFill = q('[data-gauge-fill]'), gaugeZone = q('[data-gauge-zone]'), gaugeTarget = q('[data-gauge-target]');
  var gaugeW = q('[data-gauge-weight]'), gaugeGoal = q('[data-gauge-goal]');
  var soundBtn = q('[data-sound]');
  var help = q('[data-help]');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Speicher (nur lokal) ----------
  function load(k, d) { try { var v = localStorage.getItem('mm-spiel-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem('mm-spiel-' + k, JSON.stringify(v)); } catch (e) {} }
  var best = { theke: load('best-theke', 0), kunde: load('best-kunde', 0) };
  var muted = load('mute', false);

  // ---------- Hilfen ----------
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function fmt(s, o) { return s.replace(/\{(\w+)\}/g, function (_, k) { return o[k]; }); }
  function euro(v) { return v.toFixed(2).replace('.', ',') + ' €'; }

  // ---------- Sortiment ----------
  var PRODUCTS = [
    { name: 'Stadtwurst', casing: '#c43a2f', meat: '#f4aaa2', price: 1.49 },
    { name: 'Gelbwurst', casing: '#eadba0', meat: '#f8eecd', price: 1.39 },
    { name: 'Bierschinken', casing: '#b8473c', meat: '#f0a39a', dots: '#c9574c', price: 1.89 },
    { name: 'Jagdwurst', casing: '#a8362c', meat: '#eea197', dots: '#cf6a5e', price: 1.59 },
    { name: 'Leberkäs', casing: '#8a5a2b', meat: '#eaa98a', block: true, price: 1.29 },
    { name: 'Presssack', casing: '#6b4a3a', meat: '#c98f86', dots: '#f3e3d0', price: 1.19 },
    { name: 'Schinkenkrakauer', casing: '#9a3b2a', meat: '#e88f84', dots: '#b44a3c', price: 1.99 },
    { name: 'Grünländer', casing: '#e9c46a', meat: '#fbe7a1', block: true, price: 1.85 }
  ];

  // ---------- Kundschaft (fränkisch) ----------
  var SKIN = ['#f1c7a5', '#e3b08a', '#c98e62', '#f5d2b8'];
  var TYPES = {
    oma:      { w: 3, top: '#8e5bb5', bottom: '#5b3a7a', hair: '#dcdcdc', style: 'bun', bag: true,
                accept: 0.95, k: 1.3, pat: [13, 16], grams: [100, 150, 200, 250],
                lines: ['Grüß Gott, Bub! {g} Gramm {p}, gell?', '{g} Gramm {p}, bittschön.', 'Servus! {g} Gramm {p} für’n Opa.'] },
    grantler: { w: 2, top: '#6d7580', bottom: '#3d434b', hair: '#5a4632', style: 'hat', stache: '#5a4632',
                accept: 0.45, k: 3.5, pat: [7, 9], grams: [150, 200, 250, 300],
                lines: ['{g} Gramm {p}. Aber fei zackig!', '{g} Gramm {p}. Und ned so trödeln!', '{g} Gramm {p}. Genau {g}!'] },
    bub:      { w: 2, top: '#3fbf6f', bottom: '#2f4f8f', hair: '#8a5a2b', style: 'cap', small: true,
                accept: 0.9, k: 1.1, pat: [10, 12], grams: [50, 100, 100, 150],
                lines: ['{g} Gramm {p}! Krieg i a Radla Worscht?', 'Mei Mama will {g} Gramm {p}!'] },
    wirt:     { w: 2, top: '#2e6b3a', bottom: '#6b4a2b', hair: '#3b2a1e', style: 'short', beard: '#3b2a1e', belly: true,
                accept: 0.8, k: 1.6, pat: [10, 13], grams: [300, 400, 500],
                lines: ['{g} Gramm {p} fürs Wirtshaus, gell!', 'Servus! {g} Gramm {p} — mir ham heut Kerwa!'] },
    frau:     { w: 3, top: '#2f6bff', bottom: '#1d2f55', hair: '#b5532e', style: 'long',
                accept: 0.7, k: 2.2, pat: [9, 12], grams: [100, 150, 200, 250],
                lines: ['Grüß Gott! I hätt gern {g} Gramm {p}.', 'Servus! {g} Gramm {p}, bitte.', 'Hallo! {g} Gramm {p}, wenn’s geht.'] }
  };
  // Spezialgäste: selten, höchstens einmal pro Schicht, doppelte Punkte
  var SPECIALS = {
    pfarrer: { title: 'Der Herr Pfarrer', top: '#1d1d24', bottom: '#1d1d24', hair: '#9a9a9a', style: 'short', collar: true, special: true,
               accept: 0.85, k: 1.5, pat: [12, 15], grams: [150, 200, 250], arrive: 'bell',
               lines: ['Grüß Gott, mei Sohn! {g} Gramm {p} fürs Pfarrhaus.', 'Grüß Gott! {g} Gramm {p} für die Haushälterin.'],
               perfect: ['Vergelt’s Gott!', 'Des is a Segen!'],
               accept2: ['Vergelt’s Gott, nimm i mit!', 'Der Herrgott wird’s verzeihn!'],
               reject: ['Maßhalten is a Tugend, mei Sohn!'] },
    kapelle: { title: 'Die Kerwa-Kapelle', top: '#ffffff', bottom: '#6b4a2b', hair: '#3b2a1e', style: 'tracht', braces: true, trumpet: true, special: true,
               accept: 0.95, k: 0.8, pat: [15, 18], grams: [2000], arrive: 'oompah',
               lines: ['Servus! Mir san die Kerwa-Kapelle — 2 Kilo {p}!', 'Zwaa Kilo {p}! Mir ham an Mordshunger!'],
               perfect: ['Bassd! Tätärätää!', 'Prost — des is a Musi!'],
               accept2: ['Je mehr, desto lustiger!', 'Freilich, mir san zu acht!'],
               reject: ['Na, so vill Musi hamma ned!'] }
  };
  var PLAYER = { top: '#ffd23f', bottom: '#1d2f55', hair: '#3b2a1e', style: 'short', skin: '#f1c7a5' };

  var L = {
    ask: "Derf’s a weng mehr sei?",
    perfect: ['Bassd scho!', "Wie g’molt!", 'Des is fei genau!', 'Respekt, Meister!'],
    accept: ['Freilich!', 'Bassd scho, nimm i mit!', 'Gern, is ja bald Sonndooch!', 'No freilich, her damit!'],
    reject: ["Na! Des is fei z’viel!", "I hab {g} Gramm g’sacht!", "Etz übertreibst’s aber!"],
    underS: ['A weng weng … bassd scho.', 'Hm, a bissla mehr hätt’s sei derfn.'],
    underB: ['Des is ja gar nix!', "Etz schneid halt g’scheit!"],
    leave: ["Etz langt’s mer!", 'I geh zum Bäck!', 'Des dauert mer zu lang!'],
    radla: 'Do, a Radla für di!',
    radlaThanks: 'Dankschee!',
    // Bonus-Modus
    order: 'I hätt gern {g} Gramm {p}.',
    yes: ['Gern!', 'Freilich!', 'Machmer!'],
    stop: ['Bassd!', 'Recht so.', 'Gut.'],
    silence: 'Schweigen hassd ja!',
    sneaky: 'Hoppla, a Radla is no dazugrutscht!',
    broke: 'Geldbeutel leer!'
  };

  // ---------- Ton (WebAudio, 8-Bit) ----------
  var ac = null, hum = null;
  function audio() {
    if (muted) return null;
    if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  function tone(f, d, type, v, delay, slide) {
    var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0);
    var o = a.createOscillator(), g = a.createGain();
    o.type = type || 'square';
    o.frequency.setValueAtTime(f, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + d);
    g.gain.setValueAtTime(v || 0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    o.connect(g); g.connect(a.destination);
    o.start(t0); o.stop(t0 + d + 0.02);
  }
  var SFX = {
    tick: function () { tone(900, 0.03, 'triangle', 0.03, 0, 600); },
    ding: function () { tone(988, 0.09, 'square', 0.06); tone(1319, 0.3, 'square', 0.06, 0.09); },
    coin: function () { tone(1046, 0.07, 'square', 0.05); tone(1568, 0.18, 'square', 0.05, 0.07); },
    buzz: function () { tone(150, 0.35, 'sawtooth', 0.07, 0, 90); },
    ask: function () { tone(523, 0.08, 'triangle', 0.08); tone(659, 0.08, 'triangle', 0.08, 0.1); tone(784, 0.16, 'triangle', 0.08, 0.2); },
    drum: function () { for (var i = 0; i < 6; i++) tone(220 + i * 30, 0.05, 'square', 0.03, i * 0.12); },
    step: function () { tone(180, 0.04, 'triangle', 0.03); },
    start: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.12, 'square', 0.05, i * 0.1); }); },
    end: function () { [784, 659, 523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.14, 'square', 0.05, i * 0.12); }); },
    // Klassischer Türgong „Ding-Dong": Glockenklang aus Grundton + unharmonischen Obertönen, langes Ausklingen
    door: function () {
      [[659.3, 0], [523.3, 0.42]].forEach(function (n) {
        [[1, 0.07, 1.4], [2.0, 0.025, 0.9], [2.76, 0.018, 0.6], [5.4, 0.008, 0.3]].forEach(function (p) {
          tone(n[0] * p[0], p[2], 'sine', p[1], n[1]);
        });
      });
    },
    bell: function () { [0, 0.28, 0.56].forEach(function (d) { tone(1568, 0.45, 'triangle', 0.07, d); tone(2349, 0.3, 'sine', 0.03, d); }); },
    oompah: function () { [[147, 0], [440, 0.18], [110, 0.36], [440, 0.54], [147, 0.72], [587, 0.9]].forEach(function (n) { tone(n[0], 0.16, n[0] < 200 ? 'triangle' : 'square', 0.06, n[1]); }); },
    sad: function () { [392, 370, 349, 330].forEach(function (f, i) { tone(f, 0.18, 'triangle', 0.06, i * 0.16); }); }
  };
  function sfx(n) { if (!muted && SFX[n]) SFX[n](); }
  function humStart() {
    return; // Aufladegeräusch bewusst entfernt (Inhaber-Wunsch)
    var a = audio(); if (!a || hum) return;
    var o = a.createOscillator(), g = a.createGain();
    o.type = 'sawtooth'; o.frequency.value = 80; g.gain.value = 0.025;
    o.connect(g); g.connect(a.destination); o.start();
    hum = { o: o, g: g };
  }
  function humSet(rate) { if (hum) hum.o.frequency.value = 70 + rate * 0.9; }
  function humStop() { if (hum) { try { hum.g.gain.setTargetAtTime(0.0001, ac.currentTime, 0.03); hum.o.stop(ac.currentTime + 0.1); } catch (e) {} hum = null; } }
  function setMuted(m) {
    muted = m; save('mute', m);
    soundBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
    soundBtn.setAttribute('aria-label', m ? 'Ton an' : 'Ton aus');
    if (m) humStop();
  }
  setMuted(muted);
  soundBtn.addEventListener('click', function () { setMuted(!muted); });

  // ---------- Zeichnen: Grundformen ----------
  function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function ellipse(cx, cy, rx, ry, c) {
    ctx.fillStyle = c;
    for (var dy = -ry; dy <= ry; dy++) {
      var w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry || 1))));
      ctx.fillRect(Math.round(cx - w), Math.round(cy + dy), w * 2 + 1, 1);
    }
  }
  function text(s, x, y, c, align) {
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = c; ctx.fillText(s, Math.round(x), Math.round(y));
  }
  function heart(x, y, c) {
    var m = ['01100110', '11111111', '11111111', '01111110', '00111100', '00011000'];
    for (var j = 0; j < m.length; j++) for (var i = 0; i < 8; i++) if (m[j][i] === '1') rect(x + i, y + j, 1, 1, c);
  }

  // ---------- Szene ----------
  var logo = new Image(); logo.src = '/assets/images/mm-logo-swung-1024.png';
  var HANG = [0, 3, 1, 6, 2, 5, 0, 3];
  function drawRoom(t) {
    // Wand + Fliesen
    rect(0, 0, W, 150, '#f5efe6');
    for (var x = 0; x < W; x += 16) rect(x, 16, 1, 132, '#e7ddc9');
    for (var y = 16; y < 150; y += 16) rect(0, y, W, 1, '#e7ddc9');
    // Schild
    rect(0, 0, W, 16, '#0a1f3d');
    rect(0, 16, W, 2, '#2f6bff');
    text('METZGEREI MENHORN', W / 2, 12, '#ffd23f', 'center');
    if (logo.complete && logo.naturalWidth) { ctx.drawImage(logo, 74, 1, 15, 14); ctx.drawImage(logo, 231, 1, 15, 14); }
    // Wurst-Stange
    rect(128, 26, 186, 2, '#7f8b99');
    for (var i = 0; i < 8; i++) {
      var p = PRODUCTS[HANG[i]];
      var sx = 138 + i * 22 + Math.round(Math.sin(t * 1.6 + i) * 1);
      rect(sx + 2, 28, 1, 5, '#8b6b4a');
      var len = 18 + (i % 3) * 4;
      rect(sx, 33, 6, len, p.casing);
      rect(sx + 1, 33 + len, 4, 1, p.casing);
      rect(sx + 1, 34, 1, len - 2, 'rgba(255,255,255,.35)');
    }
    // Fußleiste + Boden (Kundenseite)
    rect(0, 148, 120, 3, '#13315c');
    for (var fy = 151; fy < H; fy += 7) for (var fx = 0; fx < 120; fx += 8) rect(fx, fy, 8, 7, ((fx / 8 + Math.floor((fy - 151) / 7)) % 2) ? '#e2d5b9' : '#f2e9d6');
  }
  function drawCounter(st) {
    rect(118, 126, 202, 74, '#13315c');
    rect(116, 122, 204, 4, '#dfe6ee');
    rect(116, 126, 204, 2, '#9aa6b5');
    // Vitrine
    rect(124, 148, 190, 42, '#a9d6ea');
    rect(124, 178, 190, 12, '#e9f4fa');
    for (var i = 0; i < 7; i++) {
      var p = PRODUCTS[i % PRODUCTS.length];
      var x = 130 + i * 26;
      if (p.block) { rect(x, 168, 18, 10, p.casing); rect(x + 1, 169, 16, 8, p.meat); }
      else { rect(x, 170, 20, 8, p.casing); ellipse(x, 174, 2, 4, p.meat); }
      rect(x + 4, 182, 10, 5, '#ffffff'); rect(x + 5, 184, 8, 1, '#e8453c');
    }
    rect(130, 152, 30, 2, 'rgba(255,255,255,.65)'); rect(136, 156, 18, 2, 'rgba(255,255,255,.45)');
    rect(124, 148, 190, 1, '#7fb6cf');
    // Waage-Display (auf der Front)
    rect(126, 131, 42, 13, '#0b1a12');
    var g = st ? Math.round(st.weight) : 0;
    text(g < 1000 ? ('000' + g).slice(-3) + 'g' : (g / 1000).toFixed(1).replace('.', ',') + 'kg', 129, 141, st && st.over ? '#ff7a70' : '#7cff9b');
  }
  function drawScale(st) {
    rect(140, 117, 12, 5, '#9aa6b5');
    rect(124, 114, 44, 3, '#cfd8e3');
    rect(126, 112, 40, 2, '#ffffff');
    if (!st || !st.prod) return;
    var p = st.prod, n = Math.min(st.stack, 14);
    for (var i = 0; i < n; i++) {
      var yy = 110 - i * 2;
      if (p.block) { rect(136, yy - 1, 20, 3, p.casing); rect(137, yy - 1, 18, 2, p.meat); }
      else { ellipse(146, yy, 10, 2, p.casing); ellipse(146, yy, 9, 1, p.meat); }
    }
  }
  function drawSlicer(st, t) {
    var slicing = st && st.cutting;
    rect(176, 112, 50, 12, '#8d99a8');
    rect(176, 112, 50, 2, '#aeb8c5');
    rect(194, 108, 32, 4, '#aeb8c5');
    // Wurst auf dem Schlitten
    if (st && st.prod) {
      var p = st.prod;
      var shake = slicing ? Math.round(Math.sin(t * 40) * 1) : 0;
      var x = 200 + shake;
      if (p.block) { rect(x, 94, 24, 14, p.casing); rect(x, 95, 3, 12, p.meat); }
      else { rect(x, 96, 24, 12, p.casing); rect(x + 4, 97, 18, 2, 'rgba(255,255,255,.3)'); ellipse(x, 102, 3, 6, p.meat); if (p.dots) { rect(x - 1, 100, 1, 1, p.dots); rect(x + 1, 104, 1, 1, p.dots); } }
    }
    // Messer
    var a = st ? st.blade : 0;
    ellipse(190, 102, 13, 13, '#7f8b99');
    ellipse(190, 102, 12, 12, '#e6edf4');
    for (var k = 0; k < 3; k++) {
      var an = a + k * 2.094;
      rect(190 + Math.cos(an) * 8 - 1, 102 + Math.sin(an) * 8 - 1, 2, 2, '#9aa6b5');
    }
    ellipse(190, 102, 3, 3, '#7f8b99');
    rect(176, 88, 14, 4, '#c43a2f'); // Schutzhaube-Griff
  }
  function drawButcher(st, t) {
    var cx = 264, bob = Math.round(Math.sin(t * 2) * 0.6);
    var mood = st ? st.butcherMood : 'happy';
    var slicing = st && st.cutting;
    // Körper
    rect(cx - 18, 72 + bob, 36, 54, '#ffffff');
    rect(cx - 18, 72 + bob, 36, 2, '#e6edf4');
    rect(cx - 12, 84 + bob, 24, 42, '#13315c');
    rect(cx - 12, 84 + bob, 24, 2, '#2f6bff');
    if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, cx - 5, 90 + bob, 10, 9); else rect(cx - 3, 92 + bob, 6, 5, '#ffd23f');
    // Arme
    var reach = slicing ? Math.round(Math.sin(t * 22) * 3) : 0;
    rect(cx - 32, 78 + bob, 16, 8, '#ffffff');
    rect(cx - 46 + reach, 86 + bob, 16, 7, '#ffffff');
    rect(cx - 50 + reach, 87 + bob, 5, 6, '#f1c7a5');
    if (mood === 'ask') { rect(cx + 16, 56 + bob, 7, 22, '#ffffff'); rect(cx + 16, 51 + bob, 7, 6, '#f1c7a5'); }
    else { rect(cx + 16, 76 + bob, 8, 34, '#ffffff'); rect(cx + 16, 108 + bob, 8, 5, '#f1c7a5'); }
    // Kopf
    rect(cx - 8, 54 + bob, 16, 18, '#f1c7a5');
    rect(cx - 9, 60 + bob, 1, 5, '#e3b08a'); rect(cx + 8, 60 + bob, 1, 5, '#e3b08a');
    // Mütze
    rect(cx - 9, 49 + bob, 18, 6, '#ffffff');
    rect(cx - 7, 40 + bob, 14, 10, '#ffffff');
    rect(cx - 9, 42 + bob, 4, 6, '#ffffff'); rect(cx + 5, 42 + bob, 4, 6, '#ffffff');
    rect(cx - 9, 54 + bob, 18, 1, '#cfd8e3');
    // Gesicht
    var blink = (t % 3.7) < 0.12;
    rect(cx - 5, 59 + bob, 2, blink ? 1 : 2, '#1a1a1a'); rect(cx + 3, 59 + bob, 2, blink ? 1 : 2, '#1a1a1a');
    if (mood === 'ask') { rect(cx - 6, 56 + bob, 4, 1, '#5a4632'); rect(cx + 2, 56 + bob, 4, 1, '#5a4632'); }
    if (mood === 'sad') { rect(cx - 6, 57 + bob, 3, 1, '#5a4632'); rect(cx + 3, 57 + bob, 3, 1, '#5a4632'); }
    rect(cx - 6, 64 + bob, 12, 3, '#5a4632'); // Schnauzer
    if (mood === 'sad') rect(cx - 2, 69 + bob, 4, 1, '#8a3a2a');
    else if (mood === 'ask') rect(cx - 1, 68 + bob, 3, 2, '#8a3a2a');
    else { rect(cx - 3, 68 + bob, 6, 1, '#8a3a2a'); rect(cx - 4, 67 + bob, 1, 1, '#8a3a2a'); rect(cx + 3, 67 + bob, 1, 1, '#8a3a2a'); }
  }
  function shade(c) { // etwas dunkler
    var n = parseInt(c.slice(1), 16), r = (n >> 16) * 0.78, g = ((n >> 8) & 255) * 0.78, b = (n & 255) * 0.78;
    return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
  }
  function drawPerson(fx, fy, o, t, mood, walking, silhouette) {
    var s = o.small ? 0.74 : 1;
    function h(v) { return Math.round(v * s); }
    var col = function (c) { return silhouette ? '#3a5079' : c; };
    var skin = col(o.skin || '#f1c7a5');
    var step = walking ? Math.round(Math.sin(t * 14) * 2) : 0;
    var bob = walking ? Math.abs(Math.round(Math.sin(t * 14))) : Math.round(Math.sin(t * 2.4 + fx) * 0.6);
    fy -= bob;
    // Beine + Schuhe
    rect(fx - h(8) + step, fy - h(18), h(7), h(15), col(o.bottom));
    rect(fx + h(1) - step, fy - h(18), h(7), h(15), col(o.bottom));
    rect(fx - h(9) + step, fy - h(3), h(9), h(3), col('#2b2b2b'));
    rect(fx + h(1) - step, fy - h(3), h(10), h(3), col('#2b2b2b'));
    // Körper
    var bw = h(o.belly ? 26 : 20);
    rect(fx - bw / 2, fy - h(42), bw, h(25), col(o.top));
    if (o.belly) { rect(fx + bw / 2 - 1, fy - h(36), h(4), h(16), col(o.top)); rect(fx - bw / 2 + 2, fy - h(38), 2, h(18), col('#d9c9a0')); }
    if (o.style === 'long' && !silhouette) rect(fx - bw / 2, fy - h(42), bw, h(2), shade(o.top));
    // Arm (vorne)
    rect(fx + h(2), fy - h(40), h(6), h(17), col(shade(o.top)));
    rect(fx + h(2), fy - h(24), h(6), h(4), skin);
    if (o.bag) { rect(fx + h(5), fy - h(22), h(9), h(8), col('#7a3b2e')); rect(fx + h(7), fy - h(25), h(5), h(3), col('#5a2a20')); }
    if (o.braces) { rect(fx - bw / 2 + 3, fy - h(42), 2, h(24), col('#4a3220')); rect(fx + bw / 2 - 5, fy - h(42), 2, h(24), col('#4a3220')); rect(fx - bw / 2 + 3, fy - h(32), bw - 6, 2, col('#4a3220')); }
    if (o.collar && !silhouette) rect(fx - 2, fy - h(42), 4, 2, '#ffffff');
    if (o.trumpet && !silhouette) { rect(fx + h(6), fy - h(46), h(14), 2, '#e0b030'); rect(fx + h(18), fy - h(48), 3, 6, '#f2c94c'); rect(fx + h(10), fy - h(44), 2, h(20), '#e0b030'); }
    // Kopf
    var face = mood === 'angry' && !silhouette ? '#f08f7a' : skin;
    rect(fx - h(7), fy - h(56), h(14), h(14), face);
    // Haare / Hut
    var hc = col(o.hair);
    if (o.style === 'bun') { rect(fx - h(8), fy - h(58), h(15), h(5), hc); rect(fx - h(11), fy - h(60), h(6), h(6), hc); rect(fx - h(8), fy - h(55), h(4), h(7), hc); }
    else if (o.style === 'hat') { rect(fx - h(10), fy - h(57), h(21), h(2), col('#4a3a2a')); rect(fx - h(7), fy - h(63), h(14), h(7), col('#5a4632')); rect(fx - h(7), fy - h(58), h(14), h(1), col('#2f6bff')); }
    else if (o.style === 'cap') { rect(fx - h(8), fy - h(60), h(15), h(5), col('#e8453c')); rect(fx + h(5), fy - h(57), h(7), h(2), col('#e8453c')); rect(fx - h(8), fy - h(56), h(4), h(4), hc); }
    else if (o.style === 'tracht') { rect(fx - h(8), fy - h(56), h(4), h(4), hc); rect(fx - h(10), fy - h(57), h(21), h(2), col('#2e5a32')); rect(fx - h(6), fy - h(63), h(12), h(6), col('#2e5a32')); rect(fx - h(6), fy - h(58), h(12), 1, col('#c9a24a')); rect(fx - h(9), fy - h(70), 2, h(9), col('#f3eee2')); }
    else if (o.style === 'long') { rect(fx - h(8), fy - h(59), h(15), h(5), hc); rect(fx - h(9), fy - h(56), h(6), h(16), hc); }
    else { rect(fx - h(8), fy - h(59), h(15), h(4), hc); rect(fx - h(8), fy - h(56), h(4), h(5), hc); }
    if (silhouette) return;
    // Gesicht (Blick nach rechts)
    var blink = ((t + fx * 0.1) % 4.1) < 0.12;
    rect(fx + h(3), fy - h(51), h(2), blink ? 1 : h(2), '#1a1a1a');
    if (mood === 'angry') rect(fx + h(1), fy - h(53), h(5), 1, '#5a2a20');
    if (o.stache) rect(fx + h(1), fy - h(47), h(6), h(2), o.stache);
    if (o.beard) rect(fx - h(2), fy - h(46), h(9), h(5), o.beard);
    var my = fy - h(45);
    if (mood === 'happy') { rect(fx + h(2), my, h(4), 1, '#8a3a2a'); rect(fx + h(1), my - 1, 1, 1, '#8a3a2a'); rect(fx + h(6), my - 1, 1, 1, '#8a3a2a'); }
    else if (mood === 'angry' || mood === 'sad') { rect(fx + h(2), my - 1, h(4), 1, '#8a3a2a'); rect(fx + h(1), my, 1, 1, '#8a3a2a'); rect(fx + h(6), my, 1, 1, '#8a3a2a'); }
    else rect(fx + h(2), my, h(4), 1, '#8a3a2a');
  }

  // ---------- Partikel ----------
  var parts = [];
  function confetti(x, y, n) {
    var cs = ['#ffd23f', '#e8453c', '#3fbf6f', '#2f6bff', '#7fd0ec', '#ffffff'];
    for (var i = 0; i < n; i++) parts.push({ k: 'px', x: x, y: y, vx: rnd(-60, 60), vy: rnd(-110, -40), life: rnd(0.7, 1.3), c: pick(cs) });
  }
  function hearts(x, y) { for (var i = 0; i < 3; i++) parts.push({ k: 'heart', x: x + rnd(-8, 8), y: y, vx: rnd(-10, 10), vy: rnd(-40, -25), life: 1.2, c: '#e8453c' }); }
  function puffs(x, y) { for (var i = 0; i < 6; i++) parts.push({ k: 'px', x: x, y: y, vx: rnd(-40, 40), vy: rnd(-50, -10), life: 0.8, c: '#5a5a5a', size: 3, nograv: true }); }
  function fly(prod, x0, y0, x1, y1, dur, onDone, kind) { parts.push({ k: kind || 'slice', p: prod, x0: x0, y0: y0, x1: x1, y1: y1, t: 0, dur: dur, done: onDone }); }
  function updateParts(dt) {
    for (var i = parts.length - 1; i >= 0; i--) {
      var p = parts[i];
      if (p.k === 'slice' || p.k === 'pkg') {
        p.t += dt;
        if (p.t >= p.dur) { parts.splice(i, 1); if (p.done) p.done(); }
        continue;
      }
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (!p.nograv) p.vy += 220 * dt;
      if (p.life <= 0) parts.splice(i, 1);
    }
  }
  function drawParts() {
    parts.forEach(function (p) {
      if (p.k === 'slice' || p.k === 'pkg') {
        var u = clamp(p.t / p.dur, 0, 1);
        var x = p.x0 + (p.x1 - p.x0) * u, y = p.y0 + (p.y1 - p.y0) * u - Math.sin(u * Math.PI) * 18;
        if (p.k === 'pkg') { rect(x - 7, y - 5, 14, 10, '#fff6dc'); rect(x - 7, y - 1, 14, 2, '#e8453c'); return; }
        ellipse(x, y, 5, 2, p.p.casing); ellipse(x, y, 4, 1, p.p.meat);
      } else if (p.k === 'heart') heart(p.x, p.y, p.c);
      else rect(p.x, p.y, p.size || 2, p.size || 2, p.c);
    });
  }

  // ---------- UI-Helfer ----------
  function bubble(el, txt, cls) {
    if (!txt) { el.hidden = true; return; }
    el.className = 'bubble ' + (el === bubbleC ? 'bubble-left' : 'bubble-right') + (cls ? ' ' + cls : '');
    el.textContent = txt;
    el.hidden = false;
    // Animation neu starten
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
  }
  function floatText(txt, neg) {
    floatEl.textContent = txt;
    floatEl.className = 'float-text' + (neg ? ' neg' : '');
    floatEl.hidden = false;
    floatEl.style.animation = 'none'; void floatEl.offsetWidth; floatEl.style.animation = '';
  }
  // Ansage-Banner (Spezialgast, Endspurt): bleibt ~3 s stehen, unabhängig von den Punkte-Einblendungen
  var banner = document.createElement('div');
  banner.className = 'game-banner'; banner.hidden = true; banner.setAttribute('aria-live', 'polite');
  stage.appendChild(banner);
  var bannerT = null;
  function announce(head, sub) {
    banner.innerHTML = '';
    var h = document.createElement('div'); h.className = 'banner-head'; h.textContent = head;
    var s = document.createElement('div'); s.className = 'banner-sub'; s.textContent = sub;
    banner.appendChild(h); banner.appendChild(s);
    banner.hidden = false;
    banner.style.animation = 'none'; void banner.offsetWidth; banner.style.animation = '';
    clearTimeout(bannerT); bannerT = setTimeout(function () { banner.hidden = true; }, 3200);
  }
  function shake() {
    if (reduceMotion) return;
    stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake');
  }
  function setHud(labels, vals) {
    for (var i = 0; i < 3; i++) { if (labels) hudL[i].textContent = labels[i]; hudV[i].textContent = vals[i]; }
  }
  // Skala je Bestellung zufällig → Ziel steht mal weiter links, mal weiter rechts (ca. 53–87 %)
  var gaugeSpan = 1.4;
  function newGaugeSpan() { gaugeSpan = rnd(1.15, 1.9); }
  function setGauge(w, t) {
    var max = Math.max(t * gaugeSpan, 10);
    gaugeZone.style.left = (t * 0.97 / max * 100) + '%';
    gaugeZone.style.width = (t * 0.06 / max * 100) + '%';
    gaugeTarget.style.left = (t / max * 100) + '%';
    gaugeFill.style.width = Math.min(100, w / max * 100) + '%';
    gaugeFill.classList.toggle('over', w > t * 1.03);
    gaugeW.textContent = Math.round(w);
    gaugeGoal.textContent = t;
  }
  function showScreen(name) { qa('[data-screen]').forEach(function (s) { s.hidden = s.getAttribute('data-screen') !== name; }); }
  function controls(which) {
    btnSlice.hidden = which !== 'slice';
    answerBox.hidden = which !== 'answer';
    timerBox.hidden = which !== 'answer';
    help.textContent = which === 'answer' ? 'Tastatur: J = Ja, gern! · N = Na, langt!' : 'Tastatur: Leertaste halten = schneiden';
  }
  function setAnswerEnabled(on) { answerBtns.forEach(function (b) { b.disabled = !on; }); }
  function refreshBest() { qa('[data-best]').forEach(function (b) { b.textContent = best[b.getAttribute('data-best')]; }); }
  refreshBest();

  // ---------- Spielzustand ----------
  var S = null;   // aktuelle Runde
  var CUST_X = 66, FLOOR = 196;

  function baseState(mode) {
    return { mode: mode, running: true, score: 0, phase: 'enter', pt: 0, weight: 0, target: 0, stack: 0,
             prod: null, cust: null, cutting: false, blade: 0, butcherMood: 'happy', over: false, stats: {} };
  }

  // ===== Modus 1: Hinter der Theke =====
  function newCustomer() {
    var pool = [];
    Object.keys(TYPES).forEach(function (k) { for (var i = 0; i < TYPES[k].w; i++) pool.push(k); });
    var key = pick(pool), ty = TYPES[key];
    // Spezialgäste fest eingeplant: einer sicher (4.–6. Kunde), der zweite oft (7.–8. Kunde)
    if (S && S.mode === 'theke') {
      var slot = S.specialPlan[S.spawned++];
      if (slot) { key = slot; ty = SPECIALS[key]; }
    }
    var prod = pick(PRODUCTS);
    var o = Object.assign({}, ty, { key: key, skin: pick(SKIN) });
    return { o: o, prod: prod, target: pick(ty.grams), pat: rnd(ty.pat[0], ty.pat[1]), patMax: 0, x: -30, mood: 'neutral' };
  }
  function startTheke() {
    S = baseState('theke');
    S.time = 60; S.combo = 0; S.served = 0; S.rush = false; S.spawned = 0;
    var sp = Math.random() < 0.5 ? ['pfarrer', 'kapelle'] : ['kapelle', 'pfarrer'];
    S.specialPlan = {}; S.specialPlan[3 + Math.floor(Math.random() * 3)] = sp[0];
    if (Math.random() < 0.6) S.specialPlan[6 + Math.floor(Math.random() * 2)] = sp[1];
    S.queue = [newCustomer(), newCustomer()];
    S.stats = { perfect: 0, mehr: 0, nein: 0, left: 0, served: 0, special: 0 };
    nextCustomer();
    controls('slice');
    setHud(['Punkte', 'Zeit', 'Kombo'], [0, 60, '–']);
    sfx('start');
  }
  function nextCustomer() {
    if (S.time <= 0) return finish();
    var c = S.queue.shift(); S.queue.push(newCustomer());
    c.patMax = c.pat;
    S.cust = c; S.prod = c.prod; S.target = c.target; S.weight = 0; S.stack = 0; S.over = false;
    S.phase = 'enter'; S.pt = 0; S.butcherMood = 'happy';
    bubble(bubbleC, ''); bubble(bubbleB, '');
    newGaugeSpan(); setGauge(0, c.target);
    sfx('door');
  }
  function holdStart() {
    if (!S || S.mode !== 'theke' || !S.running) return;
    if (S.phase !== 'order') return;
    S.phase = 'slicing'; S.cutting = true; S.holdT = 0; S.nextSlice = 0;
    btnSlice.classList.add('is-down');
    humStart();
  }
  function holdEnd() {
    btnSlice.classList.remove('is-down');
    if (!S || S.phase !== 'slicing') return;
    S.cutting = false; humStop();
    evaluate();
  }
  function evaluate() {
    var c = S.cust, t = S.target, w = S.weight, r = (w - t) / t;
    S.stats.served++; S.served++;
    if (Math.abs(r) <= 0.03) {
      S.combo++; S.stats.perfect++;
      var pts = Math.round(100 * (1 + 0.25 * (S.combo - 1)));
      award(pts, 'Perfekt! +' + pts);
      c.mood = 'happy'; bubble(bubbleC, pick(c.o.perfect || L.perfect), 'bubble-good');
      confetti(146, 104, 26); sfx('ding');
      react(2.6);
    } else if (r > 0.03) {
      S.phase = 'ask'; S.pt = 0; S.butcherMood = 'ask';
      bubble(bubbleB, L.ask, 'bubble-butcher-ask'); sfx('ask');
      setTimeout(function () { if (S && S.phase === 'ask') sfx('drum'); }, 250);
    } else if (r >= -0.12) {
      S.combo = 0; award(30, '+30');
      c.mood = 'neutral'; bubble(bubbleC, pick(L.underS));
      sfx('coin'); react(2.6);
    } else {
      S.combo = 0; award(-20, '-20');
      c.mood = 'angry'; bubble(bubbleC, pick(L.underB), 'bubble-bad');
      sfx('buzz'); shake(); react(2.6);
    }
  }
  function decideMehr() {
    var c = S.cust, t = S.target, w = S.weight, r = (w - t) / t;
    var p = r > 0.6 ? 0 : clamp(c.o.accept - c.o.k * r, 0.05, 0.98);
    bubble(bubbleB, '');
    if (Math.random() < p) {
      S.combo++; S.stats.mehr++;
      var pts = Math.round((40 + (w - t) * 0.5) * (1 + 0.15 * (S.combo - 1)));
      award(pts, 'Umsatz! +' + pts);
      c.mood = 'happy'; S.butcherMood = 'happy';
      bubble(bubbleC, pick(c.o.accept2 || L.accept), 'bubble-good');
      hearts(c.x + 4, FLOOR - 70); sfx('coin');
    } else {
      S.combo = 0; S.stats.nein++;
      award(-25, '-25');
      c.mood = 'angry'; S.butcherMood = 'sad';
      bubble(bubbleC, fmt(pick(c.o.reject || L.reject), { g: t }), 'bubble-bad');
      puffs(c.x + 4, FLOOR - 66); sfx('buzz'); shake();
    }
    react(2.8);
  }
  function react(d) {
    S.phase = 'react'; S.pt = 0; S.reactDur = d;
    // Ware einpacken und rüberreichen
    if (S.stack > 0) {
      var c = S.cust;
      fly(null, 146, 108, c.x + 10, FLOOR - 34, 0.5, null, 'pkg');
      S.stack = 0;
    }
    // Radla für den Bub
    if (S.cust.o.key === 'bub' && S.cust.mood !== 'angry') {
      S.radla = true;
      setTimeout(function () {
        if (!S || S.phase !== 'react') return;
        bubble(bubbleB, L.radla);
        fly(S.prod, 190, 100, S.cust.x + 6, FLOOR - 40, 0.6, function () {
          if (!S || !S.cust) return;
          award(10, 'Radla +10'); bubble(bubbleC, L.radlaThanks, 'bubble-good'); hearts(S.cust.x, FLOOR - 56);
        });
      }, 1100);
      S.reactDur += 2;
    }
  }
  function award(pts, label) {
    var m = 1, tag = '';
    if (pts > 0 && S.mode === 'theke') {
      if (S.cust && S.cust.o.special) { m *= 2; tag += ' ×2'; }
      if (S.rush) { m *= 1.5; tag += ' ×1,5'; }
    }
    if (m !== 1) { var np = Math.round(pts * m); label = label.replace(String(pts), String(np)) + tag; pts = np; }
    S.score = Math.max(0, S.score + pts);
    floatText(label, pts < 0);
  }
  function updateTheke(dt) {
    var c = S.cust;
    if (S.phase === 'enter' || S.phase === 'order' || S.phase === 'slicing') S.time = Math.max(0, S.time - dt);
    if (!S.rush && S.time <= 15) {
      S.rush = true; sfx('bell'); root.classList.add('is-rush');
      if (S.phase !== 'ask') bubble(bubbleB, 'Glei is Feierabend — Endspurt!', 'bubble-butcher-ask');
      announce('Endspurt!', 'Glei is Feierabend · Punkte ×1,5');
    }
    S.pt += dt;
    if (S.phase === 'enter') {
      c.x = Math.min(CUST_X, c.x + (S.rush ? 240 : 120) * dt);
      if (Math.floor(S.pt * 7) !== Math.floor((S.pt - dt) * 7)) sfx('step');
      if (c.x >= CUST_X) {
        S.phase = 'order'; S.pt = 0; bubble(bubbleC, fmt(pick(c.o.lines), { g: c.target, p: c.prod.name }));
        if (c.o.special) { S.stats.special++; announce('★ Spezialgast ★', c.o.title + ' · Punkte ×2'); sfx(c.o.arrive); confetti(c.x, FLOOR - 60, 16); }
      }
    } else if (S.phase === 'order') {
      c.pat -= dt;
      if (S.time <= 0) return finish();
      if (c.pat <= 0) {
        S.combo = 0; S.stats.left++;
        award(-15, '-15');
        c.mood = 'angry'; bubble(bubbleC, pick(L.leave), 'bubble-bad'); sfx('sad');
        S.phase = 'react'; S.pt = 0; S.reactDur = 2.4;
      }
    } else if (S.phase === 'slicing') {
      S.holdT += dt;
      // Tempo relativ zur Bestellmenge: Ziel ist nach ~T0 Sekunden Halten erreicht,
      // egal ob 50 g oder 2 kg. Wird pro Kunde etwas schneller, im Endspurt nochmal.
      var T0 = Math.max(1.3, 2.1 - S.served * 0.07) * (S.rush ? 0.85 : 1);
      var rate = S.target / (T0 + 0.45 * T0 * T0) * (1 + 0.9 * S.holdT);
      S.weight += rate * dt;
      humSet(rate);
      S.over = S.weight > S.target * 1.03;
      S.nextSlice -= rate * dt;
      if (S.nextSlice <= 0) {
        S.nextSlice += S.target / (S.prod.block ? 6 : 9);
        fly(S.prod, 182, 104, 146, 108 - Math.min(S.stack, 13) * 2, 0.28, function () { if (S) S.stack++; });
        sfx('tick');
      }
      if (S.time <= 0) holdEnd();
    } else if (S.phase === 'ask') {
      if (S.pt > 1.7) decideMehr();
    } else if (S.phase === 'react') {
      if (S.pt > S.reactDur) { S.phase = 'leave'; S.pt = 0; bubble(bubbleC, ''); bubble(bubbleB, ''); S.butcherMood = 'happy'; }
    } else if (S.phase === 'leave') {
      c.x -= (S.rush ? 300 : 150) * dt;
      if (c.x < -40) nextCustomer();
    }
    if (S.phase !== 'react' && S.phase !== 'ask' && S.phase !== 'leave') S.blade += (S.cutting ? 30 : 0) * dt;
    if (S.cutting) S.blade += 0;
    setHud(null, [S.score, Math.ceil(S.time), S.combo > 1 ? 'x' + S.combo : '–']);
    setGauge(S.weight, S.target);
  }

  // ===== Modus 2 (Bonus): Vor der Theke =====
  function startKunde() {
    S = baseState('kunde');
    var list = [];
    for (var i = 0; i < 5; i++) { var p = pick(PRODUCTS); list.push({ prod: p, target: pick([100, 150, 200, 250, 300, 400]) }); }
    var need = list.reduce(function (s, it) { return s + it.target * it.prod.price / 100; }, 0);
    S.list = list; S.idx = 0; S.money = Math.round(need * 1.12 * 100) / 100; S.startMoney = S.money;
    S.asks = 0;
    S.cust = { o: PLAYER, x: -30, mood: 'neutral', isPlayer: true };
    S.stats = { perfect: 0, items: 0, spent: 0 };
    S.prod = list[0].prod; S.target = list[0].target;
    controls('answer'); setAnswerEnabled(false);
    setGauge(0, S.target);
    hudKunde();
    sfx('door'); sfx('start');
  }
  function hudKunde() { setHud(['Punkte', 'Geldbeutel', 'Artikel'], [S.score, euro(Math.max(0, S.money)), Math.min(S.idx + 1, 5) + '/5']); }
  function startItem() {
    var it = S.list[S.idx];
    S.prod = it.prod; S.target = it.target; S.weight = 0; S.stack = 0; S.over = false; S.asks = 0;
    newGaugeSpan(); setGauge(0, S.target);
    bubble(bubbleB, '');
    bubble(bubbleC, fmt(L.order, { g: it.target, p: it.prod.name }));
    S.phase = 'say'; S.pt = 0;
  }
  function startCut() {
    S.phase = 'cut'; S.pt = 0; S.cutting = true; humStart();
    var chunk = rnd(20, 60) * (1 + S.idx * 0.12) * (S.prod.block ? 1.2 : 1);
    S.cutFrom = S.weight; S.cutTo = S.weight + chunk; S.cutDur = 0.55;
    S.nextSlice = 0;
    setAnswerEnabled(false); timerFill.style.transform = 'scaleX(0)';
  }
  function answer(a) {
    if (!S || S.mode !== 'kunde' || S.phase !== 'ask') return;
    setAnswerEnabled(false);
    if (a === 'ja') { bubble(bubbleC, 'Ja, gern!'); bubble(bubbleB, pick(L.yes)); S.phase = 'pause'; S.pt = 0; S.after = startCut; }
    else {
      bubble(bubbleC, 'Na, langt!');
      if (Math.random() < 0.25) {
        bubble(bubbleB, L.sneaky, 'bubble-butcher-ask');
        S.phase = 'sneak'; S.pt = 0;
      } else { bubble(bubbleB, pick(L.stop)); S.phase = 'pause'; S.pt = 0; S.after = pay; }
    }
  }
  function pay() {
    var it = S.list[S.idx], w = S.weight, t = it.target;
    var cost = Math.round(w * it.prod.price) / 100;
    S.money = Math.round((S.money - cost) * 100) / 100; S.stats.spent += cost;
    var r = Math.abs(w - t) / t, pts = r <= 0.05 ? 100 : r <= 0.15 ? 60 : r <= 0.3 ? 25 : 0;
    if (pts === 100) { S.stats.perfect++; confetti(146, 104, 22); sfx('ding'); } else if (pts) sfx('coin'); else sfx('buzz');
    S.score += pts; S.stats.items++;
    floatText('-' + euro(cost) + (pts ? '  +' + pts : ''), !pts);
    if (S.stack > 0) { fly(null, 146, 108, S.cust.x + 10, FLOOR - 34, 0.5, null, 'pkg'); S.stack = 0; }
    hudKunde();
    if (S.money < 0) {
      S.phase = 'broke'; S.pt = 0;
      bubble(bubbleC, L.broke, 'bubble-bad'); S.cust.mood = 'sad'; sfx('sad'); shake();
      return;
    }
    S.cust.mood = pts >= 60 ? 'happy' : 'neutral';
    S.phase = 'paid'; S.pt = 0;
  }
  function updateKunde(dt) {
    var c = S.cust;
    S.pt += dt;
    if (S.phase === 'enter') {
      c.x = Math.min(CUST_X, c.x + 120 * dt);
      if (Math.floor(S.pt * 7) !== Math.floor((S.pt - dt) * 7)) sfx('step');
      if (c.x >= CUST_X) startItem();
    } else if (S.phase === 'say') {
      if (S.pt > 2.2) startCut();
    } else if (S.phase === 'cut') {
      var u = clamp(S.pt / S.cutDur, 0, 1);
      var prev = S.weight;
      S.weight = S.cutFrom + (S.cutTo - S.cutFrom) * u;
      S.nextSlice -= (S.weight - prev);
      if (S.nextSlice <= 0) { S.nextSlice += S.prod.block ? 22 : 14; fly(S.prod, 182, 104, 146, 108 - Math.min(S.stack, 13) * 2, 0.28, function () { if (S) S.stack++; }); sfx('tick'); }
      S.blade += 30 * dt; humSet(120);
      S.over = S.weight > S.target * 1.05;
      if (u >= 1 && S.weight * S.prod.price / 100 > S.money) {
        // Mehr Wurst auf der Waage, als der Geldbeutel hergibt → Schluss
        S.cutting = false; humStop(); pay(); return;
      }
      if (u >= 1) {
        S.cutting = false; humStop();
        S.phase = 'ask'; S.pt = 0; S.asks++;
        S.window = Math.max(1.3, 2.8 - S.idx * 0.25 - S.asks * 0.05);
        S.butcherMood = 'ask';
        bubble(bubbleC, ''); bubble(bubbleB, L.ask, 'bubble-butcher-ask'); sfx('ask');
        setAnswerEnabled(true);
      }
    } else if (S.phase === 'ask') {
      timerFill.style.transform = 'scaleX(' + clamp(1 - S.pt / S.window, 0, 1) + ')';
      if (S.pt >= S.window) {
        setAnswerEnabled(false);
        bubble(bubbleB, L.silence, 'bubble-butcher-ask');
        S.phase = 'pause'; S.pt = 0; S.after = startCut;
      }
    } else if (S.phase === 'pause') {
      S.butcherMood = 'happy';
      if (S.pt > 1.2) S.after();
    } else if (S.phase === 'sneak') {
      if (S.pt > 0.3 && !S.sneakDone) {
        S.sneakDone = true;
        var extra = rnd(10, 25); S.weight += extra;
        fly(S.prod, 182, 104, 146, 108 - Math.min(S.stack, 13) * 2, 0.28, function () { if (S) S.stack++; });
        sfx('tick');
      }
      if (S.pt > 2.2) { S.sneakDone = false; pay(); }
    } else if (S.phase === 'paid') {
      if (S.pt > 2.4) {
        S.idx++;
        if (S.idx >= S.list.length) return finish();
        hudKunde(); startItem();
      }
    } else if (S.phase === 'broke') {
      if (S.pt > 2.4) return finish(true);
    }
    setGauge(S.weight, S.target);
  }

  // ---------- Ende ----------
  function finish(broke) {
    if (!S || !S.running) return;
    S.running = false; humStop(); root.classList.remove('is-rush');
    if (S.mode === 'theke') sfx('bell');
    if (S.mode === 'theke') hudV[1].textContent = '0';
    var mode = S.mode, score = S.score, stats = [], rank, kicker;
    if (mode === 'theke') {
      kicker = 'Feierabend!';
      rank = score < 400 ? 'Lehrbua' : score < 900 ? 'Geselle' : score < 1600 ? 'Meister' : 'Worscht-Legende';
      stats.push('Bediente Kunden: ' + S.stats.served);
      stats.push('Aufs Gramm genau: ' + S.stats.perfect);
      stats.push('„A weng mehr" verkauft: ' + S.stats.mehr);
      stats.push('„Na, z\'viel!": ' + S.stats.nein);
      if (S.stats.left) stats.push('Davongelaufen: ' + S.stats.left);
      if (S.stats.special) stats.push('Spezialgäste: ' + S.stats.special);
    } else {
      var bonus = broke ? 0 : Math.round(Math.max(0, S.money) * 50);
      score += bonus; S.score = score;
      kicker = broke ? 'Geldbeutel leer!' : 'Einkauf erledigt!';
      rank = score < 200 ? 'Neuling' : score < 400 ? 'Stammkunde' : score < 550 ? 'Feinschmecker' : 'Theken-Profi';
      stats.push('Artikel eingekauft: ' + S.stats.items + ' / 5');
      stats.push('Aufs Gramm genau: ' + S.stats.perfect);
      stats.push('Ausgegeben: ' + euro(S.stats.spent));
      if (!broke) stats.push('Restgeld-Bonus: +' + bonus);
    }
    var isBest = score > best[mode];
    if (isBest) { best[mode] = score; save('best-' + mode, score); refreshBest(); }
    q('[data-end-kicker]').textContent = kicker;
    q('[data-end-rank]').textContent = rank;
    q('[data-end-score]').textContent = score;
    var ul = q('[data-end-stats]'); ul.innerHTML = '';
    stats.forEach(function (s) { var li = document.createElement('li'); li.textContent = s; ul.appendChild(li); });
    var be = q('[data-end-best]');
    be.textContent = isBest ? '★ Neuer Rekord! ★' : 'Rekord: ' + best[mode];
    be.className = 'end-best' + (isBest ? ' new' : '');
    bubble(bubbleC, ''); bubble(bubbleB, '');
    controls('none');
    showScreen('end');
    root.setAttribute('data-state', 'end');
    sfx(broke ? 'sad' : 'end');
    if (isBest) confetti(160, 60, 40);
    var again = q('[data-again]'); if (again) again.focus();
  }

  function start(mode) {
    banner.hidden = true;
    root.classList.remove('is-rush');
    audio();
    parts.length = 0;
    showScreen('none');
    root.setAttribute('data-state', 'play');
    if (mode === 'theke') startTheke(); else startKunde();
    lastMode = mode;
  }
  var lastMode = 'theke';

  // ---------- Eingaben ----------
  qa('[data-start]').forEach(function (b) { b.addEventListener('click', function () { start(b.getAttribute('data-start')); }); });
  q('[data-again]').addEventListener('click', function () { start(lastMode); });
  function toMenu() {
    banner.hidden = true;
    root.classList.remove('is-rush');
    humStop(); holdEnd();
    S = null; parts.length = 0; controls('slice'); setGauge(0, 100);
    bubble(bubbleC, ''); bubble(bubbleB, ''); floatEl.hidden = true;
    showScreen('menu'); root.setAttribute('data-state', 'menu');
  }
  q('[data-menu]').addEventListener('click', toMenu);
  q('[data-quit]').addEventListener('click', toMenu);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && playing()) toMenu(); });
  function down(e) { if (!playing() || S.mode !== 'theke') return; e.preventDefault(); if (e.pointerId !== undefined && e.currentTarget.setPointerCapture) { try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) {} } holdStart(); }
  function up() { holdEnd(); }
  [btnSlice, cv].forEach(function (el) {
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('lostpointercapture', up);
    el.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  });
  answerBtns.forEach(function (b) { b.addEventListener('click', function () { answer(b.getAttribute('data-answer')); }); });
  function playing() { return S && S.running; }
  document.addEventListener('keydown', function (e) {
    if (!playing()) return;
    if (S.mode === 'theke' && (e.code === 'Space' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) holdStart(); }
    if (S.mode === 'kunde') {
      var k = e.key.toLowerCase();
      if (k === 'j' || k === 'y') { e.preventDefault(); answer('ja'); }
      if (k === 'n') { e.preventDefault(); answer('na'); }
    }
  });
  document.addEventListener('keyup', function (e) { if (playing() && S.mode === 'theke' && (e.code === 'Space' || e.key === ' ')) { e.preventDefault(); holdEnd(); } });
  document.addEventListener('visibilitychange', function () { if (document.hidden) holdEnd(); });

  // ---------- Schleife ----------
  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    var t = now / 1000;
    if (!document.hidden) {
      if (playing()) { if (S.mode === 'theke') updateTheke(dt); else updateKunde(dt); }
      updateParts(dt);
      draw(t);
    }
    requestAnimationFrame(frame);
  }
  function draw(t) {
    drawRoom(t);
    // Warteschlange (Silhouetten)
    if (S && S.mode === 'theke' && S.running) { if (S.rush) drawPerson(-4, FLOOR - 8, S.queue[1].o, t, 'neutral', false, true); drawPerson(14, FLOOR - 6, S.queue[1].o, t, 'neutral', false, true); drawPerson(34, FLOOR - 3, S.queue[0].o, t, 'neutral', false, true); }
    drawCounter(S);
    drawScale(S);
    drawSlicer(S || { blade: t * 0.3 }, t);
    drawButcher(S, t);
    if (S && S.cust) {
      var c = S.cust, walking = S.phase === 'enter' || S.phase === 'leave';
      drawPerson(c.x, FLOOR, c.o, t, c.mood, walking, false);
      if (c.isPlayer) { text('DU', c.x, FLOOR - 70 - Math.round(Math.abs(Math.sin(t * 3)) * 2), '#e8453c', 'center'); }
      else if (S.phase === 'order' || S.phase === 'slicing') {
        var f = clamp(c.pat / c.patMax, 0, 1);
        rect(c.x - 13, FLOOR - 72, 26, 5, '#0a1f3d');
        rect(c.x - 12, FLOOR - 71, Math.round(24 * f), 3, f > 0.5 ? '#3fbf6f' : f > 0.25 ? '#ffd23f' : '#e8453c');
        if (c.o.special) text('×2', c.x, FLOOR - 76 - Math.round(Math.abs(Math.sin(t * 4)) * 2), '#ffd23f', 'center');
      }
    }
    drawParts();
  }
  // Schrift laden, dann starten
  if (document.fonts && document.fonts.load) document.fonts.load('8px "Press Start 2P"').then(function () {}, function () {});
  controls('slice');
  setGauge(0, 100);
  requestAnimationFrame(frame);
})();
