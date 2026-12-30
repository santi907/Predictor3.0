// picks.js (v8.1 - Soporte completo para Goles por Equipo, Córners, EV y Kelly/4)

import { LIGAS, getUmbrales, SHRINK_ALPHA, KELLY_FRACTION, STAKE_MAX_PCT, getFiltroEV } from './leagues.js';
import { shrinkHaciaBase } from './calibrate.js';

const UMBRAL_1X2_ALTO_DEFAULT = 60;

export function getBettingConfig(ligaKey) {
  const liga = LIGAS[ligaKey];
  return liga?.betting || { status: 'unknown' };
}

function norm(s) {
  return String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
const ALIAS_WL = {
  'btts': 'btts si',
  'corners totales': 'corners',
  'doble oportunidad': 'dc', 'doble': 'dc',
  'goles equipo': 'goles por equipo',
};
function normMercado(m) { const n = norm(m); return ALIAS_WL[n] || n; }

export function esMercadoValido(ligaKey, mercado) {
  const config = getBettingConfig(ligaKey);
  if (config.status !== 'green' && config.status !== 'yellow') return false;
  if (!Array.isArray(config.mercados) || config.mercados.length === 0) return false;
  const wl = new Set(config.mercados.map(normMercado));
  const m = normMercado(mercado);
  if (wl.has(m)) return true;
  if ((m === '1x' || m === 'x2') && wl.has('dc')) return true;
  if ((m === 'over 0.5' || m === 'goles equipo') && (wl.has('goles por equipo') || wl.has('over 1.5'))) return true;
  return false;
}

export function aplicarShrink(resultProbs, tasas, alpha = SHRINK_ALPHA) {
  if (!tasas || !(alpha > 0)) return resultProbs;
  if (![tasas.homeRate, tasas.drawRate, tasas.awayRate].every(Number.isFinite)) return resultProbs;
  return shrinkHaciaBase(resultProbs, tasas, alpha);
}

export function stakeSugerido(ligaKey) {
  const c = getBettingConfig(ligaKey);
  if (Number.isFinite(c.stake)) return c.stake;
  return c.status === 'green' ? 1 : c.status === 'yellow' ? 0.5 : 0;
}

export function stakeKelly(probPct, cuota, { fraccion = KELLY_FRACTION, tope = STAKE_MAX_PCT } = {}) {
  if (!Number.isFinite(probPct) || !Number.isFinite(cuota) || cuota <= 1) return null;
  const p = probPct / 100;
  const b = cuota - 1;
  const f = (p * cuota - 1) / b;
  if (!Number.isFinite(f) || f <= 0) return null;
  return +Math.min(f * fraccion * 100, tope).toFixed(2);
}

export function calcEV(probPct, cuota) {
  if (!Number.isFinite(probPct) || !Number.isFinite(cuota) || cuota <= 1) return null;
  return (probPct / 100) * cuota;
}

export function cuotaMinima(probPct, mercado = 'default') {
  if (!Number.isFinite(probPct) || probPct <= 0) return null;
  const filtro = getFiltroEV(mercado);
  return Math.ceil((filtro / (probPct / 100)) * 100 - 1e-9) / 100;
}

export function valorPick(probPct, cuota, mercado = 'default') {
  const filtro = getFiltroEV(mercado);
  const ev = calcEV(probPct, cuota);
  if (ev == null) return { ev: null, filtro, pasa: false, kelly: null };
  const pasa = ev > filtro;
  return { ev: +ev.toFixed(3), filtro, pasa, kelly: pasa ? stakeKelly(probPct, cuota) : null };
}

export const ODDS_CAMPO = {
  local: 'odds_local', empate: 'odds_empate', visitante: 'odds_visitante',
  over15: 'odds_over15', over25: 'odds_over25', over35: 'odds_over35',
  under15: 'odds_under15', under25: 'odds_under25', under35: 'odds_under35',
  bttsSi: 'odds_btts_si', bttsNo: 'odds_btts_no',
  homeOver05: 'odds_home_over05', homeOver15: 'odds_home_over15',
  awayOver05: 'odds_away_over05', awayOver15: 'odds_away_over15',
};

export function hitPick(key, real) {
  if (!real || !Number.isFinite(real.gl) || !Number.isFinite(real.gv)) return null;
  const { gl, gv } = real, t = gl + gv;
  const cn = Number.isFinite(real.corners) ? real.corners : null;
  switch (key) {
    case 'local': return gl > gv;
    case 'empate': return gl === gv;
    case 'visitante': return gl < gv;
    case 'dc1X': return gl >= gv;
    case 'dcX2': return gl <= gv;
    case 'over15': return t > 1.5;
    case 'over25': return t > 2.5;
    case 'over35': return t > 3.5;
    case 'under15': return t < 1.5;
    case 'under25': return t < 2.5;
    case 'under35': return t < 3.5;
    case 'bttsSi': return gl > 0 && gv > 0;
    case 'bttsNo': return !(gl > 0 && gv > 0);
    case 'homeOver05': return gl > 0.5;
    case 'homeOver15': return gl > 1.5;
    case 'awayOver05': return gv > 0.5;
    case 'awayOver15': return gv > 1.5;
    case 'c_over75': return cn == null ? null : cn > 7.5;
    case 'c_over85': return cn == null ? null : cn > 8.5;
    case 'c_over95': return cn == null ? null : cn > 9.5;
    default: return null;
  }
}

export function generarPicks(data, ligaKey, { ignorarConfig = false, odds = null } = {}) {
  const picks = [];
  if (!ignorarConfig && getBettingConfig(ligaKey).status === 'red') return [];
  if (data.sinRating && data.sinRating.length > 0) return [];

  const permite = (mercado) => ignorarConfig || esMercadoValido(ligaKey, mercado);
  const U = getUmbrales(ligaKey);
  const rp = data.resultProbs;

  const max1x2 = Math.max(rp.local, rp.empate, rp.visitante);
  const dc1X = +(rp.local + rp.empate).toFixed(1);
  const dcX2 = +(rp.empate + rp.visitante).toFixed(1);
  const umbralDC = U.umbralDC ?? 68;
  const umbral1x2Alto = U.umbral1x2Alto ?? UMBRAL_1X2_ALTO_DEFAULT;

  const dc1XOk = dc1X >= umbralDC && permite('1X');
  const dcX2Ok = dcX2 >= umbralDC && permite('X2');
  const dcDisponible = dc1XOk || dcX2Ok;

  if (max1x2 >= U.umbral1x2 && permite('1X2')) {
    if (max1x2 >= umbral1x2Alto || !dcDisponible) {
      if (rp.local === max1x2) picks.push({ key: 'local', label: 'Local gana', prob: rp.local, mercado: '1X2' });
      else if (rp.empate === max1x2) picks.push({ key: 'empate', label: 'Empate', prob: rp.empate, mercado: '1X2' });
      else picks.push({ key: 'visitante', label: 'Visitante gana', prob: rp.visitante, mercado: '1X2' });
    }
  }

  if (dc1XOk) picks.push({ key: 'dc1X', label: 'Local o Empate (1X)', prob: dc1X, mercado: '1X' });
  if (dcX2Ok) picks.push({ key: 'dcX2', label: 'Empate o Visitante (X2)', prob: dcX2, mercado: 'X2' });

  const overs = [
    { key: 'over35', label: 'Over 3.5 goles', prob: data.over35, mercado: 'Over 3.5' },
    { key: 'over25', label: 'Over 2.5 goles', prob: data.over25, mercado: 'Over 2.5' },
    { key: 'over15', label: 'Over 1.5 goles', prob: data.over15, mercado: 'Over 1.5' },
  ];
  for (const l of overs) {
    if (l.prob != null && l.prob >= U.umbralGoles && permite(l.mercado)) {
      picks.push({ key: l.key, label: l.label, prob: l.prob, mercado: l.mercado });
      break;
    }
  }

  const equipoOvers = [
    { key: 'homeOver15', label: `${data.homeTeam} > 1.5 goles`, prob: data.homeOver15, mercado: 'Over 1.5' },
    { key: 'homeOver05', label: `${data.homeTeam} > 0.5 goles`, prob: data.homeOver05, mercado: 'Over 0.5' },
    { key: 'awayOver15', label: `${data.awayTeam} > 1.5 goles`, prob: data.awayOver15, mercado: 'Over 1.5' },
    { key: 'awayOver05', label: `${data.awayTeam} > 0.5 goles`, prob: data.awayOver05, mercado: 'Over 0.5' },
  ];
  for (const eq of equipoOvers) {
    if (eq.prob != null && eq.prob >= Math.max(72, U.umbralGoles) && permite('Goles por equipo')) {
      picks.push({ key: eq.key, label: eq.label, prob: eq.prob, mercado: eq.mercado });
    }
  }

  const under15 = data.under15 ?? (data.over15 != null ? 100 - data.over15 : null);
  const under25 = data.under25 ?? (data.over25 != null ? 100 - data.over25 : null);
  const under35 = data.under35 ?? (data.over35 != null ? 100 - data.over35 : null);
  const unders = [
    { key: 'under15', label: 'Under 1.5 goles', prob: under15, mercado: 'Under 1.5', umbral: 82 },
    { key: 'under25', label: 'Under 2.5 goles', prob: under25, mercado: 'Under 2.5', umbral: 75 },
    { key: 'under35', label: 'Under 3.5 goles', prob: under35, mercado: 'Under 3.5', umbral: 72 },
  ];
  for (const l of unders) {
    if (l.prob != null && l.prob >= l.umbral && permite(l.mercado)) {
      picks.push({ key: l.key, label: l.label, prob: l.prob, mercado: l.mercado });
      break;
    }
  }

  if (data.btts != null) {
    if (data.btts >= U.umbralBtss && permite('BTTS Sí')) {
      picks.push({ key: 'bttsSi', label: 'Ambos marcan (Sí)', prob: data.btts, mercado: 'BTTS Sí' });
    }
    const bttsNoProb = 100 - data.btts;
    if (bttsNoProb >= U.umbralBtss && permite('BTTS No')) {
      picks.push({ key: 'bttsNo', label: 'Ambos marcan (No)', prob: bttsNoProb, mercado: 'BTTS No' });
    }
  }

  if (data.cornerProbs && LIGAS[ligaKey]?.markets?.corn !== false && permite('Córners')) {
    const lineasCorners = [
      { key: 'c_over95', label: 'Over 9.5 córners', prob: data.cornerProbs.over9, mercado: 'Córners' },
      { key: 'c_over85', label: 'Over 8.5 córners', prob: data.cornerProbs.over8, mercado: 'Córners' },
      { key: 'c_over75', label: 'Over 7.5 córners', prob: data.cornerProbs.over7, mercado: 'Córners' },
    ];
    for (const l of lineasCorners) {
      if (l.prob != null && l.prob >= U.umbralCorners) {
        picks.push({ key: l.key, label: l.label, prob: l.prob, mercado: l.mercado });
        break;
      }
    }
  }

  // Enriquecimiento automático con cuota, EV y stake Kelly/4 si se pasan cuotas
  return picks.map((p) => {
    const campo = ODDS_CAMPO[p.key];
    const cuota = odds ? (odds[campo] ?? odds[p.key] ?? null) : null;
    if (!Number.isFinite(cuota) || cuota <= 1) {
      return {
        ...p,
        cuota: null,
        ev: null,
        filtro: getFiltroEV(p.mercado),
        pasa: false,
        kelly: null,
      };
    }
    const val = valorPick(p.prob, cuota, p.mercado);
    return {
      ...p,
      cuota,
      ...val,
    };
  });
}

export function textoUmbrales(ligaKey) {
  const U = getUmbrales(ligaKey);
  const umbral1x2Alto = U.umbral1x2Alto ?? UMBRAL_1X2_ALTO_DEFAULT;
  return (
    'Umbrales ' + ligaKey + ': ' +
    '1X2 ≥' + U.umbral1x2 + '% (alto ≥' + umbral1x2Alto + '%) · ' +
    'DC ≥' + (U.umbralDC ?? 68) + '% · ' +
    'Goles ≥' + U.umbralGoles + '% · ' +
    'BTTS ≥' + U.umbralBtss + '% · ' +
    'Córners ≥' + U.umbralCorners + '%'
  );
}
