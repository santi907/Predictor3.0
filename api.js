// ============================================================
// api.js – llamadas a Bzzoiro vía proxy CORS o directa (v4.3)
// ============================================================
import { BZZOIRO_COUNTRY, TEAM_ALIASES } from './leagues.js';

const DIRECT_BASE_URL = 'https://bzzoiro.com';
const STORAGE_PROXY_KEY = 'bzzoiro_proxy_url';
const DEFAULT_TIMEOUT_MS = 12000;
const DEFAULT_RETRIES = 2;

const LEAGUE_FAIL_COOLDOWN_MS = 5 * 60 * 1000;
const STANDINGS_TTL_MS = 15 * 60 * 1000;
const STANDINGS_FAIL_COOLDOWN_MS = 5 * 60 * 1000;

function getToken() {
  if (typeof process !== 'undefined' && process.env?.BZZOIRO_TOKEN) return process.env.BZZOIRO_TOKEN;
  if (typeof window !== 'undefined' && window.localStorage) return localStorage.getItem('bzzoiro_token');
  return null;
}

function getBaseUrl() {
  if (typeof window !== 'undefined') {
    if (window.__BZZOIRO_PROXY_URL) return String(window.__BZZOIRO_PROXY_URL).replace(/\/+$/, '');
    if (window.localStorage) {
      const saved = localStorage.getItem(STORAGE_PROXY_KEY);
      if (saved && saved.trim()) return saved.trim().replace(/\/+$/, '');
    }
  }
  return DIRECT_BASE_URL;
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function fetchFromAPI(endpoint, {
  timeoutMs = DEFAULT_TIMEOUT_MS,
  retries = DEFAULT_RETRIES,
} = {}) {
  const token = getToken();
  const baseUrl = getBaseUrl();
  const usingProxy = baseUrl !== DIRECT_BASE_URL;

  if (!token && !usingProxy) {
    throw new Error('Token no configurado. Ingresa tu API key de Bzzoiro.');
  }

  let ultimoError = null;
  for (let intento = 0; intento <= retries; intento++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const headers = {};
      if (token) headers['Authorization'] = `Token ${token}`;

      const res = await fetch(`${baseUrl}${endpoint}`, {
        headers,
        signal: ctrl.signal,
      });
      clearTimeout(timer);
      if (res.ok) return await res.json();

      const errorText = await res.text();
      const err = new Error(`Error ${res.status}: ${errorText}`);
      err.status = res.status;
      if (res.status >= 400 && res.status < 500 && res.status !== 429) throw err;
      ultimoError = err;
    } catch (e) {
      clearTimeout(timer);
      if (e.status && e.status >= 400 && e.status < 500 && e.status !== 429) throw e;
      const isNetworkOrCors = e instanceof TypeError || e.name === 'AbortError';
      ultimoError = e.name === 'AbortError'
        ? new Error(`Timeout tras ${timeoutMs}ms en ${endpoint}`)
        : (isNetworkOrCors && !usingProxy
          ? new Error(`CORS/red bloqueada en ${baseUrl}. Configura bzzoiro_proxy_url.`)
          : e);
      // Sin proxy, reintentar un fetch bloqueado por CORS solo duplica el error en consola
      if (isNetworkOrCors && !usingProxy) throw ultimoError;
    }
    if (intento < retries) await sleep(400 * (2 ** intento));
  }
  throw ultimoError || new Error(`Fallo desconocido en ${endpoint}`);
}

function cleanName(name) {
  return String(name || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .trim().toLowerCase();
}
function tokens(name) { return cleanName(name).split(/\s+/).filter(Boolean); }
function todasLasPalabrasEstan(chicas, grandes) {
  const set = new Set(grandes);
  return chicas.length > 0 && chicas.every(t => set.has(t));
}

export function buscarEquipoEn(mapa, nombre) {
  if (!mapa || !nombre) return null;
  if (mapa[nombre]) return mapa[nombre];

  const alias = TEAM_ALIASES?.[nombre];
  if (alias && mapa[alias]) return mapa[alias];

  const limpio = cleanName(nombre);
  const nombres = Object.keys(mapa);

  const igual = nombres.find(n => cleanName(n) === limpio);
  if (igual) return mapa[igual];

  for (const [k, v] of Object.entries(TEAM_ALIASES || {})) {
    if (cleanName(k) === limpio && mapa[v]) return mapa[v];
  }

  const tk = tokens(nombre);
  const candidatos = nombres.filter(n => {
    const t = tokens(n);
    return todasLasPalabrasEstan(tk, t) || todasLasPalabrasEstan(t, tk);
  });
  if (candidatos.length === 1) return mapa[candidatos[0]];
  if (candidatos.length > 1) {
    candidatos.sort((a, b) => Math.abs(tokens(a).length - tk.length) - Math.abs(tokens(b).length - tk.length));
    const mejor = Math.abs(tokens(candidatos[0]).length - tk.length);
    const segundo = Math.abs(tokens(candidatos[1]).length - tk.length);
    if (mejor < segundo) return mapa[candidatos[0]];
  }
  return null;
}

export function resolverNombreEnLista(listaEquipos, nombreApi) {
  if (!Array.isArray(listaEquipos) || !nombreApi) return null;
  const mapa = Object.fromEntries(listaEquipos.map(n => [n, n]));
  return buscarEquipoEn(mapa, nombreApi);
}

const leagueIdCache = new Map();
const leagueIdInFlight = new Map();
const seasonIdCache = new Map();
const standingsCache = new Map();
const standingsInFlight = new Map();
const eventsCache = new Map();

export async function resolveLeagueId(leagueKey, leagueDisplayName) {
  const ahora = Date.now();
  const cached = leagueIdCache.get(leagueKey);
  if (cached) {
    if (cached.id !== undefined) return cached.id;
    if (cached.failedAt && (ahora - cached.failedAt) < LEAGUE_FAIL_COOLDOWN_MS) {
      throw new Error(cached.errorMsg || `Cooldown activo para liga ${leagueKey}`);
    }
  }
  if (leagueIdInFlight.has(leagueKey)) return leagueIdInFlight.get(leagueKey);

  const task = (async () => {
    const country = BZZOIRO_COUNTRY?.[leagueKey];
    if (!country) {
      leagueIdCache.set(leagueKey, { id: null, failedAt: 0 });
      return null;
    }

    const data = await fetchFromAPI(`/leagues/?country=${encodeURIComponent(country)}&limit=300`);
    const results = data.results || data || [];
    const target = cleanName(leagueDisplayName);
    const targetTokens = tokens(leagueDisplayName);
    const exacto = results.find(l => cleanName(l.name) === target);

    const PALABRA_CATEGORIA_INFERIOR = /^(\d+|ii|iii|iv|b|u1[6-9]|u2[0-3]|sub\d*|reserva|reservas|reserve|youth|juvenil|femenino|women|ladies)$/i;
    function tienePalabraDeCategoriaInferior(lTokens, tTokens) {
      const targetSet = new Set(tTokens);
      return lTokens.some(t => !targetSet.has(t) && PALABRA_CATEGORIA_INFERIOR.test(t));
    }

    let match = exacto;
    if (!match) {
      const candidatas = [];
      for (const l of results) {
        const lTokens = tokens(l.name);
        const esSubstring = cleanName(l.name).includes(target) || target.includes(cleanName(l.name));
        const esSubconjunto = todasLasPalabrasEstan(targetTokens, lTokens) || todasLasPalabrasEstan(lTokens, targetTokens);
        if (esSubstring || esSubconjunto) {
          const extra = Math.abs(lTokens.length - targetTokens.length);
          const categoriaInferior = tienePalabraDeCategoriaInferior(lTokens, targetTokens);
          candidatas.push({ liga: l, extra, categoriaInferior });
        }
      }
      if (candidatas.length) {
        candidatas.sort((a, b) => a.extra - b.extra || (a.categoriaInferior === b.categoriaInferior ? 0 : a.categoriaInferior ? 1 : -1));
        match = candidatas[0].liga;
      }
    }

    if (!match) {
      const candidatas = results.slice(0, 8).map(l => l.name).join(', ') || '(ninguna)';
      throw new Error(
        `"${leagueDisplayName}" no coincide con Bzzoiro para ${country}. Disponibles: ${candidatas}`
      );
    }
    leagueIdCache.set(leagueKey, { id: match.id, failedAt: 0 });
    return match.id;
  })();

  leagueIdInFlight.set(leagueKey, task);
  try {
    return await task;
  } catch (e) {
    leagueIdCache.set(leagueKey, { failedAt: Date.now(), errorMsg: e.message });
    throw e;
  } finally {
    leagueIdInFlight.delete(leagueKey);
  }
}

async function resolveCurrentSeason(bzzoiroLeagueId) {
  if (seasonIdCache.has(bzzoiroLeagueId)) return seasonIdCache.get(bzzoiroLeagueId);
  try {
    const season = await fetchFromAPI(`/leagues/${bzzoiroLeagueId}/season/`);
    seasonIdCache.set(bzzoiroLeagueId, season.id);
    return season.id;
  } catch (e) {
    if (e.status === 404) { seasonIdCache.set(bzzoiroLeagueId, null); return null; }
    return null;
  }
}

function extractRows(standingsResponse) {
  const table = standingsResponse.standings?.[0];
  if (!table) return [];
  if (Array.isArray(table.rows)) return table.rows;
  if (Array.isArray(table.groups)) return table.groups.flatMap(g => g.rows || []);
  return [];
}

export async function fetchLeagueDynamicData(leagueKey, leagueDisplayName) {
  const ahora = Date.now();
  const cached = standingsCache.get(leagueKey);
  if (cached?.data && cached.expiresAt > ahora) return cached.data;
  if (cached?.failedAt && (ahora - cached.failedAt) < STANDINGS_FAIL_COOLDOWN_MS) {
    throw new Error(cached.errorMsg || `Standings en cooldown para ${leagueKey}`);
  }
  if (standingsInFlight.has(leagueKey)) return standingsInFlight.get(leagueKey);

  const task = (async () => {
    const bzzoiroLeagueId = await resolveLeagueId(leagueKey, leagueDisplayName);
    if (!bzzoiroLeagueId) throw new Error('Liga no resoluble en Bzzoiro');

    const seasonId = await resolveCurrentSeason(bzzoiroLeagueId);
    const query = seasonId ? `?season_id=${seasonId}` : '';

    const data = await fetchFromAPI(`/leagues/${bzzoiroLeagueId}/standings/${query}`);
    const rows = extractRows(data);
    if (rows.length === 0) throw new Error('No se pudieron obtener standings');

    let totalGF = 0;
    let totalPlayed = 0;
    const teamStats = {};

    for (const row of rows) {
      const name = row.team?.name ?? row.team_name;
      const played = row.played || 0;
      const gf = row.goals_for || 0;
      const ga = row.goals_against || 0;
      teamStats[name] = { played, gf, ga };
      totalGF += gf;
      totalPlayed += played;
    }

    const goalsAvg = totalPlayed > 0 ? (totalGF / totalPlayed) * 2 : null;
    if (!goalsAvg) throw new Error('Datos insuficientes (0 partidos jugados)');

    const teamRatings = {};
    for (const [name, s] of Object.entries(teamStats)) {
      if (s.played < 2) continue;
      const gfPerMatch = s.gf / s.played;
      const gaPerMatch = s.ga / s.played;
      teamRatings[name] = {
        atk: +(gfPerMatch / (goalsAvg / 2)).toFixed(3),
        def: +(gaPerMatch / (goalsAvg / 2)).toFixed(3),
        played: s.played
      };
    }
    const out = { goalsAvg, totalPlayed, cornAvg: null, teamRatings, bzzoiroLeagueId };
    standingsCache.set(leagueKey, { data: out, expiresAt: Date.now() + STANDINGS_TTL_MS, failedAt: 0 });
    return out;
  })();

  standingsInFlight.set(leagueKey, task);
  try {
    return await task;
  } catch (e) {
    standingsCache.set(leagueKey, {
      data: cached?.data ?? null,
      expiresAt: 0,
      failedAt: Date.now(),
      errorMsg: e.message,
    });
    throw e;
  } finally {
    standingsInFlight.delete(leagueKey);
  }
}

export async function fetchUpcomingLeagueEvents(leagueKey, leagueDisplayName, dias = 14) {
  const cacheKey = `${leagueKey}_${dias}`;
  const cached = eventsCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.events;

  const bzzoiroLeagueId = await resolveLeagueId(leagueKey, leagueDisplayName);
  if (!bzzoiroLeagueId) return [];

  const hoy = new Date();
  const hasta = new Date(hoy.getTime() + dias * 24 * 60 * 60 * 1000);
  const fmt = d => d.toISOString().slice(0, 10);

  const data = await fetchFromAPI(
    `/events/?league_id=${bzzoiroLeagueId}&date_from=${fmt(hoy)}&date_to=${fmt(hasta)}&limit=100`
  );
  const results = data.results || data || [];
  const events = results
    .filter(ev => {
      const st = String(ev.status || '').toLowerCase();
      return !st || st === 'scheduled' || st === 'notstarted' || st === 'ns';
    })
    .map(ev => ({
      id: ev.id,
      date: ev.event_date || ev.date || '',
      home_team: ev.home_team || ev.event?.home_team || '',
      away_team: ev.away_team || ev.event?.away_team || '',
    }))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  eventsCache.set(cacheKey, { events, expiresAt: Date.now() + 10 * 60 * 1000 });
  return events;
}

export async function findUpcomingEvent(leagueKey, leagueDisplayName, homeName, awayName) {
  const events = await fetchUpcomingLeagueEvents(leagueKey, leagueDisplayName, 14);
  const hClean = cleanName(homeName);
  const aClean = cleanName(awayName);

  return events.find(ev => {
    const eh = cleanName(ev.home_team);
    const ea = cleanName(ev.away_team);
    return (eh === hClean || eh.includes(hClean) || hClean.includes(eh)) &&
           (ea === aClean || ea.includes(aClean) || aClean.includes(ea));
  }) || null;
}

export async function fetchEventOdds(eventId) {
  if (!eventId) return null;
  try {
    const data = await fetchFromAPI(`/events/${eventId}/odds/`);
    return normalizarOddsBzzoiro(data);
  } catch (e) {
    console.warn(`No se pudieron cargar cuotas para evento ${eventId}:`, e.message);
    return null;
  }
}

export function normalizarOddsBzzoiro(raw) {
  const odds = {
    home: null, draw: null, away: null,
    over15: null, under15: null,
    over25: null, under25: null,
    over35: null, under35: null,
    bttsYes: null, bttsNo: null,
    homeOver05: null, homeOver15: null,
    awayOver05: null, awayOver15: null,
  };
  if (!raw) return odds;

  const lista = Array.isArray(raw) ? raw : (raw.results || raw.odds || [raw]);
  const num = v => {
    const n = Number(v);
    return Number.isFinite(n) && n > 1.01 ? n : null;
  };

  for (const item of lista) {
    odds.home = odds.home ?? num(item.odds_home ?? item.home);
    odds.draw = odds.draw ?? num(item.odds_draw ?? item.draw);
    odds.away = odds.away ?? num(item.odds_away ?? item.away);
    odds.over15 = odds.over15 ?? num(item.odds_over_15 ?? item.over_15);
    odds.under15 = odds.under15 ?? num(item.odds_under_15 ?? item.under_15);
    odds.over25 = odds.over25 ?? num(item.odds_over_25 ?? item.over_25);
    odds.under25 = odds.under25 ?? num(item.odds_under_25 ?? item.under_25);
    odds.over35 = odds.over35 ?? num(item.odds_over_35 ?? item.over_35);
    odds.under35 = odds.under35 ?? num(item.odds_under_35 ?? item.under_35);
    odds.bttsYes = odds.bttsYes ?? num(item.odds_btts_yes ?? item.btts_yes);
    odds.bttsNo = odds.bttsNo ?? num(item.odds_btts_no ?? item.btts_no);
    odds.homeOver05 = odds.homeOver05 ?? num(item.odds_home_over_05 ?? item.home_over_05);
    odds.homeOver15 = odds.homeOver15 ?? num(item.odds_home_over_15 ?? item.home_over_15);
    odds.awayOver05 = odds.awayOver05 ?? num(item.odds_away_over_05 ?? item.away_over_05);
    odds.awayOver15 = odds.awayOver15 ?? num(item.odds_away_over_15 ?? item.away_over_15);
  }
  return odds;
}

export async function fetchMatchPrediction(eventOrLeagueKey, leagueDisplayName, homeName, awayName) {
  let eventId = eventOrLeagueKey;
  if (typeof eventOrLeagueKey === 'string' && homeName && awayName) {
    const ev = await findUpcomingEvent(eventOrLeagueKey, leagueDisplayName, homeName, awayName);
    eventId = ev?.id ?? null;
  }
  if (!eventId) return null;

  try {
    return await fetchFromAPI(`/events/${eventId}/prediction/`);
  } catch {
    return null;
  }
}
