import {addDays} from './seasonDates';
import {leagueRules, type LeagueRules} from './leagueRulesEngine';
export type LeagueEdition='2026'|'2026/27';
export type EuropeLeaguePolicy={edition:LeagueEdition;rules:LeagueRules;calendarStatus:'SOURCED_WINDOW'|'PARTIAL_WINDOW'|'SIMULATION_WINDOW';sourceUrl:string|null;start:string;end:string;rulesStatus:'SIMULATION'|'PARTIAL_SOURCE';format:'DOUBLE_ROUND_ROBIN_SIMULATION'|'REGULAR_DOUBLE_ROUND_ROBIN';expectedClubs?:number;expectedRounds?:number;rankingSource:string|null;pending:string|null;phase?:PhaseAudit;};
export type PhaseAudit={formatSource:string;phase:'REGULAR_FINAL'|'PROMOTION_PLAYOFF'|'SPLIT_CHAMPIONSHIP_RELEGATION'|'EUROPE_AND_RELEGATION_PLAYOFFS'|'PERIOD_AND_PROMOTION_PLAYOFFS'|'UNVERIFIED_FINAL'|'MEMBERSHIP_CONFLICT';formatVerified?:boolean;officialClubs?:number;directPromotion?:number;directRelegation?:number;playoffRanks?:readonly [number,number];playoffLegs?:number;playoffFinalSeed?:number;reserveTopTier?:'PROHIBITED'|'UNRESOLVED';reserveSource?:string;periodMatches?:readonly number[];split?:{qualifyingRanks:readonly [number,number];championshipGroups:number;championshipTeams:number;championshipRounds:number;relegationGroups:number;relegationTeamsPerGroup:number;relegationRounds:number}};
type AuditEntry={id:string;clubs:number;rounds:number;start:string|null;end:string|null;calendarSource:string|null;rank:LeagueRules['tieBreak']|null;rankingSource:string|null;pending:string};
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
const byId=new Map<string,AuditEntry&Partial<PhaseAudit>>([...UEFA03B_AUDIT,...UEFA03C_AUDIT].map(x=>[x.id,x]));
export function europeLeaguePolicy(leagueId:string,edition:LeagueEdition,associationId:string,legacyCountryId?:string):EuropeLeaguePolicy{
 const row=edition==='2026/27'?byId.get(leagueId):undefined;
 const base=leagueRules(legacyCountryId??(associationId==='fa-esp'?'spain':''));
 const rules:LeagueRules=row?.rank?{...base,tieBreak:row.rank}:base;
 return {edition,rules,calendarStatus:row?.calendarSource?(row.start&&row.end?'SOURCED_WINDOW':'PARTIAL_WINDOW'):'SIMULATION_WINDOW',
  sourceUrl:row?.calendarSource??null,start:row?.start??(edition==='2026'?'2026-03-01':'2026-08-15'),
  end:row?.end??(edition==='2026'?'2026-11-30':'2027-05-31'),
  rulesStatus:row?.rankingSource?'PARTIAL_SOURCE':'SIMULATION',format:row&&row.formatVerified!==false?'REGULAR_DOUBLE_ROUND_ROBIN':'DOUBLE_ROUND_ROBIN_SIMULATION',
  expectedClubs:row?.clubs,expectedRounds:row?.rounds,rankingSource:row?.rankingSource??null,pending:row?.pending??null,phase:row?.phase?row as AuditEntry&PhaseAudit:undefined};
}
export function europeLeagueRoundDate(policy:EuropeLeaguePolicy,round:number,totalRounds:number):string{
 if(!Number.isSafeInteger(round)||!Number.isSafeInteger(totalRounds)||round<1||round>totalRounds)throw Error('Invalid round');
 if(policy.expectedRounds!==undefined&&policy.expectedRounds!==totalRounds)throw Error('Audited round count mismatch');
 const days=Math.round((Date.parse(policy.end)-Date.parse(policy.start))/86400000);
 if(totalRounds>1&&days<2*(totalRounds-1))throw Error('Insufficient season window');
 return addDays(policy.start,totalRounds===1?0:Math.floor((round-1)*days/(totalRounds-1)));
}
