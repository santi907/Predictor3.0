// ============================================================================
// devig.js — Quitar el margen de la casa a las cuotas.
// Štrumbelj (2014): el método de Shin es el mejor en la práctica; el
// proporcional (1/cuota normalizado) sesga: sobrestima favoritos largos y
// subestima el empate/underdog. Devuelven % que suman 100.
// ============================================================================

const valido = (odds) => Array.isArray(odds) && odds.length >= 2 && odds.every(o => Number.isFinite(o) && o > 1);

export function proporcional(odds) {
  if (!valido(odds)) return null;
  const q = odds.map(o => 1 / o), s = q.reduce((a, b) => a + b, 0);
  return q.map(v => v / s * 100);
}

// Potencia: busca k tal que sum(q^k) = 1.
export function potencia(odds) {
  if (!valido(odds)) return null;
  const q = odds.map(o => 1 / o);
  if (q.reduce((a, b) => a + b, 0) <= 1) return proporcional(odds);
  let lo = 1, hi = 5;
  for (let i = 0; i < 80; i++) {
    const k = (lo + hi) / 2;
    const s = q.reduce((a, v) => a + Math.pow(v, k), 0);
    if (s > 1) lo = k; else hi = k;
  }
  const k = (lo + hi) / 2;
  const p = q.map(v => Math.pow(v, k)), s = p.reduce((a, b) => a + b, 0);
  return p.map(v => v / s * 100);
}

// Shin (1993): z = proporción de "apostadores informados" implícita en el margen.
export function shin(odds) {
  if (!valido(odds)) return null;
  const q = odds.map(o => 1 / o), B = q.reduce((a, b) => a + b, 0);
  if (B <= 1 + 1e-9) return proporcional(odds);
  const probs = (z) => q.map(v => (Math.sqrt(z * z + 4 * (1 - z) * v * v / B) - z) / (2 * (1 - z)));
  let lo = 0, hi = 0.999;
  for (let i = 0; i < 80; i++) {
    const z = (lo + hi) / 2;
    const s = probs(z).reduce((a, b) => a + b, 0);
    if (s > 1) lo = z; else hi = z;
  }
  const p = probs((lo + hi) / 2), s = p.reduce((a, b) => a + b, 0);
  return p.map(v => v / s * 100);
}

export const margen = (odds) => valido(odds) ? (odds.reduce((a, o) => a + 1 / o, 0) - 1) * 100 : null;
