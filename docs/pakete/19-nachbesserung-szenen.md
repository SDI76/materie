# Paket 19: Nachbesserung der Szenen

## Ziel

Die abschliessende Sichtprüfung vom 20. November 2026 hat Szenen gefunden, die in einem Look
schwächer sind als der Rest oder die Bühne schlecht nutzen. Dieses Paket bessert sie nach. Es baut
nichts Neues und ändert keine Texte und keine Zahlen.

## Lesen

`CLAUDE.md`, `docs/DESIGN.md` (Qualitätsmassstab, Looks, «Ehrliche Bilder»),
`docs/pakete/KAPITEL-VORLAGE.md` (Abschnitte «Prüfen im Browser» und «Regeln für Szenen»),
`docs/PLAN.md` (Offene Punkte, Einträge «Sichtprüfung»). Dazu die Szenen, die unten genannt sind.

## Regeln für dieses Paket

- Du änderst nur die Szenendateien der genannten Abschnitte und ihre `scenes/lib/`, dazu
  `src/style.css` für Aufgabe 9. **Nicht** `src/kit/`, nicht `src/looks.js`, nicht die
  Orbital-Szene. Braucht eine Aufgabe eine Änderung am Baukasten, lass sie liegen und melde sie.
- Nachgebessert wird der genannte Look. Die beiden anderen Looks sehen danach aus wie vorher,
  ausser die Aufgabe verlangt ausdrücklich alle drei.
- Helligkeit stellst du pro Look über `gain` und die Grössen der Bausteine ein, nicht über Bloom.
- Vor der ersten Änderung: von jeder genannten Szene ein Bildschirmfoto im betroffenen Look bei
  1440 × 900. Nach der Änderung dasselbe. Beide gehören in den Bericht.
- Nach jeder Aufgabe: Anteil reinweisser Pixel messen (Vorgehen in `KAPITEL-VORLAGE.md`). Er
  bleibt unter 0,1 %.

## Aufgaben

Nach Gewicht geordnet. Jede Aufgabe ist für sich abgeschlossen.

### 1. Higgs-Nachweis: `09-quantenfelder`, Abschnitt `entdeckung` (alle Looks)

Das schwächste Bild des Kapitels. Der Text spricht von heftigen Stössen, zu sehen sind ein kleiner
Punkt und zwei Pünktchen, und nach einem Ereignis steht die Bühne leer, bis jemand «Noch eines»
drückt.

- **Läuft von selbst:** Nach jedem Ereignis folgt nach rund 1,2 s Pause das nächste. «Noch eines»
  startet sofort eines. Die Zählung in der Anzeige läuft weiter wie bisher.
- **Der Stoss ist ein Ereignis:** Die Protonen ziehen beim Anflug eine kurze, verblassende Spur.
  Beim Zusammenstoss gibt es einen kurzen Lichtblitz in der Mitte, und durch das Feld läuft eine
  Ringwelle nach aussen, die bis zum Rand verebbt.
- **Das Higgs-Boson ist eine Anregung des Felds:** Der Buckel unter dem Lichtpunkt ist deutlich
  höher und breiter als heute (Richtwert: Höhe und Breite je rund doppelt), so dass man ihn in der
  Ausgangsansicht ohne Suchen sieht.
- **Der Zerfall hinterlässt Spuren:** Jedes Zerfallsprodukt zieht eine Linie von der Mitte bis zu
  seinem Ort, die mit dem Teilchen verblasst. Ein Standbild zeigt so, was geschehen ist.
- **Nebula:** Das Feld ist heute ein gleichmässig grauer Fleck. Es soll als Fläche mit Rand
  lesbar bleiben, aber dunkler sein als alles, was darauf geschieht.

Die Zerfallsarten, ihre Anteile und die Zeitlupe bleiben, wie sie sind. Der Modell-Hinweis im Text
gilt weiter; prüfe, dass er zu Blitz und Ringwelle passt, und melde im Bericht, falls nicht.

### 2. Kerne in Nebula: `06-atomkern`, Abschnitte `nukleonen` und `spaltung-fusion`

In Nebula sind die Nukleonen weiche, graue Flecken. Protonen und Neutronen lassen sich kaum
unterscheiden, einzelne Kugeln kaum abgrenzen. Ziel: Jedes Nukleon an der Vorderseite ist als
eigene Kugel mit Rand zu erkennen, und Protonen und Neutronen haben klar verschiedene Farben,
mit denselben Farbschlüsseln wie in den anderen Looks.

### 3. Metallbindung in Nebula: `03-bindung`, Abschnitt `metallisch`

Ionen und Elektronenwolke verschwimmen zu Flecken. Ziel: Die Ionen stehen als klar begrenzte
Kugeln im Gitter, die Elektronen sind einzelne helle Punkte davor, der Schleier dazwischen ist
dunkler als beide.

### 4. Rastertunnelmikroskop in Nebula: `10-messen`, Abschnitt `rastertunnel`

Die Atome der Probe sind matt, das Bild des Tunnelstroms ist ein dunkelblaues Feld. Ziel: Die
Atome sind so gut zu sehen wie in Sternenstaub, und im Bild rechts erkennt man nach dem Abtasten
das Gitter.

### 5. Wassermolekül in Nebula: `02-stoffe`, Abschnitt `molekuele`

Das Sauerstoffatom ist ein matter Schleier neben zwei hellen Wasserstoffatomen, obwohl es das
grössere Atom ist. Ziel: Sauerstoff ist mindestens so präsent wie Wasserstoff. Prüfe alle sieben
Moleküle der Knopfgruppe, in beiden Darstellungen.

### 6. Bräunliche Felder in Nebula: `09-quantenfelder`, Abschnitte `vakuum` und `gleiche-teilchen`

Flächen in der Farbe `boson` wirken in Nebula braun, weil sie zu dunkel sind (dunkles Orange ist
Braun). Ziel: Das Photon-Feld liest sich als goldenes Leuchten. Die Farbe selbst bleibt, es
ändert sich nur die Helligkeit. Prüfe dabei auch den Balken in `masse`.

### 7. Photoeffekt in Sternenstaub: `05-quantenmechanik`, Abschnitt `quanten`

Lichtpakete und herausgeschlagene Elektronen sind sehr klein und blass. Ziel: Beide sind bei
1440 × 900 ohne Suchen zu sehen, und man erkennt die Farbe des Lichts.

### 8. Tunneleffekt: `05-quantenmechanik`, Abschnitt `tunneleffekt` (alle Looks)

Während der Reflexion an der Barriere ragt die Kurve oben über das Diagramm hinaus bis hinter
dessen Überschrift. Ziel: Die Kurve bleibt in jedem Augenblick im Rahmen des Diagramms.
Massstab der Kurve so wählen, dass auch die Überhöhung bei der Reflexion Platz hat, und ihn
während eines Durchlaufs nicht ändern. Nicht abschneiden. Der Modell-Hinweis sagt schon, dass die
Kurve auf der Höhe der Energie gezeichnet ist; die Zahlenwerte der Anzeige ändern sich nicht.

### 9. Schmale Fenster (800 px Breite, alle Looks)

- **Skalenkarte:** Die Marke «Rotes Blutkörperchen» läuft in die Zahlen der Skala. Sie soll wie
  die anderen Marken links der Skala enden (umbrechen oder die Schrift der Marken verkleinern).
- **Teilchentabelle** (`07-standardmodell/scenes/lib/table.js`, mittleres Layout): Die Masse des
  W-Bosons ist rechts um ein Zeichen abgeschnitten. Sie soll ganz zu lesen sein.

### 10. Haar auf der Skalenkarte in Nebula und Hologramm: `01-groessenordnungen/scenes/lib/zoom.js`

Das Haar ist nur in Sternenstaub als Haar zu erkennen, sonst ist es ein Bündel dünner Linien.
Ziel: In allen drei Looks liest es sich als ein Strang mit Oberfläche (Schuppen quer zur Achse),
der schräg durchs Bild läuft. Grösse, Lage und die Blendbereiche der Station bleiben.

### 11. Kapitel 4 in schmalen Fenstern: `04-atommodelle`, Abschnitte `dalton`, `thomson`, `bohr`, `schalen`

Unter 900 px liegen die Szenen teils unter der Messwert-Anzeige und dem Textpanel. `rutherford`
ist schon angepasst und dient als Muster (`place` oder `fit` aus `src/kit/fit.js`). Über 900 px
sehen die Szenen danach aus wie vorher. Die Orbital-Szene (`orbitale`) bleibt unberührt.

### 12. Kleine Objekte auf grosser Bühne (alle Looks)

`08-kraefte`, Abschnitt `schwache-kraft`, und `07-standardmodell`, Abschnitt `antimaterie`: Das
Hauptobjekt nimmt in der Ausgangsansicht nur einen kleinen Teil des freien Bereichs ein. Ziel: Es
ist rund anderthalbmal so gross, bleibt ganz im Bild und in der Mitte des freien Bereichs.

## Nicht in diesem Paket

- Die Wolke im Hologramm (`streuen`, `kovalent`, Atomwolke der Karte): Paket 20.
- Symbole in `staerken` und `ausblick` in Sternenstaub: hängt am Baustein `label`, bleibt offen.
- Der leere Schirm zu Beginn des Doppelspalts: so gewollt.
- Punktgrösse beim Verkleinern einer Szene, Ruckler beim Lookwechsel, das Nachladen der Texte.
- Prüfung in Safari, Firefox und auf Geräten: Das macht Stefan von Hand.

## Abnahme

- [ ] `npm run check` und der Build laufen fehlerfrei.
- [ ] Zu jeder Aufgabe liegen im Bericht ein Foto vorher und eines nachher im betroffenen Look.
- [ ] Aufgabe 1: Über 20 Bildschirmfotos im Abstand von 0,5 s ist die Bühne nie länger als 1,5 s
      ohne Teilchen, Spur oder Welle. Jede Zerfallsart ist einmal gesehen (bei Bedarf `pickDecay`
      für die Prüfung von Hand ansteuern, den Eingriff danach entfernen).
- [ ] Aufgabe 2: Kohlenstoff-12 und Uran-235 in Nebula. An je einem Proton und einem Neutron der
      Vorderseite die Farbe in der Mitte auslesen: Die Farbtöne unterscheiden sich um mindestens
      40 Grad.
- [ ] Aufgaben 3 bis 7: Das Ziel der Aufgabe ist auf dem Foto nachher ohne Erklärung zu erkennen.
- [ ] Aufgabe 8: Bei den Startwerten und bei der höchsten Energie mit der niedrigsten Barriere je
      einen ganzen Durchlauf beobachten: Kein Pixel der Kurve liegt über dem Rahmen.
- [ ] Aufgabe 9: bei 800 × 900 und 800 × 600 in allen drei Looks geprüft.
- [ ] Aufgabe 10: Station «Haar» in allen drei Looks angesteuert (Klick auf die Marke); die
      Stationen davor und danach sehen aus wie vorher.
- [ ] Aufgabe 11: die vier Abschnitte bei 800 × 900 und bei 390 × 844 in einem Look; bei
      1440 × 900 in allen drei Looks unverändert.
- [ ] Die nicht genannten Looks jeder geänderten Szene sind mit dem Stand vorher verglichen und
      unverändert.
- [ ] Durch die geänderten Abschnitte klicken, dabei zweimal den Look wechseln: Konsole leer,
      `renderer.info.memory` wächst nicht.
- [ ] Status in `docs/PLAN.md` nachgeführt; erledigte Punkte unter «Offene Punkte» als behoben
      vermerkt.

## Bericht

- Pro Aufgabe: was geändert ist, in welcher Datei, mit den Fotos vorher und nachher.
- Aufgaben, die du nicht oder nur teilweise gelöst hast, mit Grund.
- Alles, was eine Änderung am Baukasten bräuchte.
