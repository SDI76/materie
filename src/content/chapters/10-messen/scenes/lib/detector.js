// Ereignisse im Detektor, ohne three.js, damit sie sich auch ausserhalb des Browsers prüfen lassen.
// Muster nach der Tabelle «Messen» in FAKTEN.md:
//
// | Teilchen               | Spur | elektromagn. Kalorimeter | Hadron-Kalorimeter | Myonkammern |
// | Elektron               | ja   | gestoppt                 |                    |             |
// | Photon                 | nein | gestoppt                 |                    |             |
// | geladenes Pion         | ja   | etwas Energie            | gestoppt           |             |
// | Neutron                | nein |                          | gestoppt           |             |
// | Myon                   | ja   | wenig Energie            | wenig Energie      | Spur        |
// | Neutrino               | nichts, nur fehlende Energie                                       |
//
// Längen in Szeneneinheiten. Die Impulse quer zum Strahl sind Modellwerte (5 bis 60 GeV).

export const LAYERS = {
  tracker: [0.06, 0.42],
  ecal: [0.47, 0.63],
  hcal: [0.68, 0.94],
  muon: [1.0, 1.24],
};

export const PATTERN = {
  electron: { track: true, ecal: 'stop', hcal: null, muon: false },
  photon: { track: false, ecal: 'stop', hcal: null, muon: false },
  pion: { track: true, ecal: 'some', hcal: 'stop', muon: false },
  neutron: { track: false, ecal: null, hcal: 'stop', muon: false },
  muon: { track: true, ecal: 'little', hcal: 'little', muon: true },
  neutrino: { track: false, ecal: null, hcal: null, muon: false },
};

export const INFO = {
  electron: { name: 'Elektron', symbol: ['e⁻', 'e⁺'], color: 'lepton', why: 'Spur, dann im elektromagnetischen Kalorimeter gestoppt' },
  photon: { name: 'Photon', symbol: ['γ', 'γ'], color: 'boson', why: 'keine Spur, im elektromagnetischen Kalorimeter gestoppt' },
  pion: { name: 'Pion', symbol: ['π⁻', 'π⁺'], color: 'quark', why: 'Spur, etwas Energie im elektromagnetischen, gestoppt im Hadron-Kalorimeter' },
  neutron: { name: 'Neutron', symbol: ['n', 'n'], color: 'quark', why: 'keine Spur, gestoppt im Hadron-Kalorimeter' },
  muon: { name: 'Myon', symbol: ['μ⁻', 'μ⁺'], color: 'lepton', why: 'Spur, wenig Energie in beiden Kalorimetern, Spur in den Myonkammern' },
  neutrino: { name: 'Neutrino', symbol: ['ν', 'ν'], color: 'lepton', why: 'nichts zu sehen, nur fehlende Energie' },
};

const KINDS = Object.keys(PATTERN);
const CHARGED = { electron: true, pion: true, muon: true };
const K = 9; // Krümmung = K / pT pro Szeneneinheit (Modellwert)

// Teil der Energie, den ein Teilchen in einer Schicht abgibt: gestoppt alles, «etwas» ein Fünftel,
// «wenig» ein kleiner fester Betrag (das Myon verliert unterwegs nur wenig).
const share = { stop: 1, some: 0.2 };
const LITTLE = 2; // GeV

// Pfad eines Teilchens in der Ebene quer zum Strahl, vom Kollisionspunkt bis zum Radius rMax.
// Geladene laufen auf einem Kreisbogen (Magnetfeld im Spurdetektor), danach gerade weiter.
function trajectory(phi, k, rMax) {
  const ds = 0.008;
  const pts = [[0, 0]];
  let x = 0;
  let y = 0;
  let a = phi;
  while (Math.hypot(x, y) < rMax) {
    if (Math.hypot(x, y) < LAYERS.tracker[1]) a += k * ds;
    x += Math.cos(a) * ds;
    y += Math.sin(a) * ds;
    pts.push([x, y]);
  }
  return pts;
}

// Wo der Pfad den Radius r erreicht: [x, y, Richtungswinkel].
export function crossing(path, r) {
  for (let i = 1; i < path.length; i++) {
    if (Math.hypot(...path[i]) >= r) {
      const [x0, y0] = path[i - 1];
      const [x1, y1] = path[i];
      return [x1, y1, Math.atan2(y1 - y0, x1 - x0)];
    }
  }
  const [x, y] = path.at(-1);
  return [x, y, Math.atan2(y, x)];
}

// Ein Teilchen mit allem, was es im Detektor hinterlässt.
export function makeParticle(kind, phi = Math.random() * Math.PI * 2, pT = 5 + Math.random() * 55) {
  const p = PATTERN[kind];
  const charge = CHARGED[kind] ? (Math.random() < 0.5 ? -1 : 1) : 0;
  const reach = p.muon ? LAYERS.muon[1] + 0.06 : p.hcal ? LAYERS.hcal[0] : p.ecal ? LAYERS.ecal[0] : LAYERS.tracker[1];
  const path = trajectory(phi, (charge * K) / pT, reach);
  const deposit = (level) => (level === 'little' ? LITTLE : level ? share[level] * pT : 0);
  return {
    kind,
    charge,
    pT,
    phi,
    path,
    track: p.track,
    ecal: deposit(p.ecal),
    hcal: deposit(p.hcal),
    muon: p.muon,
    // Was die Zeichnung zeigt: pro Schicht, ob dort etwas zu sehen ist
    layers: { track: p.track, ecal: Boolean(p.ecal), hcal: Boolean(p.hcal), muon: p.muon },
  };
}

// Zusammenstoss mit vier bis acht zufälligen Teilchen. higgs: zwei Photonen in entgegengesetzter
// Richtung mit je der halben Higgs-Masse (125,1 GeV, FAKTEN.md) als Energie.
export function makeEvent(higgs = false) {
  if (higgs) {
    const phi = Math.random() * Math.PI * 2;
    return [makeParticle('photon', phi, 62.6), makeParticle('photon', phi + Math.PI, 62.6)];
  }
  const n = 4 + Math.floor(Math.random() * 5);
  return Array.from({ length: n }, () => makeParticle(KINDS[Math.floor(Math.random() * KINDS.length)]));
}

// Masse eines Teilchenpaars aus Energien und Winkel: m c² = √(2 E₁ E₂ (1 − cos θ)).
export const pairMass = (a, b) => Math.sqrt(2 * a.pT * b.pT * (1 - Math.cos(a.phi - b.phi)));

// Fehlende Energie quer zum Strahl: Summe der Impulse aller Neutrinos (Richtung und Betrag).
export function missing(event) {
  let x = 0;
  let y = 0;
  for (const p of event) {
    if (p.kind !== 'neutrino') continue;
    x += Math.cos(p.phi) * p.pT;
    y += Math.sin(p.phi) * p.pT;
  }
  return { x, y, size: Math.hypot(x, y) };
}
