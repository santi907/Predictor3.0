// ============================================================================
// CONFIGURACIÓN / DATOS DE LIGAS
// v13: Completados los 18 equipos reales de la 2. Bundesliga (BL2).
// v14: Limpieza de CORNER_HOME_BIAS_LEAGUE (tenía una liga que ya no existe).
// v15: Corregidos EDV (Eerste Divisie) y BL2DE (2. Bundesliga) a plantillas 2026-27.
// ============================================================================

export const LIGAS = {
 // === VERDES ===
  "MLS": { "name": "🇺🇸 MLS (EEUU)", "goalsAvg": 3.00, "cornAvg": 9.9, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "green", "mercados": ["1X2", "BTTS"], "nota": "Local +1.7% vs cuota. Stake 1%." } },
  "CPA": { "name": "🇨🇴 Categoría Primera A (colombia)", "goalsAvg": 2.35, "cornAvg": 9.5, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "green", "mercados": ["1X2", "Over 1.5", "Over 2.5", "Over 3.5", "BTTS"], "nota": "Visitante +5.9% vs cuota. 4 mercados con edge. Stake 1%." } },
  "MXL": { "name": "🇲🇽 Liga MX (MEXICO)", "goalsAvg": 2.70, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "green", "mercados": ["1X2", "Over 1.5"], "nota": "Over 1.5 +2.5%, Visitante +2.4% (muestra chica). Stake 0.5%." } },
  "FL1": { "name": "🇫🇷 Ligue 1", "goalsAvg": 2.70, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "green", "mercados": ["Over 1.5", "Over 3.5"], "nota": "Over 1.5 +3.7% vs cuota (10 picks). Stake 2%." } },
  "BSA": { "name": "🇧🇷 Brasileirão A (BRAZIL)", "goalsAvg": 2.45, "cornAvg": 10.3, "cornR": 19, "markets": { "goles": false, "btts": false, "corn": true }, "betting": { "status": "green", "mercados": ["Over 1.5", "Over 3.5"], "nota": "Over 1.5 +1.1% (17 picks), Over 3.5 +2.6%. Stake 1%." } },
  "PPT": { "name": "🇵🇹 Liga Portugal (PORTUGAL)", "goalsAvg": 2.60, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": false, "btts": true, "corn": false }, "betting": { "status": "yellow", "mercados": ["Over 2.5", "BTTS"], "nota": "⚠️ err 11.7%. Solo Over 2.5 y BTTS." } },
  // === AMARILLAS ===
  "SUI1": { "name": "🇨🇭 Super League (Suiza)", "goalsAvg": 3.34, "cornAvg": 10.0, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "yellow", "mercados": ["Over 1.5"], "nota": "⚠️ modelo pierde a la cuota en todos los mercados (-6% a -20%). No apostar." } },

  "BSB": { "name": "🇧🇷 Brasileirão B", "goalsAvg": 2.30, "cornAvg": 9.2, "cornR": 16, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "yellow", "mercados": ["1X2"], "nota": "⚠️ 1X2 +10% ROI en 38 picks, sin confirmar." } },
  "JPL": { "name": "🇧🇪 Jupiler Pro League (Bélgica)", "goalsAvg": 2.90, "cornAvg": 9.8, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "yellow", "mercados": ["Over 2.5"], "nota": "⚠️ err 9.6%, mercados con cuota negativos." } },
  "ELITE": { "name": "🇳🇴 Eliteserien (Noruega)", "goalsAvg": 2.94, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "yellow", "mercados": ["1X2"], "nota": "⚠️ sin calibrar." } },
  "ALLSV": { "name": "🇸🇪 Allsvenskan (Suecia)", "goalsAvg": 2.83, "cornAvg": 9.4, "cornR": 16, "markets": { "goles": false, "btts": true, "corn": false }, "betting": { "status": "yellow", "mercados": ["1X2"], "nota": "⚠️ sin calibrar." } },
  "DED": { "name": "🇳🇱 Eredivisie (Países bajos)", "goalsAvg": 3.10, "cornAvg": 10.1, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "yellow", "mercados": ["BTTS"], "nota": "⚠️ sin calibrar." } },

  // === ROJAS ===
  "PL": { "name": "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Premier League (INGLATERRA)", "goalsAvg": 2.85, "cornAvg": 10.5, "cornR": 20, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "BL1": { "name": "🇩🇪 Bundesliga (ALEMANIA)", "goalsAvg": 3.00, "cornAvg": 10.0, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "SA": { "name": "🇮🇹 Serie A (ITALIA)", "goalsAvg": 2.65, "cornAvg": 10.2, "cornR": 19, "markets": { "goles": false, "btts": false, "corn": true }, "betting": { "status": "red" } },
  "PD": { "name": "🇪🇸 La Liga (ESPAÑA)", "goalsAvg": 2.55, "cornAvg": 9.5, "cornR": 17, "markets": { "goles": false, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "ELC": { "name": "🏴󠁧󠁢󠁥󠁮󠁧󠁿 Championship (INGLATERRA)", "goalsAvg": 2.65, "cornAvg": 10.5, "cornR": 20, "markets": { "goles": false, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "LIB": { "name": "🏆 Libertadores", "goalsAvg": 2.50, "cornAvg": 9.7, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "EKS": { "name": "🇵🇱 Ekstraklasa (Polonia)", "goalsAvg": 2.55, "cornAvg": 9.5, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "SPL": { "name": "🇸🇦 Saudi Pro League (ARABIA)", "goalsAvg": 2.90, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "SPFL": { "name": "🏴󠁧󠁢󠁳󠁣󠁴󠁿 Scottish Premiership(ESCOCIA))", "goalsAvg": 2.75, "cornAvg": 10.2, "cornR": 19, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "COPPAITALIA": { "name": "🏆 Coppa Italia", "goalsAvg": 2.50, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "UCL": { "name": "⭐ Champions League (EUROPA)", "goalsAvg": 2.75, "cornAvg": 10.0, "cornR": 18, "markets": { "goles": false, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "UEL": { "name": "🟠 Europa League", "goalsAvg": 2.65, "cornAvg": 9.7, "cornR": 17, "markets": { "goles": false, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "SD2": { "name": "🇪🇸 Segunda División (ESPAÑA)", "goalsAvg": 2.45, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "CDR": { "name": "🇪🇸 Copa del Rey", "goalsAvg": 2.75, "cornAvg": 9.2, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "NPLQLD": { "name": "🇦🇺 NPL Queensland (Australia)", "goalsAvg": 2.95, "cornAvg": 9.3, "cornR": 16, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "ABL": { "name": "🇦🇹 Austrian Bundesliga (Austria)", "goalsAvg": 2.85, "cornAvg": 9.8, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },
  "ARG": { "name": "🇦🇷 Liga Profesional de Fútbol (ARGENTINA)", "goalsAvg": 2.15, "cornAvg": 9.1, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": true }, "betting": { "status": "red" } },

  // === NUEVAS (sin backtest/walk-forward todavía — status red hasta probarlas) ===
  "TSL": { "name": "🇹🇷 Trendyol Super Lig (TURQUIA)", "goalsAvg": 2.90, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "T1L": { "name": "🇹🇷 Trendyol 1. Lig (TURQUIA)", "goalsAvg": 2.75, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "J1L": { "name": "🇯🇵 J1 League (Japón)", "goalsAvg": 2.60, "cornAvg": 9.3, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "ALM": { "name": "🇦🇺 A-League Men (Australia)", "goalsAvg": 2.58, "cornAvg": 9.5, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "CPL": { "name": "🇧🇪 Challenger Pro League (Bélgica)", "goalsAvg": 2.60, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "DSL": { "name": "🇩🇰 Danish Superliga (DINAMARCA)", "goalsAvg": 3.01, "cornAvg": 9.7, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "EL1": { "name": "🏴󠁧󠁢󠁥󠁮󠁧󠁿 League One (Inglaterra)", "goalsAvg": 2.73, "cornAvg": 10.0, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "EL2": { "name": "🏴󠁧󠁢󠁥󠁮󠁧󠁿 League Two (Inglaterra)", "goalsAvg": 2.69, "cornAvg": 9.8, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "FL2": { "name": "🇫🇷 Ligue 2 (FRANCIA)", "goalsAvg": 2.60, "cornAvg": 9.3, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "BL2DE": { "name": "🇩🇪 2. Bundesliga (ALEMANIA)", "goalsAvg": 3.01, "cornAvg": 9.9, "cornR": 18, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "SB": { "name": "🇮🇹 Serie B (Italia)", "goalsAvg": 2.55, "cornAvg": 9.6, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "EDV": { "name": "🇳🇱 Eerste Divisie (Países Bajos)", "goalsAvg": 2.90, "cornAvg": 9.7, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "LP2": { "name": "🇵🇹 Liga Portugal 2 (PORTUGAL)", "goalsAvg": 2.40, "cornAvg": 9.2, "cornR": 16, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "KL1": { "name": "🇰🇷 K League 1 (Corea del Sur)", "goalsAvg": 2.60, "cornAvg": 9.3, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "LPC": { "name": "🇨🇱 Liga de Primera (Chile)", "goalsAvg": 2.45, "cornAvg": 9.2, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } },
  "SET": { "name": "🇸🇪 Superettan (Suecia)", "goalsAvg": 2.70, "cornAvg": 9.4, "cornR": 17, "markets": { "goles": true, "btts": true, "corn": false }, "betting": { "status": "red" } }
};
 

export const TEAM_STRENGTH_DB = {
    "PL": {
    "Arsenal": { "atk": 1.32, "def": 0.88 }, "Aston Villa": { "atk": 1.10, "def": 0.96 },
    "Bournemouth": { "atk": 0.96, "def": 1.06 }, "Brentford": { "atk": 1.06, "def": 0.99 },
    "Brighton & Hove Albion": { "atk": 1.08, "def": 0.98 }, "Chelsea": { "atk": 1.18, "def": 0.89 },
    "Coventry City": { "atk": 0.80, "def": 1.18 }, "Crystal Palace": { "atk": 0.96, "def": 1.06 },
    "Everton": { "atk": 0.94, "def": 1.08 }, "Fulham": { "atk": 1.04, "def": 1.02 },
    "Hull City": { "atk": 0.78, "def": 1.22 }, "Ipswich Town": { "atk": 0.87, "def": 1.13 },
    "Leeds United": { "atk": 0.90, "def": 1.11 }, "Liverpool FC": { "atk": 1.28, "def": 0.85 },
    "Manchester City": { "atk": 1.35, "def": 0.82 }, "Manchester United": { "atk": 1.15, "def": 0.92 },
    "Newcastle United": { "atk": 1.12, "def": 0.95 }, "Nottingham Forest": { "atk": 0.89, "def": 1.12 },
    "Sunderland": { "atk": 0.92, "def": 1.10 }, "Tottenham Hotspur": { "atk": 1.22, "def": 0.91 }
  },
  "BL1": {
    "1. FC Köln": { "atk": 0.85, "def": 1.16 }, "1. FC Union Berlin": { "atk": 0.91, "def": 1.12 },
    "1. FSV Mainz 05": { "atk": 0.94, "def": 1.10 }, "Bayer 04 Leverkusen": { "atk": 1.15, "def": 0.96 },
    "Borussia Dortmund": { "atk": 1.26, "def": 0.88 }, "Borussia M'gladbach": { "atk": 0.89, "def": 1.14 },
    "Eintracht Frankfurt": { "atk": 1.02, "def": 1.04 }, "FC Augsburg": { "atk": 0.96, "def": 1.08 },
    "FC Bayern München": { "atk": 1.38, "def": 0.80 }, "FC Schalke 04": { "atk": 0.80, "def": 1.22 },
    "Hamburger SV": { "atk": 0.87, "def": 1.15 }, "RB Leipzig": { "atk": 1.20, "def": 0.92 },
    "SC Freiburg": { "atk": 1.05, "def": 1.02 }, "SC Paderborn 07": { "atk": 0.90, "def": 1.10 },
    "SV 07 Elversberg": { "atk": 0.82, "def": 1.18 }, "SV Werder Bremen": { "atk": 0.83, "def": 1.17 },
    "TSG Hoffenheim": { "atk": 1.08, "def": 1.00 }, "VfB Stuttgart": { "atk": 1.18, "def": 0.94 }
  },
  "SA": {
    "AC Milan": { "atk": 1.28, "def": 0.88 }, "AS Roma": { "atk": 1.15, "def": 0.94 },
    "Atalanta": { "atk": 1.10, "def": 0.98 }, "Bologna": { "atk": 0.97, "def": 1.07 },
    "Cagliari": { "atk": 0.84, "def": 1.15 }, "Como": { "atk": 0.90, "def": 1.12 },
    "Fiorentina": { "atk": 1.12, "def": 0.96 }, "Frosinone": { "atk": 0.82, "def": 1.18 },
    "Genoa": { "atk": 0.86, "def": 1.14 }, "Inter": { "atk": 1.32, "def": 0.86 },
    "Juventus": { "atk": 1.22, "def": 0.90 }, "Lazio": { "atk": 1.18, "def": 0.92 },
    "Lecce": { "atk": 0.82, "def": 1.16 }, "Monza": { "atk": 1.02, "def": 1.04 },
    "Parma": { "atk": 0.80, "def": 1.17 }, "Sassuolo": { "atk": 0.78, "def": 1.18 },
    "SSC Napoli": { "atk": 1.08, "def": 1.00 }, "Torino": { "atk": 0.99, "def": 1.06 },
    "Udinese": { "atk": 0.92, "def": 1.11 }, "Venezia": { "atk": 0.76, "def": 1.20 }
  },
  "PD": {
    "Athletic Club": { "atk": 1.08, "def": 0.99 }, "Atlético Madrid": { "atk": 1.20, "def": 0.92 },
    "Celta Vigo": { "atk": 0.85, "def": 1.14 }, "Deportivo Alavés": { "atk": 0.83, "def": 1.15 },
    "Deportivo de A Coruña": { "atk": 1.02, "def": 1.04 }, "Elche": { "atk": 0.80, "def": 1.18 },
    "Espanyol": { "atk": 0.79, "def": 1.17 }, "FC Barcelona": { "atk": 1.32, "def": 0.86 },
    "Getafe": { "atk": 0.94, "def": 1.08 }, "Levante UD": { "atk": 0.86, "def": 1.12 },
    "Málaga CF": { "atk": 0.82, "def": 1.16 }, "Osasuna": { "atk": 1.02, "def": 1.03 },
    "Rayo Vallecano": { "atk": 0.99, "def": 1.05 }, "Real Betis": { "atk": 1.05, "def": 1.01 },
    "Real Madrid": { "atk": 1.35, "def": 0.84 }, "Real Racing Club": { "atk": 0.90, "def": 1.10 },
    "Real Sociedad": { "atk": 1.15, "def": 0.95 }, "Sevilla": { "atk": 0.92, "def": 1.10 },
    "Valencia": { "atk": 0.90, "def": 1.11 }, "Villarreal": { "atk": 1.12, "def": 0.97 }
  },
  "FL1": {
    "Angers": { "atk": 0.80, "def": 1.18 }, "AS Monaco": { "atk": 1.22, "def": 0.90 },
    "Auxerre": { "atk": 1.04, "def": 1.02 }, "Le Havre": { "atk": 0.83, "def": 1.16 },
    "Le Mans": { "atk": 0.78, "def": 1.20 }, "Lille": { "atk": 1.15, "def": 0.94 },
    "Lorient": { "atk": 0.77, "def": 1.19 }, "Nice": { "atk": 0.95, "def": 1.08 },
    "Olympique de Marseille": { "atk": 1.12, "def": 0.96 }, "Olympique Lyonnais": { "atk": 1.18, "def": 0.92 },
    "Paris FC": { "atk": 0.92, "def": 1.06 }, "Paris Saint-Germain": { "atk": 1.38, "def": 0.82 },
    "RC Lens": { "atk": 1.08, "def": 0.99 }, "RC Strasbourg": { "atk": 0.92, "def": 1.10 },
    "Stade Brestois": { "atk": 0.98, "def": 1.06 }, "Stade Rennais": { "atk": 1.01, "def": 1.04 },
    "Toulouse": { "atk": 0.86, "def": 1.14 }, "Troyes": { "atk": 0.75, "def": 1.20 }
  },
  "DED": {
    "ADO Den Haag": { "atk": 0.78, "def": 1.18 }, "AFC Ajax": { "atk": 1.28, "def": 0.88 },
    "AZ Alkmaar": { "atk": 1.18, "def": 0.92 }, "Excelsior": { "atk": 0.85, "def": 1.14 },
    "FC Groningen": { "atk": 0.96, "def": 1.08 }, "FC Twente": { "atk": 1.10, "def": 0.98 },
    "FC Utrecht": { "atk": 1.12, "def": 0.96 }, "Feyenoord": { "atk": 1.22, "def": 0.90 },
    "Fortuna Sittard": { "atk": 0.80, "def": 1.19 }, "Go Ahead Eagles": { "atk": 0.83, "def": 1.17 },
    "NEC Nijmegen": { "atk": 0.92, "def": 1.11 }, "PEC Zwolle": { "atk": 1.02, "def": 1.04 },
    "PSV Eindhoven": { "atk": 1.30, "def": 0.86 }, "SC Cambuur": { "atk": 0.76, "def": 1.20 },
    "SC Heerenveen": { "atk": 1.06, "def": 1.01 }, "SC Telstar": { "atk": 0.72, "def": 1.22 },
    "Sparta Rotterdam": { "atk": 0.75, "def": 1.21 }, "Willem II Tilburg": { "atk": 0.77, "def": 1.20 }
  },
  "BSA": {
    "Athletico": { "atk": 1.02, "def": 0.98 }, "Atlético Mineiro": { "atk": 1.15, "def": 1.04 },
    "Bahia": { "atk": 1.08, "def": 1.06 }, "Botafogo": { "atk": 1.25, "def": 0.88 },
    "Chapecoense": { "atk": 0.88, "def": 1.12 }, "Corinthians": { "atk": 1.04, "def": 1.02 },
    "Coritiba": { "atk": 0.94, "def": 1.05 }, "Cruzeiro": { "atk": 1.06, "def": 0.95 },
    "Flamengo": { "atk": 1.30, "def": 0.92 }, "Fluminense": { "atk": 1.00, "def": 1.08 },
    "Grêmio": { "atk": 1.05, "def": 1.10 }, "Internacional": { "atk": 1.12, "def": 0.90 },
    "Mirassol": { "atk": 0.96, "def": 0.94 }, "Palmeiras": { "atk": 1.28, "def": 0.86 },
    "Red Bull Bragantino": { "atk": 1.03, "def": 1.04 }, "Remo": { "atk": 0.85, "def": 1.08 },
    "Santos": { "atk": 1.10, "def": 0.96 }, "São Paulo": { "atk": 1.14, "def": 0.93 },
    "Vasco da Gama": { "atk": 1.01, "def": 1.14 }, "Vitória": { "atk": 0.97, "def": 1.15 }
  },
  "ELC": {
    "Birmingham City": { "atk": 0.88, "def": 1.12 }, "Blackburn Rovers": { "atk": 0.93, "def": 1.13 },
    "Bolton Wanderers": { "atk": 0.86, "def": 1.18 }, "Bristol City": { "atk": 0.90, "def": 1.15 },
    "Burnley": { "atk": 1.12, "def": 0.94 }, "Cardiff City": { "atk": 0.87, "def": 1.17 },
    "Charlton Athletic": { "atk": 0.84, "def": 1.19 }, "Derby County": { "atk": 0.66, "def": 1.30 },
    "Lincoln City": { "atk": 0.80, "def": 1.22 }, "Middlesbrough": { "atk": 1.08, "def": 1.03 },
    "Millwall": { "atk": 0.69, "def": 1.29 }, "Norwich City": { "atk": 1.20, "def": 0.92 },
    "Portsmouth": { "atk": 0.72, "def": 1.27 }, "Preston North End": { "atk": 0.96, "def": 1.11 },
    "Queens Park Rangers": { "atk": 0.83, "def": 1.21 }, "Sheffield United": { "atk": 1.18, "def": 0.94 },
    "Southampton": { "atk": 0.85, "def": 1.14 }, "Stoke City": { "atk": 0.82, "def": 1.18 },
    "Swansea City": { "atk": 0.84, "def": 1.19 }, "Watford": { "atk": 0.78, "def": 1.23 },
    "West Bromwich Albion": { "atk": 1.02, "def": 1.07 }, "West Ham United": { "atk": 1.15, "def": 0.95 },
    "Wolverhampton": { "atk": 0.95, "def": 1.09 }, "Wrexham": { "atk": 0.80, "def": 1.22 }
  },
  "MXL": {
    "Atlante FC": { "atk": 0.84, "def": 1.14 }, "Atlas FC": { "atk": 0.98, "def": 1.06 },
    "Atlético San Luis": { "atk": 0.90, "def": 1.11 }, "CD Guadalajara": { "atk": 1.08, "def": 0.99 },
    "CD Toluca": { "atk": 1.20, "def": 0.93 }, "CF Monterrey": { "atk": 1.16, "def": 0.95 },
    "CF Pachuca": { "atk": 1.04, "def": 1.02 }, "Club América": { "atk": 1.24, "def": 0.90 },
    "Club León": { "atk": 1.02, "def": 1.03 }, "Club Necaxa": { "atk": 0.88, "def": 1.13 },
    "Club Puebla": { "atk": 0.80, "def": 1.18 }, "Club Tijuana": { "atk": 0.96, "def": 1.08 },
    "Cruz Azul": { "atk": 1.18, "def": 0.92 }, "FC Juárez": { "atk": 0.82, "def": 1.16 },
    "Pumas UNAM": { "atk": 1.00, "def": 1.05 }, "Querétaro FC": { "atk": 0.78, "def": 1.20 },
    "Santos Laguna": { "atk": 0.90, "def": 1.11 }, "Tigres UANL": { "atk": 1.22, "def": 0.91 }
  },
  "JPL": {
    "Cercle Brugge": { "atk": 0.92, "def": 1.08 }, "Club Brugge KV": { "atk": 1.24, "def": 0.90 },
    "KAA Gent": { "atk": 1.10, "def": 0.97 }, "KRC Genk": { "atk": 1.16, "def": 0.94 },
    "KVC Westerlo": { "atk": 0.88, "def": 1.12 }, "KV Kortrijk": { "atk": 0.78, "def": 1.22 },
    "KV Mechelen": { "atk": 0.98, "def": 1.04 }, "Lommel SK": { "atk": 0.80, "def": 1.18 },
    "Oud-Heverlee Leuven": { "atk": 0.90, "def": 1.09 }, "RAAL La Louvière": { "atk": 0.76, "def": 1.24 },
    "RC Sporting Charleroi": { "atk": 0.96, "def": 1.05 }, "Royal Antwerp FC": { "atk": 1.12, "def": 0.96 },
    "Royale Union Saint-Gilloise": { "atk": 1.22, "def": 0.90 }, "RSC Anderlecht": { "atk": 1.18, "def": 0.92 },
    "Sint-Truidense VV": { "atk": 0.84, "def": 1.14 }, "SK Beveren": { "atk": 0.82, "def": 1.16 },
    "Standard Liège": { "atk": 1.00, "def": 1.06 }, "SV Zulte Waregem": { "atk": 0.86, "def": 1.12 }
  },
  "LIB": {
    "Alianza Lima": { "atk": 0.94, "def": 1.11 }, "Argentinos Juniors": { "atk": 1.02, "def": 1.05 },
    "Bahia": { "atk": 0.93, "def": 1.12 }, "Barcelona SC Guayaquil": { "atk": 0.62, "def": 1.35 },
    "Boca Juniors": { "atk": 1.20, "def": 0.92 }, "Bolívar": { "atk": 0.66, "def": 1.32 },
    "Botafogo": { "atk": 1.02, "def": 1.06 }, "CA Lanús": { "atk": 0.70, "def": 1.29 },
    "Carabobo FC": { "atk": 0.74, "def": 1.29 }, "Cerro Porteño": { "atk": 0.78, "def": 1.23 },
    "Club Always Ready": { "atk": 0.66, "def": 1.32 }, "Club Atlético Platense": { "atk": 0.72, "def": 1.30 },
    "Club Sporting Cristal": { "atk": 0.98, "def": 1.08 }, "Coquimbo Unido": { "atk": 0.86, "def": 1.17 },
    "Corinthians": { "atk": 1.16, "def": 0.96 }, "Cruzeiro": { "atk": 1.10, "def": 0.99 },
    "CS 2 de Mayo": { "atk": 0.74, "def": 1.28 }, "Cusco FC": { "atk": 0.88, "def": 1.13 },
    "Deportes Tolima": { "atk": 0.92, "def": 1.10 }, "Deportivo La Guaira": { "atk": 0.76, "def": 1.20 },
    "Deportivo Táchira": { "atk": 0.90, "def": 1.12 }, "Estudiantes de La Plata": { "atk": 1.10, "def": 0.99 },
    "Flamengo": { "atk": 1.26, "def": 0.88 }, "Fluminense": { "atk": 1.06, "def": 1.02 },
    "Guaraní": { "atk": 0.80, "def": 1.22 }, "Huachipato": { "atk": 0.84, "def": 1.18 },
    "Independiente del Valle": { "atk": 1.00, "def": 1.04 }, "Independiente Medellín": { "atk": 0.96, "def": 1.07 },
    "Independiente Rivadavia": { "atk": 0.78, "def": 1.24 }, "Independiente Santa Fe": { "atk": 0.94, "def": 1.09 },
    "Junior Barranquilla": { "atk": 1.00, "def": 1.04 }, "Juventud de Las Piedras": { "atk": 0.70, "def": 1.28 },
    "LDU": { "atk": 0.98, "def": 1.06 }, "Libertad": { "atk": 0.74, "def": 1.26 },
    "Liverpool UY": { "atk": 0.76, "def": 1.24 }, "Mirassol": { "atk": 0.72, "def": 1.25 },
    "Nacional": { "atk": 0.98, "def": 1.05 }, "Nacional Potosí": { "atk": 0.68, "def": 1.31 },
    "O'Higgins": { "atk": 0.82, "def": 1.18 }, "Palmeiras": { "atk": 1.24, "def": 0.90 },
    "Peñarol": { "atk": 1.14, "def": 0.96 }, "Rosario Central": { "atk": 1.00, "def": 1.04 },
    "The Strongest": { "atk": 0.68, "def": 1.30 }, "Universidad Católica": { "atk": 0.86, "def": 1.15 },
    "Universidad Católica del Ecuador": { "atk": 0.88, "def": 1.13 }, "Universidad Central": { "atk": 0.72, "def": 1.27 },
    "Universitario de Deportes": { "atk": 0.94, "def": 1.09 }
  },
  "MLS": {
    "Atlanta United": { "atk": 0.88, "def": 1.12 }, "Austin FC": { "atk": 0.94, "def": 1.06 },
    "CF Montréal": { "atk": 0.85, "def": 1.25 }, "Charlotte FC": { "atk": 1.15, "def": 0.90 },
    "Chicago Fire": { "atk": 1.05, "def": 0.98 }, "Colorado Rapids": { "atk": 0.98, "def": 0.92 },
    "Columbus Crew": { "atk": 0.95, "def": 1.05 }, "DC United": { "atk": 0.89, "def": 1.02 },
    "FC Cincinnati": { "atk": 1.12, "def": 1.30 }, "FC Dallas": { "atk": 1.20, "def": 1.04 },
    "Houston Dynamo": { "atk": 1.02, "def": 0.82 }, "Inter Miami CF": { "atk": 1.45, "def": 1.15 },
    "LA Galaxy": { "atk": 1.30, "def": 1.05 }, "Los Angeles FC": { "atk": 1.25, "def": 0.79 },
    "Minnesota United": { "atk": 0.96, "def": 1.10 }, "Nashville SC": { "atk": 1.22, "def": 0.65 },
    "New England Revolution": { "atk": 1.18, "def": 0.88 }, "New York City FC": { "atk": 0.92, "def": 0.90 },
    "New York Red Bulls": { "atk": 0.90, "def": 1.15 }, "Orlando City SC": { "atk": 1.16, "def": 1.35 },
    "Philadelphia Union": { "atk": 1.21, "def": 0.99 }, "Portland Timbers": { "atk": 0.92, "def": 1.08 },
    "Real Salt Lake": { "atk": 1.28, "def": 1.02 }, "San Diego FC": { "atk": 0.95, "def": 1.00 },
    "San Jose Earthquakes": { "atk": 0.99, "def": 0.95 }, "Seattle Sounders FC": { "atk": 1.04, "def": 0.89 },
    "Sporting Kansas City": { "atk": 0.90, "def": 1.38 }, "St.Louis City": { "atk": 1.00, "def": 0.86 },
    "Toronto FC": { "atk": 0.97, "def": 1.11 }, "Vancouver Whitecaps": { "atk": 1.10, "def": 0.68 }
  },
  "BSB": {
    "América Mineiro": { "atk": 1.15, "def": 1.05 }, "Athletic Club": { "atk": 0.95, "def": 0.98 },
    "Atlético Goianiense": { "atk": 1.02, "def": 1.02 }, "Avaí": { "atk": 0.98, "def": 1.08 },
    "Botafogo-SP": { "atk": 0.88, "def": 1.12 }, "Ceará": { "atk": 1.08, "def": 0.95 },
    "CRB": { "atk": 0.92, "def": 1.10 }, "Criciúma": { "atk": 1.05, "def": 1.00 },
    "Cuiabá": { "atk": 0.96, "def": 1.05 }, "Fortaleza": { "atk": 1.18, "def": 0.92 },
    "Goiás": { "atk": 1.02, "def": 1.03 }, "Grêmio Novorizontino": { "atk": 1.12, "def": 0.98 },
    "Juventude": { "atk": 0.99, "def": 1.06 }, "Londrina": { "atk": 0.94, "def": 1.09 },
    "Náutico": { "atk": 0.91, "def": 1.14 }, "Operário-PR": { "atk": 1.06, "def": 1.01 },
    "Ponte Preta": { "atk": 1.04, "def": 1.02 }, "São Bernardo": { "atk": 0.89, "def": 1.11 },
    "Sport Recife": { "atk": 1.10, "def": 0.96 }, "Vila Nova FC": { "atk": 1.01, "def": 1.04 }
  },
  "PPT": {
    "Académico Viseu FC": { "atk": 0.755, "def": 1.213 }, "Benfica": { "atk": 2.252, "def": 0.573 },
    "Casa Pia": { "atk": 0.34, "def": 1.216 }, "CD Nacional": { "atk": 0.833, "def": 1.059 },
    "CF Estrela Amadora": { "atk": 1.163, "def": 1.372 }, "CS Marítimo": { "atk": 0.899, "def": 1.289 },
    "Estoril Praia": { "atk": 0.651, "def": 1.174 }, "Famalicão": { "atk": 0.801, "def": 0.784 },
    "FC Alverca": { "atk": 0.788, "def": 1.289 }, "FC Arouca": { "atk": 1.195, "def": 0.736 },
    "FC Porto": { "atk": 1.519, "def": 0.424 }, "Gil Vicente": { "atk": 0.815, "def": 0.768 },
    "Moreirense": { "atk": 0.594, "def": 1.465 }, "Rio Ave": { "atk": 0.482, "def": 1.48 },
    "Santa Clara": { "atk": 1.151, "def": 0.726 }, "Sporting Braga": { "atk": 1.337, "def": 0.832 },
    "Sporting CP": { "atk": 2.064, "def": 0.72 }, "Vitória SC": { "atk": 0.681, "def": 1.018 }
  },
  "EKS": {
    "GKS Katowice": { "atk": 0.92, "def": 1.06 }, "Górnik Zabrze": { "atk": 1.00, "def": 1.02 },
    "Jagiellonia Białystok": { "atk": 1.18, "def": 0.94 }, "KS Cracovia": { "atk": 0.96, "def": 1.05 },
    "Lech Poznań": { "atk": 1.20, "def": 0.92 }, "Legia Warszawa": { "atk": 1.22, "def": 0.90 },
    "MKS Korona Kielce": { "atk": 0.88, "def": 1.10 }, "Motor Lublin": { "atk": 0.90, "def": 1.08 },
    "Piast Gliwice": { "atk": 0.98, "def": 1.01 }, "Pogoń Szczecin": { "atk": 1.06, "def": 0.99 },
    "Radomiak Radom": { "atk": 0.94, "def": 1.06 }, "Raków Częstochowa": { "atk": 1.16, "def": 0.93 },
    "Śląsk Wrocław": { "atk": 0.90, "def": 1.07 }, "Widzew Łódź": { "atk": 0.98, "def": 1.04 },
    "Wieczysta Kraków": { "atk": 0.84, "def": 1.12 }, "Wisła Kraków": { "atk": 1.04, "def": 1.02 },
    "Wisła Płock": { "atk": 0.92, "def": 1.06 }, "Zagłębie Lubin": { "atk": 0.96, "def": 1.05 }
  },
  "SPL": {
    "Abha": { "atk": 0.85, "def": 1.25 }, "Al-Ahli": { "atk": 1.22, "def": 0.95 },
    "Al-Ettifaq": { "atk": 1.06, "def": 0.96 }, "Al Faisaly": { "atk": 0.90, "def": 1.04 },
    "Al-Fateh": { "atk": 1.02, "def": 1.12 }, "Al-Fayha": { "atk": 0.94, "def": 1.15 },
    "Al-Hazem": { "atk": 0.82, "def": 1.28 }, "Al-Hilal": { "atk": 1.48, "def": 0.80 },
    "Al-Ittihad": { "atk": 1.35, "def": 0.92 }, "Al-Khaleej": { "atk": 0.92, "def": 1.06 },
    "Al-Kholood": { "atk": 0.88, "def": 1.14 }, "Al-Nassr": { "atk": 1.42, "def": 0.88 },
    "Al-Qadsiah": { "atk": 1.15, "def": 0.94 }, "Al-Riyadh": { "atk": 0.89, "def": 1.10 },
    "Al-Shabab": { "atk": 1.12, "def": 0.98 }, "Al-Taawoun": { "atk": 1.08, "def": 1.02 },
    "Diriyah": { "atk": 0.84, "def": 1.05 }, "Neom SC": { "atk": 1.05, "def": 0.90 }
  },
  "SPFL": {
    "Celtic": { "atk": 1.45, "def": 0.78 }, "Dundee FC": { "atk": 1.05, "def": 1.04 },
    "Dundee United": { "atk": 0.98, "def": 1.06 }, "Falkirk FC": { "atk": 0.92, "def": 1.10 },
    "Heart of Midlothian": { "atk": 1.20, "def": 0.90 }, "Hibernian": { "atk": 1.00, "def": 1.08 },
    "Kilmarnock": { "atk": 0.88, "def": 1.22 }, "Motherwell": { "atk": 1.02, "def": 1.12 },
    "Rangers": { "atk": 1.35, "def": 0.82 }, "St. Johnstone": { "atk": 0.94, "def": 1.15 },
    "St. Mirren": { "atk": 0.96, "def": 1.05 }, "Aberdeen": { "atk": 1.08, "def": 1.02 }
  },
  "COPPAITALIA": {
    "AC Milan": { "atk": 1.28, "def": 0.94 }, "Arezzo": { "atk": 0.90, "def": 1.02 },
    "Ascoli": { "atk": 0.88, "def": 1.06 }, "AS Roma": { "atk": 1.16, "def": 0.96 },
    "Atalanta": { "atk": 1.35, "def": 0.90 }, "Benevento": { "atk": 0.94, "def": 0.98 },
    "Bologna": { "atk": 1.10, "def": 0.94 }, "Cagliari": { "atk": 0.96, "def": 1.12 },
    "Carrarese": { "atk": 0.92, "def": 1.08 }, "Catania": { "atk": 0.93, "def": 0.97 },
    "Catanzaro": { "atk": 1.04, "def": 1.10 }, "Cesena": { "atk": 1.02, "def": 1.05 },
    "Como": { "atk": 1.06, "def": 1.14 }, "Cremonese": { "atk": 1.05, "def": 0.96 },
    "Empoli": { "atk": 0.94, "def": 1.02 }, "Fiorentina": { "atk": 1.18, "def": 0.95 },
    "Frosinone": { "atk": 0.98, "def": 1.15 }, "Genoa": { "atk": 0.95, "def": 1.08 },
    "Hellas Verona": { "atk": 0.98, "def": 1.16 }, "Inter": { "atk": 1.42, "def": 0.82 },
    "Juventus": { "atk": 1.24, "def": 0.78 }, "Juve Stabia": { "atk": 0.94, "def": 1.04 },
    "Lazio": { "atk": 1.22, "def": 0.98 }, "Lecce": { "atk": 0.86, "def": 1.18 },
    "L.R. Vicenza": { "atk": 0.95, "def": 0.92 }, "Mantova": { "atk": 0.96, "def": 1.08 },
    "Modena": { "atk": 0.98, "def": 1.04 }, "Monza": { "atk": 0.92, "def": 1.06 },
    "Padova": { "atk": 0.96, "def": 0.90 }, "Palermo": { "atk": 1.06, "def": 1.01 },
    "Parma": { "atk": 1.08, "def": 1.12 }, "Pisa": { "atk": 1.08, "def": 0.95 },
    "Potenza Calcio": { "atk": 0.88, "def": 1.05 }, "Ravenna": { "atk": 0.82, "def": 1.12 },
    "Sampdoria": { "atk": 1.06, "def": 1.04 }, "Sassuolo": { "atk": 1.12, "def": 1.02 },
    "SSC Napoli": { "atk": 1.32, "def": 0.84 }, "Südtirol": { "atk": 0.93, "def": 1.02 },
    "Torino": { "atk": 1.02, "def": 1.06 }, "Udinese": { "atk": 1.04, "def": 1.05 },
    "Union Brescia": { "atk": 1.01, "def": 1.02 }, "US Avellino 1912": { "atk": 0.94, "def": 0.96 },
    "Venezia": { "atk": 0.92, "def": 1.20 }, "Virtus Entella": { "atk": 0.91, "def": 0.93 }
  },
  "UCL": {
    "AGF": { "atk": 1.02, "def": 1.00 }, "Atert Bissen": { "atk": 0.82, "def": 1.14 },
    "ETO FC Győr": { "atk": 0.90, "def": 1.08 }, "FC Ararat-Armenia": { "atk": 1.08, "def": 0.98 },
    "FC Drita": { "atk": 1.00, "def": 1.02 }, "FC Iberia 1999": { "atk": 1.04, "def": 0.99 },
    "FC Petrocub Hîncesti": { "atk": 0.96, "def": 1.05 }, "FC Thun": { "atk": 1.04, "def": 1.00 },
    "Fenerbahçe": { "atk": 1.26, "def": 0.88 }, "FK Borac Banja Luka": { "atk": 1.02, "def": 1.00 },
    "FK Crvena zvezda": { "atk": 1.28, "def": 0.86 }, "FK Kauno Žalgiris": { "atk": 0.94, "def": 1.06 },
    "FK Sutjeska Nikšić": { "atk": 0.88, "def": 1.10 }, "FK Vardar Skopje": { "atk": 0.92, "def": 1.08 },
    "Flora Tallinn": { "atk": 1.02, "def": 1.01 }, "Floriana FC": { "atk": 0.86, "def": 1.12 },
    "GNK Dinamo Zagreb": { "atk": 1.24, "def": 0.90 }, "Górnik Zabrze": { "atk": 1.00, "def": 1.02 },
    "Hapoel Be'er Sheva": { "atk": 1.08, "def": 0.98 }, "Heart of Midlothian": { "atk": 1.14, "def": 0.94 },
    "Inter Club d'Escaldes": { "atk": 0.90, "def": 1.08 }, "Kairat Almaty": { "atk": 1.04, "def": 0.99 },
    "KF Egnatia": { "atk": 0.94, "def": 1.04 }, "Klaksvíkar Ítróttarfelag": { "atk": 1.00, "def": 1.02 },
    "Kuopion Palloseura": { "atk": 1.16, "def": 0.94 }, "Larne FC": { "atk": 0.92, "def": 1.08 },
    "Lech Poznań": { "atk": 1.20, "def": 0.92 }, "Levski Sofia": { "atk": 1.04, "def": 0.98 },
    "Lincoln Red Imps": { "atk": 0.88, "def": 1.12 }, "Mjällby AIF": { "atk": 1.02, "def": 0.99 },
    "ML Vitebsk": { "atk": 0.96, "def": 1.04 }, "NK Celje": { "atk": 1.06, "def": 0.98 },
    "Omonia Nicosia": { "atk": 1.10, "def": 0.96 }, "Riga FC": { "atk": 1.08, "def": 0.97 },
    "Sabah FK": { "atk": 0.98, "def": 1.02 }, "Shamrock Rovers": { "atk": 1.06, "def": 0.98 },
    "ŠK Slovan Bratislava": { "atk": 1.18, "def": 0.92 }, "SK Sturm Graz": { "atk": 1.20, "def": 0.91 },
    "SP Tre Fiori": { "atk": 0.76, "def": 1.22 }, "The New Saints": { "atk": 1.10, "def": 0.96 },
    "Universitatea Craiova": { "atk": 1.08, "def": 0.97 }, "Víkingur Reykjavík": { "atk": 1.02, "def": 1.00 }
  },
  "UEL": {
    "Benfica": { "atk": 1.28, "def": 0.88 }, "Beşiktaş JK": { "atk": 1.18, "def": 0.94 },
    "CSKA Sofia": { "atk": 1.00, "def": 1.02 }, "Derry City": { "atk": 0.82, "def": 1.12 },
    "Dynamo Kyiv": { "atk": 1.14, "def": 0.94 }, "FC Hradec Králové": { "atk": 0.90, "def": 1.08 },
    "FC Midtjylland": { "atk": 1.14, "def": 0.94 }, "FC St. Gallen 1879": { "atk": 1.02, "def": 1.00 },
    "FC Twente": { "atk": 1.12, "def": 0.96 }, "FC Universitatea Cluj": { "atk": 0.88, "def": 1.10 },
    "FC Viktoria Plzeň": { "atk": 1.10, "def": 0.96 }, "Ferencváros TC": { "atk": 1.12, "def": 0.96 },
    "FK Vojvodina": { "atk": 0.94, "def": 1.06 }, "Hammarby IF": { "atk": 1.04, "def": 0.99 },
    "HNK Hajduk Split": { "atk": 1.10, "def": 0.96 }, "IF Vestri": { "atk": 0.78, "def": 1.18 },
    "Maccabi Tel Aviv": { "atk": 1.16, "def": 0.94 }, "MŠK Žilina": { "atk": 1.02, "def": 1.00 },
    "NK Aluminij Kidričevo": { "atk": 0.84, "def": 1.12 }, "Pafos FC": { "atk": 1.06, "def": 0.98 },
    "PAOK": { "atk": 1.18, "def": 0.92 }, "Qarabağ FK": { "atk": 1.16, "def": 0.94 },
    "RSC Anderlecht": { "atk": 1.14, "def": 0.95 }, "Sheriff Tiraspol": { "atk": 1.00, "def": 1.02 },
    "Tromsø IL": { "atk": 0.96, "def": 1.04 }
  },
  "SD2": {
    "AD Ceuta": { "atk": 0.96, "def": 1.01 }, "Albacete Balompié": { "atk": 1.03, "def": 1.05 },
    "Almería": { "atk": 1.10, "def": 1.08 }, "Burgos Club de Fútbol": { "atk": 0.99, "def": 0.98 },
    "Cádiz": { "atk": 1.01, "def": 1.03 }, "CD Castellón": { "atk": 1.08, "def": 1.07 },
    "CD Eldense": { "atk": 0.97, "def": 1.02 }, "CD Tenerife": { "atk": 0.94, "def": 1.04 },
    "Celta Fortuna": { "atk": 1.04, "def": 1.06 }, "CE Sabadell": { "atk": 0.95, "def": 1.00 },
    "Córdoba": { "atk": 1.00, "def": 1.05 }, "Eibar": { "atk": 1.05, "def": 0.99 },
    "FC Andorra": { "atk": 0.97, "def": 0.96 }, "Girona FC": { "atk": 1.14, "def": 1.01 },
    "Granada": { "atk": 1.07, "def": 1.04 }, "Leganés": { "atk": 0.96, "def": 0.95 },
    "Mallorca": { "atk": 0.97, "def": 0.92 }, "Real Oviedo": { "atk": 1.02, "def": 0.97 },
    "Real Sociedad B": { "atk": 1.00, "def": 1.03 }, "Real Valladolid": { "atk": 0.95, "def": 1.08 },
    "Sporting Gijón": { "atk": 1.03, "def": 0.98 }, "UD Las Palmas": { "atk": 0.99, "def": 1.09 }
  },
  "CDR": {
    "AE Prat": { "atk": 1.05, "def": 1.10 }, "Atlético Calatayud": { "atk": 0.92, "def": 1.25 },
    "Atletico Melilla CF": { "atk": 0.75, "def": 1.65 }, "Atlético Unión Güímar": { "atk": 0.88, "def": 1.30 },
    "Auriense Cented Academy": { "atk": 0.80, "def": 1.40 }, "CD 6 de Junio": { "atk": 0.70, "def": 1.70 },
    "CD Anaitasuna FT": { "atk": 0.95, "def": 1.20 }, "CD Baztan": { "atk": 0.85, "def": 1.35 },
    "CD San José de soria": { "atk": 0.82, "def": 1.38 }, "CD Tedeon": { "atk": 0.80, "def": 1.45 },
    "CF Sant Rafel": { "atk": 0.90, "def": 1.28 }, "CP Talayuela": { "atk": 0.78, "def": 1.50 },
    "Noja SD": { "atk": 0.88, "def": 1.32 }, "Ribadesella CF": { "atk": 0.85, "def": 1.35 },
    "Sporting de Alcazar CF": { "atk": 0.90, "def": 1.25 }, "Sporting Hortaleza": { "atk": 0.92, "def": 1.22 },
    "UB Lebrijana": { "atk": 0.95, "def": 1.20 }, "UD Maracena": { "atk": 0.88, "def": 1.30 },
    "UD Pinatar": { "atk": 0.85, "def": 1.35 }, "UE Tavernes": { "atk": 0.92, "def": 1.25 }
  },
  "NPLQLD": {
    "Brisbane City": { "atk": 1.02, "def": 1.04 }, "Brisbane Roar Youth": { "atk": 1.10, "def": 1.15 },
    "Eastern Suburbs": { "atk": 0.88, "def": 1.18 }, "Gold Coast Knights": { "atk": 1.35, "def": 0.82 },
    "Gold Coast United": { "atk": 1.06, "def": 0.96 }, "Lions FC": { "atk": 1.28, "def": 0.88 },
    "Magic United TFA": { "atk": 0.90, "def": 1.12 }, "Moreton City Excelsior FC": { "atk": 1.24, "def": 0.92 },
    "Olympic FC": { "atk": 0.96, "def": 1.02 }, "Peninsula Power": { "atk": 1.18, "def": 0.94 },
    "Rochedale Rovers": { "atk": 0.85, "def": 1.16 }, "Wynnum Wolves FC": { "atk": 1.04, "def": 1.10 }
  },
  "ELITE": {
    "Aalesunds FK": { "atk": 0.88, "def": 1.18 }, "Bodø/Glimt": { "atk": 1.42, "def": 0.86 },
    "Fredrikstad FK": { "atk": 1.05, "def": 0.92 }, "HamKam": { "atk": 0.94, "def": 1.04 },
    "IK Start": { "atk": 0.90, "def": 1.10 }, "KFUM Oslo": { "atk": 1.02, "def": 0.98 },
    "Kristiansund BK": { "atk": 0.96, "def": 1.06 }, "Lillestrøm SK": { "atk": 1.00, "def": 1.14 },
    "Molde FK": { "atk": 1.28, "def": 0.94 }, "Rosenborg BK": { "atk": 1.15, "def": 1.02 },
    "Sandefjord Fotball": { "atk": 0.98, "def": 1.12 }, "Sarpsborg 08": { "atk": 1.10, "def": 1.16 },
    "SK Brann": { "atk": 1.26, "def": 0.90 }, "Tromsø IL": { "atk": 0.92, "def": 1.00 },
    "Vålerenga IF": { "atk": 1.12, "def": 0.95 }, "Viking FK": { "atk": 1.22, "def": 0.96 }
  },
  "ALLSV": {
    "AIK": { "atk": 1.14, "def": 0.94 }, "BK Häcken": { "atk": 1.22, "def": 0.92 },
    "Degerfors IF": { "atk": 0.86, "def": 1.12 }, "Djurgårdens IF": { "atk": 1.18, "def": 0.92 },
    "GAIS": { "atk": 1.00, "def": 1.02 }, "Halmstads BK": { "atk": 0.90, "def": 1.08 },
    "Hammarby IF": { "atk": 1.16, "def": 0.94 }, "IF Brommapojkarna": { "atk": 1.02, "def": 1.01 },
    "IF Elfsborg": { "atk": 1.14, "def": 0.94 }, "IFK Göteborg": { "atk": 1.04, "def": 0.99 },
    "IK Sirius": { "atk": 1.00, "def": 1.02 }, "Kalmar FF": { "atk": 0.94, "def": 1.06 },
    "Malmö FF": { "atk": 1.26, "def": 0.88 }, "Mjällby AIF": { "atk": 1.02, "def": 0.99 },
    "Örgryte IS": { "atk": 0.88, "def": 1.10 }, "Västerås SK": { "atk": 0.92, "def": 1.07 }
  },
  "SUI1": {
    "Basel": { "atk": 1.20, "def": 0.90 }, "BSC Young Boys": { "atk": 1.26, "def": 0.88 },
    "FC Lausanne-Sport": { "atk": 1.02, "def": 1.01 }, "FC Lugano": { "atk": 1.06, "def": 0.98 },
    "FC Luzern": { "atk": 1.00, "def": 1.02 }, "FC Sion": { "atk": 0.92, "def": 1.08 },
    "FC St. Gallen 1879": { "atk": 1.08, "def": 0.98 }, "FC Thun": { "atk": 0.96, "def": 1.04 },
    "FC Vaduz": { "atk": 0.90, "def": 1.10 }, "FC Zürich": { "atk": 1.10, "def": 0.96 },
    "Grasshopper Club Zürich": { "atk": 0.98, "def": 1.03 }, "Servette FC": { "atk": 1.12, "def": 0.95 }
  },
  "ABL": {
    "FK Austria Wien": { "atk": 1.05, "def": 1.05 }, "Grazer AK 1902": { "atk": 0.85, "def": 1.35 },
    "LASK": { "atk": 1.15, "def": 0.95 }, "Red Bull Salzburg": { "atk": 1.45, "def": 0.80 },
    "SC Austria Lustenau": { "atk": 0.78, "def": 1.45 }, "SCR Altach": { "atk": 0.80, "def": 1.30 },
    "SK Rapid Wien": { "atk": 1.20, "def": 0.98 }, "SK Sturm Graz": { "atk": 1.35, "def": 0.88 },
    "SV Ried": { "atk": 0.90, "def": 1.25 }, "TSV Hartberg": { "atk": 1.00, "def": 1.20 },
    "Wolfsberger AC": { "atk": 1.08, "def": 1.12 }, "WSG Tirol": { "atk": 0.92, "def": 1.30 }
  },
  "ARG": {
    "Aldosivi": { "atk": 0.85, "def": 1.30 }, "Argentinos Juniors": { "atk": 1.05, "def": 0.95 },
    "Atlético Tucumán": { "atk": 1.00, "def": 1.05 }, "Banfield": { "atk": 0.90, "def": 1.10 },
    "Barracas Central": { "atk": 0.85, "def": 1.15 }, "Boca Juniors": { "atk": 1.30, "def": 0.80 },
    "CA Independiente": { "atk": 1.10, "def": 0.90 }, "CA Lanús": { "atk": 1.10, "def": 1.00 },
    "CA Talleres": { "atk": 1.15, "def": 0.85 }, "Central Córdoba": { "atk": 0.90, "def": 1.10 },
    "Club Atlético Belgrano": { "atk": 1.00, "def": 1.00 }, "Club Atlético Platense": { "atk": 0.90, "def": 1.05 },
    "Club Atlético Unión de Santa Fe": { "atk": 0.95, "def": 1.00 }, "Defensa y Justicia": { "atk": 1.10, "def": 0.95 },
    "Deportivo Riestra": { "atk": 0.80, "def": 1.20 }, "Estudiantes de La Plata": { "atk": 1.20, "def": 0.85 },
    "Estudiantes de Río Cuarto": { "atk": 0.85, "def": 1.15 }, "Gimnasia y Esgrima": { "atk": 0.95, "def": 1.05 },
    "Gimnasia y Esgrima Mendoza": { "atk": 0.90, "def": 1.10 }, "Huracán": { "atk": 1.05, "def": 0.90 },
    "Independiente Rivadavia": { "atk": 0.85, "def": 1.20 }, "Instituto De Córdoba": { "atk": 0.95, "def": 1.05 },
    "Newell's Old Boys": { "atk": 1.00, "def": 1.00 }, "Racing Club": { "atk": 1.35, "def": 0.80 },
    "River Plate": { "atk": 1.40, "def": 0.75 }, "Rosario Central": { "atk": 1.05, "def": 0.95 },
    "San Lorenzo": { "atk": 1.05, "def": 0.90 }, "Sarmiento": { "atk": 0.80, "def": 1.20 },
    "Tigre": { "atk": 0.90, "def": 1.15 }, "Vélez Sarsfield": { "atk": 1.15, "def": 0.85 }
  },
  "CPA": {
    "Alianza Valledupar FC": { "atk": 0.693, "def": 1.231 }, "América de Cali": { "atk": 1.211, "def": 0.607 },
    "Atlético Bucaramanga": { "atk": 1.194, "def": 0.92 }, "Atlético Nacional": { "atk": 1.432, "def": 0.777 },
    "Boyacá Chicó FC": { "atk": 0.697, "def": 1.33 }, "Deportes Tolima": { "atk": 1.038, "def": 0.812 },
    "Deportivo Pasto": { "atk": 0.768, "def": 1.193 }, "Fortaleza FC": { "atk": 0.86, "def": 1.202 },
    "Cúcuta Deportivo": { "atk": 0.79, "def": 1.17 }, "Deportivo Cali": { "atk": 0.98, "def": 0.98 },
    "Deportivo Pereira": { "atk": 0.67, "def": 1.22 }, "Jaguares de Córdoba": { "atk": 0.76, "def": 1.16 },
    "Llaneros FC": { "atk": 0.81, "def": 1.09 }, "Rionegro Águilas Doradas": { "atk": 0.96, "def": 1.01 },
    "Independiente Medellín": { "atk": 1.323, "def": 0.87 }, "Independiente Santa Fe": { "atk": 1.329, "def": 0.747 },
    "Internacional de Bogotá": { "atk": 0.959, "def": 1.406 }, "Junior Barranquilla": { "atk": 1.183, "def": 0.96 },
    "Millonarios": { "atk": 1.161, "def": 0.706 }, "Once Caldas": { "atk": 0.914, "def": 1.035 }
  },
  // [NUEVO] Fuerza calculada de la tabla real 2026-27 (16 fechas jugadas, fuente Wikipedia).
  "TSL": {
    "Galatasaray": { "atk": 1.586, "def": 0.835 }, "Beşiktaş": { "atk": 1.670, "def": 0.751 },
    "Trabzonspor": { "atk": 1.425, "def": 0.490 }, "Amedspor": { "atk": 1.586, "def": 0.793 },
    "Fenerbahçe": { "atk": 1.629, "def": 0.626 }, "Kasımpaşa": { "atk": 0.960, "def": 0.668 },
    "Kocaelispor": { "atk": 0.891, "def": 0.623 }, "Başakşehir": { "atk": 1.294, "def": 1.044 },
    "Rizespor": { "atk": 0.919, "def": 1.002 }, "Göztepe": { "atk": 1.127, "def": 1.044 },
    "Gençlerbirliği": { "atk": 0.710, "def": 1.127 }, "Konyaspor": { "atk": 0.585, "def": 0.919 },
    "Çorum": { "atk": 1.002, "def": 1.461 }, "Erzurumspor": { "atk": 0.543, "def": 1.044 },
    "Alanyaspor": { "atk": 0.585, "def": 1.086 }, "Samsunspor": { "atk": 0.835, "def": 1.545 },
    "Gaziantep": { "atk": 0.501, "def": 1.169 }, "Eyüpspor": { "atk": 0.167, "def": 1.712 }
  },
  // [NUEVO] Plantel confirmado (fixture real 2026-27), fuerza neutra: sin backtest todavía.
  "T1L": {
    "Iğdır FK": { "atk": 1.0, "def": 1.0 }, "Fatih Karagümrük": { "atk": 1.0, "def": 1.0 },
    "Pendikspor": { "atk": 1.0, "def": 1.0 }, "Batman Petrolspor": { "atk": 1.0, "def": 1.0 },
    "Antalyaspor": { "atk": 1.0, "def": 1.0 }, "Ankara Keçiörengücü": { "atk": 1.0, "def": 1.0 },
    "Bandırmaspor": { "atk": 1.0, "def": 1.0 }, "İstanbulspor": { "atk": 1.0, "def": 1.0 },
    "Sarıyer": { "atk": 1.0, "def": 1.0 }, "Muğlaspor": { "atk": 1.0, "def": 1.0 },
    "Ümraniyespor": { "atk": 1.0, "def": 1.0 }, "Mardin 1969": { "atk": 1.0, "def": 1.0 },
    "Boluspor": { "atk": 1.0, "def": 1.0 }, "Manisa FK": { "atk": 1.0, "def": 1.0 },
    "Vanspor FK": { "atk": 1.0, "def": 1.0 }, "Kayserispor": { "atk": 1.0, "def": 1.0 },
    "Sivasspor": { "atk": 1.0, "def": 1.0 }, "Esenler Erokspor": { "atk": 1.0, "def": 1.0 },
    "Bodrum FK": { "atk": 1.0, "def": 1.0 }, "Bursaspor": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel confirmado (20 clubes 2026-27), fuerza neutra: sin backtest todavía.
  "J1L": {
    "Kashima Antlers": { "atk": 1.0, "def": 1.0 }, "Urawa Red Diamonds": { "atk": 1.0, "def": 1.0 },
    "Kashiwa Reysol": { "atk": 1.0, "def": 1.0 }, "FC Tokyo": { "atk": 1.0, "def": 1.0 },
    "Tokyo Verdy": { "atk": 1.0, "def": 1.0 }, "FC Machida Zelvia": { "atk": 1.0, "def": 1.0 },
    "Kawasaki Frontale": { "atk": 1.0, "def": 1.0 }, "Yokohama F. Marinos": { "atk": 1.0, "def": 1.0 },
    "Shimizu S-Pulse": { "atk": 1.0, "def": 1.0 }, "Nagoya Grampus": { "atk": 1.0, "def": 1.0 },
    "Kyoto Sanga F.C.": { "atk": 1.0, "def": 1.0 }, "Gamba Osaka": { "atk": 1.0, "def": 1.0 },
    "Cerezo Osaka": { "atk": 1.0, "def": 1.0 }, "Vissel Kobe": { "atk": 1.0, "def": 1.0 },
    "Fagiano Okayama": { "atk": 1.0, "def": 1.0 }, "Sanfrecce Hiroshima": { "atk": 1.0, "def": 1.0 },
    "Avispa Fukuoka": { "atk": 1.0, "def": 1.0 }, "Mito HollyHock": { "atk": 1.0, "def": 1.0 },
    "V-Varen Nagasaki": { "atk": 1.0, "def": 1.0 }, "JEF United Chiba": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel confirmado (12 clubes, sin Western United), fuerza neutra: sin backtest todavía.
  "ALM": {
    "Adelaide United": { "atk": 1.0, "def": 1.0 }, "Auckland FC": { "atk": 1.0, "def": 1.0 },
    "Brisbane Roar": { "atk": 1.0, "def": 1.0 }, "Central Coast Mariners": { "atk": 1.0, "def": 1.0 },
    "Macarthur FC": { "atk": 1.0, "def": 1.0 }, "Melbourne City": { "atk": 1.0, "def": 1.0 },
    "Melbourne Victory": { "atk": 1.0, "def": 1.0 }, "Newcastle Jets": { "atk": 1.0, "def": 1.0 },
    "Perth Glory": { "atk": 1.0, "def": 1.0 }, "Sydney FC": { "atk": 1.0, "def": 1.0 },
    "Wellington Phoenix": { "atk": 1.0, "def": 1.0 }, "Western Sydney Wanderers": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Formato nuevo 2026-27 (15 equipos, varios con equipo reserva/U23), fuerza neutra.
  "CPL": {
    "RSCA Futures": { "atk": 1.0, "def": 1.0 }, "Beerschot": { "atk": 1.0, "def": 1.0 },
    "Club Brugge NXT": { "atk": 1.0, "def": 1.0 }, "KAS Eupen": { "atk": 1.0, "def": 1.0 },
    "RFC Liège": { "atk": 1.0, "def": 1.0 }, "FCV Dender EH": { "atk": 1.0, "def": 1.0 },
    "Jong Genk": { "atk": 1.0, "def": 1.0 }, "Jong Gent": { "atk": 1.0, "def": 1.0 },
    "Sporting Lokeren": { "atk": 1.0, "def": 1.0 }, "RFC Seraing": { "atk": 1.0, "def": 1.0 },
    "Francs Borains": { "atk": 1.0, "def": 1.0 }, "Lierse Kempenzonen": { "atk": 1.0, "def": 1.0 },
    "Patro Eisden": { "atk": 1.0, "def": 1.0 }, "RWDM": { "atk": 1.0, "def": 1.0 },
    "Lommel SK": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel confirmado (12 clubes 2026-27), fuerza neutra: sin backtest todavía.
  "DSL": {
    "AC Horsens": { "atk": 1.0, "def": 1.0 }, "AGF": { "atk": 1.0, "def": 1.0 },
    "Brøndby IF": { "atk": 1.0, "def": 1.0 }, "FC Copenhagen": { "atk": 1.0, "def": 1.0 },
    "FC Midtjylland": { "atk": 1.0, "def": 1.0 }, "FC Nordsjælland": { "atk": 1.0, "def": 1.0 },
    "Lyngby BK": { "atk": 1.0, "def": 1.0 }, "Odense Boldklub": { "atk": 1.0, "def": 1.0 },
    "Randers FC": { "atk": 1.0, "def": 1.0 }, "Silkeborg IF": { "atk": 1.0, "def": 1.0 },
    "SønderjyskE": { "atk": 1.0, "def": 1.0 }, "Viborg FF": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel parcialmente confirmado (fixtures/noticias reales 2026-27) — a verificar.
  "EL1": {
    "AFC Wimbledon": { "atk": 1.0, "def": 1.0 }, "Mansfield Town": { "atk": 1.0, "def": 1.0 },
    "Barnsley": { "atk": 1.0, "def": 1.0 }, "MK Dons": { "atk": 1.0, "def": 1.0 },
    "Blackpool": { "atk": 1.0, "def": 1.0 }, "Notts County": { "atk": 1.0, "def": 1.0 },
    "Bradford City": { "atk": 1.0, "def": 1.0 }, "Oxford United": { "atk": 1.0, "def": 1.0 },
    "Bromley": { "atk": 1.0, "def": 1.0 }, "Peterborough United": { "atk": 1.0, "def": 1.0 },
    "Stevenage": { "atk": 1.0, "def": 1.0 }, "Stockport County": { "atk": 1.0, "def": 1.0 },
    "Wigan Athletic": { "atk": 1.0, "def": 1.0 }, "Wycombe Wanderers": { "atk": 1.0, "def": 1.0 },
    "Leicester City": { "atk": 1.0, "def": 1.0 }, "Sheffield Wednesday": { "atk": 1.0, "def": 1.0 },
    "Cambridge United": { "atk": 1.0, "def": 1.0 }, "Huddersfield Town": { "atk": 1.0, "def": 1.0 },
    "Burton Albion": { "atk": 1.0, "def": 1.0 }, "Plymouth Argyle": { "atk": 1.0, "def": 1.0 },
    "Doncaster Rovers": { "atk": 1.0, "def": 1.0 }, "Reading": { "atk": 1.0, "def": 1.0 },
    "Wrexham": { "atk": 1.0, "def": 1.0 }, "Charlton Athletic": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel parcialmente confirmado (fixtures/noticias reales 2026-27) — a verificar.
  "EL2": {
    "Rochdale": { "atk": 1.0, "def": 1.0 }, "Newport County": { "atk": 1.0, "def": 1.0 },
    "York City": { "atk": 1.0, "def": 1.0 }, "Crawley Town": { "atk": 1.0, "def": 1.0 },
    "Crewe Alexandra": { "atk": 1.0, "def": 1.0 }, "Gillingham": { "atk": 1.0, "def": 1.0 },
    "Walsall": { "atk": 1.0, "def": 1.0 }, "Grimsby Town": { "atk": 1.0, "def": 1.0 },
    "Exeter City": { "atk": 1.0, "def": 1.0 }, "Northampton Town": { "atk": 1.0, "def": 1.0 },
    "Swindon Town": { "atk": 1.0, "def": 1.0 }, "Tranmere Rovers": { "atk": 1.0, "def": 1.0 },
    "Shrewsbury Town": { "atk": 1.0, "def": 1.0 }, "Bristol Rovers": { "atk": 1.0, "def": 1.0 },
    "Rotherham United": { "atk": 1.0, "def": 1.0 }, "Port Vale": { "atk": 1.0, "def": 1.0 },
    "Accrington Stanley": { "atk": 1.0, "def": 1.0 }, "Oldham Athletic": { "atk": 1.0, "def": 1.0 },
    "Colchester United": { "atk": 1.0, "def": 1.0 }, "Fleetwood Town": { "atk": 1.0, "def": 1.0 },
    "Barrow": { "atk": 1.0, "def": 1.0 }, "Morecambe": { "atk": 1.0, "def": 1.0 },
    "Chesterfield": { "atk": 1.0, "def": 1.0 }, "Harrogate Town": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel confirmado (lista oficial 2026-27), fuerza neutra: sin backtest todavía.
  "FL2": {
    "AS Saint-Étienne": { "atk": 1.0, "def": 1.0 }, "US Boulogne": { "atk": 1.0, "def": 1.0 },
    "Clermont Foot 63": { "atk": 1.0, "def": 1.0 }, "Dijon FCO": { "atk": 1.0, "def": 1.0 },
    "USL Dunkerque": { "atk": 1.0, "def": 1.0 }, "EA Guingamp": { "atk": 1.0, "def": 1.0 },
    "FC Annecy": { "atk": 1.0, "def": 1.0 }, "FC Metz": { "atk": 1.0, "def": 1.0 },
    "FC Nantes": { "atk": 1.0, "def": 1.0 }, "Grenoble Foot": { "atk": 1.0, "def": 1.0 },
    "Montpellier HSC": { "atk": 1.0, "def": 1.0 }, "AS Nancy Lorraine": { "atk": 1.0, "def": 1.0 },
    "Pau FC": { "atk": 1.0, "def": 1.0 }, "Red Star FC": { "atk": 1.0, "def": 1.0 },
    "Stade de Reims": { "atk": 1.0, "def": 1.0 }, "FC Sochaux": { "atk": 1.0, "def": 1.0 },
    "Rodez AF": { "atk": 1.0, "def": 1.0 }, "FC Martigues": { "atk": 1.0, "def": 1.0 }
  },
  // [CORREGIDO 2026-27] 18 clubes. Se agregó VfL Osnabrück (ascendido) y se quitó
  // SSV Ulm 1846 (no está en la 2. Bundesliga 2026-27). Se mantiene Preußen Münster.
  "BL2DE": {
    "1. FC Heidenheim": { "atk": 1.0, "def": 1.0 },
    "1. FC Kaiserslautern": { "atk": 1.0, "def": 1.0 },
    "1. FC Magdeburg": { "atk": 1.0, "def": 1.0 },
    "1. FC Nürnberg": { "atk": 1.0, "def": 1.0 },
    "Arminia Bielefeld": { "atk": 1.0, "def": 1.0 },
    "Eintracht Braunschweig": { "atk": 1.0, "def": 1.0 },
    "Energie Cottbus": { "atk": 1.0, "def": 1.0 },
    "FC St. Pauli": { "atk": 1.0, "def": 1.0 },
    "Hannover 96": { "atk": 1.0, "def": 1.0 },
    "Hertha BSC": { "atk": 1.0, "def": 1.0 },
    "Holstein Kiel": { "atk": 1.0, "def": 1.0 },
    "Preußen Münster": { "atk": 1.0, "def": 1.0 },
    "SG Dynamo Dresden": { "atk": 1.0, "def": 1.0 },
    "SpVgg Greuther Fürth": { "atk": 1.0, "def": 1.0 },
    "SV Darmstadt 98": { "atk": 1.0, "def": 1.0 },
    "VfL Bochum": { "atk": 1.0, "def": 1.0 },
    "VfL Osnabrück": { "atk": 1.0, "def": 1.0 },
    "VfL Wolfsburg": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel por conocimiento general (NO buscado en vivo) — verificar con verificar-equipos.html.
  "SB": {
    "Sampdoria": { "atk": 1.0, "def": 1.0 }, "Palermo": { "atk": 1.0, "def": 1.0 },
    "Cesena": { "atk": 1.0, "def": 1.0 }, "Modena": { "atk": 1.0, "def": 1.0 },
    "Catanzaro": { "atk": 1.0, "def": 1.0 }, "Spezia": { "atk": 1.0, "def": 1.0 },
    "Bari": { "atk": 1.0, "def": 1.0 }, "Cittadella": { "atk": 1.0, "def": 1.0 },
    "Carrarese": { "atk": 1.0, "def": 1.0 }, "Frosinone": { "atk": 1.0, "def": 1.0 },
    "Juve Stabia": { "atk": 1.0, "def": 1.0 }, "Mantova": { "atk": 1.0, "def": 1.0 },
    "Reggiana": { "atk": 1.0, "def": 1.0 }, "Salernitana": { "atk": 1.0, "def": 1.0 },
    "Südtirol": { "atk": 1.0, "def": 1.0 }, "Cosenza": { "atk": 1.0, "def": 1.0 },
    "Avellino": { "atk": 1.0, "def": 1.0 }, "Empoli": { "atk": 1.0, "def": 1.0 },
    "Venezia": { "atk": 1.0, "def": 1.0 }, "Virtus Entella": { "atk": 1.0, "def": 1.0 }
  },
  // [CORREGIDO 2026-27] 20 clubes reales. Se quitaron los que subieron a Eredivisie
  // (ADO Den Haag, SC Cambuur, SC Telstar, Willem II, FC Groningen) y se agregaron
  // los que faltaban (Almere City, FC Volendam, Heracles, NAC Breda, RKC Waalwijk).
  // Jong PSV SÍ se mantiene (equipo filial, no puede jugar Eredivisie).
  "EDV": {
    "Almere City FC": { "atk": 1.0, "def": 1.0 },
    "De Graafschap": { "atk": 1.0, "def": 1.0 },
    "FC Den Bosch": { "atk": 1.0, "def": 1.0 },
    "FC Dordrecht": { "atk": 1.0, "def": 1.0 },
    "FC Eindhoven": { "atk": 1.0, "def": 1.0 },
    "FC Emmen": { "atk": 1.0, "def": 1.0 },
    "FC Volendam": { "atk": 1.0, "def": 1.0 },
    "Helmond Sport": { "atk": 1.0, "def": 1.0 },
    "Heracles Almelo": { "atk": 1.0, "def": 1.0 },
    "Jong Ajax": { "atk": 1.0, "def": 1.0 },
    "Jong AZ": { "atk": 1.0, "def": 1.0 },
    "Jong PSV": { "atk": 1.0, "def": 1.0 },
    "Jong Utrecht": { "atk": 1.0, "def": 1.0 },
    "MVV Maastricht": { "atk": 1.0, "def": 1.0 },
    "NAC Breda": { "atk": 1.0, "def": 1.0 },
    "RKC Waalwijk": { "atk": 1.0, "def": 1.0 },
    "Roda JC Kerkrade": { "atk": 1.0, "def": 1.0 },
    "TOP Oss": { "atk": 1.0, "def": 1.0 },
    "Vitesse": { "atk": 1.0, "def": 1.0 },
    "VVV-Venlo": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel por conocimiento general (NO buscado en vivo) — verificar con verificar-equipos.html.
  "LP2": {
    "Feirense": { "atk": 1.0, "def": 1.0 }, "Académico de Viseu": { "atk": 1.0, "def": 1.0 },
    "Benfica B": { "atk": 1.0, "def": 1.0 }, "Sporting CP B": { "atk": 1.0, "def": 1.0 },
    "FC Porto B": { "atk": 1.0, "def": 1.0 }, "Länk Vilaverdense": { "atk": 1.0, "def": 1.0 },
    "CS Marítimo": { "atk": 1.0, "def": 1.0 }, "FC Penafiel": { "atk": 1.0, "def": 1.0 },
    "Torreense": { "atk": 1.0, "def": 1.0 }, "Vizela": { "atk": 1.0, "def": 1.0 },
    "Moreirense": { "atk": 1.0, "def": 1.0 }, "Leixões": { "atk": 1.0, "def": 1.0 },
    "Mafra": { "atk": 1.0, "def": 1.0 }, "Nacional": { "atk": 1.0, "def": 1.0 },
    "Oliveirense": { "atk": 1.0, "def": 1.0 }, "Trofense": { "atk": 1.0, "def": 1.0 },
    "Alverca": { "atk": 1.0, "def": 1.0 }, "Chaves": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel por conocimiento general (liga estable, 12 equipos) — verificar con verificar-equipos.html.
  "KL1": {
    "FC Seoul": { "atk": 1.0, "def": 1.0 }, "Jeonbuk Hyundai Motors": { "atk": 1.0, "def": 1.0 },
    "Ulsan HD": { "atk": 1.0, "def": 1.0 }, "Pohang Steelers": { "atk": 1.0, "def": 1.0 },
    "Daegu FC": { "atk": 1.0, "def": 1.0 }, "Gwangju FC": { "atk": 1.0, "def": 1.0 },
    "Incheon United": { "atk": 1.0, "def": 1.0 }, "Daejeon Hana Citizen": { "atk": 1.0, "def": 1.0 },
    "Gangwon FC": { "atk": 1.0, "def": 1.0 }, "Suwon FC": { "atk": 1.0, "def": 1.0 },
    "FC Anyang": { "atk": 1.0, "def": 1.0 }, "Jeju United": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel por conocimiento general (NO buscado en vivo) — verificar con verificar-equipos.html.
  "LPC": {
    "Colo-Colo": { "atk": 1.0, "def": 1.0 }, "Universidad de Chile": { "atk": 1.0, "def": 1.0 },
    "Universidad Católica": { "atk": 1.0, "def": 1.0 }, "Palestino": { "atk": 1.0, "def": 1.0 },
    "Huachipato": { "atk": 1.0, "def": 1.0 }, "Cobresal": { "atk": 1.0, "def": 1.0 },
    "Unión Española": { "atk": 1.0, "def": 1.0 }, "Everton de Viña del Mar": { "atk": 1.0, "def": 1.0 },
    "Audax Italiano": { "atk": 1.0, "def": 1.0 }, "Ñublense": { "atk": 1.0, "def": 1.0 },
    "Coquimbo Unido": { "atk": 1.0, "def": 1.0 }, "O'Higgins": { "atk": 1.0, "def": 1.0 },
    "Deportes La Serena": { "atk": 1.0, "def": 1.0 }, "Deportes Iquique": { "atk": 1.0, "def": 1.0 },
    "Unión La Calera": { "atk": 1.0, "def": 1.0 }, "Universidad de Concepción": { "atk": 1.0, "def": 1.0 }
  },
  // [NUEVO] Plantel por conocimiento general (NO buscado en vivo) — verificar con verificar-equipos.html.
  "SET": {
    "Örebro SK": { "atk": 1.0, "def": 1.0 }, "GAIS": { "atk": 1.0, "def": 1.0 },
    "Helsingborgs IF": { "atk": 1.0, "def": 1.0 }, "Landskrona BoIS": { "atk": 1.0, "def": 1.0 },
    "Örgryte IS": { "atk": 1.0, "def": 1.0 }, "Utsiktens BK": { "atk": 1.0, "def": 1.0 },
    "Degerfors IF": { "atk": 1.0, "def": 1.0 }, "Sandvikens IF": { "atk": 1.0, "def": 1.0 },
    "Trelleborgs FF": { "atk": 1.0, "def": 1.0 }, "Östers IF": { "atk": 1.0, "def": 1.0 },
    "IFK Värnamo": { "atk": 1.0, "def": 1.0 }, "Jönköpings Södra": { "atk": 1.0, "def": 1.0 },
    "Umeå FC": { "atk": 1.0, "def": 1.0 }, "Skövde AIK": { "atk": 1.0, "def": 1.0 },
    "Varbergs BoIS": { "atk": 1.0, "def": 1.0 }, "Gefle IF": { "atk": 1.0, "def": 1.0 }
  }
};

export const TEAM_ALIASES = {
  'Inter Miami': 'Inter Miami CF', 'LAFC': 'Los Angeles FC', 'LA Galaxy': 'LA Galaxy',
  'NYCFC': 'New York City FC', 'NY Red Bulls': 'New York Red Bulls',
  'Seattle Sounders': 'Seattle Sounders FC', 'Vancouver': 'Vancouver Whitecaps',
  'America': 'Club América', 'Chivas': 'CD Guadalajara',
  'Cruz Azul CDMX': 'Cruz Azul', 'Tigres': 'Tigres UANL',
  'Atletico Nacional': 'Atlético Nacional', 'America de Cali': 'América de Cali',
  'Santa Fe': 'Independiente Santa Fe', 'Medellin': 'Independiente Medellín',
  'Junior': 'Junior Barranquilla',
  'PSG': 'Paris Saint-Germain', 'Marseille': 'Olympique de Marseille', 'Lyon': 'Olympique Lyonnais',
  'Sporting Lisbon': 'Sporting CP', 'Porto': 'FC Porto', 'Benfica Lisbon': 'Benfica',
  'Nürnberg': '1. FC Nürnberg', 'Kaiserslautern': '1. FC Kaiserslautern', 'Magdeburg': '1. FC Magdeburg',
  'Heidenheim': '1. FC Heidenheim', 'St. Pauli': 'FC St. Pauli', 'Osnabrück': 'VfL Osnabrück',
  'Braunschweig': 'Eintracht Braunschweig', 'Cottbus': 'Energie Cottbus', 'Fürth': 'SpVgg Greuther Fürth',
  'Bochum': 'VfL Bochum 1848', 'Dresden': 'SG Dynamo Dresden', 'Darmstadt': 'Darmstadt 98',
  'Hamburg': 'Hamburger SV', 'Schalke': 'Schalke 04', 'Düsseldorf': 'Fortuna Düsseldorf', 'Paderborn': 'SC Paderborn'
};

export const HOME_ADVANTAGE = {
  "PL": 1.078, "BL1": 1.185, "SA": 1.087, "PD": 1.419, "FL1": 1.203,
  "DED": 1.113, "BSA": 1.317, "ELC": 1.142, "JPL": 1.085, "MXL": 1.281,
  "LIB": 1.25, "MLS": 1.303, "BSB": 1.435, "PPT": 1.373, "EKS": 1.229,
  "SPL": 1.165, "CDR": 1.2, "SPFL": 1.25, "SD2": 1.25, "UCL": 1.2,
  "UEL": 1.2, "COPPAITALIA": 1.2, "ABL": 1.439, "ARG": 1.196, "CPA": 1.263,
  "ELITE": 1.285, "ALLSV": 1.093, "NPLQLD": 1.25, "SUI1": 1.05,
  "TSL": 1.25, "T1L": 1.25, "J1L": 1.20, "ALM": 1.20, "CPL": 1.25,
  "DSL": 1.20, "EL1": 1.30, "EL2": 1.30, "FL2": 1.25, "BL2DE": 1.30,
  "SB": 1.20, "EDV": 1.25, "LP2": 1.25, "KL1": 1.20, "LPC": 1.30, "SET": 1.25
};


export const DIXON_COLES_RHO = {
   "PL": -0.065, "BL1": -0.085, "SA": -0.130, "PD": -0.098, "FL1": -0.105,
  "DED": -0.072, "BSA": -0.090, "ELC": -0.078, "JPL": -0.082, "MXL": -0.095,
  "LIB": -0.088, "MLS": -0.070, "BSB": -0.092, "PPT": -0.080, "EKS": -0.085,
  "SPL": -0.075, "CDR": -0.050, "SPFL": -0.080, "SD2": -0.085, "UCL": -0.070,
  "UEL": -0.078, "COPPAITALIA": -0.090, "ABL": -0.058, "ARG": -0.070, "CPA": -0.095,
  "ELITE": -0.080, "ALLSV": -0.080, "NPLQLD": -0.100, "SUI1": -0.090,
  "TSL": -0.085, "T1L": -0.090, "J1L": -0.085, "ALM": -0.090, "CPL": -0.085,
  "DSL": -0.080, "EL1": -0.095, "EL2": -0.095, "FL2": -0.090, "BL2DE": -0.075,
  "SB": -0.085, "EDV": -0.090, "LP2": -0.090, "KL1": -0.085, "LPC": -0.095, "SET": -0.090,
  "default": -0.100
};


export const PLATT_PARAMS = {
  goals15: { A: 0.951, B: -0.038 },
  goals25: { A: 0.933, B: -0.055 },
  goals35: { A: 0.933, B: -0.055 },
  goals45: { A: 0.940, B: -0.045 },
  btts: { A: 0.956, B: -0.034 },
  corners: { A: 0.970, B: -0.022 },
  goals_ht05: { A: 0.960, B: -0.030 },
  goals_ht15: { A: 0.938, B: -0.048 },
  resultado: { A: 0.918, B: -0.068 }
};

export const CORNER_HOME_BIAS = 1.12;
// Overrides de sesgo local de córners por liga (ninguna liga activa lo necesita hoy).
export const CORNER_HOME_BIAS_LEAGUE = {};

export const BZZOIRO_COUNTRY = {
   PL: 'England', ELC: 'England',
  BL1: 'Germany',
  SA: 'Italy', COPPAITALIA: 'Italy',
  PD: 'Spain', SD2: 'Spain', CDR: 'Spain',
  FL1: 'France',
  DED: 'Netherlands',
  BSA: 'Brazil', BSB: 'Brazil',
  MXL: 'Mexico',
  JPL: 'Belgium',
  MLS: 'USA',
  PPT: 'Portugal',
  EKS: 'Poland',
  SPL: 'Saudi Arabia',
  SPFL: 'Scotland',
  NPLQLD: 'Australia',
  ELITE: 'Norway',
  ALLSV: 'Sweden',
  SUI1: 'Switzerland',
  ABL: 'Austria',
  ARG: 'Argentina',
  CPA: 'Colombia',
  TSL: 'Turkey', T1L: 'Turkey',
  J1L: 'Japan',
  ALM: 'Australia',
  CPL: 'Belgium',
  DSL: 'Denmark', EL1: 'England', EL2: 'England', FL2: 'France', BL2DE: 'Germany',
  SB: 'Italy', EDV: 'Netherlands', LP2: 'Portugal', KL1: 'South Korea', LPC: 'Chile', SET: 'Sweden'
};


// ============================================================================
// CONFIGURACIÓN COMPARTIDA
// ============================================================================
export const MODEL_VERSION = 2;

export const DEFAULT_HOME_ADV = 1.25;
export const DEFAULT_RHO = -0.10;
export const HA_MIN = 1.05, HA_MAX = 1.45;
export const RHO_MIN = -0.20, RHO_MAX = 0.05;

export const RATING_SHRINK = 0.85;
export const RATING_MIN = 0.45, RATING_MAX = 1.90;

export const LIVE_PRIOR_GAMES = 4;
export const GOALS_AVG_PRIOR_MATCHES = 20;

export const ML_MAX_WEIGHT = 0.6;

export const RATINGS_PRIOR_JUEGOS = 6;
export const RATINGS_HALFLIFE_DIAS = 60;
export const CORNER_PRIOR_MATCHES = 20;

export const CORNER_RATINGS_PRIOR_JUEGOS = 8;
export const CORNER_RATINGS_HALFLIFE_DIAS = 90;

export const CALIB_HALFLIFE_DIAS = 90;

export const KELLY_FRACTION = 0.25;
export const STAKE_MAX_PCT = 3;

export const FILTRO_EV = 1.05;

export const FILTRO_EV_POR_MERCADO = {
  '1X2': 1.07,
  '1X': 1.04,
  'X2': 1.04,
  'Over 1.5': 1.10,
  'Over 2.5': 1.05,
  'Over 3.5': 1.07,
  'Under 1.5': 1.10,
  'Under 2.5': 1.08,
  'Under 3.5': 1.08,
  'BTTS Sí': 1.06,
  'BTTS No': 1.10,
  'Córners': 1.10,
  'default': 1.05,
};

export function getFiltroEV(mercado) {
  return FILTRO_EV_POR_MERCADO[mercado] ?? FILTRO_EV_POR_MERCADO.default;
}

export const SHRINK_ALPHA = 0.15;

export const UMBRALES_POR_LIGA = {
  PL:  { umbral1x2: 50, umbralGoles: 75, umbralCorners: 75, umbralBtss: 70, cornersVisitante: false },
  BSB: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: true },
  ARG: { umbral1x2: 55, umbralGoles: 65, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  MLS: { umbral1x2: 50, umbralGoles: 65, umbralCorners: 75, umbralBtss: 65, cornersVisitante: false },
  BSA: { umbral1x2: 50, umbralGoles: 65, umbralCorners: 75, umbralBtss: 65, cornersVisitante: true },
  CPA: { umbral1x2: 50, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  MXL: { umbral1x2: 50, umbralGoles: 65, umbralCorners: 75, umbralBtss: 65, cornersVisitante: true },
  ELC: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  PPT: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  FL1: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  JPL: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  BL1: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  SUI1: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: false },
  DEFAULT: { umbral1x2: 45, umbralGoles: 60, umbralCorners: 75, umbralBtss: 60, cornersVisitante: true },
};
 

export function getUmbrales(leagueKey) {
  const liga = UMBRALES_POR_LIGA[leagueKey] || {};
  return { ...UMBRALES_POR_LIGA.DEFAULT, ...liga };
}

// ============================================================================
// CALIBRACIÓN SELECTIVA POR LIGA
// ============================================================================
export const CALIBRACION_POR_LIGA = {
  MLS: false,
  CPA: false,
  BL2: false,
  PPT: false,
  // MXL y FL1 quedan con calibración activa (true por defecto)
};

export function usaCalibracion(leagueKey) {
  return CALIBRACION_POR_LIGA[leagueKey] !== false;
}
