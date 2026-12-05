/** Priority 3G research order and qualified evidence notes. */
export const PRIORITY_3G_CODES=Object.freeze(["MLT","CUB","LCA","ATG","VIN","SWZ","PNG","GRN","AFG","SSD","BER","MDV","AND","BRB","MSR","CAM","TPE","NEP","MRI","CHA"] as const);
export const PRIORITY_3G_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "CUB:league-1": {
    "scope": "Campeonato Nacional de Liga 2025 is documented by RSSSF; direct federation or government competition evidence not retrieved, no 2026 edition verified. Retain identity UNKNOWN, not VERIFIED.",
    "sourceUrl": "https://www.rsssf.org/tablesc/cuba2025.html",
    "corroborationUrl": "https://www.sofascore.com/es-la/football/tournament/cuba/cuba-campeonato-nacional/32245"
  },
  "CUB:national-cup": {
    "scope": "No current separate senior national club cup identified; regional cups and Apertura/Clausura finals not substitutes.",
    "sourceUrl": "https://www.rsssf.org/tablesc/cuba2025.html"
  },
  "LCA:league-1": {
    "scope": "SLFA tournament directory identifies Premier League and First Division, historical 2021 record; no current 2026 season asserted.",
    "sourceUrl": "https://stluciafa.org/en/fixtures/tournaments"
  },
  "LCA:national-cup": {
    "scope": "SLFA directory lists Island Cup 2019/2021; current senior club scope and edition not certified. President's Cup is a club promotion qualifier, not a substitute. Retain MISSING.",
    "sourceUrl": "https://stluciafa.org/en/fixtures/tournaments",
    "corroborationUrl": "https://www.stluciafa.org/en/about-us/office-of-the-president/the-president-s-cup"
  },
  "VIN:national-cup": {
    "scope": "SVGFF describes national club championship and tiers; no separate current senior national club cup retrieved. Youth cups not counted.",
    "sourceUrl": "https://svgff.org/about/",
    "corroborationUrl": "https://thevincentian.com/footballers-receive-awards-aplenty-p34178-139.htm"
  },
  "PNG:league-1": {
    "scope": "PNGFA statute art.68 names National Soccer League Premier Competition; 2026 Premier Soccer League identity corroborated by public reporting and results. PDF screenshot attempted but inaccessible.",
    "sourceUrl": "https://pngfootball.com.pg/wp-content/uploads/2024/10/PNGFA-Statutes.pdf#page=28",
    "corroborationUrl": "https://www.thenational.com.pg/psl-launches-season-with-expanded-line-up/"
  },
  "PNG:national-cup": {
    "scope": "PNGFA statute art.68 names Football Association Cup for men and women, but no current senior men's national edition verified. Keep MISSING for current coverage, not permanent absence; screenshot failed.",
    "sourceUrl": "https://pngfootball.com.pg/wp-content/uploads/2024/10/PNGFA-Statutes.pdf#page=28"
  },
  "GRN:league-1": {
    "scope": "GFA website identifies Premier League (2024 review), 2024/25 federation press release corroborates. No 2026 season rules certified.",
    "sourceUrl": "https://grenadafa.com/",
    "corroborationUrl": "https://nowgrenada.com/2025/03/over-340000-in-prize-monies-awarded-to-clubs-by-gfa/"
  },
  "GRN:national-cup": {
    "scope": "No separate current senior club national cup verified on GFA site; national-team Caribbean Cup and youth cups do not qualify.",
    "sourceUrl": "https://grenadafa.com/"
  },
  "AFG:league-1": {
    "scope": "AFF statute art.66 names Champions League; 2026 sixth season corroborated by Ariana News and RSSSF. PDF screenshot attempted but inaccessible. Do not equate domestic Champions League with AFC competition.",
    "sourceUrl": "https://assets.the-afc.com/migration/a/f/aff-statutes-edition-2020#page=35",
    "corroborationUrl": "https://www.ariananews.af/abu-muslim-farah-beat-sarsabz-yashlar-3-0-in-sixth-season-of-acl-opener/"
  },
  "AFG:national-cup": {
    "scope": "No separate current senior national knockout verified. Domestic Champions League already occupies level-one identity; AFC Challenge League is continental.",
    "sourceUrl": "https://assets.the-afc.com/migration/a/f/aff-statutes-edition-2020#page=35",
    "corroborationUrl": "https://www.rsssf.org/tablesa/afgh2026b.html"
  },
  "MDV:league-1": {
    "scope": "Maldivian sports ministry confirms league and FA Cup resumed after two-year hiatus; AFC confirms 2025/26 league winner. No current 2026/27 season rules inferred.",
    "sourceUrl": "https://sports.gov.mv/en/news/commissioner-of-sports-attended-the-closing-ceremony-of-fa-cup-2026",
    "corroborationUrl": "https://www.the-afc.com/en/club/afc_challenge_league.html/news/challengeleague-set-for-preliminary-stage-showdowns"
  },
  "MSR:league-1": {
    "scope": "Historical Montserrat Championship not confirmed active in 2026. FIFA appointed normalisation committee 31 Jan 2026. Current MFA site focuses on national teams and development; absence of evidence is not certified absence.",
    "sourceUrl": "https://montserratfa.org/2026/",
    "corroborationUrl": "https://inside.fifa.com/associations/MSR"
  },
  "MSR:national-cup": {
    "scope": "No current separate national club cup established; retain MISSING without declaring permanent exception.",
    "sourceUrl": "https://montserratfa.org/2026/"
  },
  "CAM:national-cup": {
    "scope": "FFC statute art.73 p36 explicitly names Hun Sen Cup separately from youth/women competitions; screenshot inspected. AFC confirms 2025/26 domestic double, not complete current regulations.",
    "sourceUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Cambodia/FFC-Statutes---English-Version-%28upd-27Mar2026%29.pdf#page=36",
    "corroborationUrl": "https://www.the-afc.com/en/club/afc_champions_league_two.html/news/quest-glory-ignite-acltwo"
  },
  "TPE:national-cup": {
    "scope": "CTFA official May 2025 announcement confirms inaugural restored nationwide senior President's Cup with clubs from first and second tiers plus other adult teams. Identity confirmed; 2026 edition not established.",
    "sourceUrl": "https://www.ctfa.com.tw/index.php?Itemid=6869&id=7682&option=com_content&view=article"
  },
  "NEP:league-1": {
    "scope": "ANFA National League 2082 launched Jan 2026, drawing A Division and regional qualifiers. National championship identity, not assumed conventional pyramid or a permanent replacement for Martyr's Memorial A Division.",
    "sourceUrl": "https://the-anfa.com/index.php/news-detail/2471",
    "corroborationUrl": "https://www.the-anfa.com/index.php/news-detail/2454"
  },
  "NEP:national-cup": {
    "scope": "ANFA sanctions several local invitational knockout tournaments, but no separate current nationwide senior club cup verified. Do not substitute regional Gold Cups.",
    "sourceUrl": "https://the-anfa.com/news-detail/1723"
  },
  "CHA:league-1": {
    "scope": "FTFA confirms 12-club integral national Ligue 1 and provincial champion qualification playoffs; no actual club memberships imported.",
    "sourceUrl": "https://ftfa.td/linafoot-validation-du-chronogramme-des-play-off-pour-la-saison-sportive-2026-2027/"
  },
  "CHA:national-cup": {
    "scope": "FTFA confirms vice-champion qualified to CAF Confederation Cup. No current separate senior Coupe du Tchad edition verified; continental cup not domestic.",
    "sourceUrl": "https://ftfa.td/communique-du-president-de-la-ftfa/",
    "corroborationUrl": "https://ftfa.td/coupe-de-la-confederation/"
  }
});
