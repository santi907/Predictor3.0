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
