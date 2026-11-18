// Zehnerpotenzen im SVG-Text mit hochgestelltem Exponenten (tspan statt Unicode-Hochzahlen, die in
// der Zahlenschrift zu klein werden). pw(-35, ' m') gibt «10⁻³⁵ m» als SVG-Markup; mant steht davor.
export const pw = (e, tail = '', mant = '10') =>
  `${mant}<tspan dy="-5" font-size="11">${String(e).replace('-', '−')}</tspan><tspan dy="5">${tail}</tspan>`;

// Text mit Markup (anders als text() aus Kapitel 5, das maskiert).
export function svgText(x, y, markup, cls = '', anchor = 'start', extra = '') {
  return `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${anchor}" ${extra}>${markup}</text>`;
}
