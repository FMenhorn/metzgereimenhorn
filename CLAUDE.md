# CLAUDE.md — Metzgerei Menhorn Website

## Was das ist
Statische Website für die Metzgerei Menhorn (Ehingen). Dunkelblauer Marken-Look,
Foto-Banner-Slider, Wochenangebote, Öffnungszeiten, Partyservice, Kontakt.

## Architektur: Multi-Page SSG (umgesetzt)
**Eleventy (11ty) v3**, mehrseitige statische Site mit gemeinsamem Layout
(Header/Footer/Navigation). Die alte Single-Page-Vorlage ist in einzelne Seiten je
Thema aufgeteilt. Inhalte zentral in `src/_data/` (JSON).

- **Hosting/Deploy:** **Netlify** (Build aus dem Git-Repo, `netlify.toml`). Code liegt
  auf **GitHub** (`FMenhorn/metzgereimenhorn`, Branch `main`) — Netlify baut & deployt
  bei jedem Push.
- **CMS:** **Decap CMS** unter `/admin` (`src/admin/config.yml`), Backend `github`,
  Login per GitHub über Netlifys OAuth-Provider (kein Identity/Git Gateway — Git Gateway
  ist deprecated). Pflegbar: `offers.json`, `site.json`, `awards.json`, `partyservice.json`. Jede Speicherung = Commit auf `main`.
  → Plan & nächste Schritte in **`BUILD_PLAN.md`**.

## Projektstruktur
```
.eleventy.js          ← Eleventy-Konfig (input src/, output _site/)
netlify.toml          ← Netlify-Build (npm run build → _site), 301 von Adressen der alten Site
package.json          ← Scripts: dev / build / clean
lib/business-ld.js    ← Filter `businessLd`: schema.org-Daten für Google (Start + Kontakt) aus
                         site.json inkl. Öffnungs- und Schließzeiten
src/
  _data/              ← Inhalte (Single Source of Truth)
    site.json         ← Name, Adresse, Tel/Fax/E-Mail, Steuer-Nr., Öffnungszeiten,
                         Karten-URLs (OSM-Embed, Google-Maps-Link), `closures`
                         (Betriebsurlaub: text/from/to, optional timeFrom/timeTo für halbe Tage
                         → Hinweisleiste ab 14 Tage vorher)
    offers.json       ← Wochenangebote (Zeitraum, validUntil JJJJ-MM-TT, Artikel) — speist
                         Startseite + /angebote; nach validUntil blendet main.js sie aus
                         (Startseite: Partyservice-Karte; /angebote: „Neue Angebote folgen in Kürze“)
    seo.json          ← Domain (`url`), Link-Vorschaubild, Koordinaten, Google-Bestätigungscode
                         (`googleVerification`, nicht entfernen) — für canonical/OG/Sitemap/LD
    nav.json          ← Navigationspunkte
    values.json       ← Werte-Leiste (Startseite)
    slides.json       ← Slider (label, tone, image)
    awards.json       ← Prämierungen (Über uns, #praemierungen)
    partyservice.json ← Speisen-Listen (Haupt, Beilagen, Salate, Desserts)
  _includes/base.njk  ← gemeinsames Layout: <head>, Header (navy), Footer;
                         bettet site.hours als window.SITE_HOURS ein
  admin/              ← Decap CMS (index.html + config.yml), 1:1 nach /admin kopiert
  assets/
    css/main.css      ← globale Tokens/Reset (--accent); restl. Styles inline
    css/fonts.css     ← @font-face für die selbst gehosteten Schriften
    fonts/            ← Newsreader + Hanken Grotesk (woff2, latin/latin-ext)
    images/           ← Logo; alte-website/ = Übergangsfotos der alten Site
    js/main.js        ← Slider (Crossfade), Mobil-Menü, Live-Öffnungsstatus
                         (aus window.SITE_HOURS; Feld `days` 0=So…6=Sa; kennt bayerische
                         Feiertage, Heiligabend 14 Uhr und SITE_CLOSURES), Ausblenden
                         abgelaufener Angebote (data-valid-until)
  robots.txt          ← /admin/ gesperrt, Verweis auf Sitemap
  sitemap.njk         ← /sitemap.xml (alle Seiten ohne `noindex`)
  index.njk           ← Startseite: Slider/Hero (Angebote-Karte), Werte-Leiste
                         (verlinkt zu Unterseiten), Öffnungszeiten, Spiel-Teaser — bewusst schlank,
                         keine vollen Teaser-Wiederholungen der Unterseiten
  ueber-uns.njk · angebote.njk · partyservice.njk · kontakt.njk
  impressum.njk · datenschutz.njk · 404.njk (→ /404.html, von Netlify genutzt)
  anfrage-gesendet.njk ← Danke-Seite des Formulars (noindex)
  spiel.njk           ← Theken-Spiel „Derf's a weng mehr sei?“ (/spiel/): Canvas 320×200 im
                         Pixel-Look, Logik assets/js/spiel.js, Styles assets/css/spiel.css,
                         Pixel-Schrift fonts/press-start-2p-latin.woff2 (OFL). Modi: „theke“
                         (Metzger, halten/loslassen) + Bonus „kunde“ (Ja/Na-Fragen, Geldbeutel).
                         Theke: Endspurt in den letzten 15 s (×1,5), fest eingeplante Spezialgäste (einer sicher, zweiter oft)
                         (`SPECIALS`: Pfarrer, Kerwa-Kapelle mit 2 kg, ×2). ✕/Esc = Menü.
                         Dialog-Zeilen fränkisch (Objekt `L`, `TYPES`). Highscore/Ton im
                         localStorage (in Datenschutz erwähnt). Seiten können per Front Matter
                         `pageCss`/`pageJs` eigene Dateien laden.
```
Pretty-URLs: `ueber-uns.njk` → `/ueber-uns/`. Aktive Nav wird via `page.url` hervorgehoben.

## Build & Dev
```
npm install
npm run dev      # lokaler Server mit Live-Reload → _site/
npm run build    # Produktions-Build nach _site/
```
Deploy läuft über Netlify automatisch beim Git-Push (kein manueller Upload).
**Vor Code-Änderungen `git pull`** — der Inhaber committet über das CMS direkt auf `main`.

## Referenzdateien (Vorlage, nicht mehr ausgeliefert)
- `source/Metzgerei Menhorn.dc.html` — ursprüngliche „Design Component"-Vorlage
  (Markup + Logik + Inline-Styles). Quelle für Layout/Inhalte. `support.js` nur Laufzeit.
- `preview/index.html` — gebündelter Single-File-Stand der alten Startseite (visuelle Referenz).
- `docs/DESIGN.md` — **vollständige Design-Spezifikation** (Farben, Typo, Maße, Sektionen).
  Maßgeblich für pixelgenaue Umsetzung.
- `screenshots/` — High-Fidelity-Referenz je Sektion.

## Design-Token (Kurz)
Akzent `--accent: #2f6bff` (als Schrift auf hellem Grund `--accent-text: #1f56d8`) · Navy `#0f2547`/`#13315c`/`#0a1f3d` · Creme `#f5efe6` ·
Cyan-Eyebrow `#7fd0ec` · Fonts: **Newsreader** (Display/Serif) + **Hanken Grotesk** (UI) —
**selbst gehostet** (`src/assets/fonts/`, `assets/css/fonts.css`, nur latin/latin-ext), kein
Google-Fonts-CDN (Datenschutz). Keine externen Requests auf den öffentlichen Seiten einbauen,
ohne die Datenschutzerklärung anzupassen. Einzige Ausnahme: **OpenStreetMap-iframe** auf `/kontakt/`
(direkt sichtbar, keine Cookies; `mapEmbedUrl`/`mapLargeUrl` in `site.json`, Abschnitt „OpenStreetMap“
in der Datenschutzerklärung). Google Maps nur als einfacher Link (`mapUrl`) — **nicht** einbetten
(bräuchte Einwilligung/Consent-Banner).
Volle Liste in `docs/DESIGN.md`.

## Anfrageformular
`/partyservice/#anfrage` nutzt **Netlify Forms** (Formular `partyservice-anfrage`, Honeypot `website`).
Voraussetzung im Netlify-Dashboard: Forms → *Enable form detection* **vor** dem Deploy, dazu
E-Mail-Benachrichtigung einrichten. Neue Felder auch in der Datenschutzerklärung (#anfrage) ergänzen.

## Konventionen
- Styling ist überwiegend **inline** an den Komponenten (wie in der Vorlage); global nur
  Reset + `--accent` in `src/assets/css/main.css`.
- Responsiv ohne Media Queries: `clamp()`, `flex-wrap`, `grid auto-fit minmax()`.
  Ausnahme: das **Header-Hamburger-Menü** (≤ 900px) nutzt eine Media Query in
  `main.css` + kleinen Toggle in `main.js` (`.nav-toggle` / `.site-nav.is-open`).
- Inhalte zentral in `src/_data/*.json` halten — nicht ins Markup duplizieren.
- Werbe-Aussagen nur mit Beleg (alte Site/Inhaber) — z. B. kein „täglich frisch“, sondern
  „zum Großteil in der eigenen Wurstküche hergestellt“.

## Offene TODOs
- **Wochenangebote** pflegt der Inhaber per CMS (inkl. „Gültig bis“); bis dahin zeigt die
  Startseite den Partyservice und /angebote „Neue Angebote folgen in Kürze“.
- **Domain** `www.metzgerei-menhorn.de` ist seit 02.01.2027 live (Primary in Netlify, DNS bei ALL-INKL).
  Bei DNS-Änderungen **MX/TXT und den `*`-Eintrag (mail./imap./smtp. → 85.13.155.244) nicht anfassen**.
  Offen: Google Search Console einrichten und Sitemap einreichen.
- **Hochauflösende Fotos** — Slider, Über uns und Partyservice nutzen übergangsweise die kleinen
  Fotos der alten Site (`src/assets/images/alte-website/`); Kontakt-Karte: OpenStreetMap.
- Texte Über uns/Partyservice stammen von der alten Site, mit dem Inhaber abgeglichen
  (Viehhändler/Abholung entfernt, Prämierungen bis 2015 — nichts zu ergänzen). Langtexte im
  Markup, Listen in `_data/`.
- **Impressum & Datenschutz** — Pflichtangaben von der alten Site übernommen (Steuer-Nr. in
  `site.json`); Haftungsausschluss bewusst entfernt (nicht vorgeschrieben), Google-Analytics-Teil
  entfällt (nicht genutzt). Datenschutzerklärung ist auf diese Site zugeschnitten (keine
  eRecht24-Bausteine/Quellverweis mehr) und enthält Abschnitte zu Hosting (Netlify,
  DPF/SCC, Art. 6 Abs. 1 lit. f), „keine Cookies/Tracking, Fonts lokal" und Betroffenenrechte
  (Aufsicht: BayLDA Ansbach). Bei neuen Diensten/Einbindungen (Karte, Formular, Analytics)
  die Datenschutzerklärung anpassen; vor Go-live rechtlich prüfen lassen.
