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
| `forces.strong` | starke Kraft | `#ff6a3d` | `#ff7a3d` | `#ff4f7b` |
| `forces.em` | elektromagnetische Kraft | `#36e2ff` | `#ffe95a` | `#ffd84d` |
| `forces.weak` | schwache Kraft | `#7dff6a` | `#40f0b0` | `#4da6ff` |
| `forces.gravity` | Gravitation | `#b57bff` | `#b08cff` | `#9dff7a` |
| `flavors.e` | Elektron-Neutrino | `#1fc0ff` | `#3db4ff` | `#4d9aff` |
| `flavors.mu` | Myon-Neutrino | `#ff7a2a` | `#ff9440` | `#e8ff4d` |
| `flavors.tau` | Tau-Neutrino | `#b44dff` | `#b45cff` | `#ff5ca8` |
| `cosmos.matter` | gewöhnliche Materie (Anteil am Universum) | `#ff7a5c` | `#ffd84d` | `#ffe066` |
| `cosmos.darkMatter` | dunkle Materie (Anteil am Universum) | `#8a6bff` | `#9b6bff` | `#ff6bb5` |
| `cosmos.darkEnergy` | dunkle Energie (Anteil am Universum) | `#3fe0d0` | `#2ee6a8` | `#3db0ff` |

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

Die vier Kräfte (`forces`), die drei Neutrino-Sorten (`flavors`) und die drei Anteile am
Universum (`cosmos`) haben eigene Farben, damit keine Szene dafür Teilchenfarben ausleiht. Sie
stehen als CSS-Variablen `--force-strong`, `--force-em`, `--force-weak`, `--force-gravity`,
`--flavor-e`, `--flavor-mu`, `--flavor-tau`, `--cosmos-matter`, `--cosmos-dark-matter` und
`--cosmos-dark-energy` in `style.css`. Innerhalb jeder Gruppe heben sie sich in allen drei Looks
klar voneinander ab, auch in Sternenstaub. Sie erscheinen nur zusammen mit einer Beschriftung oder
Legende. Bekannte Nähe: Die Gruppen teilen sich den Farbkreis mit den übrigen Schlüsseln und
untereinander. In Nebula liegen `forces.em` nah an `flavors.e` und `flavors.mu` nah an
`forces.strong`, `cosmos.matter` und `elements.Na`. In Sternenstaub liegen `forces.gravity` nah an
`cosmos.darkMatter`, `forces.weak` nah an `cosmos.darkEnergy` und `flavors.tau` nah an `boson`. Im
Hologramm liegen `forces.weak` nah an `flavors.e` und `elements.N`, `cosmos.darkMatter` nah an
`elements.other`. Gleich ist keine dieser Farben einem der Schlüssel `pos`, `neg`, `quark`,
`lepton`, `boson`, `higgs`, `neutral` oder `accent` ihres Looks. Die Sortenfarben sind in Nebula
gesättigter und dunkler gewählt als die übrigen Gruppen, weil die Neutrino-Szene sie mischt und
helle Mischfarben im Leuchten von Nebula zu Weiss ausbrennen.

## Look-Baukasten

Damit nicht jede Szene drei Darstellungen von Grund auf baut, gibt es sechs Bausteine. Jeder
beherrscht alle drei Looks. Paket 02 baut sie, die Kapitel-Pakete setzen Szenen daraus zusammen.

| Baustein | Wofür | Nebula | Sternenstaub | Hologramm |
|---|---|---|---|---|
| `body` | ausgedehnte Dinge: Atom, Kern, Nukleon, Molekülbaustein | weiche Leuchtkugel mit Hof | Kugel aus Punkten mit hellem Kern | Glasschale mit Randleuchten und Scanlinien |
| `point` | Elementarteilchen ohne Ausdehnung: Elektron, Quark, Photon | Lichtpunkt mit weitem, weichem Hof | scharfer Funke mit kleinem Hof | Lichtpunkt mit Fadenkreuz-Ring |
| `cloud` | beliebige Dichteverteilung | grosse, weiche, überlagerte Punkte | feine Punkte, bauen sich nach und nach auf | Punkte als schwach leuchtendes Volumen, darauf hellere waagrechte Schichten (5 zu 1; wo die Wolke dicht im Bild steht, weniger, damit die Schicht nicht sättigt: an der dichtesten Stelle höchstens 0,7, gain eingerechnet); von der Kante gesehen tritt eine Schicht zurück; mit `layers: false` nur Volumen |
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
