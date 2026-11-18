# Paket 04: Kapitel 4, Atommodelle (Probekapitel)

Es gilt `KAPITEL-VORLAGE.md`. Dieses Kapitel ist das Muster für alle weiteren. Stefan nimmt es ab,
bevor andere Kapitel entstehen. Sorgfalt geht hier vor Tempo.

Ordner: `src/content/chapters/04-atommodelle/`. Der Abschnitt `orbitale` existiert bereits.

## Lernziel

Wer das Kapitel durchgearbeitet hat, kann erzählen, wie sich das Bild vom Atom in fünf Schritten
verändert hat, welches Experiment jeden Schritt erzwungen hat und warum das heutige Bild keine
Bahnen mehr kennt.

## Abschnitte

| id | Titel | Kernaussage | Physik-Zusatz | Modell-Hinweis |
|---|---|---|---|---|
| `dalton` | Dalton: Atome als Kugeln | Stoffe verbinden sich in festen, ganzzahligen Mengenverhältnissen. Das erklärt sich, wenn Materie aus unteilbaren Teilchen besteht. Die Idee stammt von Demokrit (um 400 v. Chr.), den Beleg lieferte Dalton 1803. | Gesetz der multiplen Proportionen am Beispiel Wasser: zwei Teile Wasserstoff auf einen Teil Sauerstoff. | Atome sind weder Kugeln mit Oberfläche noch unteilbar. |
| `thomson` | Thomson: das Elektron | 1897 zeigt Thomson, dass Kathodenstrahlen aus negativ geladenen Teilchen bestehen, die viel leichter sind als jedes Atom. Atome haben also Bestandteile. Sein Modell: negative Elektronen in einer positiven Masse verteilt. | Ablenkung im elektrischen und magnetischen Feld ergibt das Verhältnis von Ladung zu Masse: 1,759 × 10¹¹ C/kg. | Das «Rosinenkuchen»-Modell war eine Vermutung und wurde 1911 widerlegt. |
| `rutherford` | Rutherford: der Kern | Geiger und Marsden schiessen 1909 Alphateilchen auf Goldfolie. Fast alle fliegen durch, aber etwa eines von 8000 prallt zurück. Rutherford schliesst 1911: Die positive Ladung und fast die ganze Masse sitzen in einem winzigen Kern. | Streuformel mit $1/\sin^4(\theta/2)$. Kleinster Abstand bei 5 MeV auf Gold: 45 fm. Der Kern ist Zehntausende Male kleiner als das Atom. | Die Simulation zeigt einen einzelnen Kern stark vergrössert. In der Folie liegen die Kerne viel weiter auseinander. |
| `bohr` | Bohr: Bahnen und Sprünge | Ein kreisendes Elektron müsste strahlen und in den Kern stürzen. Bohr setzt 1913 fest: Nur bestimmte Bahnen sind erlaubt. Beim Sprung zwischen zwei Bahnen wird Licht einer genau bestimmten Farbe ausgesandt. Das erklärt die Spektrallinien des Wasserstoffs. | $E_n = -13{,}6\,\mathrm{eV}/n^2$, $r_n = n^2 a_0$, $\lambda = hc/\Delta E$. Balmer-Linien mit Wellenlängen. Einführung des Elektronenvolts. | Bahnen gibt es nicht. Das Modell liefert die richtigen Energien für Wasserstoff, versagt aber bei allen anderen Atomen. |
| `orbitale` | Schrödinger: Orbitale | Besteht bereits. Text prüfen und an die neuen Abschnitte anschliessen: Das Elektron hat keine Bahn, sondern eine Aufenthaltswahrscheinlichkeit mit einer Form. | Quantenzahlen n, l, m und was sie bedeuten. Knotenflächen. | Die Farbe zeigt das Vorzeichen der Wellenfunktion, das selbst nicht messbar ist. |
| `schalen` | Schalen und Periodensystem | Mehrere Elektronen können nicht denselben Zustand besetzen (Pauli-Prinzip). Sie füllen die Zustände von unten auf. Die äusserste Schale bestimmt das chemische Verhalten, deshalb wiederholen sich Eigenschaften im Periodensystem. | Eine Schale mit Hauptquantenzahl n fasst $2n^2$ Elektronen. Elektronenkonfiguration bis Argon. | Die gezeichneten Ringe sind Energiestufen, keine Bahnen. |

## Szenen

### `dalton`

Kugeln aus dem Baustein `body` in zwei Farben. Ein Knopf «Reagieren» lässt zwei H₂ und ein O₂ zu
zwei H₂O werden. Ein Zähler zeigt, dass kein Atom übrig bleibt. Ein zweiter Knopf gibt ein drittes
H₂ dazu: Es bleibt übrig. Das ist die Aussage des Abschnitts.

### `thomson`

Zwei Zustände, umschaltbar.

1. **Kathodenstrahl:** Ein Strahl (`line`) läuft durch eine angedeutete Röhre zwischen zwei
   Platten. Ein Regler für die Spannung (−300 bis +300 Volt) biegt ihn zur positiven Platte. Die
   Messwert-Anzeige zeigt Spannung und Ablenkung.
2. **Thomsons Atom:** eine verteilte positive Wolke (`cloud` in `pos`) mit eingebetteten
   Elektronen (`point` in `neg`).

### `rutherford` (Experiment)

Nahaufnahme eines Goldkerns. Alphateilchen (`point`) fliegen von links ein, jedes mit zufälligem
seitlichem Versatz, und hinterlassen eine Spur (`line`), die langsam verblasst.

- **Physik der Simulation:** Bewegung im Coulomb-Feld numerisch integrieren (fester Zeitschritt,
  Verlet-Verfahren). Längen in Femtometern, Bildausschnitt rund 600 fm breit. Ladung des Kerns 79,
  des Alphateilchens 2, Kopplung 1,44 MeV fm. Der Kern bleibt fest.
- **Umschalter «Modell»:** «Kern» (Punktladung) oder «Thomson» (dieselbe Ladung gleichmässig über
  das ganze Atom verteilt, Radius 144 pm). Im Thomson-Modell ist das Feld im Bildausschnitt
  praktisch null, die Teilchen fliegen gerade durch. Genau das ist der Vergleich.
- **Regler:** Energie der Alphateilchen (2 bis 10 MeV), Element (Aluminium 13, Silber 47, Gold 79).
- **Knöpfe:** «Einzeln» schiesst ein Teilchen, «Dauerfeuer» schiesst laufend, «Zurücksetzen».
- **Diagramm:** Verteilung der Ablenkwinkel als Balken (flach, in der Messwert-Anzeige oder unter
  der Szene). Im Niveau «Physik» liegt die Kurve $1/\sin^4(\theta/2)$ darüber.
- **Messwerte:** Zahl der Teilchen, Anteil mit mehr als 90 Grad Ablenkung, kleinster erreichter
  Abstand.
- **Hinweis in der Anzeige:** «Nahaufnahme. In der echten Folie kommt nur etwa eines von 8000
  Teilchen einem Kern so nah.»

### `bohr` (Experiment: Wasserstoff-Spektrum)

Kern in der Mitte, sechs Kreisbahnen (`line`) mit Radien $n^2 a_0$, massstäblich. Das Elektron
(`point`) sitzt auf einer Bahn.

- Klick auf eine Bahn: Das Elektron springt dorthin. Springt es nach innen, fliegt ein Lichtpaket
  in der Farbe der Wellenlänge davon. Springt es nach aussen, kommt eines herein.
- Unter der Szene ein Spektrum-Streifen von 380 bis 750 nm. Jede ausgelöste Linie bleibt dort
  stehen. Linien ausserhalb des sichtbaren Bereichs erscheinen am Rand mit der Beschriftung
  «ultraviolett» oder «infrarot».
- Messwerte: Übergang, Energiedifferenz in eV, Wellenlänge in nm.
- Wellenlänge zu Bildschirmfarbe: Funktion `wavelengthToColor(nm)` in `src/physics/wavelength.js`
  (stückweise lineare Näherung von 380 bis 750 nm, ausserhalb grau). Diese Datei liegt ausserhalb
  des Kapitelordners, weil Kapitel 10 sie ebenfalls braucht.
- Die Balmer-Linien müssen die Werte aus `FAKTEN.md` treffen.

### `orbitale`

Die bestehende Orbital-Szene. Nicht verändern.

### `schalen`

Ein Regler für die Kernladungszahl von 1 bis 18. Die Szene zeigt den Kern und drei Ringe mit 2, 8
und 8 Plätzen, die sich mit Elektronen (`point`) füllen. Daneben Symbol, Name und
Elektronenkonfiguration. Elemente mit voller äusserer Schale (Helium, Neon, Argon) sind als
Edelgase gekennzeichnet.

Elemente 1 bis 18: H Wasserstoff, He Helium, Li Lithium, Be Beryllium, B Bor, C Kohlenstoff,
N Stickstoff, O Sauerstoff, F Fluor, Ne Neon, Na Natrium, Mg Magnesium, Al Aluminium, Si Silicium,
P Phosphor, S Schwefel, Cl Chlor, Ar Argon.

## Glossar

Atom, Element, Elektron, Kathodenstrahl, Alphateilchen, Atomkern, Streuung, Spektrallinie,
Elektronenvolt, Quantenzahl, Orbital, Knotenfläche, Wellenfunktion, Pauli-Prinzip, Schale,
Periodensystem, Edelgas.

## Zusätzliche Abnahme

- [ ] Rutherford: Im Modell «Thomson» wird kein Teilchen sichtbar abgelenkt. Im Modell «Kern»
      steigt der Anteil über 90 Grad, wenn man die Energie senkt oder ein schwereres Element wählt.
- [ ] Rutherford: Nach 2000 Teilchen folgt die Winkelverteilung erkennbar der Kurve.
- [ ] Bohr: Die vier Balmer-Linien erscheinen bei 656, 486, 434 und 410 nm in passender Farbe.
- [ ] Schalen: Die Konfigurationen von Lithium (2, 1), Neon (2, 8) und Chlor (2, 8, 7) stimmen.
- [ ] Die sechs Abschnitte lesen sich hintereinander als eine Geschichte: Jeder beginnt mit dem
      Problem, das der vorherige offen liess.
