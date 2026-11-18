// Look-Tabelle. Werte aus docs/DESIGN.md; dieselben Farben stehen als CSS-Variablen in style.css.
// Szenen nehmen ihre Farben nur von hier.

const COLOR_CHARGE = { red: '#ff4d4d', green: '#3dff7a', blue: '#4d7dff' };

export const LOOKS = {
  nebula: {
    id: 'nebula',
    label: 'Nebula',
    background: '#06041a',
    bloom: { strength: 0.75, radius: 0.85, threshold: 0.12 },
    pixelRatio: 1.5,
    colors: {
      accent: '#ff3fd0',
      pos: '#ff3fd0',
      neg: '#2f8cff',
      neutral: '#a99fd1',
      nucleus: '#fff3d6',
      quark: '#ff3fd0',
      lepton: '#2f8cff',
      boson: '#ffc247',
      higgs: '#ffffff',
      ...COLOR_CHARGE,
      elements: { H: '#d6cff2', C: '#9c96b4', N: '#8f86ff', O: '#ff3a50', Na: '#ff8f3d', Cl: '#5dff9a', other: '#f2ea6a' },
    },
  },
  stardust: {
    id: 'stardust',
    label: 'Sternenstaub',
    background: '#02050c',
    bloom: { strength: 0.4, radius: 0.5, threshold: 0.25 },
    pixelRatio: 2,
    colors: {
      accent: '#c4ff3d',
      pos: '#5ff2ff',
      neg: '#c4ff3d',
      neutral: '#7f95a8',
      nucleus: '#ffffff',
      quark: '#5ff2ff',
      lepton: '#c4ff3d',
      boson: '#ff7ad9',
      higgs: '#ffffff',
      ...COLOR_CHARGE,
      elements: { H: '#eef8ff', C: '#8e9cab', N: '#5a7dff', O: '#ff5a4a', Na: '#ffb23d', Cl: '#3dffa2', other: '#c99bff' },
    },
  },
  hologram: {
    id: 'hologram',
    label: 'Hologramm',
    background: '#020d10',
    bloom: { strength: 0.7, radius: 0.5, threshold: 0.1 },
    pixelRatio: 1.5,
    colors: {
      accent: '#19ffc6',
      pos: '#ff8a1f',
      neg: '#19ffc6',
      neutral: '#79a79c',
      nucleus: '#ffffff',
      quark: '#ff8a1f',
      lepton: '#19ffc6',
      boson: '#b48cff',
      higgs: '#ffffff',
      ...COLOR_CHARGE,
      elements: { H: '#eefffa', C: '#8fa6a1', N: '#4d8cff', O: '#ff4d6a', Na: '#ffe14d', Cl: '#8cff4d', other: '#ff7ad9' },
    },
  },
};
