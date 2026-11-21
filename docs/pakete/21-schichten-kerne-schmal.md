# Paket 21: Schichten der Wolke, Kerne in Nebula, schmale Fenster

## Ziel

Die Sichtprüfung nach Paket 20 hat vier Punkte offen gelassen. Keiner hindert eine
Veröffentlichung, alle vier sind am Bild zu sehen. Dieses Paket behebt sie und holt zwei Prüfungen
nach, die bisher fehlen. Es baut nichts Neues und ändert keine Texte und keine Zahlen.

1. Im Hologramm sättigt die Schicht einer dichten Wolke zu einem gleichmässig hellen Band. In
   `kovalent` verdeckt das Band genau das, was die Szene zeigen soll.
2. Wo eine Wolke flach ist und die Kamera von vorn schaut, fallen die Schichten zu Punktreihen
   zusammen (`rutherford`, Thomson-Modell; `streuen`, Atom).
3. In Nebula wirkt ein Atomkern locker gepackt: kleine, weiche Punkte mit Lücken.
4. Bei 390 px Breite überlappen in `bohr` die Marken der Bahnen, und `dalton` brennt in
   Sternenstaub leicht aus.

## Lesen

`CLAUDE.md`, `docs/DESIGN.md` (Look Hologramm, Look Nebula, Qualitätsmassstab, «Ehrliche
Bilder»), `docs/ARCHITEKTUR.md` (Baukasten), `docs/pakete/KAPITEL-VORLAGE.md` (Abschnitte «Prüfen
im Browser» und «Regeln für Szenen»), `docs/pakete/20-wolke-hologramm.md` (was Paket 20 an der
Wolke geändert hat), `docs/PLAN.md` (Offene Punkte, Eintrag «Sichtprüfung nach Paket 20»). Dazu
`src/kit/cloud.js` und die Szenen, die unten genannt sind.

## Regeln für dieses Paket

- Du änderst nur, was die Aufgaben nennen: `src/kit/cloud.js` (nur den Stil `hologram` und die
  Angabe aus Aufgabe 2), `src/views/lab.js`, die genannten Szenendateien und
  `06-atomkern/scenes/lib/nucleus.js`. In den übrigen Szenen mit `cloud` höchstens den `gain` für
  das Hologramm.
- Nebula und Sternenstaub der Wolke bleiben, wie sie sind. Die Orbital-Szene wird nicht verändert.
  `src/kit/body.js` und `src/looks.js` fasst du nicht an.
- Jede Aufgabe ist für sich abgeschlossen. Löst du eine nicht, bleibt dort der Stand von vorher;
  melde es im Bericht mit den Versuchen. Ein halber Umbau bleibt nicht im Code.
- Bildschirmfotos bei 1440 × 900, wenn nichts anderes steht. Reinweisse Pixel bleiben überall
  unter 0,1 % (Vorgehen in `KAPITEL-VORLAGE.md`).

## Vorher

Bevor du etwas änderst:

- Von jeder Stelle, die `cloud` nutzt, ein Bildschirmfoto im Hologramm. Die Liste steht in
  `20-wolke-hologramm.md`, Abschnitt «Vorher» (mit `grep -rl "cloud(" src` nachprüfen); bei der
  Karte die vier Stationen und das bildfüllende Atom, bei `streuen` alle drei Stufen, bei
  `kovalent` «bindend» und «lockernd», bei `rutherford` und `thomson` das Thomson-Modell.
- Rechenzeit pro Bild in `kovalent` und auf der Karte (Station Wasserstoffatom) im Hologramm,
  Vorgehen in `KAPITEL-VORLAGE.md`. Miss sie zweimal: mit dem heutigen `cloud.js` und einmal mit
  der Fassung vor Paket 20 (`git show f5d8d80:src/kit/cloud.js`, danach wieder zurück). Der
  Vergleich für Paket 20 ist bisher nicht nachgeprüft.
- Die beiden Messungen aus dem Abschnitt «Messen» an den genannten Stellen. Die Werte von heute
  stehen dort; weichen deine stark ab, kläre zuerst, warum. Dazu `rowTest(0, 1)` auf der Karte,
  wenn das Atom das Bild füllt (von der Marke «Wasserstoffatom» aus viermal Pfeiltaste nach
  unten, Bildbreite rund 28 pm).

## Messen

**Zeilentest.** Er findet Schichten, die als Linien quer durchs Bild laufen. `x0` und `x1` sind
der Ausschnitt als Anteil der Bildbreite.

```js
function rowTest(x0, x1) {
  __stage.tick(16);
  const W = 720, H = 450;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.drawImage(document.querySelector('canvas'), 0, 0, W, H);
  const d = g.getImageData(0, 0, W, H).data;
  const rows = [];
  for (let y = 0; y < H; y++) {
    let s = 0, n = 0;
    for (let x = Math.floor(W * x0); x < W * x1; x++) {
      const i = (y * W + x) * 4;
      s += Math.max(d[i], d[i + 1], d[i + 2]);
      n++;
    }
    rows.push(s / n);
  }
  let worst = 0;
  for (let y = 60; y < H - 60; y++) {
    let m = 0;
    for (let k = -10; k <= 10; k++) if (k) m += rows[y + k];
    m /= 20;
    if (m >= 2) worst = Math.max(worst, rows[y] / m);
  }
  return { worst, rows, data: d };
}
```

`worst` sagt, wievielmal heller die auffälligste Bildzeile ist als die zwanzig Zeilen um sie
herum. Werte von heute im Hologramm: `rutherford` mit Modell «Thomson», ohne Schuss,
`rowTest(0.3, 1)`: 1,68. Zum Vergleich zwei Stellen, die gut aussehen: `thomson` mit «Thomsons
Atom», `rowTest(0.35, 0.7)`: 1,17; `dunkle-materie`, `rowTest(0.3, 0.8)`: 1,09.

**Bandprofil in `kovalent`.** Hologramm, «bindend», Abstand 74 pm, gleich nach dem Laden (die
Kamera dreht langsam; die Achse der Kerne soll noch quer im Bild liegen). Die Bandzeile ist die
hellste Zeile aus `rowTest(0.3, 0.95).rows` zwischen 60 und 390. Nimm für jede Spalte den hellsten
Kanal aus dieser Zeile und den beiden Nachbarzeilen und mittle über Abschnitte von 13 Spalten.
Die Lage der Kerne liefern die beiden Etiketten «Kern» (Mitte ihres Rechtecks, umgerechnet auf
720 Spalten). Miss, wenn die Abtastebene nicht gerade durch das Band läuft (sie kommt alle zehn
Sekunden vorbei und hellt es kurz auf). Heute: Elf Abschnitte in Folge liegen bei 237 bis 249, von links ausserhalb des
einen Kerns bis rechts ausserhalb des anderen. Zwischen den Kernen ist das Band im Mittel nur rund
1,2-mal so hell wie auf den gleich breiten Strecken links und rechts davon.

## Aufgaben

### 1. Die Schicht sättigt nicht mehr (`STYLE.hologram` in `src/kit/cloud.js`)

Der Stil hält die dichteste Stelle der Wolke bei einer Helligkeit von 0,35 fest. Die Punkte einer
Schichtebene leuchten fünfmal so hell, an der dichtesten Stelle also mit 1,75. Alles über 1 wird
abgeschnitten: Die Schicht zeigt dort eine gleichmässig helle Fläche und keine Dichte mehr. Wo
eine Wolke dicht ist, geschieht das überall; in `kovalent` fällt es auf, weil die mittlere Schicht
durch beide Kerne läuft.

Ziel: Auch die Schicht bildet die Dichte ab. An der dichtesten Stelle erreicht sie höchstens rund
1, in dünnen Wolken bleibt das Verhältnis 5 zu 1.

Vorschlag: den Zuschlag der Schicht begrenzen, wo die Wolke dicht im Bild steht. Mit
`peak = exposure * crowd` (höchstens 0,35) ist `k = min(1, (1 / peak - 1) / 4)` der Faktor auf den
Zuschlag; dichte Wolken kommen so auf rund 2,9 zu 1, dünne behalten 5 zu 1. Du darfst es anders
lösen, wenn die Abnahme erfüllt ist. Die Abtastebene läuft weiter.

### 2. Keine Punktreihen, wo eine Schicht zur Linie zusammenfällt

Ist eine Wolke in Blickrichtung dünn und schaut die Kamera waagrecht, liegt jede Schicht im Bild
auf einer Linie. In `rutherford` (Thomson-Modell) füllt eine flache Scheibe das Bild; sie soll
eine gleichmässig verteilte Ladung zeigen, zu sehen sind neun Punktreihen. Das ist ein Bild, das
etwas Falsches behauptet. In `streuen` ist die Atomwolke in der Tiefe auf 0,3 gestaucht; in ihrer
oberen Hälfte stehen drei Punktreihen.

Lösung: `cloud` bekommt die Angabe `layers` (Standard `true`). Mit `layers: false` zeichnet das
Hologramm die Wolke als Volumen ohne hellere Schichten; die Abtastebene bleibt. Nebula und
Sternenstaub beachten die Angabe nicht. Setze sie in `rutherford` (die Scheibe des
Thomson-Modells) und in `streuen` (die Atomwolke), sonst nirgends. Danach den `gain` für das
Hologramm an diesen beiden Stellen neu abstimmen (heute 2 und 2,4, in der Sichtprüfung gesetzt,
um das Volumen neben den Reihen sichtbar zu machen).

Das Labor zeigt beim Beispiel `cloud` zusätzlich eine flache Wolke mit `layers: false`.

### 3. Kerne in Nebula: `06-atomkern/scenes/lib/nucleus.js`

Paket 19 hat die Nukleonen in Nebula verkleinert (`SIZE` 0,52), damit man sie einzeln sieht.
Seither wirkt der Kern wie ein lockerer Haufen kleiner Punkte; in Sternenstaub und Hologramm ist
er dicht gepackt. Die Ursache liegt im Baustein: `body` zeichnet in Nebula um jede Kugel einen Hof
bis zum dreifachen Radius, und alles leuchtet additiv.

Ziel: Der Kern liest sich in Nebula als dichte Packung, und die Nukleonen der Vorderseite bleiben
einzeln zu erkennen, Protonen und Neutronen in klar verschiedenen Farben.

Mittel: nur `SIZE`, `nucleonGain` und `DEPTH` für `nebula` in `nucleus.js`, bei Bedarf abhängig
von der Zahl der Nukleonen (so wie die Untergrenze der Abdunklung seit der Sichtprüfung). Prüfe
Helium-4, Kohlenstoff-12, Eisen-56 und Uran-235 in `nukleonen`, dazu `spaltung-fusion` (Spaltung
und Fusion), die Nahaufnahme in `radioaktivitaet` und den Goldkern in `streuen`.

Gibt es keine Einstellung, die beides erfüllt, bleibt der Stand von heute. Dann gehören die drei
besten Versuche als Fotos in den Bericht, mit der Aussage, was am Baustein `body` nötig wäre.

### 4. Schmale Fenster

- **`04-atommodelle/scenes/bohr.js`, 390 × 844:** Die Marken «n = 2» bis «n = 6» liegen
  übereinander. Ziel: Keine zwei Marken überlappen, bei 390 × 844 und bei 800 × 900. Bei kleinem
  Massstab kürzer beschriften oder nur einen Teil der Bahnen. Über 900 px bleibt alles gleich.
- **`04-atommodelle/scenes/dalton.js`, 390 × 844, Sternenstaub:** 0,23 % reinweisse Pixel. Ziel:
  unter 0,1 % in allen drei Looks; bei 1440 × 900 sieht die Szene aus wie vorher. Die Ursache ist
  bekannt (Punkte behalten ihre Pixelgrösse, wenn `place` die Szene verkleinert). Der Baukasten
  bleibt dafür, wie er ist; löse es in der Szene, zum Beispiel über die Helligkeit bei kleinem
  Massstab.

### 5. Nachprüfen bei 800 × 600

Geh in einem Look deiner Wahl durch: Karte (Marken der Skala: «Rotes Blutkörperchen» und
«Bakterium» berühren sich nicht), `entdeckung`, `tunneleffekt`, `bosonen`, `kovalent`, `streuen`,
`rutherford`, `nukleonen`, `bohr`. Nichts liegt unter Kopfzeile, Textpanel oder Anzeige, kein
Bedienelement ausserhalb des Fensters, reinweisse Pixel unter 0,1 %. Was nicht stimmt und in einer
Datei dieses Pakets liegt, behebst du; alles andere kommt in den Bericht.

## Nicht in diesem Paket

- Punktgrösse beim Verkleinern einer Szene im Baukasten (`POINT_SIZE`), Ruckler beim
  Lookwechsel, Nachladen der Texte, Beschriftung der Zeichenfläche für Bildschirmleser, Start von
  `file://`, die Symbole in `staerken` und `ausblick` in Sternenstaub, der leere Schirm zu Beginn
  des Doppelspalts, die gleichmässige Atomwolke der Karte in Nebula. Das bleibt bewusst offen
  (`docs/PLAN.md`).
- Safari, Firefox, Telefon, Tablet, Ziehen und Mausrad: Das prüft Stefan von Hand.

## Abnahme

- [ ] `npm run check` und der Build laufen fehlerfrei.
- [ ] Aufgabe 1, `kovalent`, Hologramm, «bindend», 74 pm, Bandprofil: Abseits der Kerne (je 12
      Spalten um die Mitte jedes Etiketts ausgenommen) erreicht kein Abschnitt im Mittel 235. Das
      Band ist zwischen den Kernen im Mittel mindestens 1,4-mal so hell wie auf den gleich breiten
      Strecken links und rechts ausserhalb. Sättigt nichts mehr und liegt der Wert trotzdem
      darunter, melde den gemessenen Wert und ändere nichts weiter.
- [ ] Aufgabe 1, `kovalent`, «lockernd»: Die Lücke in der Mitte ist zu sehen wie vorher.
- [ ] Aufgabe 2, `rutherford`, Thomson-Modell, Hologramm: `rowTest(0.3, 1).worst` höchstens 1,25
      (heute 1,68). Mit «Dauerfeuer» sind die Bahnen der Alphateilchen heller als die Wolke.
- [ ] Aufgabe 2, `streuen`, Atom, Hologramm: runde Wolke mit dichter Mitte, keine Punktreihen
      (Ausschnitt der Wolke vergrössert im Bericht). Goldkern und Proton sehen aus wie vorher.
- [ ] Jede Stelle aus «Vorher» im Hologramm mit dem Foto von vorher verglichen: gleich gut oder
      besser lesbar, Schichten weiterhin zu erkennen (ausser an den zwei Stellen mit
      `layers: false`), nirgends ausgebrannt, nirgends verschwunden. Beide Fotos im Bericht.
- [ ] Karte, Atom bildfüllend, Hologramm: `rowTest(0, 1).worst` nicht höher als der Wert aus
      «Vorher».
- [ ] Nebula und Sternenstaub an drei Stellen mit `cloud` verglichen: unverändert.
- [ ] Rechenzeit in `kovalent` und auf der Karte: nicht mehr als 10 % über dem Wert von heute. Im
      Bericht stehen drei Werte pro Stelle: vor Paket 20, heute, nach diesem Paket.
- [ ] Aufgabe 3: Kohlenstoff-12 und Uran-235 in Nebula neben demselben Kern im Hologramm
      fotografiert: ähnlich dicht gefüllt. An je einem Proton und einem Neutron der Vorderseite
      unterscheiden sich die Farbtöne in der Mitte um mindestens 40 Grad. Oder: Der Stand ist
      unverändert, und der Bericht zeigt die Versuche.
- [ ] Aufgabe 3: Sternenstaub und Hologramm in `nukleonen` unverändert.
- [ ] Aufgabe 4, `bohr`: Die Rechtecke der Marken (`getBoundingClientRect`) überlappen bei
      390 × 844 und 800 × 900 in keinem Look paarweise. Bei 1440 × 900 unverändert.
- [ ] Aufgabe 4, `dalton`: bei 390 × 844 in allen drei Looks unter 0,1 % reinweiss. Bei
      1440 × 900 unverändert.
- [ ] Aufgabe 5: die neun Stellen bei 800 × 600 durchgesehen, Ergebnis je Stelle im Bericht.
- [ ] Durch die geänderten Abschnitte klicken, dabei zweimal den Look wechseln: Konsole leer,
      `renderer.info.memory` wächst nicht.
- [ ] `docs/ARCHITEKTUR.md` (Angabe `layers`) und `docs/DESIGN.md` (Wolke im Hologramm)
      nachgeführt.
- [ ] Status in `docs/PLAN.md` nachgeführt; erledigte Punkte unter «Offene Punkte» als behoben
      vermerkt.

## Bericht

- Pro Aufgabe: was geändert ist, in welcher Datei, mit den Fotos vorher und nachher.
- Die Messwerte vorher und nachher (Zeilentest, Bandprofil, Rechenzeit, reinweisse Pixel).
- Stellen, an denen der `gain` für das Hologramm nachgestellt ist, mit altem und neuem Wert.
- Was nicht oder nur teilweise gelöst ist, mit Grund und den Versuchen.
