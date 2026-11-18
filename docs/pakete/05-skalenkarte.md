# Paket 05: Skalenkarte und Kapitel 1, Grössenordnungen

Es gilt `KAPITEL-VORLAGE.md`. Zusätzlich darfst du `src/views/map.js`, `src/main.js` (Route `#/`)
und `src/style.css` (Bestandteile der Karte) ändern.

Ordner: `src/content/chapters/01-groessenordnungen/`.

## Ziel

Die Startseite ist ein durchgehender Zoom vom Wassertropfen bis zum Quark. Wer ihn einmal
durchfahren hat, hat ein Gefühl dafür, wie weit die Stufen auseinanderliegen, und kann von jeder
Stufe ins passende Kapitel springen. Kapitel 1 nutzt dieselbe Szene, um die Grössenverhältnisse
Schritt für Schritt zu erklären.

## Die Zoom-Szene

Eine einzige Szene, die Karte und Kapitel gemeinsam nutzen: `scenes/lib/zoom.js`.

- **Zustand:** eine Zahl `s`, der Zehnerlogarithmus der Bildbreite in Metern, von −2 (ein
  Zentimeter) bis −19.
- **Bedienung:** Mausrad, Ziehen nach oben und unten, Pfeiltasten und ein senkrechter Regler am
  Rand. Die Kamera steht still. Es gibt hier kein Drehen.
- **Stationen** liegen an festen Stellen der Skala. Jede Station ist ein Objekt aus dem Baukasten,
  das in seiner wahren Grösse im Verhältnis zur Bildbreite erscheint: Es wächst beim Hineinzoomen
  aus einem Punkt, füllt das Bild und wird durchsichtig, während in seiner Mitte die nächste
  Station auftaucht. Sichtbar ist eine Station etwa anderthalb Zehnerpotenzen vor und nach ihrer
  eigenen Grösse.
- **Anzeige:** die Bildbreite als Zahl mit Einheit («0,1 nm») und als Zehnerpotenz, ein
  Massstabsbalken, der Name der aktuellen Station und ein Verweis «Zum Kapitel …».
- **Skala am Rand:** alle Stationen als Marken bei ihrer wahren Grösse. Ein Klick fährt weich zu
  einer Ansicht, in der die Station ganz zu sehen ist: Sie nimmt rund 40 Prozent der Bildbreite
  ein (nach der Sichtprüfung geändert; bei der Grösse selbst füllt sie das Bild und ist
  angeschnitten).

| Station | Grösse | $s$ | Darstellung | führt zu |
|---|---|---|---|---|
| Wassertropfen | 2 mm | −2,7 | grosse `body`-Kugel mit Glanz | `groessenordnungen` |
| Haar | 70 µm | −4,2 | Zylinder aus `line`-Bündeln | `groessenordnungen` |
| rotes Blutkörperchen | 7 µm | −5,2 | flache, eingedellte Scheibe (`cloud` oder `body`) | `groessenordnungen` |
| Bakterium | 2 µm | −5,7 | Stäbchen | `groessenordnungen` |
| Virus | 100 nm | −7,0 | Kugel mit Stacheln | `groessenordnungen` |
| DNA | 2 nm | −8,7 | Doppelhelix aus zwei `line` und Sprossen | `stoffe` |
| Wassermolekül | 0,28 nm | −9,6 | drei `body`, Winkel 104,5° | `stoffe`, `bindung` |
| Wasserstoffatom | 0,11 nm | −10,0 | Elektronenwolke (`cloud` nach 1s-Verteilung) | `atommodelle`, `quantenmechanik` |
| leerer Raum | | −11 bis −14 | nur die ausdünnende Wolke, sonst nichts | |
| Proton | 1,7 fm | −14,8 | Wolke mit drei `point` in `red`, `green`, `blue` und `line`-Flussröhren | `atomkern`, `standardmodell` |
| Quark | kleiner als 10⁻¹⁸ m | −18 | ein `point`, der beim weiteren Zoomen nicht grösser wird | `kraefte` |
| Quantenfeld | keine Grösse | −19 | `surface`, auf der der Punkt als Wellenpaket sitzt | `quantenfelder` |

Zwei Stellen tragen die Aussage der Karte und müssen spürbar sein:

1. **Die Leere** zwischen Atom und Kern. Der Zoom wird hier nicht abgekürzt. Über vier
   Zehnerpotenzen ist fast nichts zu sehen, dazu der Satz: «Du zoomst gerade durch das Innere des
   Atoms. Bis zum Kern fehlen noch … Zehnerpotenzen.»
2. **Der Punkt**, der nicht wächst. Am Quark zoomt man weiter, und es bleibt ein Punkt. Dazu der
   Satz: «Keine messbare Grösse. Kleiner als ein Tausendstel des Protons.»

Die Stationen sind stilisiert und aus dem Baukasten gebaut, keine fotorealistischen Modelle und
keine fremden Dateien.

## Startseite (`views/map.js`)

Die Zoom-Szene im Vollbild, ohne Textpanel. Oben links ein kurzer Einstieg: Titel «Woraus alles
besteht», ein Satz, ein Knopf «Zoom starten» (fährt selbstständig langsam hinein, bis jemand
eingreift) und ein Verweis «Lieber der Reihe nach: zum geführten Pfad».

## Kapitel 1

| id | Titel | Kernaussage | Physik-Zusatz | Szene |
|---|---|---|---|---|
| `zehnerpotenzen` | Zehnerpotenzen | Die Welt des Kleinen umfasst mehr Stufen, als man im Kopf behalten kann. Zehnerpotenzen machen sie handhabbar: Jede Stufe ist zehnmal kleiner als die vorherige. | Vorsätze von Milli bis Femto, Schreibweise $10^{-n}$. | Zoom, frei bedienbar, Bereich −2 bis −6 |
| `tropfen-bis-atom` | Vom Tropfen zum Atom | In einem Wassertropfen stecken rund 10²⁰ Moleküle. Zwischen Tropfen und Atom liegen sieben Zehnerpotenzen, Zelle und Virus sind Zwischenstufen. | Rechnung: Masse des Tropfens, Molmasse 18 g, Avogadro-Konstante. | Zoom, Bereich −3 bis −10 |
| `leere` | Die grosse Leere | Der Kern ist Zehntausende Male kleiner als das Atom. Stadion-Vergleich. Trotzdem ist das Atom nicht leer: Die Elektronenwolke füllt es aus. | Verhältnis für Wasserstoff und Gold, Formel für den Kernradius. | Zoom, Bereich −10 bis −15 |
| `massen` | Wo die Masse sitzt | Über 99,9 Prozent der Masse eines Atoms stecken im Kern. Ein Proton wiegt so viel wie 1836 Elektronen. | Massen in kg und MeV/c², Einführung von $E = mc^2$ als Umrechnung. | flach: Waage oder Balken, Proton gegen Elektronen, mit Regler |
| `punktfoermig` | Kleiner geht nicht | Elektronen und Quarks zeigen in keinem Experiment eine Ausdehnung. «Punktförmig» heisst: kleiner als alles, was man bisher auflösen kann. | Auflösung und Energie: $\lambda = h/p$. Verweis auf «Messen und Entdecken». | Zoom, Bereich −15 bis −19 |

Rechnung für `tropfen-bis-atom`: Ein Tropfen von 2 mm Durchmesser hat 4,2 Kubikmillimeter, also
4,2 mg. Das sind 1,4 × 10²⁰ Moleküle.

## Glossar

Zehnerpotenz, Nanometer, Pikometer, Femtometer, Molekül, Atomkern, Proton, Elektronenvolt,
Punktteilchen, Massstab.

## Zusätzliche Abnahme

- [ ] `#/` zeigt die Karte. Der Zoom läuft von −2 bis −19 ohne Ruckeln und ohne Sprünge.
- [ ] Die Marke jeder Station sitzt auf der Skala bei der Grösse aus der Tabelle. Nach einem Klick
      darauf ist die Station ganz im Bild.
- [ ] Jede Station führt mit einem Klick ins genannte Kapitel.
- [ ] Die Leere dauert beim gleichmässigen Zoomen so lange, wie ihre vier Zehnerpotenzen
      verlangen, und wird nicht übersprungen.
- [ ] Mit der Tastatur allein bedienbar (Pfeiltasten, Tab zu den Stationen).
- [ ] «Zoom starten» hält an, sobald jemand eingreift.
- [ ] Die Karte funktioniert in allen drei Looks.
