# Materie

Eine interaktive Lernseite auf Deutsch: Woraus besteht Materie? Sie führt von Stoffen über Atome und
Kerne bis zu Elementarteilchen und Quantenfeldern, erzählt, wie man auf die Modelle gekommen ist,
und zeigt, wie man das alles misst. Jeder Abschnitt hat einen Text und eine Szene, die man drehen
und bedienen kann. Drei Looks (Nebula, Sternenstaub, Hologramm) und zwei Niveaus (Anschaulich,
Physik) lassen sich oben rechts umschalten.

Gebaut mit [Vite](https://vite.dev) und [three.js](https://threejs.org), ohne Framework. Formeln
setzt [KaTeX](https://katex.org). Die Seite braucht einen Browser mit WebGL 2 (aktuelle Versionen von
Chrome, Firefox, Safari, Edge).

## Starten und bauen

Voraussetzung: Node.js 20 oder neuer.

```sh
npm install        # einmal
npm run dev        # Entwicklungsserver auf http://localhost:5173
npm run check      # Inhaltsprüfung: Kapitel, Abschnitte, Glossar-Verweise, Zeitstrahl
npm run build      # Produktionsbuild nach dist/
npm run preview    # den Build lokal ansehen
```

Der Build lädt nichts aus dem Netz nach; Schriften (`@fontsource/…`) und KaTeX liegen in `dist/`.
Er erwartet, an der Wurzel einer Domain ausgeliefert zu werden (`/assets/…`), und läuft nicht direkt
von der Festplatte (`file://`).

## Wo was liegt

| Ort | Inhalt |
|---|---|
| `src/content/chapters/NN-name/` | ein Kapitel: `chapter.json`, ein Markdown-Text pro Abschnitt, `glossary.json`, Szenen in `scenes/` |
| `src/content/particles.json` | Teilchendaten für Steckbriefe und Szenen |
| `src/content/timeline.json` | Einträge des Zeitstrahls |
| `src/kit/` | Baukasten: Bausteine (`body`, `point`, `cloud`, `line`, `surface`, `label`) und Bedienelemente, die alle drei Looks beherrschen |
| `src/views/` | Ansichten: Skalenkarte, Pfad, Kapitel, Zeitstrahl, Glossar, Labor |
| `src/looks.js`, `src/style.css` | Farben und Aussehen der drei Looks |
| `docs/` | Plan, Architektur, Design, Schreibregeln, geprüfte Fakten |

Das Labor unter `#/labor` zeigt alle Bausteine in allen Looks. Es steht nicht in der Navigation.

## Ein Kapitel ergänzen

1. Ordner `src/content/chapters/NN-name/` anlegen. `NN` ist die Nummer im Pfad.
2. `chapter.json` schreiben:

   ```json
   {
     "id": "atommodelle",
     "number": 4,
     "title": "Atommodelle",
     "teaser": "Von der unteilbaren Kugel zur Wahrscheinlichkeitswolke.",
     "scale": 1e-10,
     "sections": ["dalton", "thomson"]
   }
   ```

   `id` ist der Teil der Adresse (`#/kapitel/atommodelle`), `scale` die typische Länge in Metern.
3. Pro Abschnitt eine Datei `<abschnitt>.md`. Die erste Zeile `# Titel` ist der Titel. Blöcke
   `::: physik`, `::: modell` und `::: experiment` enden mit `:::`. Formeln stehen in `$…$`,
   Glossar-Verweise in `[[Begriff]]`, Teilchen-Verweise in `[[teilchen:higgs]]`.
4. Begriffe in `glossary.json`: `[{ "term": "Orbital", "short": "…", "long": "…" }]`.
5. Optional pro Abschnitt eine Szene `scenes/<abschnitt>.js`, gebaut mit `defineScene` aus
   `src/kit/`. Sie lädt erst, wenn jemand den Abschnitt öffnet.
6. `npm run check` und `npm run build` laufen lassen.

Das Kapitel erscheint ohne weitere Anmeldung in Pfad, Navigation und Zeitstrahl-Verweisen.
Die Regeln für Texte stehen in `docs/INHALT.md`, die für Szenen in `docs/DESIGN.md` und
`docs/ARCHITEKTUR.md`, eine Schritt-für-Schritt-Vorlage in `docs/pakete/KAPITEL-VORLAGE.md`.

## Quellen

Die Teilchendaten (Massen, Ladungen, Lebensdauern und weitere Eigenschaften) folgen der Review of
Particle Physics der Particle Data Group, [pdg.lbl.gov](https://pdg.lbl.gov). Die Daten stehen unter der
Lizenz [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Naturkonstanten nach CODATA
([physics.nist.gov/constants](https://physics.nist.gov/constants)). Alle verwendeten Werte mit
Quelle stehen in `docs/FAKTEN.md`.
