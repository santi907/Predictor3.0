// app-integracion.js (v4.4 - Conectado 100% con registro.js v12.2 / suertudo_registro_v1)
import {
  fetchUpcomingLeagueEvents,
  findUpcomingEvent,
  fetchEventOdds,
  resolverNombreEnLista,
} from './api.js';
import { generarPicks, stakeSugerido } from './picks.js';
import {
  leerRegistro,
  guardarRegistro,
  entradaDesdeSimulacion,
  agregarEntrada,
} from './registro.js';

export function agregarEntrada(entrada) {
  if (!entrada || typeof entrada !== 'object') return null;
  const lista = leerRegistro();
  const idx = lista.findIndex((item) => item.id && item.id === entrada.id);
  if (idx >= 0) {
    lista[idx] = { ...lista[idx], ...entrada };
  } else {
    lista.unshift(entrada);
  }
  guardarRegistro(lista);
  return entrada;
}


const STORAGE_PARAMS_KEY = 'pizarra_params_override';
const STORAGE_TOKEN_KEY = 'bzzoiro_token';
let carteleraSeq = 0;

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeParseJson(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export async function cargarCarteleraLiga({
  leagueKey,
  leagueName,
  equipos,
  selectEl,
  homeSelect,
  awaySelect,
  onSimular,
}) {
  if (!selectEl) return;
  const seq = ++carteleraSeq;
  selectEl.innerHTML = '<option value="">Cargando próximos partidos...</option>';

  try {
    const eventos = await fetchUpcomingLeagueEvents(leagueKey, leagueName, 14);
    if (seq !== carteleraSeq) return;

    if (!eventos.length) {
      selectEl.innerHTML = '<option value="">Sin partidos próximos (14 días)</option>';
      return;
    }

    selectEl.innerHTML = '<option value="">Cartelera rápida: elige un partido...</option>';
    for (const ev of eventos) {
      const home = resolverNombreEnLista(equipos, ev.home_team) || ev.home_team;
      const away = resolverNombreEnLista(equipos, ev.away_team) || ev.away_team;
      const fecha = ev.date ? ev.date.slice(0, 10) : '';
      const opt = document.createElement('option');
      opt.value = JSON.stringify({ id: ev.id, home, away, date: ev.date });
      opt.textContent = `${fecha} · ${home} vs ${away}`;
      selectEl.appendChild(opt);
    }

    selectEl.onchange = async () => {
      if (!selectEl.value) return;
      const partido = safeParseJson(selectEl.value, null);
      if (!partido) return;

      if (homeSelect && [...homeSelect.options].some((o) => o.value === partido.home)) {
        homeSelect.value = partido.home;
      }
      if (awaySelect && [...awaySelect.options].some((o) => o.value === partido.away)) {
        awaySelect.value = partido.away;
      }
      if (typeof onSimular === 'function') {
        await onSimular(partido);
      }
    };
  } catch (err) {
    if (seq !== carteleraSeq) return;
    selectEl.innerHTML = `<option value="">Error de cartelera: ${escapeHtml(err.message)}</option>`;
  }
}

export async function simularYEvaluarPartido({
  leagueKey,
  leagueName,
  simData,
  containerEl,
  eventId = null,
  ignorarConfig = false,
}) {
  let odds = null;
  let resolvedEventId = eventId;
  let oddsWarning = null;

  try {
    if (!resolvedEventId) {
      const ev = await findUpcomingEvent(leagueKey, leagueName, simData.homeTeam, simData.awayTeam);
      resolvedEventId = ev?.id ?? null;
    }
    if (resolvedEventId) {
      odds = await fetchEventOdds(resolvedEventId);
    }
  } catch (err) {
    odds = null;
    oddsWarning = err?.message || 'Sin cuotas en vivo';
  }

  const picks = generarPicks(simData, leagueKey, { ignorarConfig, odds });
  renderizarPicksEV(containerEl, picks, {
    leagueKey,
    simData,
    eventId: resolvedEventId,
    oddsWarning,
  });

  return { eventId: resolvedEventId, odds, picks, oddsWarning };
}

function renderizarPicksEV(containerEl, picks, meta) {
  if (!containerEl) return;

  if (!picks.length) {
    containerEl.innerHTML = '<p class="muted">Sin picks que superen los umbrales de esta liga.</p>';
    containerEl.dataset.picksJson = '';
    return;
  }

  const aviso = meta.oddsWarning
    ? `<div style="font-size:0.78rem;opacity:0.8;margin-bottom:6px;">⚠️ ${escapeHtml(meta.oddsWarning)}</div>`
    : '';

  containerEl.innerHTML =
    aviso +
    picks
      .map((p, idx) => {
        const badgeClass = p.pasa ? 'pick-card pick-ev-ok' : 'pick-card';
        const cuotaTxt = p.cuota != null ? `@${Number(p.cuota).toFixed(2)}` : 'Sin cuota';
        const evTxt = p.ev != null ? `EV ${Number(p.ev).toFixed(3)} (min ${p.filtro})` : 'EV N/D';
        const kellyTxt = p.kelly != null ? `Kelly/4: ${p.kelly}%` : '';

        return `
          <label class="${badgeClass}" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;border:1px solid ${p.pasa ? '#16a34a' : '#334155'};background:${p.pasa ? 'rgba(22,163,74,0.12)' : 'transparent'};margin-bottom:8px;">
            <input type="checkbox" class="pick-check" data-idx="${idx}" ${p.pasa ? 'checked' : ''} />
            <div style="flex:1;">
              <strong>${escapeHtml(p.label)}</strong>
              <div style="font-size:0.85rem;opacity:0.9;">
                Prob: ${escapeHtml(p.prob)}% · ${cuotaTxt} · ${evTxt} ${kellyTxt ? `· <b>${escapeHtml(kellyTxt)}</b>` : ''}
              </div>
            </div>
          </label>
        `;
      })
      .join('');

  containerEl.dataset.picksJson = JSON.stringify({ meta, picks });
}

/**
 * Guarda en suertudo_registro_v1 usando la estructura exacta de registro.js v12.2
 */
export function guardarPicksConCuotas(containerEl) {
  if (!containerEl?.dataset.picksJson) return [];
  const payload = safeParseJson(containerEl.dataset.picksJson, null);
  if (!payload?.meta?.simData || !Array.isArray(payload.picks)) return [];

  const { meta, picks } = payload;
  const checkedIndices = new Set(
    [...containerEl.querySelectorAll('.pick-check:checked')].map((el) => Number(el.dataset.idx))
  );

  const seleccionados = picks.filter((_, idx) => checkedIndices.has(idx));
  if (!seleccionados.length) return [];

  const baseStake = stakeSugerido(meta.leagueKey);
  const guardados = [];

  for (const p of seleccionados) {
    const cuotas = {};
    if (Number.isFinite(p.cuota) && p.cuota > 1) {
      cuotas[p.key] = +Number(p.cuota).toFixed(2);
    }

    const entrada = entradaDesdeSimulacion(
      meta.simData,
      meta.leagueKey,
      cuotas,
      [p.key],
      { esCombinada: false, prePartido: true }
    );
    entrada.eventId = meta.eventId ?? null;
    entrada.stakePct = Number.isFinite(p.kelly) && p.kelly > 0 ? p.kelly : baseStake;

    agregarEntrada(entrada);
    guardados.push(entrada);
  }

  return guardados;
}

export function exportarBackupUnificado(filename = 'suertudo-backup.json', { incluirToken = false } = {}) {
  const payload = {
    version: '4.4',
    exportedAt: new Date().toISOString(),
    entradas: leerRegistro(),
    paramsOverride: safeParseJson(localStorage.getItem(STORAGE_PARAMS_KEY), null),
  };
  if (incluirToken) {
    const token = localStorage.getItem(STORAGE_TOKEN_KEY);
    if (token) payload.bzzoiroToken = token;
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function importarBackupUnificado(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (!data || typeof data !== 'object') {
    throw new Error('Formato de backup inválido.');
  }
  const lista = Array.isArray(data.entradas) ? data.entradas : data.registro;
  if (Array.isArray(lista)) {
    guardarRegistro(lista);
  }
  if (data.paramsOverride && typeof data.paramsOverride === 'object') {
    localStorage.setItem(STORAGE_PARAMS_KEY, JSON.stringify(data.paramsOverride));
  }
  if (typeof data.bzzoiroToken === 'string' && data.bzzoiroToken.trim()) {
    localStorage.setItem(STORAGE_TOKEN_KEY, data.bzzoiroToken.trim());
  }
  return data;
}
