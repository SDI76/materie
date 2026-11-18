import { label } from '../../../../../kit/index.js';

// Etikett, das Gross- und Kleinschreibung behält. Das Hologramm setzt Etiketten sonst in
// Grossbuchstaben; aus u, d, μ⁻ und e⁻ würden U, D, Μ⁻ und E⁻, also andere Zeichen.
export function tag(options) {
  const object = label(options);
  object.element.style.textTransform = 'none';
  return object;
}
