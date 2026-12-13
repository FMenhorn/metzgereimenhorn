# Design-Spezifikation — Metzgerei Menhorn

> **Hinweis:** Dies ist die ursprüngliche Design-Übergabe (Single-Page-Vorlage, damals mit
> Ziel AWS S3). Maßgeblich bleibt sie für **Farben, Typografie, Maße und Sektionen**.
> Architektur, Hosting und Content-Pflege haben sich geändert: Die Site ist inzwischen eine
> mehrseitige Eleventy-Site auf Netlify, Inhalte liegen in `src/_data/` — siehe
> `../README.md`, `../CLAUDE.md` und `../BUILD_PLAN.md`. Abschnitte zu S3, Bündeln und
> `renderVals()` sind daher nur noch historisch.

## Overview
Moderner, statischer Website-Auftritt für die **Metzgerei Menhorn** (Ehingen, 91725).
Einseitige Brochure-Site (Single Page) mit dunkelblauem Marken-Look: blaue Kopfzeile,
Foto-Banner-Slider, Hero mit Angebote-Karte, Werte-Leiste, „Über uns", Wochenangebote,
Partyservice-Banner, Öffnungszeiten + Kontakt und Footer. Ziel: Hosting als statische
Datei auf **AWS S3**.

## About the Design Files
Die Dateien in diesem Paket sind **Design-Referenzen, umgesetzt in HTML** — ein
funktionierender Prototyp, der Aussehen und Verhalten zeigt. Sie sind als *Vorlage*
gedacht. Zwei Wege, in Claude Code weiterzumachen:

- **(A) HTML/Design Component direkt weiterpflegen** — `source/Metzgerei Menhorn.dc.html`
  ist die bearbeitbare Quelle. Sie nutzt ein kleines Laufzeit-Framework (`support.js`,
  liegt daneben). Im Browser per `file://` oder lokalem Server öffnen. Inhalte/Styles
  ändern → fertig. Für die ausgelieferte Einzeldatei muss neu gebündelt werden
  (siehe „Build").
- **(B) In ein eigenes Framework portieren** — falls gewünscht (Astro, Eleventy,
  Next, plain HTML/CSS/JS). Empfehlung für diese Site-Größe: **kein schweres Framework
  nötig**. Wenn „einfacheres Editieren" das Ziel ist, lieber die Inhalte (Angebote,
  Preise, Öffnungszeiten) in eine kleine `content.json` auslagern, die die Seite zur
  Laufzeit lädt — dann sind wöchentliche Updates eine kleine Textdatei, ohne Rebuild.

`preview/index.html` ist der fertige, in sich geschlossene Build (alles eingebettet) —
dient als visuelle Referenz und ist gleichzeitig die Datei, die auf S3 hochgeladen würde.

## Fidelity
**High-fidelity.** Finale Farben, Typografie, Abstände und Interaktionen sind festgelegt.
Bei einer Portierung pixelgenau nachbauen. Einzige Platzhalter: die **Fotos** im Slider
und in den „Bild"-Flächen (siehe Assets).

## Screens / Views
Single Page, sticky Navigation, Anker-Navigation (`#top`, `#handwerk`, `#angebote`,
`#partyservice`, `#kontakt`). Inhaltliche Sektionen von oben nach unten:

### 1. Header (sticky)
- **Layout:** Volle Breite, `position: sticky; top: 0`. Inhalt zentriert, `max-width: 1200px`,
  Padding `15px 28px`, Flex space-between, `flex-wrap: wrap`.
- **Hintergrund:** `#0a1f3d` (tiefes Navy), untere Border `1px solid rgba(255,255,255,.08)`.
- **Logo links:** abgerundetes Quadrat 44×44, `border-radius: 12px`, bg `--accent` (#2f6bff),
  weißes „MM" in Newsreader *italic* 600, 21px. Daneben zweizeilig: „METZGEREI"
  (11px, uppercase, letter-spacing .24em, `rgba(255,255,255,.66)`, 700) über „Menhorn"
  (Newsreader 600, 23px, weiß).
- **Nav mitte/rechts:** Links „Startseite, Über uns, Angebote, Partyservice, Kontakt",
  15px, weight 500, `rgba(255,255,255,.9)`, gap 26px.
- **Rechts:** Telefon `(0 98 35) 96 823` (14px, 600, `rgba(255,255,255,.75)`) + Kontakt-Pill
  (bg `--accent`, weiß, 14.5px 600, padding `11px 20px`, `border-radius: 999px`).

### 2. Foto-Banner-Slider
- **Layout:** Volle Breite, `height: clamp(220px, 24vw, 380px)`, `overflow: hidden`,
  bg `#0a1730`.
- **Slides:** 4 Stück, absolut positioniert (`inset: 0`), Crossfade über `opacity`
  (`transition: opacity 1.2s ease`). Aktuell **Platzhalter**: flächige Tonfarbe +
  radialer Glanz `radial-gradient(120% 150% at 30% 18%, rgba(255,255,255,.10), rgba(0,0,0,.18))`,
  zentrierte Mono-Beschriftung `[ Foto: … ]`.
  - Tonfarben/Labels: `#1d3d62` Verkaufstheke · `#22484f` Unser Laden ·
    `#3a2f4e` Wurst-Spezialitäten · `#244063` Käse & Feines.
- **Unten:** Verlaufs-Scrim `linear-gradient(0deg, rgba(8,16,34,.62), transparent)` (Höhe 76px),
  darauf in einem `max-width: 1200px`-Container: links Status-Pill
  („Jetzt geöffnet/Aktuell geschlossen" mit farbigem Punkt), rechts Slider-Dots
  (aktiver Dot wird auf 22px Breite verbreitert, `transition: all .4s`).

### 3. Hero-Band (Inhalt unter dem Slider)
- **Layout:** bg `#0f2547`, `max-width: 1200px`, Padding `48px 28px 60px`,
  CSS-Grid `repeat(auto-fit, minmax(300px, 1fr))`, gap 44px, `align-items: center`.
- **Links:** Eyebrow „EHINGEN · METZGERHANDWERK SEIT ÜBER 30 JAHREN" (cyan #7fd0ec,
  uppercase, letter-spacing .2em, 13px 700). H1 „Handwerk, das man schmeckt."
  (Newsreader 500, `clamp(40px, 5.2vw, 62px)`, line-height 1.0, letter-spacing -.015em, weiß).
  Fließtext `rgba(243,238,226,.85)`, `clamp(16px,1.4vw,19px)`, line-height 1.6.
  Zwei CTAs: „Partyservice anfragen" (bg `--accent`, weiß, Schatten
  `0 10px 28px rgba(47,107,255,.34)`) + „Angebote der Woche" (Outline
  `1.5px solid rgba(255,255,255,.42)`, weiß). Beide `border-radius: 999px`, padding `15px 28px`.
- **Rechts — Angebote-Karte (weiß):** bg `#fff`, `border-radius: 20px`, padding `24px 24px 20px`,
  Schatten `0 22px 50px rgba(0,0,0,.32)`, `max-width: 420px`, `justify-self: end`.
  Kopf: „Angebote der Woche" (Newsreader 600, 20px, #13315c) + Datums-Range
  (12.5px 700, `--accent`). 4 Zeilen (Name 15px 600 #2c2a24, Beschreibung 12.5px #9a8f7a,
  Preis Newsreader 600 19px `--accent`), getrennt durch `1px solid #f3ebda`.
  Fußzeile: „Alle Angebote ansehen →" (`--accent`, 600).

### 4. Werte-Leiste
- bg `#fffdf8`, untere Border `#ece1cd`. Grid `repeat(auto-fit, minmax(210px,1fr))`, gap 34px,
  Padding `46px 28px`. Je Eintrag: 32×3px Akzentstrich (`--accent`), Titel (Newsreader 600,
  21px, #13315c), Text (15px, #7a715f). 4 Einträge: Originalrezepte · Eigene Produktion ·
  Partyservice · Ausgezeichnet.

### 5. „Über uns" / Handwerk (`#handwerk`)
- `max-width: 1200px`, Padding `84px 28px`. Grid 2-spaltig (`auto-fit minmax(300px,1fr)`),
  gap 56px, zentriert. Links **Bild-Platzhalter** (`aspect-ratio: 4/3.4`, gestreifter
  Cream-Hintergrund, Mono-Label „Familie Menhorn + Produktion"). Rechts Eyebrow „Über uns"
  (`--accent`), H2 „Wir produzieren noch echte handwerkliche Qualität." (Newsreader 500,
  `clamp(30px,4vw,46px)`, #13315c), zwei Absätze (17.5px, #4a463d), Link „Besuchen Sie uns →".

### 6. Wochenangebote (`#angebote`)
- bg `#fdf6e3` (warmes „Butter"-Gelb), Borders oben/unten `#efe6cf`. `max-width: 1200px`,
  Padding `84px 28px`. Kopf: Eyebrow „Frisch aus der Theke" + H2 „Angebote der Woche"
  (links), Datums-Range + „Solange der Vorrat reicht" (rechts). Darunter Karten-Grid
  `repeat(auto-fit, minmax(260px,1fr))`, gap 18px. Karte: bg `#fffdf8`, Border `#ece1cd`,
  `border-radius: 16px`, padding `24px 24px 20px`. Titel (Newsreader 600 22px #13315c),
  Beschreibung (15px #7a715f), darunter `1px dashed #e3d8c2`, dann „100 G" (12.5px uppercase
  #9a8f7a) links und Preis (Newsreader 600 27px `--accent`) rechts. 6 Karten.

### 7. Partyservice-Banner (`#partyservice`)
- bg `#13315c`, weiße Schrift, dezenter gestreifter Overlay. Grid 2-spaltig, Padding `84px 28px`.
  Links Eyebrow (cyan), H2 „Sie planen ein Fest? Wir kümmern uns um den Rest." (Newsreader 500,
  `clamp(30px,4vw,48px)`), Text, zwei CTAs („Jetzt anfragen" bg `--accent`; Telefon-Outline).
  Rechts **Bild-Platzhalter** „Buffet / Platten".

### 8. Öffnungszeiten + Kontakt (`#kontakt`)
- `max-width: 1200px`, Padding `84px 28px`. Grid 2-spaltig (`auto-fit minmax(290px,1fr)`), gap 48px.
  Links: Eyebrow „Öffnungszeiten", H2 „Wann wir für Sie da sind", Tabellenkarte (bg `#fffdf8`,
  Border `#ece1cd`, `border-radius: 18px`) mit 4 Zeilen (Mo / Di–Fr / Sa / So), Zeilen-Border
  `#f0e7d5`. Darunter Adressblock (Newsreader-Name #13315c, Adresse, Tel/Fax/E-Mail mit
  `--accent`-Links). Rechts **Karten-Platzhalter** „Karte / Standort".

### 9. Footer
- bg `#0f2547`, Text `rgba(243,238,226,.72)`. `max-width: 1200px`, Padding `48px 28px`,
  Flex space-between. Logo (MM + „Metzgerei Menhorn"), Link-Reihe (Angebote, Partyservice,
  Kontakt, Impressum), Copyright `© {Jahr} Metzgerei Menhorn · Ehingen`.

## Interactions & Behavior
- **Slider:** 4 Slides, Auto-Advance alle **3800 ms**, Crossfade `opacity` über **1.2 s**.
  Aktiver Dot verbreitert sich auf 22px. (Logik in `componentDidMount` / `renderVals`.)
- **Öffnungsstatus:** wird aus der aktuellen Uhrzeit gegen die Öffnungszeiten berechnet
  (`openStatus()`), Text „Jetzt geöffnet" (grün `#3a9b5c`) / „Aktuell geschlossen"
  (amber `#b07a52`); aktualisiert sich jede Minute (`setInterval` 60000 ms).
- **Smooth Scroll:** `html { scroll-behavior: smooth }`, Anker-Links.
- **Responsiv ohne Media Queries:** durch `clamp()`-Typografie, `flex-wrap` und
  `grid auto-fit minmax(...)` — Spalten brechen automatisch um.
- **Tweaks/Props** (optional, in der DC-Version): `accent` (Akzentfarbe), `showWeeklyOffers`
  (Angebote ein/aus), `showOpenStatus` (Status-Pill ein/aus).

## State Management
Minimal: ein `idx` (aktueller Slide). Alles andere ist statischer Inhalt, der in
`renderVals()` zentral definiert ist. Bei Portierung genügt ein einzelner State für den
Slider-Index + ein Timer; Öffnungsstatus aus `new Date()` ableiten.

## Design Tokens

**Farben**
- Creme-Hintergrund: `#f5efe6` · Karten-Weiß: `#fffdf8` / `#fff`
- Navy: `#13315c` (Überschriften) · `#0f2547` (Hero/Footer) · `#0a1f3d` (Header) · `#0a1730` (Banner-bg)
- Akzent (Cobalt): `#2f6bff` (CSS-Var `--accent`, alternativ `#13315c` / `#1f8a5b` / `#b5532e`)
- Cyan (Eyebrow auf dunkel): `#7fd0ec`
- Angebote-Sektion: `#fdf6e3`, Border `#efe6cf`
- Text: `#1c1b18` / `#2c2a24` / `#4a463d` / `#5a5448` / `#7a715f` / `#9a8f7a`
- Borders: `#e7ddc9` · `#ece1cd` · `#e3d8c2` · `#f3ebda` · `#f0e7d5`
- Status: grün `#3a9b5c`/`#5ed18a` · amber `#b07a52`
- Slider-Platzhalter-Töne: `#1d3d62` · `#22484f` · `#3a2f4e` · `#244063`

**Typografie**
- Display/Headings: **Newsreader** (Google Font), 400/500/600, italic für „MM"
- Body/UI: **Hanken Grotesk** (Google Font), 400/500/600/700
- Mono: `ui-monospace` (Platzhalter-Labels)
- Eyebrow: uppercase, letter-spacing `.2em`, 13px, 700
- H1: `clamp(40px,5.2vw,62px)`, 500, line-height 1.0, letter-spacing -.015em
- H2: `clamp(30px,4vw,46px)`, 500
- Body: 16–18px, line-height 1.6

**Sonstiges**
- Container `max-width: 1200px`, Seiten-Padding `28px`
- Radius: 999px (Pills/Buttons), 20–22px (Karten), 16–18px (kleinere Karten), 12px (Logo)
- Schatten: `0 22px 50px rgba(0,0,0,.32)` (Angebote-Karte), `0 10px 28px rgba(47,107,255,.34)` (CTA)

## Assets
- **Schriften:** Google Fonts „Newsreader" + „Hanken Grotesk" (im Build eingebettet).
- **Fotos: noch offen.** Slider und Bild-Flächen sind Platzhalter. Benötigt werden
  Querformat-Fotos (Theke, Laden innen, Wurst-Auswahl, Käse/Feines, Familie/Produktion,
  Buffet/Platten, Standort/Karte). Die alten Header-Bilder der Bestands-Site sind nur
  960×220 px und gegen Hotlinking gesperrt — daher neue, hochauflösende Fotos verwenden.
- **Logo:** aktuell als Typo-Wortmarke „MM / Menhorn" umgesetzt (kein Bild-Asset nötig).

## Inhalte pflegen (wo steht was)
In `source/Metzgerei Menhorn.dc.html`, Funktion `renderVals()`:
- `offers` — Array der Wochenangebote (`name`, `desc`, `price`); `offersTeaser` = erste 4
- `offerRange` — Datums-Zeitraum-String
- `hours` — Öffnungszeiten
- `nav`, `values` — Navigation und Werte-Leiste
Slider-Slides in der Funktion `photos()`.

## Build (Einzeldatei für S3)
Die Quelle ist eine „Design Component" (`.dc.html`) + `support.js`. `preview/index.html`
ist der bereits gebündelte, in sich geschlossene Stand. Wird die Quelle geändert, muss neu
gebündelt werden (alle Referenzen inlinen), damit wieder **eine** Datei entsteht. Alternativ
bei einer Portierung auf plain HTML/CSS/JS entfällt der Bündel-Schritt.

## Files
- `source/Metzgerei Menhorn.dc.html` — bearbeitbare Quelle (Markup + Logik + Tokens)
- `source/support.js` — Laufzeit der Design Component (nicht verändern)
- `preview/index.html` — fertiger, eingebetteter Build (visuelle Referenz / S3-Datei)
- `CLAUDE.md` — Kurzkontext für Claude Code
