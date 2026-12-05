/** Priority 3J: review metadata only; never upgrades identity or creates playable competitions. */
export type GapDisposition='HISTORICAL_OR_INTERRUPTED'|'CLASSIFICATION_PENDING'|'RESTART_OR_SUSPENSION'|'PRIMARY_EVIDENCE_PENDING'|'NO_CURRENT_COMPETITION_EVIDENCE';
export interface GapReview {readonly disposition:GapDisposition;readonly reviewedOn:string;readonly baselineStatus:'MISSING'|'PRESENT_UNVERIFIED';readonly priorSourceUrls:readonly string[];readonly additionalSourceUrls:readonly string[];readonly reviewMode:'TARGETED_SOURCE_RECHECK'|'PRIOR_RECORD_REVIEW';readonly finding:string;readonly nextEvidence:string;}
export const PRIORITY_3J_GAP_REVIEWS:Readonly<Record<string,GapReview|undefined>>=Object.freeze({
  "AFG:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://assets.the-afc.com/migration/a/f/aff-statutes-edition-2020#page=35",
      "https://www.rsssf.org/tablesa/afgh2026b.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No separate current senior national knockout verified. Domestic Champions League already occupies level-one identity; AFC Challenge League is continental.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "BHU:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://bhutanfootball.org/competition-department/domestic-competitions/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "BFF documents regional President's Cup and other historic tournaments, but no current separate national club cup verified. Do not equate regional or limited invitational competitions with national cup.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "PRK:league-1": {
    "disposition": "PRIMARY_EVIDENCE_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://koreanewsservice.com/en-news/2025-2026-dprk-premier-football-leagues-kick-off/",
      "https://www.the-afc.com/en/east/dpr_korea.html"
    ],
    "additionalSourceUrls": [
      "https://koreanewsservice.com/en-news/2025-2026-dprk-premier-football-leagues-kick-off/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "KCNA reproduction identifies 2025/26 men's competition; no direct federation-hosted current edition verified.",
    "nextEvidence": "Obtain direct federation, league organiser or confederation named men's competition confirmation."
  },
  "PRK:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://koreanewsservice.com/en-news/fa-cup-tournament-closes-in-dprk/"
    ],
    "additionalSourceUrls": [
      "https://koreanewsservice.com/en-news/fa-cup-tournament-closes-in-dprk/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "23 November 2026 KCNA mirror confirms top-four-only FA Cup; maintain existing extra league-cup identity, not a separate national cup.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "IND:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.the-aiff.com/competitions/super-cup",
      "https://www.the-aiff.com/index.php/article/aiff-opens-bids-for-rfp-for-commercial-rights-of-club-competitions"
    ],
    "additionalSourceUrls": [
      "https://www.the-aiff.com/article/aiff-opens-bids-for-rfp-for-commercial-rights-of-club-competitions"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "AIFF March 2026 tender treats Federation Cup or Super Cup as alternatives; existing inter-league cup remains extra under v1, no new fictional cup.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "IDN:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://ileague.id/sisilain/detail/i-league-cup--tentang-waktu--pilihan--dan-awal-baru",
      "https://www.ileague.id/press/detail/i-league-cup-2026-27-bergulir-semangat-baru-sepak-bola-indonesia"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "I.League confirms Piala Indonesia was last held in 2019 and explicitly says I.League Cup is not its continuation. The 2026/27 league cup is real and is recorded as an extra, not a national cup under policy v1. No active Piala Indonesia edition verified.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "MNG:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Mongolia/MFF-Statutes-Edition-2026-ENGLISH.pdf#page=45",
      "https://www.rsssf.org/tablesm/mongcuphist.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "MFF statute 2026 art.75 p45 lists MFF Cup and National Cup separately, subject to resources. MFF Cup last documented in 2024 by RSSSF; no current edition and distinction verified. Keep MISSING pending classification and activity review.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "MYA:national-cup": {
    "disposition": "RESTART_OR_SUSPENSION",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://the-mff.org/2026/04/09/mnl-women-league-meeting-2026-27/",
      "https://www.rsssf.org/tablesm/myancuphist.html"
    ],
    "additionalSourceUrls": [
      "https://the-mff.org/2026/04/09/mnl-women-league-meeting-2026-27/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Official April meeting proposes knockout replacement for League Cup; proposal does not certify final edition.",
    "nextEvidence": "Obtain official dated restart, played edition or suspension decision; a proposal or scheduled date alone is insufficient."
  },
  "NEP:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://the-anfa.com/news-detail/1723"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "ANFA sanctions several local invitational knockout tournaments, but no separate current nationwide senior club cup verified. Do not substitute regional Gold Cups.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "PAK:league-1": {
    "disposition": "RESTART_OR_SUSPENSION",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://tribune.com.pk/story/2643509/pff-turns-to-challenge-cup-as-league-wait-drags-on",
      "https://pff.com.pk/"
    ],
    "additionalSourceUrls": [
      "https://pff.com.pk/long-awaited-domestic-football-set-to-return/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "PFF 8 June 2026 announced district championships and grassroots revival; it does not establish a played national tier-one season.",
    "nextEvidence": "Obtain official dated restart, played edition or suspension decision; a proposal or scheduled date alone is insufficient."
  },
  "PLE:league-1": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.pfa.ps/news/2227.html",
      "https://www.pfa.ps/news/7114.html"
    ],
    "additionalSourceUrls": [
      "https://www.pfa.ps/news/7169.html"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "PFA 21 August 2026 describes return after over three years of interruption via the revival tournament. No regular league season established.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "PLE:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://assets.the-afc.com/migration/p/f/pfa-statutes-arabic#page=45",
      "https://www.pfa.ps/news/7114.html"
    ],
    "additionalSourceUrls": [
      "https://www.pfa.ps/news/7643.html"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "PFA 2 November 2026 reports geographically separate second-round groups; retain revival event as existing regional extra, not evidence for the traditional State of Palestine Cup.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "PHI:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://pff.org.ph/pff-competitions-saw-over-200-official-matches-played-in-2023/",
      "https://www.rsssf.org/tablesp/philcuphist.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "PFF confirms historical Copa Paulino Alcantara (last documented 2023); no current senior cup edition confirmed. Do not use youth festivals as replacement.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "SRI:national-cup": {
    "disposition": "RESTART_OR_SUSPENSION",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://www.dailymirror.lk/print/sports/FFSL-to-revive-FA-Cup-after-five-year-gap/323-341140",
      "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Sri_Lanka/Statutes---Sri-Lanka.pdf#page=30"
    ],
    "additionalSourceUrls": [
      "https://www.dailymirror.lk/sports/FFSL-to-revive-FA-Cup-after-five-year-gap/244-341140"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Named FFSL president announced planned 25 July 2026 restart in media; date is past, but completed or played edition not established.",
    "nextEvidence": "Obtain official dated restart, played edition or suspension decision; a proposal or scheduled date alone is insufficient."
  },
  "BEN:national-cup": {
    "disposition": "RESTART_OR_SUSPENSION",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://www.benin-sports.com/football-fbf-voici-les-dates-de-reprise-des-competitions-pour-la-saison-2026-2027/",
      "https://lanation.bj/sports/coupe-du-benin-2025-2026-la-competition-officiellement-annulee"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "2025/26 cup cancelled per reports reproducing FBF announcement; new edition reported scheduled for 12 Dec 2026, future as of research date. Direct federation-hosted calendar not retrieved; pending identity evidence, not confirmed played.",
    "nextEvidence": "Obtain official dated restart, played edition or suspension decision; a proposal or scheduled date alone is insufficient."
  },
  "CTA:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fcf-officiel.com/fcf/histoire/",
      "https://www.rsssf.org/tablesc/cafrcuphist.html"
    ],
    "additionalSourceUrls": [
      "https://fcf-officiel.com/ntg-005/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "FCF July 2021 bulletin documents replacement of Coupe Nationale by Coupe du 1er Décembre and nationwide 2020 edition; no current 2026 edition certified.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "CHA:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://ftfa.td/communique-du-president-de-la-ftfa/",
      "https://ftfa.td/coupe-de-la-confederation/"
    ],
    "additionalSourceUrls": [
      "https://ftfa.td/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Current federation news checked; no specific senior national cup evidence retrieved.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "ERI:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://enff-online.com/cecafa-announces-six-tournaments-for-2026-season/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No separate current national senior club cup established. National championship already occupies top-flight slot; CECAFA regional club competition does not qualify.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "GAB:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fegafoot.ga/wp-content/uploads/2026/03/FEGAFOOT_-Statuts_Travail-A5.pdf#page=63",
      "https://agpgabon.ga/gabon-football-le-national-foot-1-reprend-le-28-novembre-prochain/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "FEGAFOOT statutes article 78 confirms the cup identity, but 5 Nov 2026 report states no announced date for current edition. Keep current coverage unresolved, retain known historical/official identity in notes.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "LES:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://lefa.co.ls/?p=4089",
      "https://newsdayonline.co.ls/kick4life-ready-for-nedbank-8/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "LeFA identifies Nedbank 8, limited-field tournament recorded as extra league cup. No separate current national cup confirmed; do not infer permanent absence.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "SDN:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://sfa.sd/en/about"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "SFA identifies historical cross-tier Sudan Cup, but current edition after interruption not confirmed. Retain MISSING, not permanent absence or certified exception.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "AIA:national-cup": {
    "disposition": "PRIMARY_EVIDENCE_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://www.rsssf.org/tablesa/anguilla2026.html",
      "https://globalsportsarchive.com/en/soccer/competition/presidents-cup-2026/77964"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "2026 President's Cup results corroborated by secondary sources; direct federation named senior cup evidence not retrieved. UNKNOWN, distinct from Super Four.",
    "nextEvidence": "Obtain direct federation, league organiser or confederation named men's competition confirmation."
  },
  "BLZ:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://plbd1.com/regulations-statutes-of-the-premier-league-of-belize",
      "https://www.rsssf.org/tablesb/belize2027.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "PLB official statutes establish league championship; no separate current senior national knockout found. Opening/closing playoffs and regional Concacaf Central American Cup do not fill the slot.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "CAN:league-2": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://news.canadasoccer.com/canada-soccer-releases-report-on-division-ii-soccer-viability-in-canada",
      "https://www.cplsoccer.com/article/league1-canada-officially-launched-today"
    ],
    "additionalSourceUrls": [
      "https://www.canadasoccer.com/competitions/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Current competition hub describes the national cup and amateur/professional pathways, not a sanctioned national men's D2; historical D2 study recommends D3. No permanent exception certified.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "CRC:national-cup": {
    "disposition": "RESTART_OR_SUSPENSION",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.teletica.com/nacional/primera-division-volvera-a-tener-12-equipos-hasta-dentro-de-un-ano_409653",
      "https://www.nacion.com/puro-deporte/futbol/como-se-jugara-la-primera-division-con-10-o-12/YTJPN6WA7BGAXCQLORX5USBL6M/story/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Independent local reports of UNAFUT assembly on 28 May 2026 agree that Torneo de Copa is suspended for 2026/27. Official assembly resolution not retrieved; keep MISSING (not NOT_APPLICABLE) until primary confirmation. Do not count supercup or recopa.",
    "nextEvidence": "Obtain official dated restart, played edition or suspension decision; a proposal or scheduled date alone is insufficient."
  },
  "CUB:league-1": {
    "disposition": "PRIMARY_EVIDENCE_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://www.rsssf.org/tablesc/cuba2025.html",
      "https://www.sofascore.com/es-la/football/tournament/cuba/cuba-campeonato-nacional/32245"
    ],
    "additionalSourceUrls": [
      "https://www.granma.cu/deportes/2025-12-14/el-rugido-del-rey-de-la-selva-con-el-balon-14-12-2025-20-12-46"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "State-party newspaper confirms 2025 men's national league Apertura and Clausura; not direct federation or sports authority confirmation and no 2026 season established.",
    "nextEvidence": "Obtain direct federation, league organiser or confederation named men's competition confirmation."
  },
  "CUB:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.rsssf.org/tablesc/cuba2025.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No current separate senior national club cup identified; regional cups and Apertura/Clausura finals not substitutes.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "CUW:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://ffk.cw/governance/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No current senior national knockout verified from FFK; do not treat league championship playoffs as a separate cup.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "DMA:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.dominicanews.dm/news/dublanc-fc-storms-back-to-claim-dfa-champions-cup-with-6-2-victory-over-we-unite",
      "https://www.rsssf.org/tablesd/domicuphist.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "2026 DFA Champions Cup reported by media and listed as President's Cup by RSSSF; earlier Premier President's Cup is a premier-clubs tournament. Direct federation rules and separate national cup scope not confirmed. Retain MISSING; do not assume two names mean separate competitions.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "DOM:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.concacaf.com/competitions/caribbean-cup/news/qualified-teams-confirmed-for-2026-caribbean-cup"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Concacaf names 2026 Copa de la Liga Dominicana de Fútbol. Recorded as league cup extra; no separate national cup established. Do not equate league cup with national cup under policy v1.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "GRN:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://grenadafa.com/"
    ],
    "additionalSourceUrls": [
      "https://www.concacaf.com/inside-concacaf/member-associations/grenada"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Concacaf confirms a domestic cup competition generically, but no current named senior club cup identified.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "GUA:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fedefutguate.gt/informacionpublica/wp-content/uploads/2024/06/ESTATUTOS-FEDEFUT-ACUERDO-84-2024-CE-CDAG-APROBADOS-16-5-24.pdf#page=52",
      "https://antorchadeportiva.com/el-regreso-pendiente-del-torneo-copero-en-guatemala/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "FEDEFUT statutes art.64 lists national cup; reporting describes prolonged hiatus and prospective revival. Current senior edition not verified; do not count proposed competition or supercup.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "HAI:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fhf.ht/",
      "https://haitileagues.com/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Secondary listings mention Coupe d’Haïti, but no current authoritative senior national-cup scope/edition retrieved. Do not equate championship playoffs or same-name tournaments with national cup.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "HON:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.deportestvc.com/liga-nacional/copa-presidente-en-honduras-regresaria-en-2026-2025-05-01",
      "https://ffh.hn/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Copa Presidente is historical; reports discuss revival but no official senior national cup edition for 2026 confirmed. Do not count Supercopa or an unrelated country’s cup. MISSING until authoritative evidence.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "JAM:national-cup": {
    "disposition": "PRIMARY_EVIDENCE_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://jamaica-gleaner.com/article/20260514/challenge-cup-sets-stage-revival-community-football",
      "https://www.rsssf.org/tablesj/jam2026.html"
    ],
    "additionalSourceUrls": [
      "https://www.rsssf.org/tablesj/jam2026.html"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "2026 results corroborate actual Popeyes Challenge Cup; independent archive is not direct federation publication.",
    "nextEvidence": "Obtain direct federation, league organiser or confederation named men's competition confirmation."
  },
  "MEX:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fmf.mx/noticia/la-fmf-lanza-la-primera-edicion-de-la-copa-fmf-2026_2292",
      "https://www.jornada.com.mx/noticia/2026/08/20/deportes/fmf-y-liga-mx-cambian-modelo-deportivo-y-mecanismo-de-acceso-a-primera-division"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Inherited official youth-cup source, not a senior Copa MX restart. Current senior edition still unconfirmed.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "MSR:league-1": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://montserratfa.org/2026/",
      "https://inside.fifa.com/associations/MSR"
    ],
    "additionalSourceUrls": [
      "https://inside.fifa.com/associations/MSR"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "FIFA association page confirms membership and national-team information, not active domestic men's league.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "MSR:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://montserratfa.org/2026/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No current separate national club cup established; retain MISSING without declaring permanent exception.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "PAN:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.fepafut.com/blog/2017/08/02/este-martes-arranca-la-primera-ronda-de-la-copa-cable-onda-satelital/",
      "https://www.fepafut.com/reglamentos/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "FEPAFUT documents the historical senior cross-tier Copa Cable Onda Satelital. No official active 2026 edition confirmed. Same-name youth/private tournaments and league finals do not qualify. MISSING pending evidence, not a certified exception.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "PUR:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fpfpuertorico.com/competencias-nacionales/"
    ],
    "additionalSourceUrls": [
      "https://www.concacaf.com/news/puerto-rico-fc-added-to-caribbean-club-championship-field"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Concacaf identifies Copa Luis Villarejo as 2016 cup; no current edition verified.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "LCA:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://stluciafa.org/en/fixtures/tournaments",
      "https://www.stluciafa.org/en/about-us/office-of-the-president/the-president-s-cup"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "SLFA directory lists Island Cup 2019/2021; current senior club scope and edition not certified. President's Cup is a club promotion qualifier, not a substitute. Retain MISSING.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "VIN:national-cup": {
    "disposition": "NO_CURRENT_COMPETITION_EVIDENCE",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://svgff.org/about/",
      "https://thevincentian.com/footballers-receive-awards-aplenty-p34178-139.htm"
    ],
    "additionalSourceUrls": [
      "https://svgff.org/svgff-clubs/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "Official club page lists National Club Championship, not a separate named senior cup.",
    "nextEvidence": "Obtain named current competition evidence from federation/organiser or explicit authoritative evidence for a scoped exception."
  },
  "TRI:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://thettfa.com/leagues/tt-super-league/",
      "https://thettfa.com/news/ttpfl-2026-27-season-launched/"
    ],
    "additionalSourceUrls": [
      "https://thettfa.com/leagues/tt-super-league/"
    ],
    "reviewMode": "TARGETED_SOURCE_RECHECK",
    "finding": "TTFA confirms historical cross-tier FA Trophy identity, but the page describes 2020 activity and is not a 2026/27 edition confirmation.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "TCA:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://www.rsssf.org/tablest/turkscaicos2026.html",
      "https://www.rsssf.org/tablest/turkscaicoscuphist.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "RSSSF records 2026 PPL Cup and FA Cup history; official named cup regulations and scope not retrieved. UNKNOWN pending national-versus-league cup review.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "VIR:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "PRESENT_UNVERIFIED",
    "priorSourceUrls": [
      "https://rsssf.org/tablesu/usamaagd2025.html",
      "https://www.sofascore.com/football/tournament/us-virgin-islands/presidents-cup/22114"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "RSSSF documents 2025 President Cup; 2026 secondary listing uses Federation Cup. Direct federation confirmation and name continuity pending; no duplicate identity or 2026 format asserted.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "BOL:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://fbf.com.bo/copa-pacena-2026/",
      "https://fbf.com.bo/temporada-2026-de-la-division-profesional/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "FBF confirms Copa Paceña 2026 for 16 División Profesional clubs only; classify as league-cup extra, not a national-cup slot under policy v1. Copa Simón Bolívar is a promotion competition, not a substitute. MISSING pending classification review, not permanent absence.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "PER:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://lfpp.pe/copa-caliente-de-la-liga/",
      "https://fpf.org.pe/ligas/"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "Copa Perú is part of the amateur promotion pathway, not a top-flight national cup. Official 2026 Copa Caliente de la Liga involves Liga1 and Liga2; it is a league cup, excluded by coverage policy v1. Its identity is recorded here, not as a national-cup seed. Copa Bicentenario is listed historically by FPF but no active 2026 edition confirmed. MISSING pending formal classification review; do not infer permanent absence.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "ASA:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.oceaniafootball.com/archives-5873/",
      "https://www.rsssf.org/tablesa/amsamoa2024.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "OFC historical article describes President's Cup held during league rounds; 2024 results indicate challenge-trophy defenses. No current separate senior knockout verified. Retain MISSING.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "PNG:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://pngfootball.com.pg/wp-content/uploads/2024/10/PNGFA-Statutes.pdf#page=28"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "PNGFA statute art.68 names Football Association Cup for men and women, but no current senior men's national edition verified. Keep MISSING for current coverage, not permanent absence; screenshot failed.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "SAM:national-cup": {
    "disposition": "HISTORICAL_OR_INTERRUPTED",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.footballsamoa.ws/cms/wp-content/uploads/2020/09/National-League-Regulation-2020.pdf#page=5",
      "https://www.footballsamoa.ws/category/samoa-cup"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "FFS 2020 regulation clause 4.8 confirms historic cross-tier knockout identity, but no current senior cup edition verified. Keep MISSING for current coverage, not permanent absence.",
    "nextEvidence": "Obtain organiser announcement or current senior edition calendar/results; retain historical identity separately until then."
  },
  "SOL:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.siff.com.sb/solrais-company-ltd-signs-on-as-official-rice-sponsor-for-solomon-cup-2026.htm"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "SIFF confirms 2026 Solomon Cup is contested by elite provincial representative teams, not a national club cup. Record extra regional competition only; no separate national senior club cup verified.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  },
  "VAN:national-cup": {
    "disposition": "CLASSIFICATION_PENDING",
    "reviewedOn": "2026-12-05",
    "baselineStatus": "MISSING",
    "priorSourceUrls": [
      "https://www.oceaniafootball.com/vanuatu/",
      "https://www.rsssf.org/tablesv/vanuatu2026.html"
    ],
    "additionalSourceUrls": [],
    "reviewMode": "PRIOR_RECORD_REVIEW",
    "finding": "No current separate senior national club cup confirmed. The VFF Champions League is the national championship, not a second cup slot; local cups and provincial representative tournaments not counted.",
    "nextEvidence": "Obtain official eligibility and format regulations establishing a distinct qualifying national cup, or an approved explicit policy revision."
  }
});
