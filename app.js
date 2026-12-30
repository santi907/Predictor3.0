// app.js (v14.0 - Cartelera automática de próximos partidos + Cuotas/EV en vivo)

import { LIGAS, usaCalibracion, HOME_ADVANTAGE, DIXON_COLES_RHO, DEFAULT_HOME_ADV, DEFAULT_RHO } from './leagues.js';
import { simulateMatch, getTeamsForLeague } from './model.js';
import { AutoCalibrate } from './auto-calibrate.js';
import { generarPicks, getBettingConfig, aplicarShrink, textoUmbrales, cuotaMinima, stakeSugerido, valorPick } from './picks.js';
import { agregarEntrada, entradaDesdeSimulacion, MERCADO_FILTRO } from './registro.js';
import { fetchUpcomingLeagueEvents, fetchEventOdds, normalizarOddsBzzoiro, resolverNombreEnLista } from './api.js';

const ESTADO_KEY = 'vv_estado_seleccion';
function guardarEstado(leagueKey, homeTeam, awayTeam) {
  try { localStorage.setItem(ESTADO_KEY, JSON.stringify({ liga: leagueKey, local: homeTeam, visitante: awayTeam })); } catch (e) {}
}
function leerEstado() {
  try { const raw = localStorage.getItem(ESTADO_KEY); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
}

document.addEventListener('DOMContentLoaded', () => {
  const apiKeyInput = document.getElementById('api-key');
  const saveApiKeyBtn = document.getElementById('save-api-key');
  const apiStatus = document.getElementById('api-status');
  const leagueSelect = document.getElementById('league-select');
  const homeSelect = document.getElementById('home-team-select');
  const awaySelect = document.getElementById('away-team-select');
  const simulateBtn = document.getElementById('simulate-btn');
  const resultsDiv = document.getElementById('results');
  const predictionsContent = document.getElementById('predictions-content');

  // Inyección dinámica del selector de cartelera (Próximos partidos en 1 toque)
  const carteleraWrapper = document.createElement('div');
  carteleraWrapper.className = 'field';
  carteleraWrapper.style.marginTop = '12px';
  carteleraWrapper.innerHTML =
    '<label for="upcoming-select">⚡ Próximos partidos (1 toque para simular)</label>' +
    '<select id="upcoming-select"><option value="">Cargando cartelera...</option></select>';
  leagueSelect.closest('.field')?.insertAdjacentElement('afterend', carteleraWrapper);
  const upcomingSelect = document.getElementById('upcoming-select');

  let ultimo = null;
  let carteleraActual = [];

  function updateTokenStatus() {
    const token = localStorage.getItem('bzzoiro_token');
    if (token) {
      apiKeyInput.value = token;
      apiStatus.textContent = '✅ Token guardado';
      apiStatus.style.color = 'var(--green)';
    } else {
      apiStatus.textContent = '⚠️ No hay token';
      apiStatus.style.color = 'var(--yellow)';
    }
  }

  saveApiKeyBtn.addEventListener('click', () => {
    const token = apiKeyInput.value.trim();
    if (token) {
      localStorage.setItem('bzzoiro_token', token);
      updateTokenStatus();
      cargarCartelera(leagueSelect.value);
    } else {
      apiStatus.textContent = '❌ Ingresa un token válido';
      apiStatus.style.color = 'var(--red)';
    }
  });

  updateTokenStatus();

  async function cargarCartelera(leagueKey) {
    upcomingSelect.innerHTML = '<option value="">Buscando próximos partidos...</option>';
    carteleraActual = [];
    const token = localStorage.getItem('bzzoiro_token');
    if (!token) {
      upcomingSelect.innerHTML = '<option value="">Configura tu API key arriba para ver partidos</option>';
      return;
    }
    try {
      const liga = LIGAS[leagueKey];
      const eventos = await fetchUpcomingLeagueEvents(leagueKey, liga?.name || leagueKey, 14);
      const equiposLocales = Object.keys(getTeamsForLeague(leagueKey));
      carteleraActual = eventos.map(ev => ({
        ...ev,
        homeMapped: resolverNombreEnLista(equiposLocales, ev.home_team) || ev.home_team,
        awayMapped: resolverNombreEnLista(equiposLocales, ev.away_team) || ev.away_team,
      }));

      if (!carteleraActual.length) {
        upcomingSelect.innerHTML = '<option value="">Sin partidos programados en los próximos 14 días</option>';
        return;
      }
      upcomingSelect.innerHTML = '<option value="">— Elegí un partido de la jornada (' + carteleraActual.length + ') —</option>';
      carteleraActual.forEach((ev, idx) => {
        const fecha = ev.date ? new Date(ev.date).toLocaleString('es-CO', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
        const opt = new Option(`${fecha ? fecha + ' · ' : ''}${ev.homeMapped} vs ${ev.awayMapped}`, String(idx));
        upcomingSelect.appendChild(opt);
      });
    } catch (err) {
      upcomingSelect.innerHTML = '<option value="">Cartelera no disponible (usá selección manual)</option>';
    }
  }

  upcomingSelect.addEventListener('change', () => {
    const idx = upcomingSelect.value;
    if (idx === '' || !carteleraActual[idx]) return;
    const ev = carteleraActual[idx];
    const teamNames = Object.keys(getTeamsForLeague(leagueSelect.value));
    if (teamNames.includes(ev.homeMapped)) homeSelect.value = ev.homeMapped;
    if (teamNames.includes(ev.awayMapped)) awaySelect.value = ev.awayMapped;
    guardarEstado(leagueSelect.value, homeSelect.value, awaySelect.value);
    ejecutarSimulacion(ev.id);
  });

  async function mostrarParamsActivos(ligaKey) {
    const el = document.getElementById('params-status');
    if (!el) return;

    const liga = LIGAS[ligaKey];
    const haBase = HOME_ADVANTAGE[ligaKey] ?? DEFAULT_HOME_ADV;
    const rhoBase = DIXON_COLES_RHO[ligaKey] ?? DIXON_COLES_RHO.default ?? DEFAULT_RHO;

    if (!usaCalibracion(ligaKey)) {
      el.style.color = 'var(--text-dim)';
      el.innerHTML = '<div style="font-family:\'IBM Plex Mono\',monospace; font-size:0.78rem; line-height:1.5;">' +
        '<div>🔇 Calibración desactivada en esta liga (walk-forward: empeora el 1X2).</div>' +
        '<div style="font-size:0.72rem;">Usando valores base: HA=' + haBase.toFixed(3) + ' · rho=' + rhoBase.toFixed(3) + ' · goles=' + (liga?.goalsAvg ?? '—') + '</div>' +
        '</div>';
      return;
    }

    const params = await AutoCalibrate.getParamsActivos(ligaKey);
    if (!params) {
      el.innerHTML = '⚠️ Sin calibración guardada: se usan valores base de la liga (corré el backtest para calibrar)';
      el.style.color = 'var(--yellow)';
      return;
    }

    const fuente = params.fuente === 'repo' ? ' (del repo)' : ' (local)';
    const config = getBettingConfig(ligaKey);
    const stake = stakeSugerido(ligaKey);

    let html = '<div style="font-family:\'IBM Plex Mono\',monospace; font-size:0.78rem; line-height:1.5;">';
    html += '<div>📊 HA=' + params.homeAdvantage.toFixed(3) + ' rho=' + params.rho.toFixed(3) +
      (params.goalsAvg ? ' goles=' + params.goalsAvg.toFixed(2) : '') +
      (params.cornAvg ? ' córn=' + params.cornAvg.toFixed(2) : '') + fuente + '</div>';
    if (params.ratings) html += '<div style="font-size:0.72rem;">📈 Ratings goles: ' + Object.keys(params.ratings).length + ' equipos</div>';
    if (params.cornerRatings) html += '<div style="font-size:0.72rem;">🎯 Ratings córners: ' + Object.keys(params.cornerRatings).length + ' equipos</div>';

    if (config.status === 'green') {
      el.style.color = 'var(--green)';
      html += '<div style="color:var(--green); font-weight:600; margin-top:4px;">✅ LIGA APTA PARA APOSTAR</div>';
      if (config.mercados) html += '<div style="font-size:0.72rem; margin-top:2px;">Mercados: ' + config.mercados.join(' · ') + '</div>';
      html += '<div style="font-size:0.72rem;">Stake base: ' + stake + '% de la banca (la cuota se carga en el registro)</div>';
      if (config.nota) html += '<div style="font-size:0.7rem; color:var(--chalk-dim); margin-top:2px;">' + config.nota + '</div>';
    } else if (config.status === 'yellow') {
      el.style.color = 'var(--yellow)';
      html += '<div style="color:var(--yellow); font-weight:600; margin-top:4px;">⚠️ LIGA PROMETEDORA (stake bajo)</div>';
      if (config.mercados) html += '<div style="font-size:0.72rem; margin-top:2px;">Mercados: ' + config.mercados.join(' · ') + '</div>';
      html += '<div style="font-size:0.72rem;">Stake base: ' + stake + '% de la banca</div>';
      if (config.nota) html += '<div style="font-size:0.7rem; color:var(--chalk-dim); margin-top:2px;">' + config.nota + '</div>';
    } else if (config.status === 'red') {
      el.style.color = 'var(--red)';
      html += '<div style="color:var(--red); font-weight:600; margin-top:4px;">❌ NO APOSTAR EN ESTA LIGA</div>';
      html += '<div style="font-size:0.72rem;">Esta liga pierde contra cuota. Solo para análisis.</div>';
      if (config.nota) html += '<div style="font-size:0.7rem; color:var(--chalk-dim); margin-top:2px;">' + config.nota + '</div>';
    }
    html += '</div>';
    el.innerHTML = html;
  }

  function populateLeagues() {
    for (const [key, liga] of Object.entries(LIGAS)) {
      const option = document.createElement('option');
      option.value = key;
      option.textContent = liga.name;
      leagueSelect.appendChild(option);
    }
  }

  function populateTeams(leagueKey) {
    homeSelect.innerHTML = ''; awaySelect.innerHTML = '';
    const teams = getTeamsForLeague(leagueKey);
    const teamNames = Object.keys(teams);
    if (teamNames.length === 0) return;
    for (const name of teamNames) {
      homeSelect.appendChild(new Option(name, name));
      awaySelect.appendChild(new Option(name, name));
    }
    homeSelect.selectedIndex = 0;
    awaySelect.selectedIndex = Math.min(1, teamNames.length - 1);
  }

  async function restaurarEstado() {
    const estado = leerEstado();
    if (estado && estado.liga && LIGAS[estado.liga]) {
      leagueSelect.value = estado.liga;
      populateTeams(estado.liga);
      const teamNames = Object.keys(getTeamsForLeague(estado.liga));
      if (estado.local && teamNames.includes(estado.local)) homeSelect.value = estado.local;
      if (estado.visitante && teamNames.includes(estado.visitante) && estado.visitante !== homeSelect.value) {
        awaySelect.value = estado.visitante;
      }
    } else {
      const firstLeague = Object.keys(LIGAS)[0];
      if (firstLeague) { leagueSelect.value = firstLeague; populateTeams(firstLeague); }
    }
    await mostrarParamsActivos(leagueSelect.value);
    cargarCartelera(leagueSelect.value);
  }

  leagueSelect.addEventListener('change', async (e) => {
    populateTeams(e.target.value);
    guardarEstado(e.target.value, homeSelect.value, awaySelect.value);
    await mostrarParamsActivos(e.target.value);
    cargarCartelera(e.target.value);
  });
  homeSelect.addEventListener('change', () => { guardarEstado(leagueSelect.value, homeSelect.value, awaySelect.value); });
  awaySelect.addEventListener('change', () => { guardarEstado(leagueSelect.value, homeSelect.value, awaySelect.value); });

  async function ejecutarSimulacion(eventId = null) {
    const leagueKey = leagueSelect.value;
    const homeTeam = homeSelect.value;
    const awayTeam = awaySelect.value;
    if (!leagueKey || !homeTeam || !awayTeam || homeTeam === awayTeam) {
      alert('Selecciona liga y dos equipos distintos');
      return;
    }
    guardarEstado(leagueKey, homeTeam, awayTeam);
    simulateBtn.disabled = true;
    simulateBtn.textContent = 'Calculando...';
    try {
      const calibActiva = usaCalibracion(leagueKey);
      const paramsGuardados = calibActiva ? await AutoCalibrate.getParamsActivos(leagueKey) : null;
      const results = await simulateMatch(leagueKey, homeTeam, awayTeam, { calibracion: paramsGuardados || undefined });
      if (calibActiva) {
        results.resultProbs = aplicarShrink(results.resultProbs, paramsGuardados && paramsGuardados.tasas);
      }
      // Buscar cuotas en vivo si tenemos eventId o coincidencia en cartelera
      let liveOdds = {};
      const evMatch = eventId
        ? { id: eventId }
        : carteleraActual.find(e => e.homeMapped === homeTeam && e.awayMapped === awayTeam);
      if (evMatch?.id) {
        try {
          const rawOdds = await fetchEventOdds(evMatch.id);
          liveOdds = normalizarOddsBzzoiro(rawOdds);
        } catch (e) { /* sin cuotas disponibles */ }
      }
      ultimo = { base: results, ligaKey: leagueKey, calibActiva, liveOdds };
      window.__ultimaSimulacion = {
        leagueKey,
        data: results,
        seq: (window.__ultimaSimulacion?.seq || 0) + 1,
      };
      render();
    } catch (err) {
      alert('Error: ' + err.message);
      console.error('❌ Error en simulación', err);
    } finally {
      simulateBtn.disabled = false;
      simulateBtn.textContent = 'Simular partido';
    }
  }
  simulateBtn.addEventListener('click', () => ejecutarSimulacion());

  function fmt(n) { return Number(n).toFixed(1); }
  function getColor(prob) {
    if (prob >= 65) return 'var(--green)';
    if (prob >= 42) return 'var(--yellow)';
    return 'var(--red)';
  }
  function getDotClass(prob) {
    if (prob >= 65) return 'dot-green';
    if (prob >= 42) return 'dot-yellow';
    return 'dot-red';
  }
  function cuotaJusta(probPct) {
    if (!Number.isFinite(probPct) || probPct <= 0) return null;
    return 100 / probPct;
  }
  function infoCuotaHtml(prob, key) {
    const justa = cuotaJusta(prob);
    const cuotaCasa = ultimo?.liveOdds?.[key] ?? null;
    const merc = MERCADO_FILTRO[key] || 'default';
    let html = justa ? 'justa ' + justa.toFixed(2) + '' : '';
    if (cuotaCasa) {
      const v = valorPick(prob, cuotaCasa, merc);
      const badgeColor = v.pasa ? 'var(--green)' : 'var(--text-dim)';
      const badgeBg = v.pasa ? 'rgba(0,217,126,0.15)' : 'rgba(255,255,255,0.06)';
      const evTxt = v.pasa ? ' · EV ' + v.ev.toFixed(2) + ' ✅' : '';
      html += 'casa ' + cuotaCasa.toFixed(2) + evTxt + '';
    }
    return html;
  }
  function fila(label, prob, key) {
    const color = getColor(prob);
    const pct = Math.max(0, Math.min(100, prob));
    const check = key ? '' : '';
    const dotHtml = '';
    return '' + check +
      '' + dotHtml + label + infoCuotaHtml(prob, key) + '' + fmt(prob) + '%' +
      '';
  }
  function textoMinima(prob, mercado, key) {
    const min = cuotaMinima(prob, mercado);
    if (min == null) return '';
    const justa = cuotaJusta(prob);
    const justaTxt = justa ? justa.toFixed(2) : '—';
    const cuotaCasa = ultimo?.liveOdds?.[key] ?? null;
    let extra = '';
    if (cuotaCasa) {
      const v = valorPick(prob, cuotaCasa, mercado);
      if (v.pasa) {
        extra = ' · Casa ' + cuotaCasa.toFixed(2) + ' (EV ' + v.ev.toFixed(2) + ' · Kelly/4 ' + v.kelly + '%)';
      } else {
        extra = ' · Casa ' + cuotaCasa.toFixed(2) + ' (sin valor)';
      }
    }
    return 'justa ' + justaTxt + ' · mín. con valor ' + min.toFixed(2) + extra;
  }
  function renderPicksCard(data, ligaKey) {
    const picks = generarPicks(data, ligaKey);
    const config = getBettingConfig(ligaKey);
    const umbrales = textoUmbrales(ligaKey);
    if (data.sinRating && data.sinRating.length > 0) {
      return '' +
        '⚠️ Sin rating para: ' + data.sinRating.join(', ') + '' +
        'No se recomiendan picks: el modelo usaría "equipo promedio" para uno de los dos. Corré el backtest o cargá el historial para que se aprendan los ratings.';
    }
    if (config.status === 'red') {
      return '❌ NO APOSTAR EN ESTA LIGAEsta liga pierde contra cuota. Usala solo para análisis.' +
        (config.nota ? '' + config.nota + '' : '') + '';
    }
    if (picks.length === 0) {
      return '🎯 Mejores picks para este partido' +
        'Sin picks. Ningún mercado habilitado supera los umbrales.' +
        '' + umbrales + '';
    }
    const filas = picks.map(p => {
      return '' +
        '' +
        '' +
        '' +
        '' + p.label + '' + fmt(p.prob) + '%' +
        '' +
        '' + textoMinima(p.prob, p.mercado, p.key) + '' +
        '' +
        '';
    }).join('');
    return '🎯 Mejores picks (' + picks.length + ')' + filas +
      '' + umbrales +
      '"Cuota justa" = 100/prob. "Mín. con valor" = la cuota mínima para EV positivo.';
  }
  function renderMLCard(ml, blendWeight) {
    if (!ml || !ml.resultProbs) return '';
    const f = (x) => (typeof x === 'number' && Number.isFinite(x)) ? fmt(x) + '%' : '—';
    const row = (a, b) => '' + a + '' + b + '';
    const pct = Number.isFinite(blendWeight) ? Math.round(blendWeight * 100) : 0;
    const subt = pct > 0
      ? '(mezclado ' + pct + '% con el modelo propio)'
      : '(no se mezcló: sin confianza reportada)';
    return '🤖 ML de Bzzoiro ' + subt + '' +
      row('Local / Empate / Visitante', f(ml.resultProbs.local) + ' · ' + f(ml.resultProbs.empate) + ' · ' + f(ml.resultProbs.visitante)) +
      row('Over 2.5', f(ml.over25)) + row('BTTS Sí', f(ml.btts)) +
      (ml.confidence != null ? row('Confianza', fmt(ml.confidence * 100) + '%') : '') + '';
  }
  function render() {
    if (!ultimo) return;
    displayResults(ultimo.base, ultimo.ligaKey, ultimo.calibActiva);
  }
  function displayResults(data, ligaKey, calibActiva) {
    const tieneCuotas = Object.keys(ultimo.liveOdds || {}).length > 0;
    const avisoCalib = calibActiva === false
      ? '🔇 Calibración desactivada en ' + ligaKey + ' (walk-forward: empeora el 1X2). Usando valores base de leagues.js.'
      : '';
    const matchHeader = '' +
      '' + data.homeTeam + 'Local' +
      'VS' +
      '' + data.awayTeam + 'Visitante' +
      '';
    const saveCard = '📝 ¿Qué apostás?' +
      '' +
      (tieneCuotas
        ? '✅ Cuotas de Bzzoiro detectadas: al guardar se cargan automáticamente.'
        : 'Tildá los mercados. Si tildás varios, te preguntará si querés guardarlos como apuestas individuales o como una sola combinada.') +
      '' +
      '💾 Guardar seleccionados' +
      'Guardalo antes de que empiece el partido. Ver registro';
    const dc1X = +(data.resultProbs.local + data.resultProbs.empate).toFixed(1);
    const dcX2 = +(data.resultProbs.empate + data.resultProbs.visitante).toFixed(1);
    const under15 = data.under15 != null ? data.under15 : (data.over15 != null ? 100 - data.over15 : null);
    const under25 = data.under25 != null ? data.under25 : (data.over25 != null ? 100 - data.over25 : null);
    const under35 = data.under35 != null ? data.under35 : (data.over35 != null ? 100 - data.over35 : null);
    const bttsNo = data.bttsNo != null ? data.bttsNo : (data.btts != null ? 100 - data.btts : null);
    const golesCard = 'Goles Totales' +
      fila('Over 1.5', data.over15, 'over15') + fila('Over 2.5', data.over25, 'over25') + fila('Over 3.5', data.over35, 'over35') +
      (under15 != null ? fila('Under 1.5', under15, 'under15') : '') +
      (under25 != null ? fila('Under 2.5', under25, 'under25') : '') +
      (under35 != null ? fila('Under 3.5', under35, 'under35') : '') + '';
    const golesEquiposCard = 'Goles por Equipo' +
      fila(data.homeTeam + ' > 0.5', data.homeOver05, 'homeOver05') +
      fila(data.homeTeam + ' > 1.5', data.homeOver15, 'homeOver15') +
      fila(data.awayTeam + ' > 0.5', data.awayOver05, 'awayOver05') +
      fila(data.awayTeam + ' > 1.5', data.awayOver15, 'awayOver15') + '';
    const cornersCard = data.cornerProbs
      ? 'Córners Totales' + fila('Over 7.5', data.cornerProbs.over7, 'c_over75') + fila('Over 8.5', data.cornerProbs.over8, 'c_over85') + fila('Over 9.5', data.cornerProbs.over9, 'c_over95') + ''
      : '';
    const marketsGrid = '' + golesCard + golesEquiposCard + '';
    const cornersGrid = '' + cornersCard + '';
    predictionsContent.innerHTML =
      avisoCalib +
      matchHeader +
      renderPicksCard(data, ligaKey) +
      saveCard +
      'Resultado 1X2' +
      fila('Local', data.resultProbs.local, 'local') + fila('Empate', data.resultProbs.empate, 'empate') + fila('Visitante', data.resultProbs.visitante, 'visitante') + '' +
      'Doble oportunidad (menos varianza)' +
      fila('1X — Local o Empate', dc1X, 'dc1X') + fila('X2 — Empate o Visitante', dcX2, 'dcX2') + '' +
      marketsGrid +
      cornersGrid +
      'Ambos marcan (BTTS)' + fila('Sí', data.btts, 'bttsSi') + (bttsNo != null ? fila('No', bttsNo, 'bttsNo') : '') + '' +
      renderMLCard(ultimo.base.bzzoiroML, ultimo.base.mlBlendWeight);
    resultsDiv.style.display = 'block';
  }
  function guardarSeleccion() {
    const st = document.getElementById('guardar-status');
    if (!st || !ultimo) return;
    const elegidos = [...new Set([...document.querySelectorAll('.pick-check:checked')].map(c => c.dataset.key))];
    if (!elegidos.length) {
      st.textContent = '⚠️ Tildá al menos un mercado para guardar.';
      st.style.color = 'var(--yellow)';
      return;
    }
    let modo = 'simple';
    if (elegidos.length >= 2) {
      const respuesta = confirm(
        "Tenés " + elegidos.length + " picks tildados. ¿Cómo querés guardarlos?\n\n" +
        "Aceptar = COMBINADA (1 sola apuesta)\n" +
        "Cancelar = INDIVIDUALES (1 por pick)"
      );
      modo = respuesta ? 'combinada' : 'individual';
    }
    try {
      const cuotas = ultimo.liveOdds || {};
      if (modo === 'combinada' || elegidos.length === 1) {
        const cuotasTicket = { ...cuotas };
        if (modo === 'combinada' && elegidos.every(k => cuotas[k])) {
          cuotasTicket.combinada = +elegidos.reduce((acc, k) => acc * cuotas[k], 1).toFixed(2);
        }
        const r = agregarEntrada(entradaDesdeSimulacion(ultimo.base, ultimo.ligaKey, cuotasTicket, elegidos));
        st.textContent = (r.reemplazada ? '🔄 Actualizada (ya existía) ' : '✅ Guardada NUEVA ') +
          (modo === 'combinada' ? 'combinada ' : '') +
          '. Total: ' + r.total + (cuotasTicket[elegidos[0]] || cuotasTicket.combinada ? ' (con cuota en vivo).' : '. Cargá la cuota en el registro.');
      } else {
        let nuevas = 0;
        let actualizadas = 0;
        for (const p of elegidos) {
          const r = agregarEntrada(entradaDesdeSimulacion(ultimo.base, ultimo.ligaKey, cuotas, [p]));
          if (r.reemplazada) actualizadas++; else nuevas++;
        }
        st.textContent = `✅ Guardadas ${nuevas} nuevas y ${actualizadas} actualizadas (individuales)${Object.keys(cuotas).length ? ' con cuotas en vivo' : ''}. Revisá el registro.`;
      }
      st.style.color = 'var(--green)';
    } catch (e) {
      st.textContent = '❌ No se pudo guardar: ' + e.message;
      st.style.color = 'var(--red)';
    }
  }
  predictionsContent.addEventListener('click', (ev) => {
    const t = ev.target && ev.target.closest ? ev.target.closest('button') : null;
    if (t && t.id === 'guardar-picks') guardarSeleccion();
  });
  populateLeagues();
  restaurarEstado();
});
