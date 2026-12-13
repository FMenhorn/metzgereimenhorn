# Build-Plan: Multi-Page SSG + Decap CMS auf Netlify

Ziel: Mehrseitige statische Website mit gemeinsamem Layout, Inhalte zentral gepflegt,
für den Inhaber ohne Code editierbar (CMS). Code auf **GitHub**, Build & Hosting auf
**Netlify**, Content-Editing über **Decap CMS**.

## Stack (entschieden)
- **Eleventy (11ty) v3** — Static-Site-Generator, sauberes statisches HTML, kein JS-Framework.
- **GitHub** — Repo = Single Source of Truth.
- **Netlify** — baut bei jedem Push (`npm run build` → `_site/`) und deployt automatisch;
  HTTPS, Custom Domain, Rollbacks, Deploy-Previews inklusive.
- **Decap CMS** (`/admin`) — Editor-Oberfläche; Auth & Commits über **Netlify Identity +
  Git Gateway** (kein OAuth-Proxy nötig — genau dafür wurde Netlify gewählt).
- **Styling:** Inline an den Komponenten (aus der Design-Vorlage), global nur Reset +
  `--accent` in `src/assets/css/main.css`. (Tailwind bewusst nicht eingesetzt, um die
  pixelgenaue Vorlage 1:1 zu erhalten.)

### Warum Netlify (statt S3 + CloudFront)
Decap braucht zum Login + Commit ein Backend. Netlify Identity + Git Gateway liefern das
out-of-the-box, plus Build & Deploy on Push und Formulare. Auf reinem S3 müsste man einen
eigenen OAuth-Proxy (Lambda/Worker), eine CI-Pipeline und CloudFront/HTTPS selbst bauen —
mehr Wartung ohne echten Mehrwert für eine Brochure-Site dieser Größe.

## Status
### ✅ Erledigt — lokale Restrukturierung (Single-Page → Multi-Page)
- Eleventy-Projekt aufgesetzt (`package.json`, `.eleventy.js`, `netlify.toml`).
- Gemeinsames Layout `src/_includes/base.njk` (Header navy + Footer), aktive Nav via `page.url`.
- Inhalte zentralisiert in `src/_data/`: `site.json`, `offers.json`, `nav.json`,
  `values.json`, `slides.json`.
- Sieben Seiten gebaut: `index`, `ueber-uns`, `angebote`, `partyservice`, `kontakt`,
  `impressum`, `datenschutz`.
- Slider + Live-Öffnungsstatus als kleines Vanilla-JS (`src/assets/js/main.js`), ersetzt
  das alte Design-Component-Laufzeitframework.
- Build verifiziert (`npm run build` → 7 Seiten in `_site/`).

### ▢ Als Nächstes — Repo & Deploy
1. ✅ Git-Repo angelegt und nach GitHub gepusht (`FMenhorn/metzgereimenhorn`, Branch `main`).
2. Netlify-Site mit dem GitHub-Repo verbinden (Build `npm run build`, Publish `_site`).
   `netlify.toml` ist bereits hinterlegt.

### ▢ Als Nächstes — Decap CMS
3. `admin/index.html` + `admin/config.yml` anlegen; `eleventyConfig.addPassthroughCopy("admin")`
   in `.eleventy.js` wieder aktivieren (steht dort auskommentiert).
4. Netlify **Identity** aktivieren + **Git Gateway** einschalten; Editor (Inhaber) einladen.
5. Collections in `config.yml` auf die `_data`-Dateien mappen:
   - `offers.json` (Zeitraum + Artikel-Liste) — wöchentliches Update durch den Inhaber.
   - `site.json` (Öffnungszeiten, Kontakt).
   - optional `values.json`, Texte für `ueber-uns`/`partyservice`.

## Seiten
- **index** — bewusst schlank: Slider/Hero mit Angebote-Karte (Top 4 aus `offers.json`),
  Werte-Leiste (jede Kachel verlinkt auf eine Unterseite), Öffnungszeiten. Keine vollen
  Wiederholungen der Unterseiten-Inhalte (Über uns / Partyservice / Kontakt nur via Links).
- **ueber-uns** — Handwerk/Produktion. Ausführliche Texte/Fotos vom Inhaber (TODO).
- **angebote** — vollständige Wochenangebote aus `offers.json` (gleiche Quelle wie Teaser).
- **partyservice** — Catering/Buffet, Anfrage-CTA. Detail-Inhalte vom Inhaber (TODO).
- **kontakt** — Adresse (Am Mühlbach 8, 91725 Ehingen), Tel/Fax/E-Mail, Öffnungszeiten,
  Karten-Platzhalter. Optional Kontaktformular (Netlify Forms).
- **impressum** + **datenschutz** — rechtlich Pflicht in DE. Aktuell Entwurf/Platzhalter;
  echte Daten bzw. Generator/Anwalt verwenden — nichts erfinden.

## Inhalte zentral (Single Source of Truth)
- `offers.json` speist Startseiten-Teaser **und** `/angebote`.
- `site.json` (Öffnungszeiten, Kontakt) wird in Layout/Footer/Kontakt genutzt.
- Öffnungsstatus („Jetzt geöffnet") wird im Browser aus der Uhrzeit berechnet
  (`src/assets/js/main.js`).

## Build & Deploy
```
npm install
npm run dev       # lokaler Server mit Live-Reload
npm run build     # Build → _site/
```
Deploy: Push nach GitHub → Netlify baut & veröffentlicht automatisch.

## Offene Punkte (vom Inhaber)
- Echte, hochauflösende Fotos (Querformat) für Slider und Bild-Flächen.
- Texte für Partyservice und Über uns.
- Rechtsdaten für Impressum & Datenschutz.
