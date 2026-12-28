// ============================================================================
// elo.js — Elo de fútbol (Hvattum & Arntzen 2010 / eloratings.net)
//  - Multiplicador por diferencia de goles.
//  - 1X2 por regresión logística ordenada (el empate sale de la forma del modelo).
//  - ajustarElo(): elige K, ventaja local y peso del prior minimizando el RPS
//    SECUENCIAL (cada partido se predice antes de actualizar: sin trampa).
// Es un modelo independiente del Poisson/Dixon-Coles: al mezclarlos se
// reducen errores (ensemble), que es lo que mejor funciona con solo goles.
// ============================================================================

const sig = (x) => 1 / (1 + Math.exp(-x));
const ESCALA = 400 / Math.LN10; // ~173.7 puntos Elo por unidad logística

export function rps3(p, idx) {
  const c1 = p[0] - (idx === 0 ? 1 : 0);
  const c2 = p[0] + p[1] - (idx <= 1 ? 1 : 0);
  return (c1 * c1 + c2 * c2) / 2;
}
export function logloss3(p, idx) { return -Math.log(Math.min(0.9999, Math.max(1e-4, p[idx]))); }
export const idxResultado = (gl, gv) => (gl > gv ? 0 : gl === gv ? 1 : 2);

export class Elo {
  constructor({ K = 20, H = 70, drawRate = 0.26, prior = 0, priorFn = null } = {}) {
    this.K = K; this.H = H; this.prior = prior; this.priorFn = priorFn;
    const d = Math.min(0.6, Math.max(0.05, drawRate));
    this.c = Math.log((1 + d) / (1 - d));
    this.r = new Map();
  }
  _get(t) {
    if (!this.r.has(t)) {
      let v = 0;
      if (this.prior && this.priorFn) {
        const s = this.priorFn(t);
        if (s && s.atk > 0 && s.def > 0) v = this.prior * Math.log(s.atk / s.def);
      }
      this.r.set(t, v);
    }
    return this.r.get(t);
  }
  rating(t) { return this._get(t); }
  // [pLocal, pEmpate, pVisitante] en fracción
  probs(h, a) {
    const x = (this._get(h) - this._get(a) + this.H) / ESCALA;
    const pA = sig(-this.c - x), pAD = sig(this.c - x);
    return [1 - pAD, pAD - pA, pA];
  }
  update(h, a, gl, gv) {
    const p = this.probs(h, a);
    const we = p[0] + 0.5 * p[1];
    const s = gl > gv ? 1 : gl === gv ? 0.5 : 0;
    const gd = Math.abs(gl - gv);
    const G = gd <= 1 ? 1 : gd === 2 ? 1.5 : (11 + gd) / 8;
    const delta = this.K * G * (s - we);
    this.r.set(h, this._get(h) + delta);
    this.r.set(a, this._get(a) - delta);
  }
}

export function correrSecuencial(elo, partidos) {
  let sum = 0, n = 0;
  for (const p of partidos) {
    if (p.goles_local == null || p.goles_visitante == null) continue;
    sum += rps3(elo.probs(p.local, p.visitante), idxResultado(p.goles_local, p.goles_visitante));
    n++;
    elo.update(p.local, p.visitante, p.goles_local, p.goles_visitante);
  }
  return n ? sum / n : null;
}

export function ajustarElo(partidos, { drawRate = 0.26, priorFn = null } = {}) {
  const ord = [...partidos]
    .filter(p => p.goles_local != null && p.goles_visitante != null && p.local && p.visitante)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const Ks = [8, 12, 16, 22, 30, 40], Hs = [40, 70, 100], priors = priorFn ? [0, 100, 200] : [0];
  let mejor = { K: 20, H: 70, prior: 0, rps: Infinity };
  for (const K of Ks) for (const H of Hs) for (const prior of priors) {
    const rps = correrSecuencial(new Elo({ K, H, drawRate, prior, priorFn }), ord);
    if (rps != null && rps < mejor.rps) mejor = { K, H, prior, rps };
  }
  return mejor;
}
