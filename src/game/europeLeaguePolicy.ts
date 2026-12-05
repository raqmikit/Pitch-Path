import {addDays} from './seasonDates';
import {leagueRules, type LeagueRules} from './leagueRulesEngine';
export type LeagueEdition='2026'|'2026/27';
export type EuropeLeaguePolicy={edition:LeagueEdition;rules:LeagueRules;calendarStatus:'SOURCED_WINDOW'|'SIMULATION_WINDOW';sourceUrl:string|null;start:string;end:string;rulesStatus:'SIMULATION'|'PARTIAL_SOURCE';format:'DOUBLE_ROUND_ROBIN_SIMULATION'|'REGULAR_DOUBLE_ROUND_ROBIN';expectedClubs?:number;expectedRounds?:number;rankingSource:string|null;pending:string|null;};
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
const byId=new Map(UEFA03B_AUDIT.map(x=>[x.id,x]));
export function europeLeaguePolicy(leagueId:string,edition:LeagueEdition,associationId:string,legacyCountryId?:string):EuropeLeaguePolicy{
 const row=edition==='2026/27'?byId.get(leagueId):undefined;
 const base=leagueRules(legacyCountryId??(associationId==='fa-esp'?'spain':''));
 const rules:LeagueRules=row?.rank?{...base,tieBreak:row.rank}:base;
 return {edition,rules,calendarStatus:row?.calendarSource?'SOURCED_WINDOW':'SIMULATION_WINDOW',
  sourceUrl:row?.calendarSource??null,start:row?.start??(edition==='2026'?'2026-03-01':'2026-08-15'),
  end:row?.end??(edition==='2026'?'2026-11-30':'2027-05-31'),
  rulesStatus:row?.rankingSource?'PARTIAL_SOURCE':'SIMULATION',format:row?'REGULAR_DOUBLE_ROUND_ROBIN':'DOUBLE_ROUND_ROBIN_SIMULATION',
  expectedClubs:row?.clubs,expectedRounds:row?.rounds,rankingSource:row?.rankingSource??null,pending:row?.pending??null};
}
export function europeLeagueRoundDate(policy:EuropeLeaguePolicy,round:number,totalRounds:number):string{
 if(!Number.isSafeInteger(round)||!Number.isSafeInteger(totalRounds)||round<1||round>totalRounds)throw Error('Invalid round');
 if(policy.expectedRounds!==undefined&&policy.expectedRounds!==totalRounds)throw Error('Audited round count mismatch');
 const days=Math.round((Date.parse(policy.end)-Date.parse(policy.start))/86400000);
 if(totalRounds>1&&days<2*(totalRounds-1))throw Error('Insufficient season window');
 return addDays(policy.start,totalRounds===1?0:Math.floor((round-1)*days/(totalRounds-1)));
}
