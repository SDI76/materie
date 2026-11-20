# Paket 20: Die Wolke im Hologramm

## Ziel

Der Baustein `cloud` zeichnet im Hologramm Punkte in neun waagrechten Schichten. Steht die Wolke
gross im Bild, liest sich das gut. Ist sie klein oder schaut die Kamera flach auf die Schichten,
zerfällt sie in waagrechte Striche und ist nicht mehr als Wolke zu erkennen. Dieses Paket macht
die Wolke im Hologramm in jeder Grösse als Volumen lesbar, ohne die Schichten aufzugeben.

Betroffen laut Sichtprüfung:

- `10-messen`, Abschnitt `streuen`: Das Atom ist ein Bündel waagrechter Striche.
- `03-bindung`, Abschnitt `kovalent`: Die Elektronenwolke zerfällt in Schichten, die Verdichtung
  zwischen den Kernen ist kaum zu sehen.
- Skalenkarte, Station «Wasserstoffatom»: Füllt die Wolke das Bild, liegt eine Schicht genau in
  Blickrichtung und erscheint als heller Strich quer durchs Bild.

## Lesen

`CLAUDE.md`, `docs/DESIGN.md` (Look Hologramm, Qualitätsmassstab), `docs/ARCHITEKTUR.md`
(Baukasten), `src/kit/cloud.js`, `src/kit/common.js`, `src/views/lab.js`. Als Referenz für das
Aussehen: die Orbital-Szene im Hologramm (`#/kapitel/atommodelle/orbitale`). Sie hat eigene Shader
und wird nicht verändert.

## Vorher

`cloud` nutzen diese Stellen (mit `grep -rl "cloud(" src` nachprüfen):

- `01-groessenordnungen/scenes/lib/zoom.js` (Stationen Rotes Blutkörperchen, Bakterium,
  Wasserstoffatom, Proton)
- `03-bindung`: `kovalent`, `metallisch`
- `04-atommodelle`: `rutherford`, `thomson`
- `07-standardmodell`: `quarks`
- `09-quantenfelder`: `masse`
- `10-messen`: `nebelkammer`, `streuen`
- `11-offene-fragen`: `dunkle-materie`, `neutrinomassen`
- `src/scenes/particle.js` (Steckbriefe) und `src/views/lab.js`

Mach von jeder dieser Stellen im Hologramm ein Bildschirmfoto bei 1440 × 900, bei der Karte von
jeder der vier Stationen (Klick auf die Marke) und zusätzlich vom Atom, wenn es das Bild füllt
(von der Marke aus mit der Pfeiltaste hineinzoomen, bis die Bildbreite der Grösse entspricht).
Das ist die Referenz für die Abnahme.

## Aufgaben

1. **Das Volumen lesbar machen** (`STYLE.hologram` in `src/kit/cloud.js`): Heute leuchtet ein Punkt
   in einer Schichtebene rund 75-mal so hell wie einer dazwischen (0,6 gegen 0,008). Hebe die
   Helligkeit der Punkte zwischen den Schichten an, bis die Form der Verteilung auch ohne die
   Schichten zu erkennen ist. Richtwert: Verhältnis zwischen 4 zu 1 und 8 zu 1. Die Schichten
   bleiben als Zeichnung auf dem Volumen sichtbar, die Abtastebene läuft weiter.
2. **Die Gesamthelligkeit halten:** Mehr sichtbare Punkte heisst mehr Licht. Gleiche das im Stil
   aus (`alpha`, heute fest 1), so dass dichte Wolken nicht ausbrennen und dünne nicht
   verschwinden. Nebula löst dasselbe mit `peakColumn`; nimm das als Vorbild, wenn ein fester Wert
   nicht für alle Stellen reicht.
3. **Kein heller Strich bei flachem Blick:** Füllt die Wolke das Bild und liegt eine Schicht in
   Blickrichtung, darf sie nicht als durchgehender heller Strich erscheinen. Mit Aufgabe 1 wird
   der Strich schwächer; genügt das nicht, die Schicht bei flachem Blickwinkel abschwächen.
4. **Nachstellen in den Szenen:** Wo eine Szene die Wolke über `gain` auf den alten Stil
   abgestimmt hat, den Wert für das Hologramm nachführen. Nur den Wert für `hologram`, nichts
   sonst.
5. **Labor:** Das Beispiel für `cloud` zeigt im Hologramm eine grosse und eine kleine Wolke
   nebeneinander, damit der Unterschied künftig auffällt.

## Regeln für dieses Paket

- Du änderst `src/kit/cloud.js`, `src/views/lab.js` und in den oben genannten Szenen nur den
  `gain` für das Hologramm. Nebula und Sternenstaub bleiben, wie sie sind: Deren Stil in
  `cloud.js` fasst du nicht an.
- Keine neue Angabe an `cloud`, ausser eine Stelle lässt sich anders nicht lösen. Dann melde sie
  im Bericht mit Grund.
- Die Orbital-Szene wird nicht verändert.

## Abnahme

- [ ] `npm run check` und der Build laufen fehlerfrei.
- [ ] `streuen` im Hologramm bei 1440 × 900: Das Atom ist als runde Wolke mit dichterer Mitte zu
      erkennen. Prüfe alle drei Stufen des Reglers (Atom, Goldkern, Proton).
- [ ] `kovalent` im Hologramm: Bei «bindend» ist die Verdichtung zwischen den Kernen zu sehen,
      bei «lockernd» die Lücke.
- [ ] Karte, Station Atom bildfüllend im Hologramm: Lies das Bild aus und bilde die mittlere
      Helligkeit jeder Bildzeile. Keine Zeile ist mehr als doppelt so hell wie der Mittelwert der
      zwanzig Zeilen um sie herum.
- [ ] Jede Stelle aus der Liste «Vorher» im Hologramm mit dem Referenzfoto verglichen: gleich gut
      oder besser lesbar, nirgends ausgebrannt (reinweisse Pixel unter 0,1 %), nirgends
      verschwunden. Beide Fotos im Bericht.
- [ ] Nebula und Sternenstaub an drei Stellen der Liste verglichen: unverändert.
- [ ] Rechenzeit pro Bild in `kovalent` und auf der Karte (Station Atom) vorher und nachher
      gemessen (Vorgehen in `KAPITEL-VORLAGE.md`): nicht mehr als 10 % langsamer.
- [ ] `docs/ARCHITEKTUR.md` und `docs/DESIGN.md` nachgeführt, wo sie die Wolke im Hologramm
      beschreiben.
- [ ] Status in `docs/PLAN.md` nachgeführt; die drei Punkte unter «Offene Punkte» als behoben
      vermerkt.

## Bericht

- Die gewählten Werte und warum.
- Pro Stelle das Foto vorher und nachher im Hologramm.
- Stellen, an denen der `gain` nachgestellt ist, mit altem und neuem Wert.
- Was nicht gelöst ist.
