// backtest.js
// v7: Agrega mercados de Goles por Equipo al análisis y al CSV.
// v8: Respeta usaCalibracion() — antes el backtest SIEMPRE calibraba, aunque la
//     liga tuviera la calibración desactivada en producción (app.js). Para las
//     ligas con CALIBRACION_POR_LIGA=false esto hacía que backtest.html mostrara
//     el rendimiento de un modelo distinto al que corre en vivo.

import { LIGAS, HOME_ADVANTAGE, DIXON_COLES_RHO, SHRINK_ALPHA, getUmbrales, getFiltroEV, usaCalibracion } from './leagues.js';
import { generarPicks, hitPick, ODDS_CAMPO } from './picks.js';
import { simulateMatch, getStaticRating } from './model.js';
import { ratingsWalkForward } from './ratings.js';
import { calcularTasasBase, shrinkHaciaBase } from './calibrate.js';
import { AutoCalibrate } from './auto-calibrate.js';
import { roiBootstrap } from './roi-ci.js';

const CAL_MIN_PARTIDOS = 20;

function devigar2(oddsA, oddsB) {
  if (!oddsA || !oddsB) return null;
  const pA = 1 / oddsA, pB = 1 / oddsB;
  return (pA / (pA + pB)) * 100;
}
function devigar3(oddsA, oddsB, oddsC) {
  if (!oddsA || !oddsB || !oddsC) return null;
  const pA = 1 / oddsA, pB = 1 / oddsB, pC = 1 / oddsC;
  const s = pA + pB + pC;
  return [(pA / s) * 100, (pB / s) * 100, (pC / s) * 100];
}
function fmt(n) { return Number(n).toFixed(1); }

const fileInput = document.getElementById('historial-file');
const fileInfo = document.getElementById('file-info');
const runBtn = document.getElementById('run-btn');
const logSection = document.getElementById('log-section');
const logDiv = document.getElementById('log');
const calibrationSection = document.getElementById('calibration-section');
const calibrationContent = document.getElementById('calibration-content');
const picksSection = document.getElementById('picks-section');
const picksContent = document.getElementById('picks-content');
const resultsSection = document.getElementById('results');
const resultsContent = document.getElementById('results-content');
const exportSection = document.getElementById('export-section');
const exportBtn = document.getElementById('export-btn');

let historial = null;
let filasComparacion = [];

function log(msg) {
  logSection.style.display = 'block';
  logDiv.textContent += msg + '\n';
  logDiv.scrollTop = logDiv.scrollHeight;
}

fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  runBtn.disabled = true;
  historial = null;
  if (!file) { fileInfo.textContent = ''; return; }
  try {
    const text = await file.text();
    const data = JSON.parse(text);
    if (!data.leagueKey || !LIGAS[data.leagueKey]) {
      fileInfo.textContent = '❌ El archivo no tiene una liga reconocida (leagueKey).';
      return;
    }
    if (!Array.isArray(data.partidos) || data.partidos.length === 0) {
      fileInfo.textContent = '❌ El archivo no tiene partidos.';
      return;
    }
    historial = data;
    fileInfo.textContent = '✅ ' + (data.liga || data.leagueKey) + ' — ' + data.partidos.length + ' partidos cargados.';
    runBtn.disabled = false;
  } catch (err) {
    fileInfo.textContent = '❌ No se pudo leer el archivo: ' + err.message;
  }
});

class MarketStats {
  constructor(name) {
    this.name = name;
    this.n = 0; this.hits = 0; this.brierSum = 0; this.sumaReal = 0;
    this.buckets = { '0-20': [0, 0], '20-40': [0, 0], '40-60': [0, 0], '60-80': [0, 0], '80-100': [0, 0] };
  }
  add(predictedPct, actualBool) {
    if (predictedPct == null || !Number.isFinite(predictedPct)) return;
    this.n++;
    this.sumaReal += actualBool ? 1 : 0;
    if ((predictedPct >= 50) === actualBool) this.hits++;
    const p = predictedPct / 100;
    this.brierSum += (p - (actualBool ? 1 : 0)) ** 2;
    const b = predictedPct < 20 ? '0-20' : predictedPct < 40 ? '20-40' : predictedPct < 60 ? '40-60' : predictedPct < 80 ? '60-80' : '80-100';
    this.buckets[b][0] += actualBool ? 1 : 0;
    this.buckets[b][1] += 1;
  }
  summary() {
    const hitRate = this.n ? (this.hits / this.n * 100) : null;
    const brier = this.n ? (this.brierSum / this.n) : null;
    const baseRate = this.n ? (this.sumaReal / this.n) : null;
    const brierBase = baseRate != null ? baseRate * (1 - baseRate) : null;
    const mejoraVsBase = (brier != null && brierBase != null && brierBase > 0.0001)
      ? ((brierBase - brier) / brierBase * 100) : null;
    return { name: this.name, n: this.n, hitRate, brier, baseRate, brierBase, mejoraVsBase, buckets: this.buckets };
  }
}

class Multi1X2 {
  constructor(name) { this.name = name; this.n = 0; this.ll = 0; this.rps = 0; this.hits = 0; }
  add(pL, pE, pV, resultado) {
    if (![pL, pE, pV].every(Number.isFinite)) return;
    let p = [pL, pE, pV].map(v => Math.min(0.999, Math.max(0.001, v / 100)));
    const s = p[0] + p[1] + p[2];
    p = p.map(v => v / s);
    const idx = resultado === 'local' ? 0 : resultado === 'empate' ? 1 : 2;
    const o = [0, 0, 0]; o[idx] = 1;
    this.n++;
    this.ll += -Math.log(p[idx]);
    const c1 = p[0] - o[0], c2 = p[0] + p[1] - o[0] - o[1];
    this.rps += (c1 * c1 + c2 * c2) / 2;
    if (p.indexOf(Math.max(...p)) === idx) this.hits++;
  }
  summary() {
    return {
      name: this.name, n: this.n,
      logloss: this.n ? this.ll / this.n : null,
      rps: this.n ? this.rps / this.n : null,
      acierto: this.n ? this.hits / this.n * 100 : null,
    };
  }
}

const PICK_LABELS = {
  local: '1X2 · Local gana', empate: '1X2 · Empate', visitante: '1X2 · Visitante gana',
  dc1X: '1X (Local o Empate)', dcX2: 'X2 (Empate o Visitante)',
  over15: 'Over 1.5 goles', over25: 'Over 2.5 goles', over35: 'Over 3.5 goles',
  under15: 'Under 1.5 goles', under25: 'Under 2.5 goles', under35: 'Under 3.5 goles',
  bttsSi: 'Ambos marcan (Sí)', bttsNo: 'Ambos marcan (No)',
  homeOver05: 'Local > 0.5 goles', homeOver15: 'Local > 1.5 goles',
  awayOver05: 'Visitante > 0.5 goles', awayOver15: 'Visitante > 1.5 goles',
  c_over75: 'Over 7.5 córners', c_over85: 'Over 8.5 córners', c_over95: 'Over 9.5 córners',
};

class PicksStats {
  constructor() {
    this.mercados = {};
    for (const [k, label] of Object.entries(PICK_LABELS)) this.mercados[k] = { n: 0, nCuota: 0, hits: 0, profit: 0, label };
    this.partidosConPick = 0;
  }
  add(rec) {
    if (rec.picks.length > 0) this.partidosConPick++;
    for (const pick of rec.picks) {
      if (!pick.tieneReal) continue;
      const m = this.mercados[pick.key];
      if (!m) continue;
      m.n++;
      if (pick.hit) m.hits++;
      if (pick.casaOdds) { m.nCuota++; m.profit += pick.hit ? (pick.casaOdds - 1) : -1; }
    }
  }
  summary() {
    const out = [];
    for (const [k, v] of Object.entries(this.mercados)) {
      out.push({
        key: k, label: v.label, n: v.n, hits: v.hits,
        rate: v.n ? v.hits / v.n * 100 : null,
        profit: v.profit, nCuota: v.nCuota,
        roi: v.nCuota ? (v.profit / v.nCuota) * 100 : null,
      });
    }
    return { mercados: out, partidosConPick: this.partidosConPick };
  }
}

async function calibrarLiga(leagueKey, partidos) {
  partidos = [...partidos].sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const tasasFull = calcularTasasBase(partidos);
  if (!usaCalibracion(leagueKey)) {
    log('🔇 ' + leagueKey + ': calibración desactivada en leagues.js (CALIBRACION_POR_LIGA). El backtest corre con HOME_ADVANTAGE/rho/goles BASE de la liga, igual que la app en vivo.');
    return { calibracion: null, tasas: tasasFull, historial: [], leagueKey, calibracionDesactivada: true };
  }
  if (tasasFull.n < CAL_MIN_PARTIDOS) {
    log('⚠️ Solo ' + tasasFull.n + ' partidos — se omite la calibración.');
    return { calibracion: null, tasas: tasasFull, historial: [], leagueKey };
  }
  log('\n🎯 Calibrando ' + leagueKey + ' por máxima verosimilitud (ventana de ' + AutoCalibrate.CONFIG.VENTANA + ' partidos)...');
  const auto = await AutoCalibrate.ejecutar(leagueKey, partidos, { force: true, onLog: log });
  if (!auto.calibracion) {
    log('⚠️ ' + (auto.razon || 'No se pudo calibrar') + ' — se omite la calibración.');
    return { calibracion: null, tasas: auto.tasas || tasasFull, historial: auto.historial || [], leagueKey, diagnostico: auto.diagnostico };
  }
  log('   ℹ️ Las métricas de abajo se miden sobre los mismos partidos usados para ajustar (in-sample).');
  return { calibracion: auto.calibracion, tasas: auto.tasas || tasasFull, historial: auto.historial || [], leagueKey, diagnostico: auto.diagnostico };
}

function renderCalibracion(resultado) {
  if (!resultado) return;
  const calibracion = resultado.calibracion;
  const tasas = resultado.tasas;
  const historial = resultado.historial;
  const leagueKey = resultado.leagueKey;

  calibrationSection.style.display = 'block';
  if (resultado.calibracionDesactivada) {
    calibrationContent.innerHTML = '<p style="color:var(--chalk-dim)">🔇 Calibración desactivada para <strong>' + leagueKey + '</strong> en <code>leagues.js</code> (<code>CALIBRACION_POR_LIGA</code>). El backtest de abajo corre con HOME_ADVANTAGE/rho/goles base de la liga — el mismo comportamiento que tiene la app en vivo. Si querés auditar si conviene calibrar esta liga, usá Walk-forward (ese sí compara calibrado vs. base sin mirar el flag).</p>';
    return;
  }
  if (!calibracion) {
    calibrationContent.innerHTML = '<p style="color:var(--chalk-dim)">Liga con ' + (tasas && tasas.n ? tasas.n : 0) + ' partidos — no se calibró (mínimo ' + CAL_MIN_PARTIDOS + ').</p>';
    return;
  }
  const ultimo = historial && historial[historial.length - 1];
  if (!ultimo) return;

  const fila = (label, real, pred) => {
    const d = Math.abs(real - pred);
    const color = d < 0.03 ? 'var(--green)' : d < 0.06 ? 'var(--yellow)' : 'var(--red)';
    return '<div class="compare-row"><span>' + label + '</span><span class="grid-plain">real ' + fmt(real * 100) + '%</span><span class="grid-plain" style="color:' + color + '">pred ' + fmt(pred * 100) + '%</span></div>';
  };

  const originalHA = HOME_ADVANTAGE[leagueKey];
  const originalRho = DIXON_COLES_RHO[leagueKey];
  const umbrales = getUmbrales(leagueKey);
  const hold = resultado.diagnostico && resultado.diagnostico.holdout;
  const estab = resultado.diagnostico && resultado.diagnostico.estabilidad;
  const holdRatings = resultado.diagnostico && resultado.diagnostico.holdRatings;

  const udc = (umbrales.umbralDC != null) ? umbrales.umbralDC : 68;

  let extraTxt = 'Shrinkage activo (α=' + SHRINK_ALPHA + ').';
  if (estab) {
    extraTxt += ' Estabilidad HA: ' + estab.ha.toFixed(3) + ' [' + estab.haMin.toFixed(3) + '…' + estab.haMax.toFixed(3) + '] en ' + estab.nVentanas + ' ventanas.';
  }
  if (holdRatings) {
    extraTxt += ' Ratings: ' + (holdRatings.usados ? 'ACTIVOS' : 'estáticos') + ' (dif ' + holdRatings.mejora + ' ± ' + holdRatings.se + ').';
  }
  if (calibracion.cornAvg) {
    extraTxt += ' Córners/partido: ' + calibracion.cornAvg.toFixed(2) + '.';
  }
  if (calibracion.cornerRatings) {
    extraTxt += ' Ratings de córners: ' + Object.keys(calibracion.cornerRatings).length + ' equipos.';
  }

  const holdTxt = hold
    ? 'Hold-out (' + hold.nTest + ' partidos): ' + (hold.aceptado ? 'ajuste aceptado' : 'el ajuste no mejoraba → se mantuvo el valor base') + ' (dif ' + hold.mejora + ' ± ' + hold.se + ').'
    : 'Muestra chica: sin hold-out.';

  calibrationContent.innerHTML =
    '<div class="card">' +
      '<h3>Parámetros derivados <small>(auto)</small></h3>' +
      '<div class="compare-row">' +
        '<span>HOME_ADVANTAGE</span>' +
        '<span class="grid-plain">' + ((originalHA != null ? originalHA : 1.25).toFixed(3)) + ' original</span>' +
        '<span class="prob" style="color:var(--green)">' + calibracion.homeAdvantage.toFixed(3) + '</span>' +
      '</div>' +
      '<div class="compare-row">' +
        '<span>DIXON_COLES_RHO</span>' +
        '<span class="grid-plain">' + ((originalRho != null ? originalRho : -0.1).toFixed(3)) + ' original</span>' +
        '<span class="prob" style="color:' + (calibracion.rho <= -0.19 ? 'var(--yellow)' : 'var(--green)') + '">' + calibracion.rho.toFixed(3) + '</span>' +
      '</div>' +
      '<h3 class="corner-team-title">Distribución: real vs predicha (calibrada)</h3>' +
      '<div class="compare-row compare-head"><span>Resultado</span><span>Real</span><span>Modelo</span></div>' +
      fila('Local gana', tasas.homeRate, ultimo.predHome) +
      fila('Empate', tasas.drawRate, ultimo.predDraw) +
      fila('Visitante gana', tasas.awayRate, ultimo.predAway) +
      '<h3 class="corner-team-title">Umbrales activos para ' + leagueKey + '</h3>' +
      '<div class="compare-row"><span>1X2 favorito mínimo</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">' + umbrales.umbral1x2 + '%</span></div>' +
      '<div class="compare-row"><span>Doble oportunidad (1X/X2)</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">' + udc + '%</span></div>' +
      '<div class="compare-row"><span>Goles (Over X.5)</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">' + umbrales.umbralGoles + '%</span></div>' +
      '<div class="compare-row"><span>Córners totales</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">' + umbrales.umbralCorners + '%</span></div>' +
      '<div class="compare-row"><span>BTTS</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">' + umbrales.umbralBtss + '%</span></div>' +
      '<div class="compare-row"><span>Filtro EV mínimo</span><span class="grid-plain"></span><span class="prob" style="color:var(--green)">por mercado</span></div>' +
      '<p style="margin:10px 0 0; font-size:0.8rem; color:var(--chalk-dim)">' +
        'Error total L/E/V: ' + fmt(ultimo.err * 100) + '%. ' +
        'Goles/partido usados: ' + (calibracion.goalsAvg != null ? calibracion.goalsAvg.toFixed(2) : '—') + '. ' +
        holdTxt + ' ' + extraTxt +
      '</p>' +
    '</div>';
}

function calcularRecomendacion(p, pred, resultProbsFinal, leagueKey) {
  const rec = {
    fecha: p.fecha || '',
    local: p.local,
    visitante: p.visitante,
    real: p.goles_local != null ? (p.goles_local + '-' + p.goles_visitante) : null,
    resultado: null,
    totalGoles: null,
    cornersLocal: (p.corners_local != null ? p.corners_local : null),
    cornersVisit: (p.corners_visitante != null ? p.corners_visitante : null),
    picks: [],
    sinEV: [],
  };

  const betting = (LIGAS[leagueKey] && LIGAS[leagueKey].betting) || {};
  if (betting.status === 'red') return rec;

  let real = null;
  if (p.goles_local != null && p.goles_visitante != null) {
    rec.totalGoles = p.goles_local + p.goles_visitante;
    rec.resultado = p.goles_local > p.goles_visitante ? 'local'
                  : p.goles_local < p.goles_visitante ? 'visitante' : 'empate';
    real = {
      gl: p.goles_local, gv: p.goles_visitante,
      corners: (p.corners_local != null && p.corners_visitante != null) ? p.corners_local + p.corners_visitante : null,
    };
  }

  const potenciales = generarPicks(Object.assign({}, pred, { resultProbs: resultProbsFinal }), leagueKey);
  for (const pk of potenciales) {
    const campo = ODDS_CAMPO[pk.key];
    const c = campo ? Number(p[campo]) : NaN;
    const cuota = Number.isFinite(c) && c > 1 ? c : null;
    if (cuota != null && !((pk.prob / 100) * cuota > getFiltroEV(pk.mercado))) {
      rec.sinEV.push({ label: pk.label, prob: pk.prob, cuota: cuota });
      continue;
    }
    const hit = hitPick(pk.key, real);
    rec.picks.push({
      key: pk.key, mercado: pk.mercado, label: pk.label, prob: pk.prob,
      casaOdds: cuota, hit: hit, tieneReal: hit != null,
      esCorner: pk.key.indexOf('c_') === 0, sinCuota: cuota == null,
    });
  }
  return rec;
}

function colorPick(v) { return v == null ? 'var(--chalk-dim)' : v >= 70 ? 'var(--green)' : v >= 60 ? 'var(--yellow)' : 'var(--red)'; }
function colorROI(roi) { return roi == null ? 'var(--chalk-dim)' : roi > 2 ? 'var(--green)' : roi >= -2 ? 'var(--yellow)' : 'var(--red)'; }
function valorEV(probPct, casaOdds) { if (!probPct || !casaOdds) return null; return (probPct / 100) * casaOdds; }

function renderPicks(recs, stats, leagueKey) {
  if (!recs || recs.length === 0) return;
  picksSection.style.display = 'block';
  const U = getUmbrales(leagueKey);
  const conPicks = recs.filter(r => r.picks.length > 0);
  const sinPicks = recs.filter(r => r.picks.length === 0);

  const filasResumen = [];
  for (const m of stats.mercados) {
    if (m.n === 0) continue;
    const c = colorPick(m.rate);
    const roiColor = colorROI(m.roi);
    const rateTxt = m.rate == null ? '—' : fmt(m.rate) + '%';
    const roiTxt = m.roi == null ? '—' : (m.roi >= 0 ? '+' : '') + fmt(m.roi) + '%';
    const profitTxt = m.profit == null || !Number.isFinite(m.profit) ? '—' : (m.profit >= 0 ? '+' : '') + m.profit.toFixed(2);
    const pickWord = m.n === 1 ? '' : 's';
    filasResumen.push(
      '<div class="compare-row">' +
        '<span>' + m.label + '</span>' +
        '<span class="grid-plain">' + m.n + ' pick' + pickWord + '</span>' +
        '<span class="grid-plain" style="color:' + c + '">' + rateTxt + '</span>' +
        '<span class="grid-plain" style="color:' + roiColor + '">' + roiTxt + ' (' + profitTxt + 'u)</span>' +
      '</div>'
    );
  }
  const resumenFilasHTML = filasResumen.length ? filasResumen.join('') : '<div class="compare-row"><span>Sin picks con resultado real.</span></div>';

  const udc = (U.umbralDC != null) ? U.umbralDC : 68;
  const reglasTxt =
    '1X2 ≥ ' + U.umbral1x2 + '% · DC ≥ ' + udc + '% · Goles ≥ ' + U.umbralGoles + '% · BTTS ≥ ' + U.umbralBtss + '% · Córners totales ≥ ' + U.umbralCorners + '% · Filtro EV por mercado (1.03–1.10).';

  const resumenHTML =
    '<div class="card" style="border:2px solid var(--green);">' +
      '<h3>📊 Resumen de picks <small>(' + stats.partidosConPick + '/' + recs.length + ' partidos con al menos un pick)</small></h3>' +
      '<div class="compare-row compare-head"><span>Mercado</span><span>Picks</span><span>Acierto</span><span>ROI (profit)</span></div>' +
      resumenFilasHTML +
      '<p style="margin:10px 0 0; font-size:0.78rem; color:var(--chalk-dim); line-height:1.5;">' +
        '<strong>Reglas para ' + leagueKey + ':</strong> ' + reglasTxt +
        '<br><strong>Partidos sin picks:</strong> ' + sinPicks.length + '.' +
      '</p>' +
    '</div>';

  const ordenados = [...conPicks].sort((a, b) => (b.fecha || '').localeCompare(a.fecha || ''));
  const cartas = [];
  for (const r of ordenados.slice(0, 50)) {
    const fechaCorta = r.fecha ? r.fecha.slice(0, 10) : '';
    const realTxt = r.real ? ('Real: <strong>' + r.real + '</strong> (' + r.resultado + ')') : 'Real: sin datos';

    const picksFilas = [];
    for (const pick of r.picks) {
      const marca = pick.tieneReal ? (pick.hit ? '✅' : '❌') : '⏳';
      let realDetalle = '';
      if (pick.tieneReal) {
        if (pick.esCorner) {
          const cl = (r.cornersLocal != null ? r.cornersLocal : 0);
          const cv = (r.cornersVisit != null ? r.cornersVisit : 0);
          realDetalle = (cl + cv) + ' córners';
        } else {
          realDetalle = r.totalGoles + ' goles';
        }
      }
      const ev = valorEV(pick.prob, pick.casaOdds);
      let valorBadge = '';
      if (ev != null) {
        if (ev > getFiltroEV(pick.mercado)) {
          valorBadge = '<span style="color:var(--green); font-size:0.75rem;">· VALOR (EV ' + ev.toFixed(2) + ')</span>';
        } else {
          valorBadge = '<span style="color:var(--chalk-dim); font-size:0.75rem;">· sin valor (EV ' + ev.toFixed(2) + ')</span>';
        }
      }
      picksFilas.push(
        '<div class="compare-row" style="grid-template-columns: 1fr auto auto;">' +
          '<span>' + marca + ' ' + pick.label + '</span>' +
          '<span class="grid-plain" style="color:' + colorPick(pick.prob) + '">' + fmt(pick.prob) + '%</span>' +
          '<span class="grid-plain" style="font-size:0.75rem;">' + realDetalle + ' ' + valorBadge + '</span>' +
        '</div>'
      );
    }

    cartas.push(
      '<div class="card">' +
        '<h3 style="font-size:1rem;">' + r.local + ' vs ' + r.visitante + '</h3>' +
        '<p style="margin:2px 0 8px; font-size:0.75rem; color:var(--chalk-dim);">' + fechaCorta + ' · ' + realTxt + '</p>' +
        picksFilas.join('') +
      '</div>'
    );
  }

  const tituloDetalle = '<h2 style="font-family:\'Anton\',sans-serif;font-size:1.15rem;letter-spacing:0.02em;color:var(--chalk);margin:20px 0 10px;">Detalle por partido (' + ordenados.length + (ordenados.length > 50 ? ', mostrando 50' : '') + ')</h2>';
  const detalleHTML = cartas.length ? cartas.join('') : '<div class="card"><p style="color:var(--chalk-dim);">Sin partidos con picks.</p></div>';

  picksContent.innerHTML = resumenHTML + tituloDetalle + detalleHTML;

  try {
    const todos = [];
    for (const r of recs) {
      for (const p of r.picks) {
        if (p.casaOdds && p.hit != null) todos.push({ cuota: p.casaOdds, hit: p.hit });
      }
    }
    const b = roiBootstrap(todos);
    if (b.roi != null) {
      const fiable = b.ic[0] > 0;
      const color = fiable ? 'var(--green)' : b.ic[1] < 0 ? 'var(--red)' : 'var(--yellow)';
      const veredicto = fiable
        ? '✅ Edge estadísticamente significativo.'
        : '⚠️ El IC incluye 0: con esta muestra no se distingue del azar.';
      picksContent.insertAdjacentHTML('beforeend',
        '<div class="card" style="border:2px solid ' + color + ';">' +
          '<h3>📉 ROI con intervalo de confianza <small>(bootstrap, ' + b.n + ' apuestas con cuota)</small></h3>' +
          '<p style="margin:0; font-size:0.9rem;">ROI: <strong style="color:' + color + ';">' + (b.roi >= 0 ? '+' : '') + b.roi + '%</strong> · IC 95%: [' + b.ic[0] + '%, ' + b.ic[1] + '%]</p>' +
          '<p style="margin:6px 0 0; font-size:0.78rem; color:var(--chalk-dim);">' + veredicto + '</p>' +
        '</div>'
      );
    } else if (b.aviso) {
      picksContent.insertAdjacentHTML('beforeend',
        '<div class="card"><h3>📉 ROI</h3><p style="margin:0; font-size:0.85rem; color:var(--yellow);">⚠️ ' + b.aviso + '</p></div>'
      );
    }
  } catch (e) { console.warn('No se pudo calcular IC del ROI:', e); }
}

function vsBaseColor(m) { return m == null ? 'var(--chalk-dim)' : m >= 10 ? 'var(--green)' : m >= 0 ? 'var(--yellow)' : 'var(--red)'; }
function vsBaseNote(m, baseRate) {
  if (m == null) return '';
  const br = baseRate * 100; const signo = m >= 0 ? '+' : '';
  if (m >= 10) return signo + fmt(m) + '% mejor que solo saber que esto pasa ' + fmt(br) + '% de las veces';
  if (m >= 0) return signo + fmt(m) + '% mejor que adivinar el ' + fmt(br) + '% de siempre';
  return fmt(m) + '% peor que adivinar el ' + fmt(br) + '% de siempre';
}
function bucketRows(buckets) {
  const filas = [];
  for (const [range, v] of Object.entries(buckets)) {
    if (v[1] === 0) continue;
    const hits = v[0], total = v[1];
    filas.push('<div class="compare-row"><span>Predijo ' + range + '%</span><span class="grid-plain">' + total + ' partidos</span><span class="grid-plain">pasó ' + fmt(hits / total * 100) + '%</span></div>');
  }
  return filas.join('');
}
function vsMercadoColor(m) { return m == null ? 'var(--chalk-dim)' : m > 2 ? 'var(--green)' : m >= -2 ? 'var(--yellow)' : 'var(--red)'; }
function vsMercadoNote(modeloSum, mercadoSum) {
  if (!mercadoSum || mercadoSum.n < 20) return null;
  const mejora = ((mercadoSum.brier - modeloSum.brier) / mercadoSum.brier) * 100;
  const signo = mejora >= 0 ? '+' : '';
  let texto;
  if (mejora > 2) texto = signo + fmt(mejora) + '% mejor que la cuota real';
  else if (mejora >= -2) texto = signo + fmt(mejora) + '% — prácticamente empatado con la cuota real';
  else texto = fmt(mejora) + '% peor que la cuota real';
  return { texto, mejora, n: mercadoSum.n };
}
function renderGlobal1X2(g) {
  if (!g || !g.modelo || g.modelo.n === 0) return '';
  const f3 = (v) => v == null ? '—' : v.toFixed(3);
  const fila = (s) => '<div class="compare-row"><span>' + s.name + ' <small style="color:var(--chalk-dim)">(' + s.n + ')</small></span><span class="grid-plain">' + f3(s.logloss) + '</span><span class="grid-plain">' + f3(s.rps) + '</span><span class="grid-plain">' + (s.acierto == null ? '—' : fmt(s.acierto) + '%') + '</span></div>';
  const mejora = (a, b) => (a != null && b != null && b > 0) ? ((b - a) / b * 100) : null;
  const vsBase = mejora(g.modelo.rps, g.base.rps);
  const vsMerc = g.mercado.n >= 20 ? mejora(g.modeloCuota.rps, g.mercado.rps) : null;
  const col = (m, ok, mid) => m == null ? 'var(--chalk-dim)' : m > ok ? 'var(--green)' : m >= mid ? 'var(--yellow)' : 'var(--red)';
  const txt = (m, a, b) => m == null ? '' : ((m >= 0 ? '+' : '') + fmt(m) + '% ' + a + ' ' + b);

  let bloqueMercado = '';
  if (g.mercado.n) {
    bloqueMercado = fila(g.modeloCuota) + fila(g.mercado);
  }

  let pBase = '';
  if (vsBase != null) {
    pBase = '<p style="margin:8px 0 0; font-size:0.8rem; color:' + col(vsBase, 3, 0) + '">' + txt(vsBase, 'RPS', 'vs. frecuencia base') + '</p>';
  }
  let pMerc = '';
  if (vsMerc != null) {
    pMerc = '<p style="margin:4px 0 0; font-size:0.8rem; color:' + col(vsMerc, 1, -1) + '"><strong>' + txt(vsMerc, 'RPS', 'vs. cuota real') + '</strong></p>';
  }

  return '<div class="card" style="border:2px solid var(--accent);"><h3>1X2 global <small>(menor = mejor)</small></h3>' +
    '<div class="compare-row compare-head"><span></span><span>Log-loss</span><span>RPS</span><span>Acierto fav.</span></div>' +
    fila(g.modelo) + fila(g.base) + bloqueMercado +
    pBase + pMerc +
  '</div>';
}
function renderResults(summaries, mercadoResumen, modeloVsMercadoResumen, global1x2) {
  mercadoResumen = mercadoResumen || {};
  modeloVsMercadoResumen = modeloVsMercadoResumen || {};
  const conDatos = summaries.filter(s => s.n > 0);
  if (conDatos.length === 0) {
    resultsContent.innerHTML = '<div class="card"><h3>Sin datos suficientes</h3></div>';
    resultsSection.style.display = 'block';
    return;
  }

  const tarjetas = [];
  for (const s of conDatos) {
    const vColor = vsBaseColor(s.mejoraVsBase);
    const rows = bucketRows(s.buckets);
    const mComp = s.key ? vsMercadoNote(modeloVsMercadoResumen[s.key], mercadoResumen[s.key]) : null;

    const colorAcierto = s.hitRate >= 55 ? 'var(--green)' : s.hitRate >= 48 ? 'var(--yellow)' : 'var(--red)';
    const bloqueBarra =
      '<div class="prob-row">' +
        '<div class="prob-row-top"><span>Acierto (umbral 50%)</span><span class="prob" style="color:' + colorAcierto + '">' + fmt(s.hitRate) + '%</span></div>' +
        '<div class="semaforo-track"><div class="semaforo-fill" style="width:' + s.hitRate + '%;background:' + colorAcierto + '"></div></div>' +
      '</div>';
    const bloqueBrier = '<div class="prob-row-top" style="margin-top:10px;"><span>Brier score</span><span class="prob">' + s.brier.toFixed(3) + '</span></div>';
    const bloqueBase = '<p style="margin:4px 0 0; font-size:0.8rem; color:' + vColor + '">' + vsBaseNote(s.mejoraVsBase, s.baseRate) + '</p>';
    let bloqueMercado = '';
    if (mComp) {
      bloqueMercado = '<p style="margin:8px 0 0; padding-top:8px; border-top:1px dashed var(--line); font-size:0.8rem; color:' + vsMercadoColor(mComp.mejora) + '"><strong>vs. cuota real (' + mComp.n + '):</strong> ' + mComp.texto + '</p>';
    }
    let bloqueBuckets = '';
    if (rows) {
      bloqueBuckets = '<h3 class="corner-team-title">Calibración</h3>' + rows;
    }

    tarjetas.push(
      '<div class="card">' +
        '<h3>' + s.name + ' <small>(' + s.n + ' partidos)</small></h3>' +
        bloqueBarra + bloqueBrier + bloqueBase + bloqueMercado + bloqueBuckets +
      '</div>'
    );
  }

  resultsContent.innerHTML = renderGlobal1X2(global1x2) + tarjetas.join('');
  resultsSection.style.display = 'block';
}

function exportarComparacionCSV(filas) {
  if (!filas.length) { alert('No hay partidos para exportar.'); return; }
  const headers = [
    'liga_key','fecha','local','visitante','APP_local','APP_empate','APP_visitante','APP_1X','APP_X2','APP_over15','APP_over25','APP_over35','APP_btts',
    'APP_homeOver05','APP_homeOver15','APP_awayOver05','APP_awayOver15',
    'APP_corners_over75','APP_corners_over85','APP_corners_over95',
    'REAL_goles_local','REAL_goles_visitante','REAL_total_goles','REAL_resultado','REAL_1X','REAL_X2',
    'REAL_over15','REAL_over25','REAL_over35','REAL_btts',
    'REAL_corners_local','REAL_corners_visitante','REAL_corners_total',
    'CASA_odds_local','CASA_odds_empate','CASA_odds_visitante','CASA_fair_local','CASA_fair_empate','CASA_fair_visitante','CASA_fair_1X','CASA_fair_X2',
    'CASA_odds_over15','CASA_odds_under15','CASA_fair_over15',
    'CASA_odds_over25','CASA_odds_under25','CASA_fair_over25',
    'CASA_odds_over35','CASA_odds_under35','CASA_fair_over35',
    'CASA_odds_btts_si','CASA_odds_btts_no','CASA_fair_btts_si',
    'CASA_odds_home_over05','CASA_odds_home_under05','CASA_odds_home_over15','CASA_odds_home_under15',
    'CASA_odds_away_over05','CASA_odds_away_under05','CASA_odds_away_over15','CASA_odds_away_under15',
  ];
  const escapar = (v) => { if (v === null || v === undefined) return ''; const s = String(v); return /[",\n;]/.test(s) ? ('"' + s.replace(/"/g, '""') + '"') : s; };
  const num = (v) => (v == null || !Number.isFinite(v)) ? '' : Number(v).toFixed(2);
  const leagueKeyCsv = (historial && historial.leagueKey) || '';
  const lineas = [headers.join(',')];
  for (const f of filas) {
    const dev3 = devigar3(f.casa.odds_local, f.casa.odds_empate, f.casa.odds_visitante);
    const fairL = dev3 ? dev3[0] : null, fairE = dev3 ? dev3[1] : null, fairV = dev3 ? dev3[2] : null;
    const fairO15 = devigar2(f.casa.odds_over15, f.casa.odds_under15);
    const fairO25 = devigar2(f.casa.odds_over25, f.casa.odds_under25);
    const fairO35 = devigar2(f.casa.odds_over35, f.casa.odds_under35);
    const fairBttsSi = devigar2(f.casa.odds_btts_si, f.casa.odds_btts_no);
    const fair1X = (fairL != null && fairE != null) ? fairL + fairE : null;
    const fairX2 = (fairE != null && fairV != null) ? fairE + fairV : null;
    const real1X = (f.real.resultado === 'local' || f.real.resultado === 'empate') ? 1 : 0;
    const realX2 = (f.real.resultado === 'empate' || f.real.resultado === 'visitante') ? 1 : 0;
    const fila = [
      leagueKeyCsv, f.fecha, f.local, f.visitante,
      num(f.app.local), num(f.app.empate), num(f.app.visitante),
      num(f.app.local + f.app.empate), num(f.app.empate + f.app.visitante),
      num(f.app.over15), num(f.app.over25), num(f.app.over35), num(f.app.btts),
      num(f.app.homeOver05), num(f.app.homeOver15), num(f.app.awayOver05), num(f.app.awayOver15),
      num(f.app.corners_over75), num(f.app.corners_over85), num(f.app.corners_over95),
      f.real.goles_local, f.real.goles_visitante, f.real.total_goles, f.real.resultado, real1X, realX2,
      f.real.over15, f.real.over25, f.real.over35, f.real.btts,
      (f.real.corners_local != null ? f.real.corners_local : ''),
      (f.real.corners_visitante != null ? f.real.corners_visitante : ''),
      (f.real.corners_total != null ? f.real.corners_total : ''),
      (f.casa.odds_local != null ? f.casa.odds_local : ''),
      (f.casa.odds_empate != null ? f.casa.odds_empate : ''),
      (f.casa.odds_visitante != null ? f.casa.odds_visitante : ''),
      num(fairL), num(fairE), num(fairV), num(fair1X), num(fairX2),
      (f.casa.odds_over15 != null ? f.casa.odds_over15 : ''),
      (f.casa.odds_under15 != null ? f.casa.odds_under15 : ''),
      num(fairO15),
      (f.casa.odds_over25 != null ? f.casa.odds_over25 : ''),
      (f.casa.odds_under25 != null ? f.casa.odds_under25 : ''),
      num(fairO25),
      (f.casa.odds_over35 != null ? f.casa.odds_over35 : ''),
      (f.casa.odds_under35 != null ? f.casa.odds_under35 : ''),
      num(fairO35),
      (f.casa.odds_btts_si != null ? f.casa.odds_btts_si : ''),
      (f.casa.odds_btts_no != null ? f.casa.odds_btts_no : ''),
      num(fairBttsSi),
      (f.casa.odds_home_over05 != null ? f.casa.odds_home_over05 : ''),
      (f.casa.odds_home_under05 != null ? f.casa.odds_home_under05 : ''),
      (f.casa.odds_home_over15 != null ? f.casa.odds_home_over15 : ''),
      (f.casa.odds_home_under15 != null ? f.casa.odds_home_under15 : ''),
      (f.casa.odds_away_over05 != null ? f.casa.odds_away_over05 : ''),
      (f.casa.odds_away_under05 != null ? f.casa.odds_away_under05 : ''),
      (f.casa.odds_away_over15 != null ? f.casa.odds_away_over15 : ''),
      (f.casa.odds_away_under15 != null ? f.casa.odds_away_under15 : ''),
    ];
    lineas.push(fila.map(escapar).join(','));
  }
  const csv = '\ufeff' + lineas.join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const ligaSlug = String((historial && historial.leagueKey) || 'backtest').replace(/\s+/g, '_');
  a.download = 'comparacion_' + ligaSlug + '_' + new Date().toISOString().slice(0, 10) + '.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

runBtn.addEventListener('click', async () => {
  if (!historial) return;
  runBtn.disabled = true;
  runBtn.textContent = 'Calculando...';
  logDiv.textContent = '';
  resultsSection.style.display = 'none';
  exportSection.style.display = 'none';
  calibrationSection.style.display = 'none';
  picksSection.style.display = 'none';
  filasComparacion = [];

  const leagueKey = historial.leagueKey;
  const partidos = historial.partidos;
  const umbrales = getUmbrales(leagueKey);

  const calResult = await calibrarLiga(leagueKey, partidos);
  const calibracion = calResult.calibracion;
  const tasas = calResult.tasas;
  renderCalibracion(calResult);

  log('\n▶ Corriendo backtest con calibración ' + (calibracion ? 'ACTIVA' : 'por defecto') + '...');
  log('   Filtro EV por mercado (leagues.js) aplicado a picks con cuota; sin cuota entran solo para medir acierto.');
  const udc = (umbrales.umbralDC != null) ? umbrales.umbralDC : 68;
  log('   Umbrales ' + leagueKey + ': 1X2 ≥' + umbrales.umbral1x2 + '% · DC ≥' + udc + '% · Goles ≥' + umbrales.umbralGoles + '% · BTTS ≥' + umbrales.umbralBtss + '% · Córners totales ≥' + umbrales.umbralCorners + '%');

  const markets = {
    local: new MarketStats('Local gana'), empate: new MarketStats('Empate'), visitante: new MarketStats('Visitante gana'),
    over15: new MarketStats('Over 1.5 goles'), over25: new MarketStats('Over 2.5 goles'), over35: new MarketStats('Over 3.5 goles'),
    btts: new MarketStats('Ambos marcan'),
    homeOver05: new MarketStats('Local > 0.5 goles'), homeOver15: new MarketStats('Local > 1.5 goles'),
    awayOver05: new MarketStats('Visitante > 0.5 goles'), awayOver15: new MarketStats('Visitante > 1.5 goles'),
    corners75: new MarketStats('Over 7.5 córners'), corners85: new MarketStats('Over 8.5 córners'), corners95: new MarketStats('Over 9.5 córners'),
  };
  const mercado = {
    local: new MarketStats('Local gana'), empate: new MarketStats('Empate'), visitante: new MarketStats('Visitante gana'),
    over15: new MarketStats('Over 1.5 goles'), over25: new MarketStats('Over 2.5 goles'), over35: new MarketStats('Over 3.5 goles'), btts: new MarketStats('Ambos marcan'),
    homeOver05: new MarketStats('Local > 0.5 goles'), homeOver15: new MarketStats('Local > 1.5 goles'),
    awayOver05: new MarketStats('Visitante > 0.5 goles'), awayOver15: new MarketStats('Visitante > 1.5 goles'),
  };
  const modeloVsMercado = {
    local: new MarketStats('Local gana'), empate: new MarketStats('Empate'), visitante: new MarketStats('Visitante gana'),
    over15: new MarketStats('Over 1.5 goles'), over25: new MarketStats('Over 2.5 goles'), over35: new MarketStats('Over 3.5 goles'), btts: new MarketStats('Ambos marcan'),
    homeOver05: new MarketStats('Local > 0.5 goles'), homeOver15: new MarketStats('Local > 1.5 goles'),
    awayOver05: new MarketStats('Visitante > 0.5 goles'), awayOver15: new MarketStats('Visitante > 1.5 goles'),
  };
  const global1x2 = {
    modelo: new Multi1X2('Modelo'), base: new Multi1X2('Frecuencia base'),
    modeloCuota: new Multi1X2('Modelo (partidos con cuota)'), mercado: new Multi1X2('Cuota real (sin margen)'),
  };

  const picksStats = new PicksStats();
  const todasLasRecs = [];
  let evaluados = 0, conSinEV = 0;

  const ordenados = [...partidos]
    .filter(p => p.goles_local != null && p.goles_visitante != null && p.local && p.visitante)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  let saltados = partidos.length - ordenados.length;
  const walk = calibracion && calibracion.ratings
    ? ratingsWalkForward(ordenados, { homeAdv: calibracion.homeAdvantage, prior: (t) => getStaticRating(leagueKey, t) })
    : null;
  log(walk ? '   Ratings del historial: walk-forward (sin mirar el futuro).' : '   Ratings: estáticos.');

  for (let idx = 0; idx < ordenados.length; idx++) {
    const p = ordenados[idx];
    const calPartido = calibracion ? Object.assign({}, calibracion, { ratings: walk && walk[idx] ? walk[idx] : undefined }) : calibracion;
    let pred;
    try {
      pred = await simulateMatch(leagueKey, p.local, p.visitante, { staticOnly: true, calibracion: calPartido });
    } catch (e) { saltados++; continue; }

    const resultProbsFinal = SHRINK_ALPHA > 0 && tasas ? shrinkHaciaBase(pred.resultProbs, tasas, SHRINK_ALPHA) : pred.resultProbs;
    const rec = calcularRecomendacion(p, pred, resultProbsFinal, leagueKey);
    if (rec.sinEV.length > 0) conSinEV++;
    todasLasRecs.push(rec);
    picksStats.add(rec);

    const totalGoles = p.goles_local + p.goles_visitante;
    const resultado = p.goles_local > p.goles_visitante ? 'local' : p.goles_local < p.goles_visitante ? 'visitante' : 'empate';

    global1x2.modelo.add(resultProbsFinal.local, resultProbsFinal.empate, resultProbsFinal.visitante, resultado);
    if (tasas) global1x2.base.add(tasas.homeRate * 100, tasas.drawRate * 100, tasas.awayRate * 100, resultado);

    markets.local.add(resultProbsFinal.local, resultado === 'local');
    markets.empate.add(resultProbsFinal.empate, resultado === 'empate');
    markets.visitante.add(resultProbsFinal.visitante, resultado === 'visitante');
    markets.over15.add(pred.over15, totalGoles > 1.5);
    markets.over25.add(pred.over25, totalGoles > 2.5);
    markets.over35.add(pred.over35, totalGoles > 3.5);
    markets.btts.add(pred.btts, p.goles_local > 0 && p.goles_visitante > 0);

    markets.homeOver05.add(pred.homeOver05, p.goles_local > 0.5);
    markets.homeOver15.add(pred.homeOver15, p.goles_local > 1.5);
    markets.awayOver05.add(pred.awayOver05, p.goles_visitante > 0.5);
    markets.awayOver15.add(pred.awayOver15, p.goles_visitante > 1.5);

    if (p.odds_local != null && p.odds_empate != null && p.odds_visitante != null) {
      const trio = devigar3(p.odds_local, p.odds_empate, p.odds_visitante) || [];
      const fL = trio[0], fE = trio[1], fV = trio[2];
      if (fL != null) {
        mercado.local.add(fL, resultado === 'local');
        mercado.empate.add(fE, resultado === 'empate');
        mercado.visitante.add(fV, resultado === 'visitante');
        modeloVsMercado.local.add(resultProbsFinal.local, resultado === 'local');
        modeloVsMercado.empate.add(resultProbsFinal.empate, resultado === 'empate');
        modeloVsMercado.visitante.add(resultProbsFinal.visitante, resultado === 'visitante');
        global1x2.modeloCuota.add(resultProbsFinal.local, resultProbsFinal.empate, resultProbsFinal.visitante, resultado);
        global1x2.mercado.add(fL, fE, fV, resultado);
      }
    }
    const fOver15 = devigar2(p.odds_over15, p.odds_under15);
    if (fOver15 != null) { mercado.over15.add(fOver15, totalGoles > 1.5); modeloVsMercado.over15.add(pred.over15, totalGoles > 1.5); }
    const fOver25 = devigar2(p.odds_over25, p.odds_under25);
    if (fOver25 != null) { mercado.over25.add(fOver25, totalGoles > 2.5); modeloVsMercado.over25.add(pred.over25, totalGoles > 2.5); }
    const fOver35 = devigar2(p.odds_over35, p.odds_under35);
    if (fOver35 != null) { mercado.over35.add(fOver35, totalGoles > 3.5); modeloVsMercado.over35.add(pred.over35, totalGoles > 3.5); }
    const fBtts = devigar2(p.odds_btts_si, p.odds_btts_no);
    if (fBtts != null) { mercado.btts.add(fBtts, p.goles_local > 0 && p.goles_visitante > 0); modeloVsMercado.btts.add(pred.btts, p.goles_local > 0 && p.goles_visitante > 0); }

    const fHome05 = devigar2(p.odds_home_over05, p.odds_home_under05);
    if (fHome05 != null) { mercado.homeOver05.add(fHome05, p.goles_local > 0.5); modeloVsMercado.homeOver05.add(pred.homeOver05, p.goles_local > 0.5); }
    const fHome15 = devigar2(p.odds_home_over15, p.odds_home_under15);
    if (fHome15 != null) { mercado.homeOver15.add(fHome15, p.goles_local > 1.5); modeloVsMercado.homeOver15.add(pred.homeOver15, p.goles_local > 1.5); }
    const fAway05 = devigar2(p.odds_away_over05, p.odds_away_under05);
    if (fAway05 != null) { mercado.awayOver05.add(fAway05, p.goles_visitante > 0.5); modeloVsMercado.awayOver05.add(pred.awayOver05, p.goles_visitante > 0.5); }
    const fAway15 = devigar2(p.odds_away_over15, p.odds_away_under15);
    if (fAway15 != null) { mercado.awayOver15.add(fAway15, p.goles_visitante > 1.5); modeloVsMercado.awayOver15.add(pred.awayOver15, p.goles_visitante > 1.5); }

    if (p.corners_local != null && p.corners_visitante != null && pred.cornerProbs) {
      const totalCorners = p.corners_local + p.corners_visitante;
      markets.corners75.add(pred.cornerProbs.over7, totalCorners > 7.5);
      markets.corners85.add(pred.cornerProbs.over8, totalCorners > 8.5);
      markets.corners95.add(pred.cornerProbs.over9, totalCorners > 9.5);
    }

    filasComparacion.push({
      fecha: p.fecha || '', local: p.local, visitante: p.visitante,
      app: {
        local: resultProbsFinal.local, empate: resultProbsFinal.empate, visitante: resultProbsFinal.visitante,
        over15: pred.over15, over25: pred.over25, over35: pred.over35, btts: pred.btts,
        homeOver05: pred.homeOver05, homeOver15: pred.homeOver15, awayOver05: pred.awayOver05, awayOver15: pred.awayOver15,
        corners_over75: pred.cornerProbs ? pred.cornerProbs.over7 : null,
        corners_over85: pred.cornerProbs ? pred.cornerProbs.over8 : null,
        corners_over95: pred.cornerProbs ? pred.cornerProbs.over9 : null,
      },
      real: {
        goles_local: p.goles_local, goles_visitante: p.goles_visitante,
        total_goles: totalGoles, resultado,
        over15: totalGoles > 1.5 ? 1 : 0, over25: totalGoles > 2.5 ? 1 : 0, over35: totalGoles > 3.5 ? 1 : 0,
        btts: (p.goles_local > 0 && p.goles_visitante > 0) ? 1 : 0,
        corners_local: p.corners_local != null ? p.corners_local : null,
        corners_visitante: p.corners_visitante != null ? p.corners_visitante : null,
        corners_total: (p.corners_local != null && p.corners_visitante != null) ? p.corners_local + p.corners_visitante : null,
      },
      casa: {
        odds_local: p.odds_local != null ? p.odds_local : null,
        odds_empate: p.odds_empate != null ? p.odds_empate : null,
        odds_visitante: p.odds_visitante != null ? p.odds_visitante : null,
        odds_over15: p.odds_over15 != null ? p.odds_over15 : null,
        odds_under15: p.odds_under15 != null ? p.odds_under15 : null,
        odds_over25: p.odds_over25 != null ? p.odds_over25 : null,
        odds_under25: p.odds_under25 != null ? p.odds_under25 : null,
        odds_over35: p.odds_over35 != null ? p.odds_over35 : null,
        odds_under35: p.odds_under35 != null ? p.odds_under35 : null,
        odds_btts_si: p.odds_btts_si != null ? p.odds_btts_si : null,
        odds_btts_no: p.odds_btts_no != null ? p.odds_btts_no : null,
        odds_home_over05: p.odds_home_over05 != null ? p.odds_home_over05 : null,
        odds_home_under05: p.odds_home_under05 != null ? p.odds_home_under05 : null,
        odds_home_over15: p.odds_home_over15 != null ? p.odds_home_over15 : null,
        odds_home_under15: p.odds_home_under15 != null ? p.odds_home_under15 : null,
        odds_away_over05: p.odds_away_over05 != null ? p.odds_away_over05 : null,
        odds_away_under05: p.odds_away_under05 != null ? p.odds_away_under05 : null,
        odds_away_over15: p.odds_away_over15 != null ? p.odds_away_over15 : null,
        odds_away_under15: p.odds_away_under15 != null ? p.odds_away_under15 : null,
      },
    });

    evaluados++;
    if (evaluados % 20 === 0) log('  ' + evaluados + '/' + ordenados.length + '...');
  }

  log('\n✅ Listo. ' + evaluados + ' evaluados, ' + saltados + ' salteados.');
  log('📋 Picks generados en ' + picksStats.partidosConPick + '/' + evaluados + ' partidos.');
  log('🚫 ' + conSinEV + ' partidos tenían picks potenciales que no pasaron el filtro EV.');

  const mercadoResumen = {};
  for (const [k, m] of Object.entries(mercado)) mercadoResumen[k] = m.summary();
  const modeloVsMercadoResumen = {};
  for (const [k, m] of Object.entries(modeloVsMercado)) modeloVsMercadoResumen[k] = m.summary();

  try { renderPicks(todasLasRecs, picksStats.summary(), leagueKey); }
  catch (err) {
    console.error('❌ Error en renderPicks:', err);
    picksSection.style.display = 'block';
    picksContent.innerHTML = '<div class="card"><h3>⚠️ Error al renderizar picks</h3><p style="color:var(--red);font-size:0.8rem;">' + err.message + '</p></div>';
  }

  try {
    renderResults(
      Object.entries(markets).map(([k, m]) => Object.assign({ key: k }, m.summary())),
      mercadoResumen,
      modeloVsMercadoResumen,
      Object.fromEntries(Object.entries(global1x2).map(([k, m]) => [k, m.summary()]))
    );
  } catch (err) {
    console.error('❌ Error en renderResults:', err);
    resultsSection.style.display = 'block';
    resultsContent.innerHTML = '<div class="card"><h3>⚠️ Error al renderizar resultados</h3><p style="color:var(--red);font-size:0.8rem;">' + err.message + '</p></div>';
  }

  calibrationSection.style.display = 'block';
  picksSection.style.display = 'block';
  resultsSection.style.display = 'block';
  exportSection.style.display = 'block';
  runBtn.disabled = false;
  runBtn.textContent = 'Ejecutar backtest';
});

exportBtn.addEventListener('click', () => exportarComparacionCSV(filasComparacion));

const exportParamsBtn = document.getElementById('export-params-btn');
if (exportParamsBtn) {
  exportParamsBtn.addEventListener('click', () => { AutoCalibrate.exportarParamsJSON(); });
}
