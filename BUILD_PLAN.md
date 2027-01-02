# Build-Plan: Multi-Page SSG + Decap CMS auf Netlify

Ziel: Mehrseitige statische Website mit gemeinsamem Layout, Inhalte zentral gepflegt,
für den Inhaber ohne Code editierbar (CMS). Code auf **GitHub**, Build & Hosting auf
**Netlify**, Content-Editing über **Decap CMS**.

## Stack (entschieden)
- **Eleventy (11ty) v3** — Static-Site-Generator, sauberes statisches HTML, kein JS-Framework.
- **GitHub** — Repo = Single Source of Truth.
- **Netlify** — baut bei jedem Push (`npm run build` → `_site/`) und deployt automatisch;
  HTTPS, Custom Domain, Rollbacks, Deploy-Previews inklusive.
- **Decap CMS** (`/admin`) — Editor-Oberfläche; Login per **GitHub** über Netlifys
  eingebauten **OAuth-Provider** (Backend `github`). Jede Speicherung = Commit auf `main`.
  Bewusst **nicht** Netlify Identity + Git Gateway: Git Gateway ist laut Netlify-Doku
  deprecated („new Git Gateway configurations are not recommended", Stand Sep 2026).
  Voraussetzung: Editoren brauchen einen GitHub-Account mit Push-Rechten aufs Repo.
- **Styling:** Inline an den Komponenten (aus der Design-Vorlage), global nur Reset +
  `--accent` in `src/assets/css/main.css`. (Tailwind bewusst nicht eingesetzt, um die
  pixelgenaue Vorlage 1:1 zu erhalten.)

### Warum Netlify (statt S3 + CloudFront)
Decap braucht zum Login + Commit einen OAuth-Endpunkt. Netlify liefert den
out-of-the-box (OAuth-Provider für GitHub), plus Build & Deploy on Push und Formulare. Auf reinem S3 müsste man einen
eigenen OAuth-Proxy (Lambda/Worker), eine CI-Pipeline und CloudFront/HTTPS selbst bauen —
mehr Wartung ohne echten Mehrwert für eine Brochure-Site dieser Größe.

## Status
### ✅ Erledigt — lokale Restrukturierung (Single-Page → Multi-Page)
- Eleventy-Projekt aufgesetzt (`package.json`, `.eleventy.js`, `netlify.toml`).
- Gemeinsames Layout `src/_includes/base.njk` (Header navy + Footer), aktive Nav via `page.url`.
- Inhalte zentralisiert in `src/_data/`: `site.json`, `offers.json`, `nav.json`,
  `values.json`, `slides.json`, `awards.json`, `partyservice.json`.
- Sieben Seiten gebaut: `index`, `ueber-uns`, `angebote`, `partyservice`, `kontakt`,
  `impressum`, `datenschutz` — plus eigene `404`-Seite.
- Slider + Live-Öffnungsstatus als kleines Vanilla-JS (`src/assets/js/main.js`), ersetzt
  das alte Design-Component-Laufzeitframework.
- Schriften selbst gehostet (keine Google-Fonts-Verbindung).

### ✅ Repo & Deploy
1. Git-Repo auf GitHub (`FMenhorn/metzgereimenhorn`, Branch `main`).
2. Netlify mit dem Repo verbunden (Build `npm run build`, Publish `_site`, via `netlify.toml`).

### Decap CMS
3. ✅ `src/admin/index.html` + `src/admin/config.yml` angelegt, per Passthrough nach `/admin`
   kopiert (in `.eleventy.js` vom Template-Rendering ausgenommen); `/admin/` in robots.txt gesperrt.
4. ✅ Collections: `offers.json` (Wochenangebote inkl. „Gültig bis“), `site.json` (Öffnungszeiten,
   Kontakt, Steuer-Nr., Karten-URLs), `awards.json` (Prämierungen), `partyservice.json` (Speisen).
5. ✅ Live-Öffnungsstatus liest die Zeiten aus `site.json` (`window.SITE_HOURS` im Layout;
   Feld `days` = Wochentage 0–6 je Zeile) — CMS-Änderungen wirken also auch auf den Status.
6. ✅ GitHub-OAuth-App angelegt (Callback-URL `https://api.netlify.com/auth/done`) und in
   Netlify unter *Project configuration → Security → OAuth → GitHub* eingetragen. Login funktioniert.
7. ▢ Optional später: `values.json` (Top-Level-Array — für Decap in ein Objekt umbauen),
   Langtexte für `ueber-uns`/`partyservice` (stehen im Markup), Bild-Uploads (`src/assets/images/uploads`).

## Seiten
- **index** — bewusst schlank: Slider/Hero mit Angebote-Karte (Top 4 aus `offers.json`),
  Werte-Leiste (jede Kachel verlinkt auf eine Unterseite), Öffnungszeiten. Keine vollen
  Wiederholungen der Unterseiten-Inhalte (Über uns / Partyservice / Kontakt nur via Links).
- **ueber-uns** — Geschichte, Produktion, Laden, Prämierungen (`awards.json`); Texte von der alten Site (mit Inhaber abgeglichen), Übergangsfotos der alten Site.
- **angebote** — vollständige Wochenangebote aus `offers.json` (gleiche Quelle wie Teaser).
- **partyservice** — Intro, Speisen-Listen (`partyservice.json`), Platten/Buffet, Service, Anfrageformular (Netlify Forms); Texte von der alten Site.
- **kontakt** — Adresse (Am Mühlbach 8, 91725 Ehingen), Tel/Fax/E-Mail, Öffnungszeiten,
  OpenStreetMap-Karte (direkt sichtbar) + Link „Route in Google Maps planen“.
- **impressum** — nur Pflichtangaben nach § 5 DDG (Daten von der alten Site, Steuer-Nr.).
- **datenschutz** — auf diese Site zugeschnitten: Verantwortlich, Hosting (Netlify), Cookies/Fonts,
  OpenStreetMap, Betroffenenrechte. Vor Go-live rechtlich gegenlesen lassen.
- **404** — eigene deutsche Fehlerseite (`/404.html`).
- **spiel** — Theken-Spiel „Derf's a weng mehr sei?“: Hauptmodus „Hinter der Theke“ +
  Bonus „Vor der Theke“; Retro-Pixel-Look, 8-Bit-Töne, fränkische Sprüche, Highscore lokal.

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

## Domain-Umzug (✅ erledigt am 02.01.2027, Hauptadresse www.metzgerei-menhorn.de)
1. Netlify → Domain management → `metzgerei-menhorn.de` (+ `www`) hinzufügen.
2. Beim Domain-Anbieter: `A @ → 75.2.60.5` (Wert aus dem Netlify-Dashboard prüfen),
   `CNAME www → <site>.netlify.app`; alte A/AAAA-Einträge entfernen, Weiterleitungen aus.
   **MX- und TXT-Einträge sowie `*` (mail./imap./smtp.) nicht ändern.**
3. HTTPS (Let's Encrypt) in Netlify prüfen, Primary Domain setzen.
4. ✅ Sitemap, Open-Graph-Tags (Link-Vorschau), Strukturdaten, Weiterleitungen der alten Adressen.
5. ▢ Google Search Console einrichten und `/sitemap.xml` einreichen.

## Offene Punkte (vom Inhaber)
- Hochauflösende Fotos (Querformat) — übergangsweise Fotos der alten Site eingebunden.
- ✅ Texte für Partyservice und Über uns von der alten Site übernommen (Listen im CMS pflegbar).
- ✅ Impressum & Datenschutz von der alten Site übernommen (ohne Google Analytics).
- ✅ Datenschutzerklärung um Hosting (Netlify), Cookies/Fonts und Betroffenenrechte ergänzt.
  ▢ Vor Go-live rechtlich gegenlesen lassen (z. B. eRecht24-Generator zum Abgleich).
  ✅ DPF-Zertifizierung von Netlify am 27.12.2026 geprüft: aktiv, Rezertifizierung in Prüfung — Anfang 2027 nochmal ansehen
    (https://www.dataprivacyframework.gov/list).
- ▢ Neue Wochenangebote im CMS eintragen.
