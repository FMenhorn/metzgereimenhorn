# Metzgerei Menhorn — Website

Statische Website der Metzgerei Menhorn, Ehingen (Am Mühlbach 8, 91725 Ehingen).
Mehrseitige Site mit dunkelblauem Marken-Look: Startseite mit Foto-Slider und
Wochenangeboten, Über uns, Angebote, Partyservice, Kontakt, Impressum, Datenschutz.

## Technik
- **[Eleventy (11ty) v3](https://www.11ty.dev/)** — Static-Site-Generator, Nunjucks-Templates
- Kein JS-Framework; kleines Vanilla-JS für Slider, Mobil-Menü und Live-Öffnungsstatus
- Hosting: **Netlify** (Build bei jedem Push auf `main`) — Anbindung in Vorbereitung
- CMS (geplant): **Decap CMS** unter `/admin`, damit Inhalte ohne Code gepflegt werden können

## Lokal starten
Voraussetzung: Node.js 20+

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
| `offers.json` | Wochenangebote (Zeitraum + Artikel) — Startseite **und** `/angebote/` |
| `nav.json` | Navigation |
| `values.json` | Werte-Leiste auf der Startseite |
| `slides.json` | Slider (aktuell Platzhalter, echte Fotos folgen) |

Datei ändern → speichern → `npm run dev` lädt neu. Nach dem Push baut Netlify die Live-Site.

## Projektstruktur
```
src/
  _data/            Inhalte (JSON)
  _includes/        gemeinsames Layout (base.njk: Head, Header, Footer)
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
Siehe [`BUILD_PLAN.md`](BUILD_PLAN.md). Kurz: Netlify verbinden, Decap CMS einrichten,
echte Fotos, Texte für Über uns/Partyservice, echte Angaben für Impressum & Datenschutz.
