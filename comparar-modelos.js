// comparar-modelos.js
// Walk-forward 1X2 fuera de muestra: Poisson/Dixon-Coles (el de la app) vs Elo
// vs mezclas vs mercado (Shin). Métrica principal: RPS (estándar en la
// literatura de predicción de fútbol), más logloss. Menor = mejor.

import { LIGAS, SHRINK_ALPHA } from './leagues.js';
import { simulateMatch, getStaticRating } from './model.js';
import { calibrarLigaMLE, shrinkHaciaBase } from './calibrate.js';
import { Elo, ajustarElo, rps3, logloss3, idxResultado } from './elo.js';
import { shin, proporcional } from './devig.js';

const Z = 1.64;
const W_ELO = [0, 0.25, 0.5, 0.75, 1];      // peso de Elo en la mezcla interna
const W_MKT = [0.25, 0.5, 0.75];            // peso del mercado sobre la mezcla

function meanSd(a) {
  const n = a.length; if (!n) return { mean: null, sd: null };
  const mean = a.reduce((x, y) => x + y, 0) / n;
  if (n < 2) return { mean, sd: null };
  return { mean, sd: Math.sqrt(a.reduce((x, y) => x + (y - mean) ** 2, 0) / (n - 1)) };
}
const media = (a) => meanSd(a).mean;
function zMedia(a) {
  const { mean, sd } = meanSd(a);
  return sd == null || sd < 1e-12 ? null : mean / (sd / Math.sqrt(a.length));
}
const mezcla = (a, b, wb) => a.map((v, i) => (1 - wb) * v + wb * b[i]);
const norm = (p) => { const s = p.reduce((x, y) => x + y, 0); return p.map(v => v / s); };

export async function compararModelos(leagueKey, partidosIn, { warmup = 40, step = 20, ventana = 200, onLog = null } = {}) {
  const log = (m) => { if (onLog) onLog(m); };
  if (!LIGAS[leagueKey]) return { error: 'Liga no reconocida' };
  const todos = [...partidosIn]
    .filter(p => p.goles_local != null && p.goles_visitante != null && p.local && p.visitante)
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
  const n = todos.length;
  if (n < warmup + 10) return { error: 'Solo ' + n + ' partidos válidos: hacen falta al menos ' + (warmup + 10) + '.' };

  const priorFn = (t) => getStaticRating(leagueKey, t);
  const filas = []; // una por partido evaluado
  const eloParams = [];

  for (let start = warmup; start < n; start += step) {
    const train = todos.slice(Math.max(0, start - ventana), start);
    const test = todos.slice(start, start + step);

    let cal = null, tasas = null;
    try { const r = await calibrarLigaMLE(leagueKey, train, { minPartidos: 20 }); cal = r.calibracion; tasas = r.tasas; }
    catch (e) { log('⚠️ Calibración falló en ' + start + ': ' + e.message); }

    const drawRate = tasas ? tasas.drawRate : 0.26;
    const par = ajustarElo(train, { drawRate, priorFn });
    eloParams.push(par);
    const elo = new Elo({ K: par.K, H: par.H, drawRate, prior: par.prior, priorFn });
    for (const p of train) elo.update(p.local, p.visitante, p.goles_local, p.goles_visitante);
    log('Bloque ' + eloParams.length + ': train ' + train.length + ' · test ' + test.length + ' · Elo K' + par.K + ' H' + par.H + (par.prior ? ' prior' + par.prior : ''));

    for (const p of test) {
      let pc;
      try { pc = await simulateMatch(leagueKey, p.local, p.visitante, { staticOnly: true, calibracion: cal }); }
      catch (e) { continue; }
      const rp = SHRINK_ALPHA > 0 && tasas ? shrinkHaciaBase(pc.resultProbs, tasas, SHRINK_ALPHA) : pc.resultProbs;
      const P = norm([rp.local, rp.empate, rp.visitante]);
      const E = norm(elo.probs(p.local, p.visitante));
      const odds = [p.odds_local, p.odds_empate, p.odds_visitante];
      const sh = shin(odds), pr = proporcional(odds);
      filas.push({
        idx: idxResultado(p.goles_local, p.goles_visitante), P, E,
        S: sh ? norm(sh) : null, PR: pr ? norm(pr) : null,
      });
      elo.update(p.local, p.visitante, p.goles_local, p.goles_visitante);
    }
    await new Promise(r => setTimeout(r, 0));
  }

  const score = (fs, fn) => ({
    n: fs.length,
    rps: media(fs.map(f => rps3(fn(f), f.idx))),
    ll: media(fs.map(f => logloss3(fn(f), f.idx))),
  });
  const todosFilas = filas;
  const conCuota = filas.filter(f => f.S);

  const internas = W_ELO.map(w => Object.assign({ w }, score(todosFilas, f => mezcla(f.P, f.E, w))));
  const mejorInterna = internas.reduce((a, b) => (b.rps < a.rps ? b : a));

  const wMejor = mejorInterna.w;
  const ens = (f) => mezcla(f.P, f.E, wMejor);
  let mercado = null;
  if (conCuota.length >= 20) {
    const sMkt = score(conCuota, f => f.S);
    const zVs = (fn) => zMedia(conCuota.map(f => rps3(f.S, f.idx) - rps3(fn(f), f.idx))); // >0: modelo mejor que mercado
    mercado = {
      n: conCuota.length,
      poisson: Object.assign(score(conCuota, f => f.P), { z: zVs(f => f.P) }),
      elo: Object.assign(score(conCuota, f => f.E), { z: zVs(f => f.E) }),
      ensemble: Object.assign(score(conCuota, ens), { z: zVs(ens) }),
      shin: sMkt,
      proporcional: score(conCuota, f => f.PR),
      mezclasMercado: W_MKT.map(w => Object.assign({ w }, score(conCuota, f => mezcla(ens(f), f.S, w)), { z: zVs(f => mezcla(ens(f), f.S, w)) })),
    };
  }

  const kMed = eloParams.length ? media(eloParams.map(p => p.K)) : null;
  return { leagueKey, nTotal: n, evaluados: filas.length, internas, mejorInterna, wMejor, mercado, kMed, bloques: eloParams.length };
}

export function lecturaComparacion(res) {
  const out = [];
  const pu = res.internas.find(i => i.w === 0), eo = res.internas.find(i => i.w === 1);
  const m = res.mejorInterna;
  if (m.w === 0) out.push('Poisson/Dixon-Coles solo gana: Elo no aporta en esta liga.');
  else if (m.w === 1) out.push('Elo solo gana al Poisson en esta liga (RPS ' + eo.rps.toFixed(4) + ' vs ' + pu.rps.toFixed(4) + ').');
  else out.push('La mezcla ' + Math.round((1 - m.w) * 100) + '% Poisson + ' + Math.round(m.w * 100) + '% Elo es la mejor (RPS ' + m.rps.toFixed(4) + ' vs ' + pu.rps.toFixed(4) + ' del Poisson solo).');
  const mk = res.mercado;
  if (mk) {
    out.push('Mercado (Shin) RPS ' + mk.shin.rps.toFixed(4) + ' vs mejor mezcla ' + mk.ensemble.rps.toFixed(4) + ' en ' + mk.n + ' partidos con cuota.');
    if (mk.ensemble.z != null && mk.ensemble.z > Z) out.push('✅ El ensemble le gana al mercado de forma significativa.');
    else if (mk.ensemble.z != null && mk.ensemble.z < -Z) out.push('❌ El mercado es significativamente mejor que el ensemble: no apuestes 1X2 por modelo puro.');
    else out.push('Ensemble y mercado no se distinguen estadísticamente.');
    const mejorMk = mk.mezclasMercado.reduce((a, b) => (b.rps < a.rps ? b : a));
    if (mejorMk.rps < mk.shin.rps && mejorMk.rps < mk.ensemble.rps) out.push('Mezclar con la cuota ayuda: ' + Math.round(mejorMk.w * 100) + '% mercado da RPS ' + mejorMk.rps.toFixed(4) + '.');
  } else {
    out.push('Faltan cuotas 1X2 (≥20 partidos) para comparar contra el mercado.');
  }
  return out;
}

// ---------------- interfaz ----------------
if (typeof document !== 'undefined' && document.getElementById('cm-run')) {
  const $ = (id) => document.getElementById(id);
  const f4 = (x) => x == null ? '—' : Number(x).toFixed(4);
  const dim = 'var(--text-dim,#8b95a5)';
  const col = (z) => z == null ? dim : z > Z ? 'var(--green)' : z < -Z ? 'var(--red)' : 'var(--yellow)';
  const senal = (z) => z == null ? '' : z > Z ? '✅ mejor que mercado' : z < -Z ? '❌ peor que mercado' : '≈ mercado';
  let historial = null;
  const log = (m) => { $('log-section').style.display = 'block'; $('log').textContent += m + '\n'; $('log').scrollTop = $('log').scrollHeight; };

  $('historial-file').addEventListener('change', async (e) => {
    const file = e.target.files[0]; $('cm-run').disabled = true; historial = null;
    if (!file) { $('file-info').textContent = ''; return; }
    try {
      const d = JSON.parse(await file.text());
      if (!d.leagueKey || !LIGAS[d.leagueKey]) { $('file-info').textContent = '❌ Liga no reconocida (leagueKey).'; return; }
      if (!Array.isArray(d.partidos) || !d.partidos.length) { $('file-info').textContent = '❌ Sin partidos.'; return; }
      historial = d; $('file-info').textContent = '✅ ' + (d.liga || d.leagueKey) + ' — ' + d.partidos.length + ' partidos.'; $('cm-run').disabled = false;
    } catch (err) { $('file-info').textContent = '❌ ' + err.message; }
  });

  function render(res) {
    const lect = lecturaComparacion(res).map(t => '<p style="margin:0 0 6px;font-size:.85rem;">• ' + t + '</p>').join('');
    const filaInt = res.internas.map(i => {
      const nom = i.w === 0 ? 'Poisson/DC solo' : i.w === 1 ? 'Elo solo' : Math.round((1 - i.w) * 100) + '% Poisson + ' + Math.round(i.w * 100) + '% Elo';
      return '<div class="compare-row" style="grid-template-columns:1.6fr 1fr 1fr;"><span>' + (i.w === res.wMejor ? '⭐ ' : '') + nom + '</span><span class="grid-plain">' + f4(i.rps) + '</span><span class="grid-plain">' + f4(i.ll) + '</span></div>';
    }).join('');
    let mk = '';
    if (res.mercado) {
      const m = res.mercado;
      const r = (nom, s) => '<div class="compare-row" style="grid-template-columns:1.6fr 1fr 1fr 1.2fr;"><span>' + nom + '</span><span class="grid-plain">' + f4(s.rps) + '</span><span class="grid-plain">' + f4(s.ll) + '</span><span class="grid-plain" style="color:' + col(s.z) + '">' + senal(s.z) + '</span></div>';
      mk = '<div class="card"><h3>Contra el mercado <small>(' + m.n + ' partidos con cuota)</small></h3>' +
        '<div class="compare-row compare-head" style="grid-template-columns:1.6fr 1fr 1fr 1.2fr;"><span>Modelo</span><span>RPS</span><span>Logloss</span><span>Veredicto</span></div>' +
        r('Poisson/DC', m.poisson) + r('Elo', m.elo) + r('Ensemble (⭐)', m.ensemble) +
        r('Cuota · Shin', m.shin) + r('Cuota · proporcional', m.proporcional) +
        m.mezclasMercado.map(x => r('Ensemble + ' + Math.round(x.w * 100) + '% cuota', x)).join('') +
        '<p style="margin:10px 0 0;font-size:.75rem;color:' + dim + ';">Menor RPS = mejor. Shin quita el margen mejor que el proporcional.</p></div>';
    }
    $('results-content').innerHTML =
      '<div class="card" style="border:2px solid var(--green);"><h3>🧭 Lectura <small>(' + res.evaluados + ' partidos fuera de muestra)</small></h3>' + lect + '</div>' +
      '<div class="card"><h3>Poisson/DC vs Elo <small>(todos los partidos)</small></h3>' +
      '<div class="compare-row compare-head" style="grid-template-columns:1.6fr 1fr 1fr;"><span>Modelo</span><span>RPS</span><span>Logloss</span></div>' + filaInt + '</div>' + mk;
    $('results-section').style.display = 'block';
  }

  $('cm-run').addEventListener('click', async () => {
    if (!historial) return;
    const b = $('cm-run'); b.disabled = true; b.textContent = 'Calculando...'; $('log').textContent = ''; $('results-section').style.display = 'none';
    try {
      const res = await compararModelos(historial.leagueKey, historial.partidos, {
        warmup: Math.max(20, +$('warmup').value || 40), step: Math.max(5, +$('step').value || 20), onLog: log });
      if (res.error) log('❌ ' + res.error); else { log('✅ Listo: ' + res.evaluados + ' evaluados.'); render(res); }
    } catch (err) { console.error(err); log('❌ ' + err.message); }
    finally { b.disabled = false; b.textContent = 'Comparar modelos'; }
  });
}
