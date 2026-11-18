# Paket 18: Baukasten-Ergänzung

## Ziel

Das Probekapitel hat gezeigt, was dem Baukasten fehlt. Kapitel 04 hat sich mit Hilfscode in
`src/content/chapters/04-atommodelle/scenes/lib/parts.js` beholfen. Bevor zehn weitere Kapitel
dasselbe je für sich nachbauen, wandert dieser Code in den Baukasten. Danach nutzt Kapitel 04 den
Baukasten und sieht genauso aus wie vorher.

## Lesen

`CLAUDE.md`, `docs/ARCHITEKTUR.md` (Szenen-Vertrag, Baukasten), `docs/DESIGN.md`, der ganze Ordner
`src/kit/`, `src/views/lab.js` und `src/content/chapters/04-atommodelle/scenes/` mit `lib/`.

## Vorher

Mach von jeder Szene in Kapitel 04 in jedem Look ein Bildschirmfoto (Vorgehen in
`KAPITEL-VORLAGE.md`, Abschnitt «Prüfen im Browser»). Das ist die Referenz für die Abnahme.

## Aufgaben

1. **Helligkeit:** Jeder Baustein bekommt die Angabe `gain` (0 bis 1, Standard 1) und am Objekt
   `setGain(wert)`. Damit lassen sich Spuren verblassen und Nebensachen dämpfen. Das ersetzt die
   Notlösung `setGain` in `parts.js`.

2. **Linie:** `line` bekommt die Angabe `smooth` (Standard `true`). Mit `false` verbindet sie die
   Punkte gerade, mit scharfen Ecken. Dazu `width` als Faktor auf die Breite (Standard 1), soweit
   der Look eine Breite hat. Ein Helfer `circle(radius, plane, segments)` liefert die Punkte für
   einen Kreis.

3. **Szenen-Helfer:** `build` bekommt zusätzlich `stage` (Zugriff auf Kamera und Canvas) und
   `onDispose(fn)` (läuft beim Abräumen, für eigene Listener). Dazu
   `onPointer(fn)`: meldet Klicks in die Szene mit einem fertigen Strahl (`THREE.Raycaster`) und
   räumt den Listener selbst ab. Das ersetzt `defineClickableScene`.

4. **Aufräumen:** `dispose(object)` als Export für Objekte, die eine Szene selbst wieder entfernt
   (Spuren, Lichtpakete). Gleiche Regeln wie beim Neubau in `scene.js`.

5. **Bedienelemente** in `src/kit/controls.js`, gestaltet in allen drei Looks:
   - `slider({ label, min, max, step, value, unit, format, onInput })`: Regler mit Beschriftung,
     Wert und Einheit.
   - `buttons({ label, entries, value, onPick })`: beschriftete Knopfgruppe (nutzt `choice` aus
     `src/ui.js`).
   - `button({ label, onClick, toggle })`: einzelner Knopf, wahlweise als Schalter.
   - `hud(rows, note)`: füllt die Messwert-Anzeige aus `[bezeichnung, wert]`-Paaren und einem
     optionalen Hinweis. Gibt Funktionen zum Nachführen einzelner Werte zurück.
   Die Stilregeln dafür ziehen aus dem Block «Kapitel 04» in `src/style.css` in einen Block
   «Baukasten: Bedienelemente» um.

6. **Farben für Atomsorten:** Die Look-Tabelle bekommt `colors.elements` mit je einer Farbe für
   H, C, N, O, Na, Cl und `other`. Die Farben müssen sich in jedem Look voneinander und von `pos`
   und `neg` unterscheiden lassen. Werte im Labor prüfen (Farbtafel ergänzen) und in `DESIGN.md`
   und `style.css` nachtragen. Die Dalton-Szene nutzt danach `elements.H` und `elements.O`.

7. **Kapitel 04 umstellen:** Die Szenen nutzen die neuen Teile des Baukastens. `parts.js` enthält
   danach nur noch, was wirklich nur Kapitel 04 braucht, oder entfällt.

8. **Labor:** je ein Beispiel für `gain`, `smooth: false`, `onPointer` und die Bedienelemente.

9. **`docs/ARCHITEKTUR.md`:** Abschnitt «Baukasten» nachführen.

## Nicht in diesem Paket

Neue Bausteine, die niemand verlangt hat. Änderungen an Texten. Änderungen am Aussehen der
bestehenden Bausteine.

## Abnahme

- [ ] `npm run check` und Build laufen fehlerfrei.
- [ ] Jede Szene von Kapitel 04 sieht in jedem Look aus wie auf den Referenzfotos und lässt sich
      genauso bedienen. Ausnahme: die Farben der Kugeln bei Dalton.
- [ ] Rutherford: Zählung, Anteil über 90 Grad und Diagramm verhalten sich wie vorher.
- [ ] Bohr: Ein Klick auf eine Bahn löst weiterhin den Sprung aus.
- [ ] Die Bedienelemente sehen in allen drei Looks stimmig aus und sind mit der Tastatur bedienbar.
- [ ] Die Farben der Atomsorten sind in jedem Look unterscheidbar.
- [ ] Labor und Kapitel 04 je zwanzigmal Look wechseln: `renderer.info.memory` wächst nicht, keine
      Listener bleiben hängen (nach dem Verlassen der Seite löst ein Klick auf den Canvas nichts
      mehr aus).
- [ ] Im Bericht: Bildschirmfotos vorher und nachher.
