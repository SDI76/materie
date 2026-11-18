// Spuren in der Nebelkammer, ohne three.js, damit sie sich auch ausserhalb des Browsers prüfen
// lassen. Eine Spur ist ein Pfad in der Ebene (x, z) mit Tröpfchen daneben.
//
// Formen nach FAKTEN.md: Alphateilchen kurz, dick und gerade. Elektronen dünn und verschlungen.
// Myonen dünn, lang und gerade. Positronen wie Elektronen mit entgegengesetzter Ladung.
// Im Magnetfeld (senkrecht zur Kammer, nach oben) ändert sich die Richtung pro Wegstück um ds/r
// mit r = p/(qB): Das Vorzeichen der Ladung legt die Drehrichtung fest. Kraft F = q v × B: Von oben
// gesehen dreht eine positive Ladung im Uhrzeigersinn, eine negative dagegen. Elektronen verlieren unterwegs
// Impuls, ihr Radius schrumpft. Alle Grössen in Szeneneinheiten; die Impulse sind Modellwerte,
// gewählt nach dem Verhältnis «Elektron stark gekrümmt, Myon kaum, Alphateilchen nicht sichtbar».

export const KINDS = {
  alpha: {
    name: 'Alphateilchen',
    why: 'kurze, dicke, gerade Spur: schwer und zweifach geladen, es reisst viele Elektronen aus der Luft und bleibt nach wenigen Zentimetern stehen',
    charge: 2,
  },
  electron: {
    name: 'Elektron',
    why: 'dünne, verschlungene Spur: leicht, wird an Atomen hin und her gestossen; im Magnetfeld rollt sie sich ein',
    charge: -1,
  },
  positron: {
    name: 'Positron',
    why: 'sieht aus wie ein Elektron, krümmt sich im Magnetfeld aber in die Gegenrichtung: positive Ladung',
    charge: 1,
  },
  muon: {
    name: 'Myon',
    why: 'dünne, lange, gerade Spur quer durch die Kammer: viel Impuls, kaum abgelenkt, auch im Magnetfeld fast gerade',
    charge: -1,
  },
};

const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());

// Zufällige Sorte: selten ein Positron.
export function pickKind() {
  const u = Math.random();
  if (u < 0.36) return 'alpha';
  if (u < 0.7) return 'electron';
  if (u < 0.94) return 'muon';
  return 'positron';
}

// Pfad einer Spur in einer Kammer mit den halben Kantenlängen hx, hz. field: Magnetfeld an.
// Gibt { kind, path: [[x, z], …], drops: [[x, z, dy], …], turn } zurück; turn ist die Summe der
// Richtungsänderungen durch das Magnetfeld (Bogenmass, positiv gegen den Uhrzeigersinn von oben).
export function makeTrack(kind, field, hx, hz) {
  const ds = 0.01;
  const q = KINDS[kind].charge;
  let x;
  let z;
  let a;
  let length;
  let p; // Impuls in Modelleinheiten: Krümmung = q/p pro Szeneneinheit
  let scatter; // Streuwinkel pro Schritt
  let loss = 0; // Anteil des Impulses, der bis zum Ende verloren geht
  if (kind === 'muon') {
    // Von einem Rand quer durch die Kammer
    const side = Math.random() < 0.5 ? -1 : 1;
    x = side * hx * 1.05;
    z = (Math.random() * 2 - 1) * hz * 0.8;
    a = (side > 0 ? Math.PI : 0) + (Math.random() * 2 - 1) * 0.5;
    length = 2 * hx * 1.3;
    p = 30;
    scatter = 0.002;
  } else {
    x = (Math.random() * 2 - 1) * hx * 0.7;
    z = (Math.random() * 2 - 1) * hz * 0.6;
    a = Math.random() * Math.PI * 2;
    if (kind === 'alpha') {
      length = 0.32 + Math.random() * 0.14;
      p = 200;
      scatter = 0.001;
    } else {
      length = 0.7 + Math.random() * 0.6;
      p = 0.32 + Math.random() * 0.1;
      scatter = 0.07;
      loss = 0.75;
    }
  }
  const path = [[x, z]];
  let turn = 0;
  const steps = Math.round(length / ds);
  for (let i = 0; i < steps; i++) {
    const pi = p * (1 - loss * (i / steps));
    const bend = field ? (-q / pi) * ds : 0;
    turn += bend;
    a += bend + scatter * gauss();
    x += Math.cos(a) * ds;
    z -= Math.sin(a) * ds; // z zeigt zum Betrachter; positiv gedreht heisst von oben gegen den Uhrzeigersinn
    if (Math.abs(x) > hx * 1.1 || Math.abs(z) > hz * 1.05) break;
    path.push([x, z]);
  }
  // Tröpfchen: Alphateilchen dicht und breit, die anderen dünn
  const per = { alpha: 7, electron: 1.1, positron: 1.1, muon: 0.8 }[kind];
  const spread = { alpha: 0.011, electron: 0.003, positron: 0.003, muon: 0.0025 }[kind];
  const drops = [];
  for (let i = 0; i < path.length; i++) {
    let n = Math.floor(per) + (Math.random() < per % 1 ? 1 : 0);
    while (n-- > 0) drops.push([path[i][0] + gauss() * spread, path[i][1] + gauss() * spread, gauss() * spread * 0.6]);
  }
  return { kind, path, drops, turn };
}
