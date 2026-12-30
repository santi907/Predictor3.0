// app-integracion.js (Paso 5 - Cartelera en 1 toque, EV en vivo, Guardado y Backup)
import {
  fetchUpcomingLeagueEvents,
  findUpcomingEvent,
  fetchEventOdds,
  resolverNombreEnLista,
} from './api.js';
import { generarPicks, ODDS_CAMPO, stakeSugerido } from './picks.js';

const STORAGE_REGISTRO_KEY = 'pizarra_registro_v1';

/**
 * Carga en un <select> los próximos partidos de la liga seleccionada.
 * @param {object} ctx - { leagueKey, leagueName, equipos, selectEl, homeSelect, awaySelect, onSimular }
 */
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
  selectEl.innerHTML = '<option value="">Cargando próximos partidos...</option>';

  try {
    const eventos = await fetchUpcomingLeagueEvents(leagueKey, leagueName, 14);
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
      const partido = JSON.parse(selectEl.value);
      if (homeSelect) homeSelect.value = partido.home;
      if (awaySelect) awaySelect.value = partido.away;
      if (typeof onSimular === 'function') {
        await onSimular(partido);
      }
    };
  } catch (err) {
    selectEl.innerHTML = `<option value="">Error de cartelera: ${err.message}</option>`;
  }
}

/**
 * Obtiene cuotas de Bzzoiro (si existe el evento), genera picks con EV/Kelly/4
 * y renderiza tarjetas listas para seleccionar y guardar.
 */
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

  try {
    if (!resolvedEventId) {
      const ev = await findUpcomingEvent(leagueKey, leagueName, simData.homeTeam, simData.awayTeam);
      resolvedEventId = ev?.id ?? null;
    }
    if (resolvedEventId) {
      odds = await fetchEventOdds(resolvedEventId);
    }
  } catch {
    odds = null;
  }

  const picks = generarPicks(simData, leagueKey, { ignorarConfig, odds });
  renderizarPicksEV(containerEl, picks, {
    leagueKey,
    homeTeam: simData.homeTeam,
    awayTeam: simData.awayTeam,
    eventId: resolvedEventId,
  });

  return { eventId: resolvedEventId, odds, picks };
}

function renderizarPicksEV(containerEl, picks, meta) {
  if (!containerEl) return;

  if (!picks.length) {
    containerEl.innerHTML = '<p class="muted">Sin picks que superen los umbrales de esta liga.</p>';
    return;
  }

  containerEl.innerHTML = picks
    .map((p, idx) => {
      const badgeClass = p.pasa ? 'pick-card pick-ev-ok' : 'pick-card';
      const cuotaTxt = p.cuota != null ? `@${p.cuota.toFixed(2)}` : 'Sin cuota';
      const evTxt = p.ev != null ? `EV ${p.ev.toFixed(3)} (min ${p.filtro})` : 'EV N/D';
      const kellyTxt = p.kelly != null ? `Kelly/4: ${p.kelly}%` : '';

      return `
        <label class="${badgeClass}" style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;border:1px solid ${p.pasa ? '#16a34a' : '#334155'};background:${p.pasa ? 'rgba(22,163,74,0.12)' : 'transparent'};margin-bottom:8px;">
          <input type="checkbox" class="pick-check" data-idx="${idx}" ${p.pasa ? 'checked' : ''} />
          <div style="flex:1;">
            <strong>${p.label}</strong>
            <div style="font-size:0.85rem;opacity:0.9;">
              Prob: ${p.prob}% · ${cuotaTxt} · ${evTxt} ${kellyTxt ? `· <b>${kellyTxt}</b>` : ''}
            </div>
          </div>
        </label>
      `;
    })
    .join('');

  containerEl.dataset.picksJson = JSON.stringify({ meta, picks });
}

/**
 * Guarda en localStorage los picks marcados, ya incluyendo su cuota real y stake sugerido.
 */
export function guardarPicksConCuotas(containerEl) {
  if (!containerEl?.dataset.picksJson) return [];
  const { meta, picks } = JSON.parse(containerEl.dataset.picksJson);
  const checkedIndices = new Set(
    [...containerEl.querySelectorAll('.pick-check:checked')].map((el) => Number(el.dataset.idx))
  );

  const actuales = JSON.parse(localStorage.getItem(STORAGE_REGISTRO_KEY) || '[]');
  const baseStake = stakeSugerido(meta.leagueKey);
  const ahora = new Date().toISOString();

  const nuevos = picks
    .filter((_, idx) => checkedIndices.has(idx))
    .map((p) => {
      const campoOdds = ODDS_CAMPO[p.key] || 'odds_custom';
      return {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        createdAt: ahora,
        eventId: meta.eventId ?? null,
        liga: meta.leagueKey,
        local: meta.homeTeam,
        visitante: meta.awayTeam,
        pickKey: p.key,
        mercado: p.mercado,
        label: p.label,
        prob: p.prob,
        cuota: p.cuota ?? null,
        [campoOdds]: p.cuota ?? null,
        ev: p.ev ?? null,
        stakePct: p.kelly ?? baseStake,
        estado: 'pendiente',
      };
    });

  localStorage.setItem(STORAGE_REGISTRO_KEY, JSON.stringify([...nuevos, ...actuales]));
  return nuevos;
}

/**
 * Exporta un JSON unificado para mover registro y token entre Windows y celular.
 */
export function exportarBackupUnificado(filename = 'pizarra-backup.json') {
  const payload = {
    version: '4.1',
    exportedAt: new Date().toISOString(),
    registro: JSON.parse(localStorage.getItem(STORAGE_REGISTRO_KEY) || '[]'),
    paramsOverride: JSON.parse(localStorage.getItem('pizarra_params_override') || 'null'),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Restaura un backup JSON previamente exportado.
 */
export async function importarBackupUnificado(file) {
  const text = await file.text();
  const data = JSON.parse(text);
  if (Array.isArray(data.registro)) {
    localStorage.setItem(STORAGE_REGISTRO_KEY, JSON.stringify(data.registro));
  }
  if (data.paramsOverride && typeof data.paramsOverride === 'object') {
    localStorage.setItem('pizarra_params_override', JSON.stringify(data.paramsOverride));
  }
  return data;
}
