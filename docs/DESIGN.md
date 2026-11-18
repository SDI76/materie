# Design

Die visuelle Referenz steht im Code: die Orbital-Szene (`src/scenes/orbital/`), das Kapitel
`04-atommodelle`, das Labor (`#/labor`) und `src/style.css`. Dieses Dokument erklärt, was daran
verbindlich ist und wie neue Szenen dazu passen.

## Leitlinie: ehrliche Bilder

Jedes Bild zeigt, was die Physik sagt. Die Wirkung entsteht daraus, nicht aus Dekoration.

- **Elektronen** sind Wahrscheinlichkeitswolken. Kugeln auf Bahnen erscheinen nur im Abschnitt
  zum Bohr-Modell und sind dort als historisches Modell bezeichnet.
- **Proton und Neutron** sind keine glatten Kugeln mit drei Murmeln. Sie zeigen drei Valenzquarks,
  Gluon-Flussröhren und kurzlebige Quark-Antiquark-Paare.
- **Elementarteilchen** haben keine messbare Grösse. Sie werden als Lichtpunkt mit Hof gezeichnet,
  nie als Körper mit Oberfläche.
- **Quantenfelder** sind Flächen oder Gitter, auf denen Teilchen als Wellenpakete laufen.
- **Massstab:** Stimmt ein Grössenverhältnis im Bild nicht, steht es dabei (Beispiel aus der
  Studie: «Kern nicht massstäblich»).
- **Bewegung** bedeutet etwas. Ein stationärer Zustand wabert nicht. Eine Animation, die nur
  hübsch ist und einen falschen Vorgang nahelegt, fliegt raus. Die langsame Kameradrehung ist
  erlaubt, weil sie nichts über die Physik behauptet.
- **Modell-Hinweis:** Jeder Abschnitt, dessen Bild vereinfacht, hat einen Block `::: modell`, der
  in einem bis drei Sätzen sagt, was nicht stimmt.

## Die drei Looks

Der Look ist global umschaltbar und betrifft Oberfläche und Szene gleichzeitig.

| | Nebula | Sternenstaub | Hologramm |
|---|---|---|---|
| Charakter | weich, kosmisch, leuchtend | körnig, präzise, ruhig | technisch, klar, gläsern |
| Darstellungsidee | Dichte als leuchtendes Volumen | alles besteht aus Punkten | Schalen, Linien, Raster |
| Hintergrund | `#06041a` | `#02050c` | `#020d10` |
| Text | `#f1ecff` | `#e9f6ff` | `#eafff9` |
| Text gedämpft | `#a99fd1` | `#7f95a8` | `#79a79c` |
| Akzent | `#ff3fd0` | `#c4ff3d` | `#19ffc6` |
| Schrift | Space Grotesk | Sora | Chakra Petch |
| Zahlenschrift | JetBrains Mono | JetBrains Mono | IBM Plex Mono |
| Panel | Glas mit Unschärfe, Radius 20 px | kein Kasten, Linie links | Rahmen mit abgeschnittenen Ecken |
| Knöpfe | Pillenform | Radius 4 px | eckig, Grossbuchstaben |
| Bloom (Stärke, Radius, Schwelle) | 0,75 / 0,85 / 0,12 | 0,4 / 0,5 / 0,25 | 0,7 / 0,5 / 0,1 |

### Farben für Bedeutungen

Szenen nehmen Farben nur aus `LOOKS[look].colors`. Innerhalb eines Looks bedeutet eine Farbe auf
der ganzen Seite dasselbe.

| Schlüssel | Bedeutung | Nebula | Sternenstaub | Hologramm |
|---|---|---|---|---|
| `pos` | positives Vorzeichen, positive Ladung | `#ff3fd0` | `#5ff2ff` | `#ff8a1f` |
| `neg` | negatives Vorzeichen, negative Ladung | `#2f8cff` | `#c4ff3d` | `#19ffc6` |
| `neutral` | ungeladen, Hilfslinien | `#a99fd1` | `#7f95a8` | `#79a79c` |
| `nucleus` | Atomkern | `#fff3d6` | `#ffffff` | `#ffffff` |
| `quark` | Quarks | `#ff3fd0` | `#5ff2ff` | `#ff8a1f` |
| `lepton` | Leptonen | `#2f8cff` | `#c4ff3d` | `#19ffc6` |
| `boson` | Kraftteilchen | `#ffc247` | `#ff7ad9` | `#b48cff` |
| `higgs` | Higgs | `#ffffff` | `#ffffff` | `#ffffff` |
| `red`, `green`, `blue` | Farbladung | `#ff4d4d`, `#3dff7a`, `#4d7dff` in allen Looks |
| `elements.H` | Wasserstoff | `#d6cff2` | `#eef8ff` | `#eefffa` |
| `elements.C` | Kohlenstoff | `#9c96b4` | `#8e9cab` | `#8fa6a1` |
| `elements.N` | Stickstoff | `#8f86ff` | `#5a7dff` | `#4d8cff` |
| `elements.O` | Sauerstoff | `#ff3a50` | `#ff5a4a` | `#ff4d6a` |
| `elements.Na` | Natrium | `#ff8f3d` | `#ffb23d` | `#ffe14d` |
| `elements.Cl` | Chlor | `#5dff9a` | `#3dffa2` | `#8cff4d` |
| `elements.other` | alle übrigen Atomsorten | `#f2ea6a` | `#c99bff` | `#ff7ad9` |

Die Werte für `boson` und `higgs` sind in Paket 02 im Labor (`#/labor`, Baustein `point`) in allen
drei Looks geprüft: Sie heben sich klar von `quark` und `lepton` ab und bleiben, wie sie sind.
Damit das so bleibt, hellen `point` und `body` den Kern nur leicht zu Weiss auf; die Teilchenfarbe
muss auch in der hellsten Stelle erkennbar sein.

Bekannte Nähe: In Nebula liegt `lepton` nah an der Farbladung `blue`, in Sternenstaub und Hologramm
nah an `green`. Eine Szene, die Leptonen und Farbladungen zusammen zeigt, beschriftet beide.

Die Farben der Atomsorten (`elements`) sind in Paket 18 im Labor (`#/labor`, Beispiel
«Atomsorten», Baustein `body`) in allen drei Looks gewählt. Sie folgen lose den üblichen
Molekülfarben (Wasserstoff hell, Kohlenstoff grau, Stickstoff blau, Sauerstoff rot, Chlor grün),
heben sich voneinander und von `pos` und `neg` ab und stehen als CSS-Variablen `--element-h`,
`--element-c`, `--element-n`, `--element-o`, `--element-na`, `--element-cl` und `--element-other`
in `style.css`. Natrium ist orange bis gelb wie seine Flammenfarbe; im Hologramm gelb, weil `pos`
dort orange ist. Bekannte Nähe: Wasserstoff ist fast weiss wie `nucleus` und `higgs`, Kohlenstoff
grau wie `neutral`, Sauerstoff rot wie die Farbladung `red`. Eine Szene, die Atome und Kerne oder
Hilfslinien zusammen zeigt, beschriftet sie.

## Look-Baukasten

Damit nicht jede Szene drei Darstellungen von Grund auf baut, gibt es sechs Bausteine. Jeder
beherrscht alle drei Looks. Paket 02 baut sie, die Kapitel-Pakete setzen Szenen daraus zusammen.

| Baustein | Wofür | Nebula | Sternenstaub | Hologramm |
|---|---|---|---|---|
| `body` | ausgedehnte Dinge: Atom, Kern, Nukleon, Molekülbaustein | weiche Leuchtkugel mit Hof | Kugel aus Punkten mit hellem Kern | Glasschale mit Randleuchten und Scanlinien |
| `point` | Elementarteilchen ohne Ausdehnung: Elektron, Quark, Photon | Lichtpunkt mit weitem, weichem Hof | scharfer Funke mit kleinem Hof | Lichtpunkt mit Fadenkreuz-Ring |
| `cloud` | beliebige Dichteverteilung | grosse, weiche, überlagerte Punkte | feine Punkte, bauen sich nach und nach auf | Punkte in waagrechten Schichten |
| `line` | Bahn, Spur, Bindung, Feldlinie | weicher Leuchtschlauch | Perlenkette aus Punkten | dünne scharfe Linie mit laufendem Strich |
| `surface` | Feld, Potential, Membran | glatte leuchtende Fläche | Punktraster | Drahtgitter |
| `label` | Beschriftung im Raum | HTML-Etikett in der Schrift des Looks | | |

Sonderfall: Die Orbital-Szene aus der Studie hat eigene Shader pro Look und bleibt so. Eine neue
Szene bekommt nur dann eigene Shader, wenn ihr Paket das ausdrücklich verlangt.

## Oberfläche

Die Bestandteile stehen in `style.css` und werden wiederverwendet, nicht neu erfunden.

- **Kopfzeile:** Schriftzug «MATERIE», Hauptnavigation (Karte, Pfad, Zeitstrahl, Glossar),
  rechts die Umschalter für Look und Niveau.
- **Textpanel:** links, 372 px breit, davon rund 310 px für den Inhalt. Der Text scrollt, die
  Bedienelemente der Szene und die Navigation bleiben darunter sichtbar. Inhalt von oben nach unten: Kapitelzeile (klein, Akzentfarbe,
  Zahlenschrift), Titel, Text, Bedienelemente der Szene, Navigation zum vorherigen und nächsten
  Abschnitt.
- **Messwerte:** unten rechts, Zahlenschrift, zweispaltig (Bezeichnung, Wert).
- **Hinweiszeile:** unten Mitte, nur wenn die Szene bedienbar ist.
- **Blöcke im Text:** `physik` mit dünner Akzentlinie links. `modell` mit dem Wort
  «Modell-Hinweis» in Zahlenschrift darüber. `experiment` wie `modell`, mit «Experiment» darüber.
- **Zahlen:** Dezimalkomma, Tausender mit Apostroph, echtes Minuszeichen. Dafür immer den Helfer
  `de(zahl, stellen)` aus `src/ui.js` nehmen. `toLocaleString('de-CH')` allein liefert einen
  Dezimalpunkt.
  Einheiten mit schmalem Abstand. Zehnerpotenzen hochgestellt, nicht als `e-10`.

## Bewegung und Bedienung

- Szenen sind drehbar und zoombar, sofern das Paket nichts anderes sagt. Schwenken ist aus.
- Die Kamera dreht langsam von selbst, bis jemand eingreift.
- Was sich verändern lässt, verändert sich sofort und sichtbar. Regler zeigen ihren Wert mit
  Einheit.
- Übergänge zwischen Abschnitten dauern höchstens 600 ms.

## Qualitätsmassstab

Eine Szene ist gut genug, wenn alle Punkte zutreffen:

1. Ein Standbild daraus würde man als Bildschirmhintergrund nehmen.
2. Ohne den Text zu lesen, erkennt man die Kernaussage.
3. Sie sieht in allen drei Looks gewollt aus, nicht nur umgefärbt.
4. Helle Stellen brennen nicht zu Weiss aus, dunkle saufen nicht ab.
5. Sie läuft flüssig und ruckelt beim Wechsel nicht.

Punkt 1 bis 4 lassen sich nur am Bildschirm prüfen. Wer sie nicht im Browser ansehen konnte,
schreibt das in den Abschlussbericht.
