/** Priority 3H research order and qualified evidence notes. */
export const PRIORITY_3H_CODES=Object.freeze(["BLZ","BAN","ARU","DMA","SRI","ERI","LAO","COK","SAM","MNG","ASA","BHU","MAC","STP","DJI","BRU","PAK","TGA","SOM","GIB"] as const);
export const PRIORITY_3H_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "BLZ:national-cup": {
    "scope": "PLB official statutes establish league championship; no separate current senior national knockout found. Opening/closing playoffs and regional Concacaf Central American Cup do not fill the slot.",
    "sourceUrl": "https://plbd1.com/regulations-statutes-of-the-premier-league-of-belize",
    "corroborationUrl": "https://www.rsssf.org/tablesb/belize2027.html"
  },
  "BAN:league-1": {
    "scope": "BFF 2026/27 tender uses Bangladesh Football League name (formerly Premier League); no new duplicate identity for naming change.",
    "sourceUrl": "https://www.bff.com.bd/category/circulars"
  },
  "BAN:national-cup": {
    "scope": "BFF distinguishes Federation Cup from Challenge Cup; 2026/27 participation reported as top-tier clubs. Count established principal federation cup identity, not an assertion of open cross-tier entry.",
    "sourceUrl": "https://www.bff.com.bd/category/circulars",
    "corroborationUrl": "https://www.thedailystar.net/sports/football/news/domestic-football-return-national-stadium-after-long-layoff-4271026"
  },
  "DMA:league-1": {
    "scope": "DFA official historical identity corroborated by 2026 league results.",
    "sourceUrl": "https://www.dominicafa.com/",
    "corroborationUrl": "https://www.rsssf.org/tablesd/domi2026.html"
  },
  "DMA:national-cup": {
    "scope": "2026 DFA Champions Cup reported by media and listed as President's Cup by RSSSF; earlier Premier President's Cup is a premier-clubs tournament. Direct federation rules and separate national cup scope not confirmed. Retain MISSING; do not assume two names mean separate competitions.",
    "sourceUrl": "https://www.dominicanews.dm/news/dublanc-fc-storms-back-to-claim-dfa-champions-cup-with-6-2-victory-over-we-unite",
    "corroborationUrl": "https://www.rsssf.org/tablesd/domicuphist.html"
  },
  "SRI:national-cup": {
    "scope": "FFSL revival of FA Cup Inter-Club Tournament 2026/27 announced in media with affiliated league participation. Statutes art.72 p30 establish generic knockout competition authority, not named current edition. Record UNKNOWN evidence pending direct named federation confirmation; no played edition asserted.",
    "sourceUrl": "https://www.dailymirror.lk/print/sports/FFSL-to-revive-FA-Cup-after-five-year-gap/323-341140",
    "corroborationUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Sri_Lanka/Statutes---Sri-Lanka.pdf#page=30"
  },
  "ERI:league-1": {
    "scope": "ENFF confirms 2026 Eritrean Club Championship, a national championship of qualified clubs, not a conventional single nationwide league. No group memberships imported.",
    "sourceUrl": "https://enff-online.com/altahrir-crowned-eritrean-club-champions-in-keren/",
    "corroborationUrl": "https://www.rsssf.org/tablese/erit2026.html"
  },
  "ERI:national-cup": {
    "scope": "No separate current national senior club cup established. National championship already occupies top-flight slot; CECAFA regional club competition does not qualify.",
    "sourceUrl": "https://enff-online.com/cecafa-announces-six-tournaments-for-2026-season/"
  },
  "LAO:national-cup": {
    "scope": "LFF official Prime Minister Cup competition page and 2024/25 regulations directory identify the cup; current 2026/27 edition not certified.",
    "sourceUrl": "https://laoff.org.la/en/competition/the_lao_prime_minister_cup",
    "corroborationUrl": "https://laoff.org.la/en/download"
  },
  "COK:league-1": {
    "scope": "CIFA confirms 2026 Rarotonga Round Cup champions and continental qualification; OFC describes it as national league. Round Cup is not the knockout cup.",
    "sourceUrl": "https://www.cookislandsfootball.com/avatiu-fc-and-nikao-sokattak-fc-set-sights-on-2027-ofc-champions-league-campaign/",
    "corroborationUrl": "https://www.oceaniafootball.com/cook-islands/"
  },
  "COK:national-cup": {
    "scope": "OFC confirms separate end-of-season national knockout; 2026 final reported independently. National competition on main island, not a claim that every island association participates.",
    "sourceUrl": "https://www.oceaniafootball.com/cook-islands/",
    "corroborationUrl": "https://www.cookislandsnews.com/internal/sport/soccer/avatiu-fc-and-nikao-sokattak-fc-crowned-knock-out-champions/"
  },
  "SAM:league-1": {
    "scope": "FFS official senior national league identity confirmed historically; 2026 domestic circular and Upolu Premier League results corroborate continued activity, without treating island leagues as a conventional unified nationwide schedule.",
    "sourceUrl": "https://www.footballsamoa.ws/2019-national-league-kicks-off/",
    "corroborationUrl": "https://rsssf.org/tabless/samoa2026.html"
  },
  "SAM:national-cup": {
    "scope": "FFS 2020 regulation clause 4.8 confirms historic cross-tier knockout identity, but no current senior cup edition verified. Keep MISSING for current coverage, not permanent absence.",
    "sourceUrl": "https://www.footballsamoa.ws/cms/wp-content/uploads/2020/09/National-League-Regulation-2020.pdf#page=5",
    "corroborationUrl": "https://www.footballsamoa.ws/category/samoa-cup"
  },
  "MNG:league-1": {
    "scope": "AFC current league scores confirm Premier League identity; 2026 interim league reported, no format or season continuity inferred.",
    "sourceUrl": "https://www.the-afc.com/ar/livescores/asian_leagues/association/MA20",
    "corroborationUrl": "https://www.mongolianfootball.com/"
  },
  "MNG:national-cup": {
    "scope": "MFF statute 2026 art.75 p45 lists MFF Cup and National Cup separately, subject to resources. MFF Cup last documented in 2024 by RSSSF; no current edition and distinction verified. Keep MISSING pending classification and activity review.",
    "sourceUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Mongolia/MFF-Statutes-Edition-2026-ENGLISH.pdf#page=45",
    "corroborationUrl": "https://www.rsssf.org/tablesm/mongcuphist.html"
  },
  "ASA:league-1": {
    "scope": "FFAS official men's National League identity historical; 2025 league results and OFC 2026 qualifying representation corroborate identity; no current 2026 season asserted.",
    "sourceUrl": "https://www.ffas.as/pago-youth-repeats-as-2017-ffas-national-league-champions/",
    "corroborationUrl": "https://www.rsssf.org/tablesa/amsamoa2025.html"
  },
  "ASA:national-cup": {
    "scope": "OFC historical article describes President's Cup held during league rounds; 2024 results indicate challenge-trophy defenses. No current separate senior knockout verified. Retain MISSING.",
    "sourceUrl": "https://www.oceaniafootball.com/archives-5873/",
    "corroborationUrl": "https://www.rsssf.org/tablesa/amsamoa2024.html"
  },
  "BHU:national-cup": {
    "scope": "BFF documents regional President's Cup and other historic tournaments, but no current separate national club cup verified. Do not equate regional or limited invitational competitions with national cup.",
    "sourceUrl": "https://bhutanfootball.org/competition-department/domestic-competitions/"
  },
  "MAC:league-1": {
    "scope": "FIFA historic country report identifies Liga de Elite. 2026 league independently corroborated; FIFA PDF text accessible but screenshot redirected.",
    "sourceUrl": "https://img.fifa.com/image/upload/jlr5corccbsef4n4brde.pdf#page=37",
    "corroborationUrl": "https://www.macaufootball.com/eng/league-d1/2026"
  },
  "MAC:national-cup": {
    "scope": "FIFA historic country report identifies Taça de Macau; 2026 Taça da AF de Macau independently corroborated. Identity only, no current official rules or club allocation. Screenshot redirected.",
    "sourceUrl": "https://img.fifa.com/image/upload/jlr5corccbsef4n4brde.pdf#page=37",
    "corroborationUrl": "https://www.zerozero.co.ao/competicao/taca-da-associacao-de-futebol-de-macau"
  },
  "STP:league-1": {
    "scope": "Federation confirms national championship; 2026 final between island champions corroborated. Do not infer a single national round-robin.",
    "sourceUrl": "https://federacaosantomensefutebol.st/futebol-nacional/",
    "corroborationUrl": "https://futebolstp.com/2026/11/22/historico-1-o-de-maio-protagoniza-remontada-epica-e-conquista-o-campeonato-nacional-de-2026/"
  },
  "STP:national-cup": {
    "scope": "Federation confirms national cup; final played between regional cup winners on 28 Nov 2026, independently corroborated.",
    "sourceUrl": "https://federacaosantomensefutebol.st/futebol-nacional/",
    "corroborationUrl": "https://futebolstp.com/2026/11/28/di-maria-decide-nos-descontos-e-trindade-fc-conquista-a-taca-de-sao-tome-e-principe/"
  },
  "DJI:national-cup": {
    "scope": "Federation official historical cup page confirms identity; no complete current edition rules certified.",
    "sourceUrl": "https://fdf.dj/?page_id=86",
    "corroborationUrl": "https://www.rsssf.org/tablesd/dji2026.html"
  },
  "BRU:national-cup": {
    "scope": "FABD 2022 tournament rules confirm national knockout with league and district clubs; 2025 edition corroborated. No current 2026/27 edition certified.",
    "sourceUrl": "https://the-fabd.com/downloads/Rules%20and%20Regulation%20FA%20Cup%202022.pdf#page=1",
    "corroborationUrl": "https://www.rsssf.org/tablesb/bruneicuphist.html"
  },
  "PAK:league-1": {
    "scope": "Premier League historical identity not confirmed active; 2 Dec 2026 report states league wait continues. No invented current season or substitution by cup. Keep MISSING.",
    "sourceUrl": "https://tribune.com.pk/story/2643509/pff-turns-to-challenge-cup-as-league-wait-drags-on",
    "corroborationUrl": "https://pff.com.pk/"
  },
  "PAK:national-cup": {
    "scope": "PFF official 2026 National Challenge Cup revival, with 12 teams, independently confirmed by WAPDA. Established senior national cup (departmental participation), no open entry or current league claimed.",
    "sourceUrl": "https://pff.com.pk/nationalchallengecup2026-kickoff/",
    "corroborationUrl": "https://wapda.gov.pk/wapda-clinch-pff-national-challenge-cup-2026/"
  },
  "TGA:league-1": {
    "scope": "OFC confirms Tonga Major League title 2025. No current 2026 edition certified.",
    "sourceUrl": "https://www.oceaniafootball.com/nukuhetulu-fc-ready-for-history-making-ofc-mens-champions-league-debut/"
  },
  "TGA:national-cup": {
    "scope": "OFC confirms Challenge Cup separately from Major League title in 2025. Current edition rules not certified.",
    "sourceUrl": "https://www.oceaniafootball.com/nukuhetulu-fc-ready-for-history-making-ofc-mens-champions-league-debut/"
  }
});
