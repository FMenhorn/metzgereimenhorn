# Bilder / Fotos

Hier liegen alle Website-Bilder. Eleventy kopiert `src/assets/` unverändert nach
`_site/assets/`, daher sind Dateien hier im Browser unter **`/assets/images/<datei>`**
erreichbar (z. B. `src/assets/images/theke.jpg` → `/assets/images/theke.jpg`).

## Format & Größe
- **Querformat**, hochauflösend; Web-optimiert als **.jpg** oder **.webp**.
- Slider/Banner-Fotos: ca. **1600–2000 px** breit, komprimiert (~200–400 KB).
- Kleine Bildflächen (Über uns, Partyservice): ca. **1200 px** breit.
- Dateinamen klein, ohne Leer-/Sonderzeichen (z. B. `wurst-spezialitaeten.jpg`).

## Übergangsweise: Fotos der alten Website
`alte-website/` enthält die Fotos von metzgerei-menhorn.de (Slider 960×220, sonst 800×600).
Eingebunden in Slider (`slides.json` → `image`), Über uns (3 Bilder) und Partyservice
(Header + Galerie). Für scharfe Darstellung später durch hochauflösende Fotos ersetzen.

## Benötigte Fotos (ersetzen die Übergangs-Fotos bzw. Platzhalter)
| Ort                                        | Quelle im Code                         |
|--------------------------------------------|----------------------------------------|
| Slider: Verkaufstheke, Laden, Wurst, Käse  | `src/_data/slides.json` (Feld `image`) |
| Über uns: Geschichte, Produktion, Laden    | `src/ueber-uns.njk` (`<img src=…>`)    |
| Partyservice: Header + Galerie (5 Bilder)  | `src/partyservice.njk`                 |

Zum Austauschen: neues Bild hier ablegen und den Pfad im jeweiligen Template/JSON anpassen.
(Die Kontakt-Karte ist eine eingebettete OpenStreetMap-Karte, kein Foto.)
