# LabDraft

Versuchsaufbauten für den Chemieunterricht zeichnen: im Browser, ohne Konto und ohne Installation.

**Starten:** https://herrweigt.github.io/labdraft/ (sobald GitHub Pages eingeschaltet ist) oder `index.html` herunterladen und doppelklicken.

## Was es kann

- Rund 190 Geräte, nach Aufgabe sortiert und durchsuchbar, darunter Microscale, Elektrochemie und Analytik
- Über 220 Stoffe mit Formel, Farbe und Aggregatzustand, dazu eigene Stoffe
- Feststoffe als Pulver, Späne, Granulat, Brocken, Band, Draht, Blech oder Wolle
- Passende Geräte rasten ein und bewegen sich danach gemeinsam
- Flüssigkeiten bleiben beim Kippen waagerecht und laufen aus offenen Gefäßen aus
- Größe über die Ecken ziehen oder in Millimetern eingeben
- Beschriftung als Text, Nummern mit Legende oder Lücken zum Ausfüllen
- Reaktionsgleichungen ausgleichen und auf Teilchenebene darstellen
- Farbig oder schwarz-weiß; Export als PNG und SVG

## Bedienung

Gerät links anklicken oder in die Zeichnung ziehen. Nah am passenden Anschluss rastet es ein; mit gedrückter Alt-Taste nicht. Ein Klick auf ein Gerät zeigt rechts Inhalt, Maße und Einstellungen. „Vorlagen“ enthält 32 fertige Aufbauten zum Abwandeln.

Zeichnungen liegen nur im eigenen Browser. Zum Weitergeben oder Sichern im Exportmenü als Datei speichern.

## GitHub Pages einschalten

Settings → Pages → „Deploy from a branch“ → Branch `main`, Ordner `/ (root)` → Save.

## Ändern

`index.html` wird aus den Teilen in `quelle/` zusammengesetzt. Dort ändern, dann im Ordner `quelle` ausführen: `bash bau.sh`

## Hinweise

Mitgelieferte Stoffe haben bewusst keine GHS-Einstufung, weil sie von der Konzentration abhängt. Maßgeblich sind DEGINTU und das Sicherheitsdatenblatt. LabDraft ersetzt keine Gefährdungsbeurteilung.

GHS-Symbole: [@ghs-hazard-pictograms/assets](https://www.npmjs.com/package/@ghs-hazard-pictograms/assets) 2.1.0, Karl Norling, MIT-Lizenz.
