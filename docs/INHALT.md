# Inhalt: Schreibregeln

## Für wen

Für einen neugierigen Erwachsenen ohne Physikstudium, der es wirklich verstehen will. Er liest
konzentriert, kennt Schulphysik in Umrissen und hat keine Angst vor einer Formel, wenn sie erklärt
wird.

## Zwei Niveaus

- **Anschaulich** ist der Grundtext. Er ist immer sichtbar, kommt ohne Formeln aus und ist für sich
  allein vollständig und richtig.
- **Physik** blendet zusätzliche Blöcke ein (`::: physik`). Sie liefern die Formel, die Einheit,
  die Herleitung oder die genaue Zahl zu dem, was der Grundtext gerade gesagt hat.

Der Grundtext darf nie etwas behaupten, das der Physik-Block dann zurücknehmen muss.

## Aufbau eines Abschnitts

Ein Abschnitt behandelt genau einen Gedanken und gehört zu genau einer Szene.

1. **Titel:** benennt die Sache, bei historischen Abschnitten mit Person oder Jahr. Ein Wort mit
   mehr als zwölf Buchstaben bekommt eine Trennstelle mit `&shy;` («Wasserstoff&shy;atom»), sonst
   passt es nicht ins Textpanel. Das gilt auch für `title` in `chapter.json`.
2. **Grundtext:** 60 bis 140 Wörter. Der erste Satz knüpft an das an, was der vorherige Abschnitt
   offen liess. Spätestens der zweite sagt das Wichtigste. Danach: wie man darauf kam oder woran
   man es sieht.
3. **Physik-Block:** 40 bis 120 Wörter plus Formeln. Jede Formel wird in einem Satz erklärt, jedes
   Symbol beim ersten Auftreten benannt.
4. **Modell-Hinweis**, wenn das Bild vereinfacht: ein bis drei Sätze.
5. **Experiment-Block**, wenn die Szene bedienbar ist: was man einstellen kann und worauf man
   achten soll. Kein Ergebnis vorwegnehmen, das man selbst entdecken kann.

Ein Kapitel hat fünf bis acht Abschnitte.

## Ton

- Du-Form, Gegenwart, aktive Sätze.
- Erst die Sache, dann der Name dafür. Fachbegriffe beim ersten Auftreten im Kapitel erklären und
  mit `[[Begriff]]` ins Glossar verlinken.
- Konkrete Vergleiche mit Zahl: «Wäre das Atom ein Fussballstadion, wäre der Kern eine Erbse am
  Mittelpunkt.» Jeder Vergleich muss rechnerisch stimmen.
- Geschichte als Erkenntnisweg erzählen: Was wusste man, was passte nicht, welches Experiment hat
  entschieden. Keine Heldenverehrung, keine Anekdoten ohne Bezug zur Sache.
- Keine Ausrufezeichen, keine rhetorischen Fragen als Überleitung, keine Sätze wie «Das ist
  faszinierend».
- Unsicheres als unsicher bezeichnen. Offene Forschungsfragen nicht als gelöst darstellen.

## Rechtschreibung und Zahlen

- Schweizer Schreibweise: `ss` statt `ß`, Guillemets «so».
- Dezimalkomma, Tausender mit Apostroph: 100'000.
- Einheiten ausgeschrieben beim ersten Auftreten: «Femtometer (fm, ein Billiardstel Meter)».
- Zehnerpotenzen im Grundtext sparsam und immer mit einem Vergleich. Im Physik-Block als
  $10^{-15}\,\mathrm{m}$.
- Energien in Elektronenvolt. Das Elektronenvolt wird im Kapitel «Atommodelle» eingeführt und im
  Glossar erklärt.
- Massen von Teilchen in $\mathrm{MeV}/c^2$ oder $\mathrm{GeV}/c^2$, im Grundtext zusätzlich als
  Vielfaches der Elektron- oder Protonmasse.

## Fakten

- Zahlen, Jahreszahlen, Namen und Orte kommen aus `docs/FAKTEN.md`.
- Braucht ein Abschnitt einen Wert, der dort fehlt: weglassen oder im Abschlussbericht als
  ungeprüft melden. Nicht aus dem Gedächtnis ergänzen.
- Zeitabhängige Aussagen (Stand der Forschung, geplante Anlagen, Messgrenzen) tragen im Text das
  Jahr: «Stand 2026».
- Gerundete Werte sind im Grundtext erwünscht («rund 1800-mal schwerer»). Der genaue Wert steht im
  Physik-Block.

## Häufige Fehlvorstellungen

Diese Bilder sind verbreitet und falsch. Der Text räumt sie ausdrücklich aus dem Weg, wo sie
naheliegen.

| Falsch | Richtig |
|---|---|
| Elektronen kreisen wie Planeten um den Kern. | Sie haben keinen Ort und keine Bahn, nur eine Aufenthaltswahrscheinlichkeit. |
| Das Atom ist «fast leer», also könnte man hindurchgreifen. | Die Elektronenwolke füllt das Atom aus. Pauli-Prinzip und elektrische Abstossung machen Materie fest. |
| Das Proton besteht aus drei Quarks, die seine Masse ausmachen. | Die drei Quarks tragen rund ein Prozent der Masse. Der Rest ist Energie des Gluonfelds und der Quarkbewegung. |
| Das Higgs-Feld gibt allem seine Masse. | Es gibt den Elementarteilchen ihre Masse. Die Masse gewöhnlicher Materie stammt fast ganz aus der starken Kraft. |
| Das Higgs-Feld bremst Teilchen wie Sirup. | Es bremst nicht. Es macht Teilchen träge gegenüber Beschleunigung, gleichförmige Bewegung bleibt ungestört. |
| Virtuelle Teilchen tauchen ständig aus dem Nichts auf. | Das ist ein Bild für Terme in einer Rechnung. Messbar sind ihre Auswirkungen, nicht die Teilchen. |
| Die Unschärferelation kommt daher, dass Messen stört. | Ort und Impuls sind nicht gleichzeitig scharf bestimmt, auch ohne Messung. |
| Feynman-Diagramme zeigen, was im Raum passiert. | Sie sind eine Buchführung für Rechnungen. |
| Farbladung hat mit Farbe zu tun. | Der Name ist ein Vergleich: drei Sorten, die zusammen «neutral» ergeben. |
| Radioaktiver Zerfall hat eine Ursache im einzelnen Atom. | Der Zeitpunkt ist zufällig. Fest liegt nur die Wahrscheinlichkeit pro Zeit. |

## Glossar-Einträge

- `term`: Nennform im Singular («Orbital», nicht «Orbitale»).
- `short`: ein Satz, höchstens 25 Wörter, ohne den Begriff selbst zu verwenden.
- `long`: optional, ein Absatz mit Einordnung.
- Jedes Kapitel liefert 8 bis 15 Begriffe.
