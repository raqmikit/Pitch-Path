import {addDays} from './seasonDates';
import {leagueRules, type LeagueRules} from './leagueRulesEngine';
export type LeagueEdition='2026'|'2026/27';
export type EuropeLeaguePolicy={edition:LeagueEdition;rules:LeagueRules;calendarStatus:'SOURCED_WINDOW'|'PARTIAL_WINDOW'|'SIMULATION_WINDOW';sourceUrl:string|null;start:string;end:string;rulesStatus:'SIMULATION'|'PARTIAL_SOURCE';format:'DOUBLE_ROUND_ROBIN_SIMULATION'|'REGULAR_DOUBLE_ROUND_ROBIN'|'REGULAR_TRIPLE_ROUND_ROBIN'|'REGULAR_QUADRUPLE_ROUND_ROBIN';expectedClubs?:number;expectedRounds?:number;rankingSource:string|null;pending:string|null;phase?:PhaseAudit;nominalRoundDates?:readonly string[];roundAnchors?:readonly {round:number;date:string}[];};
export type PhaseAudit={formatSource:string;phase:'REGULAR_FINAL'|'PROMOTION_PLAYOFF'|'SPLIT_CHAMPIONSHIP_RELEGATION'|'EUROPE_AND_RELEGATION_PLAYOFFS'|'PERIOD_AND_PROMOTION_PLAYOFFS'|'UNVERIFIED_FINAL'|'MEMBERSHIP_CONFLICT';formatVerified?:boolean;officialClubs?:number;directPromotion?:number;directRelegation?:number;playoffRanks?:readonly [number,number];playoffLegs?:number;playoffFinalSeed?:number;reserveTopTier?:'PROHIBITED'|'UNRESOLVED'|'PARENT_IN_TARGET';reserveSource?:string;periodMatches?:readonly number[];destinationLeague?:string;externalPlayoffRank?:number;playoffLadder?:readonly number[];carryover?:'FULL';placementPlayoffRanks?:readonly [number,number];placementPlayoffLegs?:number;relegationGroupRanks?:readonly [number,number];postRegularRounds?:number;postRegularSource?:string;closingSource?:string;split?:{qualifyingRanks:readonly [number,number];championshipGroups:number;championshipTeams:number;championshipRounds:number;relegationGroups:number;relegationTeamsPerGroup:number;relegationRounds:number}};
type AuditEntry={id:string;edition?:LeagueEdition;legs?:1|2|3|4;nominalRoundDates?:readonly string[];roundAnchors?:readonly {round:number;date:string}[];clubs:number;rounds:number;start:string|null;end:string|null;calendarSource:string|null;rank:LeagueRules['tieBreak']|null;rankingSource:string|null;pending:string};
// 19 registered groups, official organizers' publications, 2026/27. Regular
// rounds only. Generated matchdays are never described as official fixtures.
export const UEFA03B_AUDIT:readonly AuditEntry[]=[
  {
    "id": "en-premier",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-21",
    "end": "2027-05-30",
    "calendarSource": "https://www.premierleague.com/en/news/4468487",
    "rank": "premier-league",
    "rankingSource": "https://www.premierleague.com/en/news/58905",
    "pending": "Final residual tie may require playoff; no final adjudication."
  },
  {
    "id": "en-championship",
    "clubs": 24,
    "rounds": 46,
    "start": "2026-08-14",
    "end": "2027-05-01",
    "calendarSource": "https://www.efl.com/competitions/key-dates/",
    "rank": null,
    "rankingSource": null,
    "pending": "Current full EFL tie-break and playoff rules pending."
  },
  {
    "id": "en-league1",
    "clubs": 24,
    "rounds": 46,
    "start": "2026-08-14",
    "end": "2027-05-08",
    "calendarSource": "https://www.efl.com/competitions/key-dates/",
    "rank": null,
    "rankingSource": null,
    "pending": "Current full EFL tie-break and playoff rules pending."
  },
  {
    "id": "en-league2",
    "clubs": 24,
    "rounds": 46,
    "start": "2026-08-14",
    "end": "2027-05-08",
    "calendarSource": "https://www.efl.com/competitions/key-dates/",
    "rank": null,
    "rankingSource": null,
    "pending": "Current full EFL tie-break and playoff rules pending."
  },
  {
    "id": "de-bundesliga",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-28",
    "end": "2027-05-22",
    "calendarSource": "https://www.dfb.de/news/rahmenterminkalender-fuer-saison-2026/2027-festgelegt/",
    "rank": null,
    "rankingSource": "https://www.bundesliga.com/en/2bundesliga/table-predictor/",
    "pending": "DFL overall goal difference and goals scored verified; exact multi-team head-to-head and neutral playoff handling pending."
  },
  {
    "id": "de-bundesliga2",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-07",
    "end": "2027-05-23",
    "calendarSource": "https://www.dfb.de/news/rahmenterminkalender-fuer-saison-2026/2027-festgelegt/",
    "rank": null,
    "rankingSource": "https://www.bundesliga.com/en/2bundesliga/table-predictor/",
    "pending": "DFL overall goal difference and goals scored verified; exact multi-team head-to-head and neutral playoff handling pending."
  },
  {
    "id": "de-liga3",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-07",
    "end": "2027-05-22",
    "calendarSource": "https://www.dfb.de/news/rahmenterminkalender-fuer-saison-2026/2027-festgelegt/",
    "rank": null,
    "rankingSource": null,
    "pending": "DFB third-tier detailed final ranking pending."
  },
  {
    "id": "es-laliga",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-15",
    "end": "2027-05-30",
    "calendarSource": "https://www.laliga.com/calendar-2026-2027/laliga-easports",
    "rank": "rfef",
    "rankingSource": "https://rfef.es/sites/default/files/pdf/circulares/1._Circular_84_-_CNL_Primera_y_Segunda_Division___Anexo.pdf?cb=6df81e55",
    "pending": "Art. 10: fair play and neutral match unresolved."
  },
  {
    "id": "es-segunda",
    "clubs": 22,
    "rounds": 42,
    "start": "2026-08-16",
    "end": "2027-06-06",
    "calendarSource": "https://www.laliga.com/calendar-2026-2027/laliga-hypermotion",
    "rank": "rfef",
    "rankingSource": "https://rfef.es/sites/default/files/pdf/circulares/1._Circular_84_-_CNL_Primera_y_Segunda_Division___Anexo.pdf?cb=6df81e55",
    "pending": "Arts. 14,17: promotion playoff and fair play/neutral match pending."
  },
  {
    "id": "es-primera-a",
    "clubs": 20,
    "rounds": 38,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": "rfef",
    "rankingSource": "https://rfef.es/sites/default/files/pdf/circulares/2._Circular_85_-_CNL_Primera_Federacion___Anexo.pdf?cb=be5f965d",
    "pending": "Arts. 8,12: cross-group promotion playoff, fair play and final dates pending."
  },
  {
    "id": "es-primera-b",
    "clubs": 20,
    "rounds": 38,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": "rfef",
    "rankingSource": "https://rfef.es/sites/default/files/pdf/circulares/2._Circular_85_-_CNL_Primera_Federacion___Anexo.pdf?cb=be5f965d",
    "pending": "Arts. 8,12: cross-group promotion playoff, fair play and final dates pending."
  },
  {
    "id": "fr-ligue1",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-21",
    "end": "2027-05-29",
    "calendarSource": "https://www.lfp.fr/article/ligue-1-mc-donald-s-le-calendrier-de-la-saison-2026-2027",
    "rank": null,
    "rankingSource": null,
    "pending": "Current detailed LFP ranking regulations pending."
  },
  {
    "id": "fr-ligue2",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-08",
    "end": "2027-05-22",
    "calendarSource": "https://www.lfp.fr/article/ligue-2-bkt-le-calendrier-de-la-saison-2026-2027",
    "rank": null,
    "rankingSource": null,
    "pending": "Current detailed LFP ranking and playoff rules pending."
  },
  {
    "id": "fr-national",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-07",
    "end": "2027-05-21",
    "calendarSource": "https://www.fff.fr/article/17022-le-calendrier-2026-2027-est-servi.html",
    "rank": null,
    "rankingSource": null,
    "pending": "Official name Ligue 3 (ex-National); stable ID retained; final ranking rules pending."
  },
  {
    "id": "it-seriea",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-23",
    "end": "2027-05-30",
    "calendarSource": "https://www.legaseriea.it/serie-a/news/le-date-della-stagione-2026-2027",
    "rank": "serie-a",
    "rankingSource": "https://images.legaseriea.it/image/private/fl_attachment/prd/aegoankwttfmjaamki5o.pdf",
    "pending": "FIGC 244/A: tied title and 17th/18th playoff, UEFA finalist exception and drawing lots pending."
  },
  {
    "id": "it-serieb",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-21",
    "end": "2027-05-16",
    "calendarSource": "https://www.legab.it/news/ecco-le-date-della-serie-bkt-2026-2027",
    "rank": null,
    "rankingSource": null,
    "pending": "Current detailed Serie B ranking and playoffs pending."
  },
  {
    "id": "it-seriec-a",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-23",
    "end": "2027-04-25",
    "calendarSource": "https://www.seriec.com/news-detail/date-calendario-stagione-2627",
    "rank": null,
    "rankingSource": null,
    "pending": "Regular-season structure from registered group and official calendar; current detailed ranking and playoff/playout rules pending."
  },
  {
    "id": "it-seriec-b",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-23",
    "end": "2027-04-25",
    "calendarSource": "https://www.seriec.com/news-detail/date-calendario-stagione-2627",
    "rank": null,
    "rankingSource": null,
    "pending": "Regular-season structure from registered group and official calendar; current detailed ranking and playoff/playout rules pending."
  },
  {
    "id": "it-seriec-c",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-23",
    "end": "2027-04-25",
    "calendarSource": "https://www.seriec.com/news-detail/date-calendario-stagione-2627",
    "rank": null,
    "rankingSource": null,
    "pending": "Regular-season structure from registered group and official calendar; current detailed ranking and playoff/playout rules pending."
  }
];
export const UEFA03C_AUDIT:readonly (AuditEntry&PhaseAudit)[]=[
  {
    "id": "pt-primeira",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-09",
    "end": "2027-05-16",
    "calendarSource": "https://www.ligaportugal.pt/news/27682/definido-o-arranque-das-competicoes-profissionais-2026-27",
    "rank": null,
    "rankingSource": null,
    "pending": "Nominal opening/closing weekends. Full tie-break, playoff and reserve rules remain pending.",
    "formatSource": "https://www.ligaportugal.pt/competicao/915/liga-portugal-betclic/20262027/calendario",
    "phase": "REGULAR_FINAL"
  },
  {
    "id": "pt-segunda",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-09",
    "end": "2027-05-16",
    "calendarSource": "https://www.ligaportugal.pt/news/27682/definido-o-arranque-das-competicoes-profissionais-2026-27",
    "rank": null,
    "rankingSource": null,
    "pending": "Reserve B teams cannot move to top tier; detailed 2026/27 licensing, ranking and playoff rules pending.",
    "formatSource": "https://www.ligaportugal.pt/competicao/912/liga-portugal-meu-super/20262027/calendario",
    "phase": "PROMOTION_PLAYOFF",
    "reserveTopTier": "PROHIBITED",
    "reserveSource": "https://www.ligaportugal.pt/pages/sobre-a-liga"
  },
  {
    "id": "pt-liga3-a",
    "clubs": 10,
    "rounds": 18,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "FPF format §§5–18: top four per group to shared 8-team championship (14 rounds); remaining twelve in two geographically allocated groups of six (10 rounds); precise group allocation, points bonuses, reserve eligibility and calendar not implemented.",
    "formatSource": "https://www.fpf.pt/DownloadDocument.ashx?id=32598",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        4
      ],
      "championshipGroups": 1,
      "championshipTeams": 8,
      "championshipRounds": 14,
      "relegationGroups": 2,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 10
    }
  },
  {
    "id": "pt-liga3-b",
    "clubs": 10,
    "rounds": 18,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "FPF format §§5–18: top four per group to shared 8-team championship (14 rounds); remaining twelve in two geographically allocated groups of six (10 rounds); precise group allocation, points bonuses, reserve eligibility and calendar not implemented.",
    "formatSource": "https://www.fpf.pt/DownloadDocument.ashx?id=32598",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        4
      ],
      "championshipGroups": 1,
      "championshipTeams": 8,
      "championshipRounds": 14,
      "relegationGroups": 2,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 10
    }
  },
  {
    "id": "nl-eredivisie",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-07",
    "end": "2027-05-23",
    "calendarSource": "https://www.knvb.nl/node/71361",
    "rank": null,
    "rankingSource": null,
    "pending": "European and relegation playoff eligibility and complete tie-break rules pending.",
    "formatSource": "https://www.knvb.nl/node/71361",
    "phase": "EUROPE_AND_RELEGATION_PLAYOFFS"
  },
  {
    "id": "nl-eerste",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-07",
    "end": "2027-05-14",
    "calendarSource": "https://www.knvb.nl/node/71361",
    "rank": null,
    "rankingSource": null,
    "pending": "Period champions require official eligibility and fixture sequence; generated matchdays cannot certify period outcomes.",
    "formatSource": "https://www.knvb.nl/node/71361",
    "phase": "PERIOD_AND_PROMOTION_PLAYOFFS",
    "periodMatches": [
      10,
      9,
      9,
      10
    ]
  },
  {
    "id": "nl-tweede",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-15",
    "end": null,
    "calendarSource": "https://www.knvb.nl/node/70078",
    "rank": null,
    "rankingSource": null,
    "pending": "Only start and group list verified; end, reserve movement, promotion and ranking rules pending.",
    "formatSource": "https://www.knvb.nl/nieuws/betaald-voetbal/competitiezaken/71973/competitieschemas-topamateurvoetbal-mannen-20262027",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "be-pro",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-07",
    "end": "2027-05-23",
    "calendarSource": "https://www.proleague.be/nieuws/dit-zijn-de-krijtlijnen-van-de-kalender-in-2026-2027-latere-start-geen-midweekvoetbal-en-croky-cup-finale-na-de-competitie",
    "rank": null,
    "rankingSource": null,
    "pending": "No title split; bottom two directly relegated; detailed tie-break/licensing pending.",
    "formatSource": "https://www.proleague.be/nieuws/vanaf-seizoen-26-27-met-18-clubs-in-de-jupiler-pro-league",
    "phase": "REGULAR_FINAL",
    "directRelegation": 2
  },
  {
    "id": "be-challenger",
    "clubs": 15,
    "rounds": 30,
    "start": "2026-08-14",
    "end": null,
    "calendarSource": "https://www.proleague.be/nieuws/kalender-2026-2027-nieuwkomers-treffen-elkaar-meteen-in-challenger-pro-league",
    "rank": null,
    "rankingSource": null,
    "pending": "30 calendar rounds, 28 matches per club; rank 1 direct, 2–5 playoff; 14–15 relegation. June U23 reform was conditional on approval; do not infer reserve promotion to top division.",
    "formatSource": "https://www.proleague.be/nieuws/kalender-2026-2027-nieuwkomers-treffen-elkaar-meteen-in-challenger-pro-league",
    "phase": "PROMOTION_PLAYOFF",
    "directPromotion": 1,
    "directRelegation": 2,
    "playoffRanks": [
      2,
      5
    ],
    "playoffLegs": 2,
    "reserveTopTier": "UNRESOLVED",
    "reserveSource": "https://www.proleague.be/nieuws/challenger-pro-league-heeft-nieuw-format-zonder-quota-voor-u23"
  },
  {
    "id": "be-national-vv",
    "clubs": 16,
    "rounds": 30,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Registered group, complete federation rules and calendar pending.",
    "formatSource": "https://ohleuven.com/teams/u23/kalender/",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "be-national-acff",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Registered group, complete federation rules and calendar pending.",
    "formatSource": "https://www.raecmons44.be/table/d1-ffa-2026-2027/",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "tr-super",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-08-14",
    "end": "2027-05-23",
    "calendarSource": "https://www.tff.org/default.aspx?ftxtID=50517&pageID=687",
    "rank": null,
    "rankingSource": null,
    "pending": "Article 3: 18 clubs double round robin; bottom three relegated. Detailed tie-break pending.",
    "formatSource": "https://www.tff.org/Resources/TFF/Documents/STATULER/2026-2027/2026-2027-sezonu-super-lig-musabakalari-statusu.pdf",
    "phase": "REGULAR_FINAL",
    "directRelegation": 3
  },
  {
    "id": "tr-first",
    "clubs": 20,
    "rounds": 38,
    "start": "2026-08-07",
    "end": "2027-05-08",
    "calendarSource": "https://www.tff.org/default.aspx?ftxtID=50517&pageID=687",
    "rank": null,
    "rankingSource": null,
    "pending": "Article 3: top two direct; ranks 3–7 playoff, rank 3 to neutral final; 4–7 and 5–6 single-leg then two-legged semifinal; bottom four down. Ranking and playoff execution pending.",
    "formatSource": "https://www.tff.org/Resources/TFF/Documents/STATULER/2026-2027/2026-2027-sezonu-tff-1-lig-musabakalari-statusu.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "directPromotion": 2,
    "directRelegation": 4,
    "playoffRanks": [
      3,
      7
    ],
    "playoffFinalSeed": 3
  },
  {
    "id": "tr-second-white",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-09-05",
    "end": "2027-04-24",
    "calendarSource": "https://www.tff.org/default.aspx?ftxtID=50517&pageID=687",
    "rank": null,
    "rankingSource": null,
    "pending": "Article 3: group winner direct; 2–5 two-legged semifinals, neutral single final; bottom three down. Ranking, sanctions and execution pending.",
    "formatSource": "https://www.tff.org/Resources/TFF/Documents/STATULER/2026-2027/2026-2027-sezonu-tff-2-lig-musabakalari-statusu.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "directPromotion": 1,
    "directRelegation": 3,
    "playoffRanks": [
      2,
      5
    ],
    "playoffLegs": 2
  },
  {
    "id": "tr-second-red",
    "clubs": 17,
    "rounds": 34,
    "start": "2026-09-05",
    "end": "2027-04-24",
    "calendarSource": "https://www.tff.org/default.aspx?ftxtID=50517&pageID=687",
    "rank": null,
    "rankingSource": null,
    "pending": "Official rule specifies 18, snapshot has 17. Preserve registered club IDs; 34 calendar rounds / 32 matches each in simulation; do not infer withdrawal, missing club, or final promotion.",
    "formatSource": "https://www.tff.org/Resources/TFF/Documents/STATULER/2026-2027/2026-2027-sezonu-tff-2-lig-musabakalari-statusu.pdf",
    "phase": "MEMBERSHIP_CONFLICT",
    "officialClubs": 18,
    "formatVerified": false
  },
  {
    "id": "gr-super",
    "clubs": 14,
    "rounds": 26,
    "start": "2026-08-22",
    "end": null,
    "calendarSource": "https://www.olympiacos.org/2026/07/16/i-klirosi-tou-olympiakou-sti-stoiximan-super-league/",
    "rank": null,
    "rankingSource": null,
    "pending": "Official club schedule confirms 26 opening-stage rounds; league-specific championship/relegation stages and end date not established here.",
    "formatSource": "https://www.olympiacos.org/2026/07/16/i-klirosi-tou-olympiakou-sti-stoiximan-super-league/",
    "phase": "UNVERIFIED_FINAL"
  },
  {
    "id": "gr-super2",
    "clubs": 16,
    "rounds": 30,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Official team listing; 30-round single-group format reported by public broadcaster, but organizer regulation not confirmed; reserve eligibility and final adjudication pending.",
    "formatSource": "https://www.sl2.gr/teams",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-1",
    "clubs": 10,
    "rounds": 18,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-2",
    "clubs": 11,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-3",
    "clubs": 11,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-4",
    "clubs": 11,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-5",
    "clubs": 11,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-6",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-7",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-8",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-9",
    "clubs": 11,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "gr-gamma-10",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "EPO confirms ten first-stage groups; detailed fixture rules, further phase eligibility and ranking remain pending.",
    "formatSource": "https://www.epo.gr/en/node/33374",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  }
];
// Calendar-year entries must be selected by their own edition, not by the manager's August start.
export const UEFA03D_AUDIT:readonly (AuditEntry&PhaseAudit)[]=[
  {
    "id": "dk-superliga",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 22,
    "start": "2026-07-26",
    "end": "2027-03-21",
    "calendarSource": "https://divisionsforeningen.dk/datoplaner-herre-dm/",
    "rank": null,
    "rankingSource": null,
    "pending": "Published nominal round dates (not kickoff dates); rounds 23–32 and European playoff 33 confirmed by organizer. Second-stage allocation and detailed tie-break/promotion rules still require regulation audit.",
    "formatSource": "https://cms.divisionsforeningen.dk/assets/34cac0fc-4df5-4650-aa74-4022a138638a",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "nominalRoundDates": [
      "2026-07-26",
      "2026-08-02",
      "2026-08-09",
      "2026-08-16",
      "2026-08-23",
      "2026-08-30",
      "2026-09-06",
      "2026-09-13",
      "2026-09-20",
      "2026-10-11",
      "2026-10-18",
      "2026-10-25",
      "2026-11-01",
      "2026-11-08",
      "2026-11-22",
      "2026-11-29",
      "2026-12-06",
      "2027-02-21",
      "2027-02-28",
      "2027-03-07",
      "2027-03-14",
      "2027-03-21"
    ],
    "postRegularRounds": 10,
    "postRegularSource": "https://cms.divisionsforeningen.dk/assets/34cac0fc-4df5-4650-aa74-4022a138638a"
  },
  {
    "id": "dk-first-division",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 22,
    "start": "2026-07-26",
    "end": "2027-03-21",
    "calendarSource": "https://divisionsforeningen.dk/datoplaner-herre-dm/",
    "rank": null,
    "rankingSource": null,
    "pending": "Rounds 1–22 regular, 23–32 final stage; detailed grouping, carryover and licensing not implemented.",
    "formatSource": "https://cms.divisionsforeningen.dk/assets/34cac0fc-4df5-4650-aa74-4022a138638a",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "nominalRoundDates": [
      "2026-07-26",
      "2026-08-02",
      "2026-08-09",
      "2026-08-16",
      "2026-08-23",
      "2026-08-30",
      "2026-09-06",
      "2026-09-13",
      "2026-09-20",
      "2026-10-11",
      "2026-10-18",
      "2026-10-25",
      "2026-11-01",
      "2026-11-08",
      "2026-11-22",
      "2026-11-29",
      "2026-12-06",
      "2027-02-21",
      "2027-02-28",
      "2027-03-07",
      "2027-03-14",
      "2027-03-21"
    ],
    "postRegularRounds": 10,
    "postRegularSource": "https://cms.divisionsforeningen.dk/assets/34cac0fc-4df5-4650-aa74-4022a138638a"
  },
  {
    "id": "se-allsvenskan",
    "edition": "2026",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-04-04",
    "end": "2026-11-29",
    "calendarSource": "https://www.svenskfotboll.se/nyheter/serier/2025/12/spelordning-allsvenskan-2026",
    "rank": null,
    "rankingSource": null,
    "pending": "Rank 14 faces winner of Superettan 3/4 playoff, two legs. Full final ranking and direct relegation regulation pending.",
    "formatSource": "https://www.svenskfotboll.se/serier-cuper/kvalspel/kval",
    "phase": "PROMOTION_PLAYOFF",
    "externalPlayoffRank": 14,
    "playoffLegs": 2,
    "roundAnchors": [
      {
        "round": 10,
        "date": "2026-05-30"
      },
      {
        "round": 11,
        "date": "2026-07-04"
      }
    ]
  },
  {
    "id": "se-superettan",
    "edition": "2026",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-04-04",
    "end": "2026-11-07",
    "calendarSource": "https://www.svenskfotboll.se/nyheter/serier/2025/12/spelordning-for-superettan-2026/",
    "rank": null,
    "rankingSource": null,
    "pending": "Ranks 3 and 4 play two legs, winner meets Allsvenskan 14; ranks 13–14 play against Ettan runners-up. Other final criteria pending.",
    "formatSource": "https://www.svenskfotboll.se/serier-cuper/kvalspel/kval",
    "phase": "PROMOTION_PLAYOFF",
    "playoffRanks": [
      3,
      4
    ],
    "playoffLegs": 2,
    "externalPlayoffRank": 14
  },
  {
    "id": "no-eliteserien",
    "edition": "2026",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-03-14",
    "end": "2026-12-06",
    "calendarSource": "https://www.fotball.no/turneringer/eliteserien/2025/slik-spilles-eliteserien-2026/",
    "rank": null,
    "rankingSource": null,
    "pending": "Rank 14 meets OBOS playoff winner over two legs; 17 and 21 December. Full final ranking/direct relegation regulation pending.",
    "formatSource": "https://www.fotball.no/tema/nff-nyheter/2026/slik-spilles-kvalifiseringskampene/",
    "phase": "PROMOTION_PLAYOFF",
    "externalPlayoffRank": 14,
    "playoffLegs": 2
  },
  {
    "id": "no-obos",
    "edition": "2026",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-04-05",
    "end": "2026-11-08",
    "calendarSource": "https://www.fotball.no/turneringer/obosligaen/2025/slik-spilles-obos-ligaen-2026/",
    "rank": null,
    "rankingSource": null,
    "pending": "Rank 5 meets 6, winner visits 4, winner visits 3; final against Eliteserien 14 over two legs. Rank 14 also has a lower-tier playoff. No final movements executed.",
    "formatSource": "https://www.fotball.no/tema/nff-nyheter/2026/slik-spilles-kvalifiseringskampene/",
    "phase": "PROMOTION_PLAYOFF",
    "playoffRanks": [
      3,
      6
    ],
    "externalPlayoffRank": 14,
    "playoffLegs": 2,
    "playoffLadder": [
      5,
      6,
      4,
      3
    ]
  },
  {
    "id": "fi-veikkausliiga",
    "edition": "2026",
    "clubs": 12,
    "rounds": 22,
    "start": "2026-04-04",
    "end": "2026-08-31",
    "calendarSource": "https://www.veikkausliiga.com/uutiset/2025/12/19/veikkausliigan-runkosarjan-2026-otteluohjelma-julkaistaan-ennatyksellisen-varhain-avauspaiva-44-aivan-taynna-otteluita",
    "rank": null,
    "rankingSource": null,
    "pending": "Top six play double round robin (10 more); bottom six single round robin (5 more). Bottom place relegated, 11th faces Ykkösliiga 2 in two legs. Second-stage fixture allocation and ranking pending.",
    "formatSource": "https://www.veikkausliiga.com/veikkausliiga/sarjajarjestelma",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 10,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 5
    },
    "directRelegation": 1,
    "externalPlayoffRank": 11,
    "playoffLegs": 2
  },
  {
    "id": "fi-ykkosliiga",
    "edition": "2026",
    "clubs": 10,
    "rounds": 27,
    "start": "2026-04-01",
    "end": "2026-10-17",
    "calendarSource": "https://www-assets.palloliitto.fi/62562/1774195903-ykkosliiga2026.pdf",
    "rank": null,
    "rankingSource": null,
    "pending": "Official season guide p.2 confirms triple round robin, winner promoted, second plays top-tier 11, last relegated and ninth plays survival qualifier. PDF text retrieved but screenshot unavailable. Actual home allocation and reserve eligibility need review.",
    "formatSource": "https://www-assets.palloliitto.fi/62562/1774195903-ykkosliiga2026.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "legs": 3,
    "directPromotion": 1,
    "directRelegation": 1,
    "playoffRanks": [
      2,
      2
    ],
    "externalPlayoffRank": 11,
    "reserveTopTier": "UNRESOLVED"
  },
  {
    "id": "is-besta-deild",
    "edition": "2026",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "KSÍ publishes 22-match initial table and upper/lower stages; 27 matches total shown in upper stage. Exact dates and detailed final regulation pending.",
    "formatSource": "https://www.ksi.is/oll-mot/mot?id=7025510",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 5,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 5
    },
    "postRegularSource": "https://www.ksi.is/oll-mot/mot?banner-tab=overview&id=7025527&toggle=rounds"
  },
  {
    "id": "is-lengjudeild",
    "edition": "2026",
    "clubs": 12,
    "rounds": 22,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Official KSÍ 22-match regular table and separate playoff competition. Participant eligibility, precise rounds/dates and final regulation pending.",
    "formatSource": "https://www.ksi.is/oll-mot/mot?id=7025540",
    "phase": "PROMOTION_PLAYOFF",
    "postRegularSource": "https://www.ksi.is/oll-mot/mot?id=7025545"
  },
  {
    "id": "fo-premier-league",
    "edition": "2026",
    "clubs": 10,
    "rounds": 27,
    "start": "2026-03-08",
    "end": "2026-10-31",
    "calendarSource": "https://www.fsf.fo/so-rullar-bolturin-av-alvara/",
    "rank": "overall",
    "rankingSource": "https://www.fsf.fo/fsf/logir-og-reglur-2/kappingarreglur/kappingarreglugerdin/",
    "pending": "FSF arts 4/4a/5/7: 27 games, 13/14 home allocation with annual rotation. Numerical ordering conditional on equal attendance; neutral deciding match and lots unresolved. Relegation 9/10 subject to eligible promotion and playoff exceptions.",
    "formatSource": "https://www.fsf.fo/fsf/logir-og-reglur-2/kappingarreglur/kappingarreglugerdin/",
    "phase": "PROMOTION_PLAYOFF",
    "legs": 3,
    "externalPlayoffRank": 9,
    "closingSource": "https://www.fsf.fo/byrja-klokkan-14-og-15-leygardagin/"
  },
  {
    "id": "fo-first-division",
    "edition": "2026",
    "clubs": 10,
    "rounds": 27,
    "start": "2026-03-07",
    "end": null,
    "calendarSource": "https://www.fsf.fo/so-rullar-bolturin-av-alvara/",
    "rank": "overall",
    "rankingSource": "https://www.fsf.fo/fsf/logir-og-reglur-2/kappingarreglur/kappingarreglugerdin/",
    "pending": "FSF arts 4a/7: triple round robin; parent club cannot have two teams in destination tier. Best eligible team up; second eligible rank 2–3 direct, 4–8 playoff with top tier rank 9, 9–10 no second promotion. Licensing, attendance, home rotation and cascading relegation pending.",
    "formatSource": "https://www.fsf.fo/fsf/logir-og-reglur-2/kappingarreglur/kappingarreglugerdin/",
    "phase": "PROMOTION_PLAYOFF",
    "legs": 3,
    "reserveTopTier": "PARENT_IN_TARGET",
    "reserveSource": "https://www.fsf.fo/fsf/logir-og-reglur-2/kappingarreglur/kappingarreglugerdin/",
    "destinationLeague": "fo-premier-league",
    "externalPlayoffRank": 9
  }
];
export const UEFA03E_AUDIT:readonly (AuditEntry&PhaseAudit)[]=[
  {
    "id": "at-bundesliga",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 22,
    "start": "2026-07-31",
    "end": null,
    "calendarSource": "https://www.bundesliga.at/de/news/artikel/rahmenterminplan-fuer-die-saison-2026-27",
    "rank": "austria",
    "rankingSource": "https://www.bundesliga.at/de/news/artikel/alles-wissenswerte-zur-saison-2026-27",
    "pending": "Regular stage 22 rounds; 6+6 each play ten more, all points retained from 2026/27. Exact regular-stage last date, final split fixtures and licensing conditional relegation unresolved.",
    "formatSource": "https://www.bundesliga.at/de/news/artikel/alles-wissenswerte-zur-saison-2026-27",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 10,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 10
    },
    "carryover": "FULL",
    "externalPlayoffRank": 12
  },
  {
    "id": "at-2-liga",
    "edition": "2026/27",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-07-31",
    "end": null,
    "calendarSource": "https://www.bundesliga.at/de/news/artikel/rahmenterminplan-fuer-die-saison-2026-27",
    "rank": null,
    "rankingSource": null,
    "pending": "2026/27 §§2–4: winner promoted if eligible, 15/16 relegated subject to licensing; if winner ineligible an eligible 2–4 may face top-tier 12. Amateur sides of BL1 clubs cannot be promoted. Exact last date and full ranking criteria pending.",
    "formatSource": "https://cdn.bundesliga.at/downloads/2026-10-08/BL2-Spielbetriebsrichtlinien_ab%2001072026.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "directPromotion": 1,
    "directRelegation": 2,
    "playoffRanks": [
      2,
      4
    ],
    "playoffLegs": 2,
    "reserveTopTier": "PARENT_IN_TARGET",
    "destinationLeague": "at-bundesliga",
    "reserveSource": "https://cdn.bundesliga.at/downloads/2026-10-08/BL2-Spielbetriebsrichtlinien_ab%2001072026.pdf"
  },
  {
    "id": "ch-super-league",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 33,
    "start": "2026-07-25",
    "end": "2027-04-25",
    "calendarSource": "https://sfl.ch/articles/lescalendriersde-la-saison-202627",
    "rank": null,
    "rankingSource": null,
    "pending": "33-round regular phase, then top/bottom six five rounds. Split round dates May 27 and May 29/30; exact home allocation, carryover regulation, promotion and ranking pending.",
    "formatSource": "https://sfl.ch/articles/lescalendriersde-la-saison-202627",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "legs": 3,
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 5,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 5
    }
  },
  {
    "id": "ch-challenge-league",
    "edition": "2026/27",
    "clubs": 10,
    "rounds": 36,
    "start": "2026-07-24",
    "end": "2027-05-28",
    "calendarSource": "https://sfl.ch/articles/lescalendriersde-la-saison-202627",
    "rank": null,
    "rankingSource": null,
    "pending": "36 rounds, 180 matches, four encounters per pair derived from official round and match totals. Detailed final ranking and promotion playoff eligibility pending.",
    "formatSource": "https://sfl.ch/articles/lescalendriersde-la-saison-202627",
    "phase": "UNVERIFIED_FINAL",
    "legs": 4
  },
  {
    "id": "ch-promotion-league",
    "edition": "2026/27",
    "clubs": 18,
    "rounds": 34,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Official match center verifies registered league; full current format, dates and U21 eligibility not established. Prior-year regulations not used as current evidence.",
    "formatSource": "https://matchcenter-sfl.football.ch/Default.aspx?a=rr&lng=2&oid=2&v=877701",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false,
    "reserveTopTier": "UNRESOLVED"
  },
  {
    "id": "pl-ekstraklasa",
    "edition": "2026/27",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-07-25",
    "end": "2027-05-22",
    "calendarSource": "https://ekstraklasa.org/aktualnosci/ramowy-terminarz-pko-bank-polski-ekstraklasy-na-sezon-2026-27/",
    "rank": null,
    "rankingSource": null,
    "pending": "All 34 nominal Saturday round dates published. Ranking, direct relegation and disciplinary rules pending.",
    "formatSource": "https://ekstraklasa.org/aktualnosci/ramowy-terminarz-pko-bank-polski-ekstraklasy-na-sezon-2026-27/",
    "phase": "REGULAR_FINAL",
    "nominalRoundDates": [
      "2026-07-25",
      "2026-08-01",
      "2026-08-08",
      "2026-08-15",
      "2026-08-22",
      "2026-08-29",
      "2026-09-05",
      "2026-09-12",
      "2026-09-19",
      "2026-10-10",
      "2026-10-17",
      "2026-10-24",
      "2026-10-31",
      "2026-11-07",
      "2026-11-21",
      "2026-11-28",
      "2026-12-05",
      "2026-12-12",
      "2027-01-30",
      "2027-02-06",
      "2027-02-13",
      "2027-02-20",
      "2027-02-27",
      "2027-03-06",
      "2027-03-13",
      "2027-03-20",
      "2027-04-03",
      "2027-04-10",
      "2027-04-17",
      "2027-04-24",
      "2027-05-01",
      "2027-05-08",
      "2027-05-15",
      "2027-05-22"
    ]
  },
  {
    "id": "pl-i-liga",
    "edition": "2026/27",
    "clubs": 18,
    "rounds": 34,
    "start": "2026-07-24",
    "end": null,
    "calendarSource": "https://www.pzpn.pl/federacja/aktualnosci/2026-06-19/ramowy-terminarz-rozgrywek-betclic-1-ligi-2026-2027",
    "rank": null,
    "rankingSource": null,
    "pending": "PZPN confirms opening weekend and final weekend in May. Exact end date, current promotion playoff and ranking regulations pending.",
    "formatSource": "https://www.pzpn.pl/federacja/aktualnosci/2026-06-19/ramowy-terminarz-rozgrywek-betclic-1-ligi-2026-2027",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false
  },
  {
    "id": "cz-first-league",
    "edition": "2026/27",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-07-25",
    "end": "2027-04-24",
    "calendarSource": "https://www.chanceliga.cz/text/122-herni-model-ligy",
    "rank": null,
    "rankingSource": null,
    "pending": "30 rounds then ranks 1–6 title group (5), 7–10 placement playoff (two-leg semi and final), 11–16 survival group (5). Full carryover in title/survival groups, exact final ranking and playoff execution pending.",
    "formatSource": "https://www.chanceliga.cz/text/122-herni-model-ligy",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 5,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 5
    },
    "carryover": "FULL",
    "placementPlayoffRanks": [
      7,
      10
    ],
    "placementPlayoffLegs": 2,
    "relegationGroupRanks": [
      11,
      16
    ],
    "roundAnchors": [
      {
        "round": 18,
        "date": "2026-12-12"
      },
      {
        "round": 19,
        "date": "2027-01-30"
      }
    ]
  },
  {
    "id": "cz-second-league",
    "edition": "2026/27",
    "clubs": 16,
    "rounds": 30,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "Organizer confirms 30 rounds, 240 matches, rank 1 direct, 2/3 playoff, 15/16 down. Detailed reserve eligibility, calendar and tie-break pending.",
    "formatSource": "https://www.chnliga.cz/text/3-o-fortuna-narodni-lize",
    "phase": "PROMOTION_PLAYOFF",
    "directPromotion": 1,
    "directRelegation": 2,
    "playoffRanks": [
      2,
      3
    ],
    "reserveTopTier": "UNRESOLVED"
  },
  {
    "id": "sk-first-league",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 22,
    "start": "2026-07-25",
    "end": null,
    "calendarSource": "https://www.nikeliga.sk/clanok/4505-novy-rocnik-nike-ligy-2026-2027-odstartuje-na-konci-jula",
    "rank": null,
    "rankingSource": null,
    "pending": "Unchanged format: 22 rounds then 6+6 ten each; split begins 6 March, last final-stage round 15–16 May. Exact regular closing day and current detailed eligibility pending.",
    "formatSource": "https://www.nikeliga.sk/text/56-herny-model",
    "phase": "SPLIT_CHAMPIONSHIP_RELEGATION",
    "split": {
      "qualifyingRanks": [
        1,
        6
      ],
      "championshipGroups": 1,
      "championshipTeams": 6,
      "championshipRounds": 10,
      "relegationGroups": 1,
      "relegationTeamsPerGroup": 6,
      "relegationRounds": 10
    },
    "externalPlayoffRank": 11,
    "playoffLegs": 2
  },
  {
    "id": "sk-second-league",
    "edition": "2026/27",
    "clubs": 16,
    "rounds": 30,
    "start": null,
    "end": null,
    "calendarSource": null,
    "rank": null,
    "rankingSource": null,
    "pending": "SFZ confirms second half begins in November, registered 16-club list retained; full current rules, final dates and reserve eligibility pending.",
    "formatSource": "https://futbalsfz.sk/nastal-cas-na-odvety-monacobet-liga-vstupuje-do-svojej-druhej-polovice/",
    "phase": "UNVERIFIED_FINAL",
    "formatVerified": false,
    "reserveTopTier": "UNRESOLVED"
  },
  {
    "id": "hu-nb1",
    "edition": "2026/27",
    "clubs": 12,
    "rounds": 33,
    "start": "2026-07-25",
    "end": "2027-05-22",
    "calendarSource": "https://dokumentumtar.mlsz.hu/file/dokumentumtar/4752/file/2026-2027--evi-nemzetkozi-es-hazai-ferfi-felnott-nb-s-versenyprogram-2026-04-14.pdf",
    "rank": null,
    "rankingSource": null,
    "pending": "MLSZ calendar visually confirms 33 rounds and a May 29 qualifier. Triple encounters inferred from 12 clubs and 33 rounds; exact official home draw, eligibility and ranking pending.",
    "formatSource": "https://dokumentumtar.mlsz.hu/file/dokumentumtar/4752/file/2026-2027--evi-nemzetkozi-es-hazai-ferfi-felnott-nb-s-versenyprogram-2026-04-14.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "legs": 3,
    "formatVerified": false
  },
  {
    "id": "hu-nb2",
    "edition": "2026/27",
    "clubs": 16,
    "rounds": 30,
    "start": "2026-07-26",
    "end": "2027-05-23",
    "calendarSource": "https://www.mlsz.hu/hir/elkeszult-a-merkantil-bank-liga-sorsolasa-39687",
    "rank": null,
    "rankingSource": null,
    "pending": "30 rounds from MLSZ calendar; qualifier May 29, detailed current competition regulation inaccessible. Ranking, promotion and reserve conditions pending.",
    "formatSource": "https://dokumentumtar.mlsz.hu/file/dokumentumtar/4752/file/2026-2027--evi-nemzetkozi-es-hazai-ferfi-felnott-nb-s-versenyprogram-2026-04-14.pdf",
    "phase": "PROMOTION_PLAYOFF",
    "formatVerified": false,
    "roundAnchors": [
      {
        "round": 16,
        "date": "2027-02-07"
      }
    ]
  }
];
const byId=new Map<string,AuditEntry&Partial<PhaseAudit>>([...UEFA03B_AUDIT,...UEFA03C_AUDIT,...UEFA03D_AUDIT,...UEFA03E_AUDIT].map(x=>[x.id,x]));
export function europeLeaguePolicy(leagueId:string,edition:LeagueEdition,associationId:string,legacyCountryId?:string):EuropeLeaguePolicy{
 const candidate=byId.get(leagueId);
 const row=candidate&&(candidate.edition??'2026/27')===edition?candidate:undefined;
 const base=leagueRules(legacyCountryId??(associationId==='fa-esp'?'spain':''));
 const rules:LeagueRules={...base,...(row?.rank?{tieBreak:row.rank}:{}),...(row?.legs?{legs:row.legs}:{})};
 return {edition,rules,calendarStatus:row?.calendarSource?(row.start&&row.end?'SOURCED_WINDOW':'PARTIAL_WINDOW'):'SIMULATION_WINDOW',
  sourceUrl:row?.calendarSource??null,start:row?.start??(edition==='2026'?'2026-03-01':'2026-08-15'),
  end:row?.end??(edition==='2026'?'2026-11-30':'2027-05-31'),
  rulesStatus:row?.rankingSource?'PARTIAL_SOURCE':'SIMULATION',format:row&&row.formatVerified!==false?(rules.legs===4?'REGULAR_QUADRUPLE_ROUND_ROBIN':rules.legs===3?'REGULAR_TRIPLE_ROUND_ROBIN':'REGULAR_DOUBLE_ROUND_ROBIN'):'DOUBLE_ROUND_ROBIN_SIMULATION',
  expectedClubs:row?.clubs,expectedRounds:row?.rounds,rankingSource:row?.rankingSource??null,pending:row?.pending??null,phase:row?.phase?row as AuditEntry&PhaseAudit:undefined,nominalRoundDates:row?.nominalRoundDates,roundAnchors:row?.roundAnchors};
}
export function europeLeagueRoundDate(policy:EuropeLeaguePolicy,round:number,totalRounds:number):string{
 if(!Number.isSafeInteger(round)||!Number.isSafeInteger(totalRounds)||round<1||round>totalRounds)throw Error('Invalid round');
 if(policy.expectedRounds!==undefined&&policy.expectedRounds!==totalRounds)throw Error('Audited round count mismatch');
 if(policy.nominalRoundDates){
  if(policy.nominalRoundDates.length!==totalRounds)throw Error('Nominal calendar length mismatch');
  return policy.nominalRoundDates[round-1];
 }
 if(policy.roundAnchors?.length&&totalRounds>1){
  const anchors=[{round:1,date:policy.start},...policy.roundAnchors,{round:totalRounds,date:policy.end}];
  const right=anchors.findIndex(a=>a.round>=round);
  if(right===0)return anchors[0].date;
  const a=anchors[right-1],b=anchors[right],span=Math.round((Date.parse(b.date)-Date.parse(a.date))/86400000);
  if(span<2*(b.round-a.round))throw Error('Insufficient anchored season window');
  return addDays(a.date,Math.floor((round-a.round)*span/(b.round-a.round)));
 }
 const days=Math.round((Date.parse(policy.end)-Date.parse(policy.start))/86400000);
 if(totalRounds>1&&days<2*(totalRounds-1))throw Error('Insufficient season window');
 return addDays(policy.start,totalRounds===1?0:Math.floor((round-1)*days/(totalRounds-1)));
}
