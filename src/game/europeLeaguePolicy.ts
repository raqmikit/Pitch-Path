import {addDays,leagueDate} from './seasonDates';
import {leagueRules, type LeagueRules} from './leagueRulesEngine';
export type LeagueEdition='2026'|'2026/27';
export type EuropeLeaguePolicy={edition:LeagueEdition;rules:LeagueRules;calendarStatus:'SOURCED_WINDOW'|'SIMULATION_WINDOW';sourceUrl:string|null;start:string;end:string;rulesStatus:'SIMULATION';format:'DOUBLE_ROUND_ROBIN_SIMULATION';};
const windows:Readonly<Record<string,{start:string;end:string;sourceUrl:string}>>={
 'en-premier':{start:'2026-08-21',end:'2027-05-30',sourceUrl:'https://www.premierleague.com/en/news/4468487'},
 'de-bundesliga':{start:'2026-08-28',end:'2027-05-22',sourceUrl:'https://www.bundesliga.com/en/bundesliga/news/2026-27-season-fixture-schedules-37671'},
 'de-bundesliga2':{start:'2026-08-07',end:'2027-05-23',sourceUrl:'https://www.bundesliga.com/en/bundesliga/news/2026-27-season-fixture-schedules-37671'}
};
// Sourced season boundaries do not imply official matchday fixtures or all
// tie-break regulations. Other windows are explicit simulation defaults.
export function europeLeaguePolicy(leagueId:string,edition:LeagueEdition,associationId:string,legacyCountryId?:string):EuropeLeaguePolicy{
 const sourced=edition==='2026/27'?windows[leagueId]:undefined;
 const rules=leagueRules(legacyCountryId??(associationId==='fa-esp'?'spain':''));
 return {edition,rules,calendarStatus:sourced?'SOURCED_WINDOW':'SIMULATION_WINDOW',
  sourceUrl:sourced?.sourceUrl??null,start:sourced?.start??(edition==='2026'?'2026-03-01':'2026-08-15'),
  end:sourced?.end??(edition==='2026'?'2026-11-30':'2027-05-31'),
  rulesStatus:'SIMULATION',format:'DOUBLE_ROUND_ROBIN_SIMULATION'};
}
export function europeLeagueRoundDate(policy:EuropeLeaguePolicy,round:number,totalRounds:number):string{
 if(!Number.isSafeInteger(round)||!Number.isSafeInteger(totalRounds)||round<1||round>totalRounds)throw Error('Invalid round');
 const days=Math.round((Date.parse(policy.end)-Date.parse(policy.start))/86400000);
 if(totalRounds>1&&days<2*(totalRounds-1))throw Error('Insufficient season window');
 return addDays(policy.start,totalRounds===1?0:Math.floor((round-1)*days/(totalRounds-1)));
}
