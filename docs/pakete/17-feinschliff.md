# Paket 17: Feinschliff und Faktencheck

## Ziel

Die Seite ist als Ganzes stimmig, fachlich geprüft, schnell und in den gängigen Browsern
bedienbar. Dieses Paket baut nichts Neues. Es prüft und bereinigt.

## Lesen

Alle Dokumente in `docs/`. Die Abschlussberichte der Pakete 01 bis 16, soweit vorhanden.

## Aufgaben

### 1. Faktencheck

- Jeden Wert in `docs/FAKTEN.md` gegen die aktuelle Ausgabe der Review of Particle Physics
  (pdg.lbl.gov) und gegen CODATA (physics.nist.gov) prüfen. Abweichungen in `FAKTEN.md`,
  `particles.json`, `constants.js` und in den Texten nachführen.
- Jede Aussage mit «Stand 2026» prüfen und das Jahr anpassen.
- Alle Zahlen in den Kapiteltexten gegen `FAKTEN.md` abgleichen. Zahlen, die die Abschlussberichte
  als ungeprüft gemeldet haben, klären oder entfernen.
- Alle Vergleiche nachrechnen («Wäre das Atom ein Stadion …»).
- Ergebnis als Liste im Bericht: Wert, alt, neu, Quelle.

### 2. Inhalt als Ganzes

- Alle Kapitel in der Reihenfolge des Pfads durchlesen. Prüfen: Wird jeder Begriff erklärt, bevor
  er gebraucht wird? Widersprechen sich zwei Kapitel? Wird etwas doppelt erklärt?
- Doppelte Glossar-Begriffe zusammenführen (`npm run check` listet sie als Warnung).
- Verweise zwischen Kapiteln ergänzen, wo ein Kapitel auf ein anderes aufbaut.
- Die Tabelle der Fehlvorstellungen in `INHALT.md` durchgehen: Ist jede dort ausgeräumt, wo sie
  naheliegt?
- Ton und Rechtschreibung angleichen.

### 3. Darstellung als Ganzes

- Jede Szene in jedem Look ansehen und gegen den Qualitätsmassstab in `DESIGN.md` halten. Eine
  Liste der Szenen führen, die ihn in einem Look nicht erfüllen, und sie nachbessern.
- Farben prüfen: Bedeutet eine Farbe innerhalb eines Looks überall dasselbe?
- Hilfscode aus den `scenes/lib/`-Ordnern, der in mehreren Kapiteln fast gleich vorkommt, in den
  Baukasten überführen. Nur wenn er mindestens dreimal vorkommt.

### 4. Leistung

- Jede Szene messen. Ziel nach `ARCHITEKTUR.md`. Szenen unter 30 Bildern pro Sekunde
  nachbessern.
- Szenen und KaTeX werden erst geladen, wenn sie gebraucht werden. Die Startseite lädt nicht den
  Code aller Kapitel.
- Speicher: alle Kapitel einmal durchklicken, `renderer.info.memory` am Anfang und am Ende
  vergleichen.

### 5. Browser und Geräte

- Aktuelle Versionen von Chrome, Safari und Firefox auf dem Mac.
- Ein Telefon und ein Tablet (oder deren Emulation): Layout, Berührbedienung, Leistung.
- Fehlt WebGL2, erscheint statt einer leeren Seite ein Hinweis.

### 6. Bedienbarkeit

- Alles mit der Tastatur erreichbar, Fokus immer sichtbar.
- Kontrast von Text und gedämpftem Text in allen drei Looks mindestens 4,5 zu 1.
- `prefers-reduced-motion` schaltet Eigendrehung und Daueranimationen ab.
- Regler und Knopfgruppen haben Beschriftungen für Bildschirmleser.

### 7. Rundherum

- Schriften lokal einbinden (Pakete `@fontsource/…`) statt von Google Fonts. Nur die genutzten
  Schnitte.
- Seitentitel pro Ansicht, Favicon, Beschreibung im `<head>`.
- `#/labor` bleibt erreichbar, steht aber nicht in der Navigation.
- `README.md`: was die Seite ist, wie man sie startet und baut, wo Inhalte liegen, wie man ein
  Kapitel ergänzt. Quellenangabe für die Teilchendaten (Particle Data Group, CC BY 4.0).

## Abnahme

- [ ] `npm run build` und `npm run check` laufen ohne Fehler und ohne Warnungen.
- [ ] Die Liste des Faktenchecks liegt vor, alle Abweichungen sind nachgeführt.
- [ ] Keine Szene unter 30 Bildern pro Sekunde auf dem Testgerät.
- [ ] Die Seite funktioniert in Chrome, Safari und Firefox.
- [ ] Die Seite lädt ohne Internetverbindung vollständig (nach `npm run build`, mit
      `npm run preview`).
- [ ] Jede Ansicht ist mit der Tastatur bedienbar.
- [ ] `README.md` liegt vor.
