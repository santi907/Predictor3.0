// registro.js (v12.2 definitivo - suertudo_registro_v1)
import { findUpcomingEvent, fetchEventOdds } from './api.js';
import { LIGAS } from './leagues.js';

export const STORAGE_KEY = 'suertudo_registro_v1';

export const MERCADO_FILTRO = {
  local: '1X2',
  empate: '1X2',
  visitante: '1X2',
  dc1X: '1X',
  dcX2: 'X2',
  over15: 'Over 1.5',
  over25: 'Over 2.5',
  over35: 'Over 3.5',
  under15: 'Under 1.5',
  under25: 'Under 2.5',
  under35: 'Under 3.5',
  bttsSi: 'BTTS Sí',
  bttsNo: 'BTTS No',
  homeOver05: 'Over 0.5',
  homeOver15: 'Over 1.5',
  awayOver05: 'Over 0.5',
  awayOver15: 'Over 1.5',
  c_over75: 'Córners',
  c_over85: 'Córners',
  c_over95: 'Córners',
  combinada: 'default',
};

function safeParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function leerRegistro() {
  if (typeof localStorage === 'undefined') return [];
  const data = safeParse(localStorage.getItem(STORAGE_KEY), []);
  return Array.isArray(data) ? data : [];
}

export function guardarRegistro(entradas) {
  if (typeof localStorage === 'undefined') return [];
  const normalizadas = Array.isArray(entradas) ? entradas : [];
  localStorage.setItem(STORAGE_KEY, JSON.stringify(normalizadas));
  return normalizadas;
}

export function firmaEntrada(entrada) {
  if (!entrada || typeof entrada !== 'object') return '';
  const picks = Array.isArray(entrada.picks) ? [...entrada.picks].sort().join(',') : '';
  const fecha = String(entrada.fecha || entrada.createdAt || '').slice(0, 10);
  return [
    entrada.liga || '',
    entrada.local || '',
    entrada.visitante || '',
    picks,
    entrada.esCombinada ? 'combo' : 'single',
    fecha,
  ].join('|').toLowerCase();
}

export function agregarEntrada(entrada) {
  if (!entrada || typeof entrada !== 'object') return null;
  const lista = leerRegistro();
  const firmaNueva = firmaEntrada(entrada);

  const idx = lista.findIndex((item) => {
    if (entrada.id && item.id === entrada.id) return true;
    return firmaNueva && firmaEntrada(item) === firmaNueva;
  });

  if (idx >= 0) {
    lista[idx] = {
      ...lista[idx],
      ...entrada,
      cuotas: { ...(lista[idx].cuotas || {}), ...(entrada.cuotas || {}) },
    };
  } else {
    lista.unshift(entrada);
  }

  guardarRegistro(lista);
  return idx >= 0 ? lista[idx] : entrada;
}

export function actualizarEntrada(id, cambios) {
  const lista = leerRegistro();
  const idx = lista.findIndex((item) => item.id === id);
  if (idx < 0) return null;
  lista[idx] = { ...lista[idx], ...cambios };
  guardarRegistro(lista);
  return lista[idx];
}

export function eliminarEntrada(id) {
  const lista = leerRegistro().filter((item) => item.id !== id);
  guardarRegistro(lista);
  return lista;
}

export function limpiarRegistro() {
  return guardarRegistro([]);
}

export function entradaDesdeSimulacion(
  simData,
  leagueKey,
  cuotas = {},
  picks = [],
  { esCombinada = false, prePartido = true } = {}
) {
  const ahora = new Date().toISOString();
  const home = simData?.homeTeam || simData?.local || '';
  const away = simData?.awayTeam || simData?.visitante || '';
  const idBase = `${leagueKey || 'liga'}_${home}_${away}_${Date.now()}`
    .replace(/\s+/g, '_')
    .toLowerCase();

  return {
    id: idBase,
    createdAt: ahora,
    fecha: ahora.slice(0, 10),
    liga: leagueKey,
    ligaNombre: LIGAS?.[leagueKey]?.name || simData?.liga || leagueKey,
    local: home,
    visitante: away,
    picks: Array.isArray(picks) ? [...picks] : [],
    cuotas: cuotas && typeof cuotas === 'object' ? { ...cuotas } : {},
    cuotaCierre: null,
    clv: null,
    stakePct: null,
    esCombinada: Boolean(esCombinada),
    prePartido: Boolean(prePartido),
    eventId: null,
    resultadoReal: null,
    estado: 'pendiente',
    probs: {
      local: simData?.resultProbs?.local ?? null,
      empate: simData?.resultProbs?.empate ?? null,
      visitante: simData?.resultProbs?.visitante ?? null,
      over15: simData?.over15 ?? null,
      over25: simData?.over25 ?? null,
      over35: simData?.over35 ?? null,
      btts: simData?.btts ?? null,
    },
  };
}

export async function traerCierre(entrada) {
  if (!entrada || typeof entrada !== 'object') return null;
  const ligaKey = entrada.liga;
  const nombreLiga = LIGAS?.[ligaKey]?.name || entrada.ligaNombre || ligaKey;
  const ev = await findUpcomingEvent(ligaKey, nombreLiga, entrada.local, entrada.visitante);
  if (!ev?.id) return null;

  const odds = await fetchEventOdds(ev.id);
  if (!odds) return null;

  const lista = leerRegistro();
  const idx = lista.findIndex((item) => item.id === entrada.id || firmaEntrada(item) === firmaEntrada(entrada));
  if (idx >= 0) {
    lista[idx] = {
      ...lista[idx],
      eventId: ev.id,
      cuotaCierre: odds,
    };
    guardarRegistro(lista);
    return lista[idx];
  }
  return null;
}
