# Metzgerei Menhorn — Website

Statische Website der Metzgerei Menhorn, Ehingen (Am Mühlbach 8, 91725 Ehingen).
Mehrseitige Site mit dunkelblauem Marken-Look: Startseite mit Foto-Slider und
Wochenangeboten, Über uns, Angebote, Partyservice, Kontakt, Impressum, Datenschutz.

## Technik
- **[Eleventy (11ty) v3](https://www.11ty.dev/)** — Static-Site-Generator, Nunjucks-Templates
- Kein JS-Framework; kleines Vanilla-JS für Slider, Mobil-Menü und Live-Öffnungsstatus
- Hosting: **Netlify** (Build bei jedem Push auf `main`)
- CMS: **Decap CMS** unter `/admin` — Login mit GitHub; Angebote, Öffnungszeiten/Kontakt,
  Prämierungen und Partyservice-Speisen ohne Code pflegen; jede Speicherung löst einen neuen Build aus

## Lokal starten
Voraussetzung: Node.js 24 (wie bei Netlify, siehe `netlify.toml`)

```bash
npm install
npm run dev      # lokaler Server mit Live-Reload → http://localhost:8080/
npm run build    # Produktions-Build nach _site/
npm run clean    # _site/ löschen
```

## Inhalte pflegen
Alle Inhalte liegen zentral als JSON in `src/_data/`:

| Datei | Inhalt |
|---|---|
| `site.json` | Name, Adresse, Telefon/Fax/E-Mail, Öffnungszeiten |
| `offers.json` | Wochenangebote (Zeitraum, „gültig bis“, Artikel) — Startseite **und** `/angebote/`; nach Ablauf zeigt die Startseite den Partyservice, `/angebote/` „Neue Angebote folgen in Kürze“ |
| `nav.json` | Navigation |
| `values.json` | Werte-Leiste auf der Startseite |
| `slides.json` | Slider (Fotos der alten Site, übergangsweise) |
| `awards.json` | Prämierungen (Über uns) |
| `partyservice.json` | Speisen-Listen Partyservice |

**Theken-Spiel** unter `/spiel/` („Derf's a weng mehr sei?“): `src/spiel.njk`,
`src/assets/js/spiel.js` (Logik, Pixelgrafik, Töne, fränkische Sprüche), `src/assets/css/spiel.css`.

Am einfachsten über **`/admin`** auf der Live-Site (Angebote, Öffnungszeiten, Kontakt,
Prämierungen, Partyservice-Speisen).
Alternativ Datei direkt ändern → `npm run dev` lädt neu; nach dem Push baut Netlify die Live-Site.
Der „Jetzt geöffnet"-Status wird aus den Öffnungszeiten in `site.json` berechnet.

## Projektstruktur
```
src/
  _data/            Inhalte (JSON)
  _includes/        gemeinsames Layout (base.njk: Head, Header, Footer)
  admin/            Decap CMS (Oberfläche + config.yml)
  assets/           CSS, JS, Bilder
  *.njk             eine Datei pro Seite (z. B. kontakt.njk → /kontakt/)
docs/DESIGN.md      vollständige Design-Spezifikation (Farben, Typo, Maße)
source/, preview/,  ursprüngliche Design-Vorlage und Referenz-Screenshots
screenshots/        (werden nicht ausgeliefert)
BUILD_PLAN.md       Roadmap: Deploy & CMS
.eleventy.js        Eleventy-Konfiguration
netlify.toml        Netlify-Build-Konfiguration
```

## Status / offene Punkte
Siehe [`BUILD_PLAN.md`](BUILD_PLAN.md). Kurz: neue Wochenangebote, hochauflösende Fotos, Impressum/Datenschutz gegenlesen,
Google Search Console. Live unter <https://www.metzgerei-menhorn.de>.

Schriften sind selbst gehostet (`src/assets/fonts/`) — keine Verbindung zu Google Fonts.
