// model.js
// v5.2: Fix llamada fetchMatchPrediction + guardas en blendConBzzoiro.

import {
  LIGAS, TEAM_STRENGTH_DB, HOME_ADVANTAGE, CORNER_HOME_BIAS, CORNER_HOME_BIAS_LEAGUE,
  DEFAULT_HOME_ADV, HA_MIN, HA_MAX,
  RATING_SHRINK, RATING_MIN, RATING_MAX,
  LIVE_PRIOR_GAMES, GOALS_AVG_PRIOR_MATCHES, ML_MAX_WEIGHT,
} from './leagues.js';
import * as stats from './stats.js';
import { fetchLeagueDynamicData, fetchMatchPrediction, buscarEquipoEn } from './api.js';

const CACHE_TTL_MS = 60 * 60 * 1000;
const FAIL_COOLDOWN_MS = 5 * 60 * 1000;
const dynamicCache = {};
const LAMBDA_MIN = 0.12, LAMBDA_MAX = 4.2;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

async function getDynamicData(leagueKey, leagueDisplayName) {
  const now = Date.now();
  const entry = dynamicCache[leagueKey];
  if (entry?.data && (now - entry.timestamp < CACHE_TTL_MS)) {
    return entry.data;
  }
  if (entry?.failedAt && (now - entry.failedAt < FAIL_COOLDOWN_MS)) {
    return entry.data || null;
  }
  try {
    const data = await fetchLeagueDynamicData(leagueKey, leagueDisplayName);
    dynamicCache[leagueKey] = { data, timestamp: now, failedAt: 0 };
    return data;
  } catch (e) {
    if (!entry?.failedAt || (now - entry.failedAt >= FAIL_COOLDOWN_MS)) {
      console.warn('Fallback a datos estáticos:', e.message);
    }
    dynamicCache[leagueKey] = { data: entry?.data || null, timestamp: entry?.timestamp || 0, failedAt: now };
    return entry?.data || null;
  }
}

const normCache = {};
function normalizarSubLiga(subKey) {
  if (normCache[subKey]) return normCache[subKey];
  const raw = TEAM_STRENGTH_DB[subKey] || {};
  const nombres = Object.keys(raw);
  const out = {};
  if (nombres.length > 0) {
    const mAtk = nombres.reduce((s, n) => s + raw[n].atk, 0) / nombres.length;
    const mDef = nombres.reduce((s, n) => s + raw[n].def, 0) / nombres.length;
    const ajustar = (r) => clamp(1 + RATING_SHRINK * (r - 1), RATING_MIN, RATING_MAX);
    for (const n of nombres) {
      out[n] = { atk: +ajustar(raw[n].atk / mAtk).toFixed(4), def: +ajustar(raw[n].def / mDef).toFixed(4) };
    }
  }
  normCache[subKey] = out;
  return out;
}

export function getTeamsForLeague(leagueKey) {
  const liga = LIGAS[leagueKey];
  if (liga?.compositeOf) {
    return liga.compositeOf.reduce((acc, subKey) => ({ ...acc, ...normalizarSubLiga(subKey) }), {});
  }
  return normalizarSubLiga(leagueKey);
}

export function getStaticRating(leagueKey, teamName) {
  const teams = getTeamsForLeague(leagueKey);
  return teams[teamName] || buscarEquipoEn(teams, teamName) || null;
}

function getTeamRating(leagueKey, teamName, { dynamicRatings = null, calRatings = null } = {}) {
  const estatico = getStaticRating(leagueKey, teamName);
  const cal = buscarEquipoEn(calRatings, teamName);
  const vivo = buscarEquipoEn(dynamicRatings, teamName);

  const fuente = cal || vivo;

  if (!estatico && !fuente) {
    return { atk: 1.0, def: 1.0, sinRating: true };
  }
  const prior = estatico || { atk: 1.0, def: 1.0 };
  if (!fuente) return { ...prior, sinRating: false };

  const played = fuente.played ?? fuente.partidos ?? 0;
  const w = played / (played + LIVE_PRIOR_GAMES);
  return {
    atk: clamp(w * fuente.atk + (1 - w) * prior.atk, RATING_MIN, RATING_MAX),
    def: clamp(w * fuente.def + (1 - w) * prior.def, RATING_MIN, RATING_MAX),
    sinRating: false,
  };
}

function resolverGoalsAvg(liga, dynamic, calibracion) {
  const prior = Number.isFinite(calibracion?.goalsAvg) ? calibracion.goalsAvg : liga.goalsAvg;
  if (!dynamic?.goalsAvg || !dynamic.totalPlayed) return prior;
  const partidosVivo = dynamic.totalPlayed / 2;
  return (partidosVivo * dynamic.goalsAvg + GOALS_AVG_PRIOR_MATCHES * prior) / (partidosVivo + GOALS_AVG_PRIOR_MATCHES);
}

export function calcLambdas(goalsAvg, hRating, aRating, homeAdv) {
  const avgPerTeam = goalsAvg / 2;
  const ha = clamp(homeAdv, HA_MIN, HA_MAX);
  const sq = Math.sqrt(ha);
  return {
    lambdaHome: clamp(avgPerTeam * hRating.atk * aRating.def * sq, LAMBDA_MIN, LAMBDA_MAX),
    lambdaAway: clamp(avgPerTeam * aRating.atk * hRating.def / sq, LAMBDA_MIN, LAMBDA_MAX),
  };
}

function normalizarML(ml) {
  const rp = ml.resultProbs || {};
  const toPct = (v) => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return null;
    return v <= 1.5 ? +(v * 100).toFixed(1) : +v.toFixed(1);
  };
  let conf = ml.confidence;
  if (typeof conf === 'number' && conf > 1) conf = conf / 100;
  return {
    resultProbs: {
      local: toPct(rp.local), empate: toPct(rp.empate), visitante: toPct(rp.visitante),
    },
    over15: toPct(ml.over15), over25: toPct(ml.over25), over35: toPct(ml.over35),
    btts: toPct(ml.btts),
    confidence: typeof conf === 'number' && Number.isFinite(conf) ? conf : null,
  };
}

export function blendConBzzoiro(ownResult, bzzoiroML) {
  if (!bzzoiroML) return { ...ownResult, soloModelo: null, mlBlendWeight: 0 };

  const conf = Number.isFinite(bzzoiroML.confidence) ? clamp(bzzoiroML.confidence, 0, 1) : 0.5;
  const w = conf * ML_MAX_WEIGHT;
  const mix = (own, ext) => +(own * (1 - w) + ext * w).toFixed(1);

  const soloModelo = {
    resultProbs: { ...ownResult.resultProbs },
    over15: ownResult.over15, over25: ownResult.over25, over35: ownResult.over35, btts: ownResult.btts,
  };

  const rp = bzzoiroML.resultProbs || {};
  let resultProbs = ownResult.resultProbs;
  if ([rp.local, rp.empate, rp.visitante].every(Number.isFinite)) {
    resultProbs = {
      local: mix(ownResult.resultProbs.local, rp.local),
      empate: mix(ownResult.resultProbs.empate, rp.empate),
      visitante: mix(ownResult.resultProbs.visitante, rp.visitante),
    };
  }
  const over15 = Number.isFinite(bzzoiroML.over15) ? mix(ownResult.over15, bzzoiroML.over15) : ownResult.over15;
  const over25 = Number.isFinite(bzzoiroML.over25) ? mix(ownResult.over25, bzzoiroML.over25) : ownResult.over25;
  const over35 = Number.isFinite(bzzoiroML.over35) ? mix(ownResult.over35, bzzoiroML.over35) : ownResult.over35;
  const btts = Number.isFinite(bzzoiroML.btts) ? mix(ownResult.btts, bzzoiroML.btts) : ownResult.btts;

  const comp = (v) => (Number.isFinite(v) ? +(100 - v).toFixed(1) : null);

  return {
    ...ownResult,
    resultProbs, over15, over25, over35, btts,
    under15: comp(over15),
    under25: comp(over25),
    under35: comp(over35),
    bttsNo: comp(btts),
    soloModelo,
    mlBlendWeight: +w.toFixed(3),
  };
}

export async function simulateMatch(leagueKey, homeTeam, awayTeam, {
  staticOnly = false, calibracion = null,
} = {}) {
  const liga = LIGAS[leagueKey];
  if (!liga) throw new Error('Liga no encontrada');

  const dynamic = staticOnly ? null : await getDynamicData(leagueKey, liga.name);
  const goalsAvg = resolverGoalsAvg(liga, dynamic, calibracion);
  const cornAvg = calibracion?.cornAvg ?? dynamic?.cornAvg ?? liga.cornAvg;

  const hRating = getTeamRating(leagueKey, homeTeam, {
    dynamicRatings: dynamic?.teamRatings,
    calRatings: calibracion?.ratings || null,
  });
  const aRating = getTeamRating(leagueKey, awayTeam, {
    dynamicRatings: dynamic?.teamRatings,
    calRatings: calibracion?.ratings || null,
  });

  const sinRating = [];
  if (hRating.sinRating) sinRating.push(homeTeam);
  if (aRating.sinRating) sinRating.push(awayTeam);

  const homeAdv = calibracion?.homeAdvantage ?? HOME_ADVANTAGE[leagueKey] ?? DEFAULT_HOME_ADV;
  const rho = calibracion?.rho;

  const { lambdaHome, lambdaAway } = calcLambdas(goalsAvg, hRating, aRating, homeAdv);
  const mk = stats.calcGoalMarkets(lambdaHome, lambdaAway, leagueKey, rho);

  let cornerProbs = null;
  if (cornAvg && cornAvg > 0) {
    const cornBias = CORNER_HOME_BIAS_LEAGUE[leagueKey] ?? CORNER_HOME_BIAS;

    const hCornerAtk = calibracion?.cornerRatings?.[homeTeam]?.atk ?? hRating.atk;
    const hCornerDef = calibracion?.cornerRatings?.[homeTeam]?.def ?? hRating.def;
    const aCornerAtk = calibracion?.cornerRatings?.[awayTeam]?.atk ?? aRating.atk;
    const aCornerDef = calibracion?.cornerRatings?.[awayTeam]?.def ?? aRating.def;

    const { home: lCornerHome, away: lCornerAway } = stats.splitCornerLambda(
      cornAvg, hCornerAtk, hCornerDef, aCornerAtk, aCornerDef, cornBias
    );
    const totalCorners = lCornerHome + lCornerAway;
    const r = calibracion?.cornR ?? liga.cornR ?? 20;
    const pc = (v) => stats.plattCalibrate(v, 'corners');
    cornerProbs = {
      over7: pc(stats.negBinOver(totalCorners, 7.5, r)),
      over8: pc(stats.negBinOver(totalCorners, 8.5, r)),
      over9: pc(stats.negBinOver(totalCorners, 9.5, r)),
      over10: pc(stats.negBinOver(totalCorners, 10.5, r)),
    };
  }

  const calLocal = stats.plattCalibrate(mk.resultProbs.home, 'resultado');
  const calEmpate = stats.plattCalibrate(mk.resultProbs.draw, 'resultado');
  const calVisitante = stats.plattCalibrate(mk.resultProbs.away, 'resultado');
  const sumaCal = calLocal + calEmpate + calVisitante;

  const ownResult = {
    liga: liga.name, homeTeam, awayTeam,
    sinRating,
    resultProbs: {
      local: +(calLocal * 100 / sumaCal).toFixed(1),
      empate: +(calEmpate * 100 / sumaCal).toFixed(1),
      visitante: +(calVisitante * 100 / sumaCal).toFixed(1),
    },
    over15: stats.plattCalibrate(mk.over15, 'goals15'),
    over25: stats.plattCalibrate(mk.over25, 'goals25'),
    over35: stats.plattCalibrate(mk.over35, 'goals35'),
    over45: stats.plattCalibrate(mk.over45, 'goals45'),
    under15: 100 - stats.plattCalibrate(mk.over15, 'goals15'),
    under25: 100 - stats.plattCalibrate(mk.over25, 'goals25'),
    under35: 100 - stats.plattCalibrate(mk.over35, 'goals35'),
    btts: stats.plattCalibrate(mk.btts, 'btts'),
    bttsNo: 100 - stats.plattCalibrate(mk.btts, 'btts'),

    homeOver05: stats.plattCalibrate(mk.homeOver05, 'goals15'),
    homeOver15: stats.plattCalibrate(mk.homeOver15, 'goals25'),
    awayOver05: stats.plattCalibrate(mk.awayOver05, 'goals15'),
    awayOver15: stats.plattCalibrate(mk.awayOver15, 'goals25'),

    cornerProbs,
    lambdas: { local: +lambdaHome.toFixed(3), visitante: +lambdaAway.toFixed(3) },
  };

  let bzzoiroML = null;
  if (!staticOnly && dynamic?.bzzoiroLeagueId) {
    try {
      const pred = await fetchMatchPrediction(leagueKey, liga.name, homeTeam, awayTeam);
      if (pred?.markets) {
        bzzoiroML = normalizarML({
          resultProbs: {
            local: pred.markets.match_result?.prob_home,
            empate: pred.markets.match_result?.prob_draw,
            visitante: pred.markets.match_result?.prob_away,
          },
          over15: pred.markets.over_under?.prob_over_15,
          over25: pred.markets.over_under?.prob_over_25,
          over35: pred.markets.over_under?.prob_over_35,
          btts: pred.markets.btts?.prob_yes,
          confidence: pred.model?.confidence ?? null,
        });
      }
    } catch {
      bzzoiroML = null;
    }
  }

  return {
    ...blendConBzzoiro(ownResult, bzzoiroML),
    bzzoiroML,
  };
}
