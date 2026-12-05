import { leagueFixturesForLegs } from './competitionEngine';
import { leagueDate } from './seasonDates';
import {europeLeagueRoundDate,type EuropeLeaguePolicy} from './europeLeaguePolicy';
export type WorldCalendarFixture={id:string;competitionId:string;round:number;home:string;away:string;date:string;kickoffHour:number};
export function worldDivisionCalendar(season:number,leagueId:string,ids:readonly string[],policy?:EuropeLeaguePolicy):WorldCalendarFixture[]{
 if(ids.length<2)return [];
 if(policy?.expectedClubs!==undefined&&ids.length!==policy.expectedClubs)throw Error('Audited club count mismatch: '+leagueId);
 const fixtures=leagueFixturesForLegs(ids,policy?.rules.legs??2),rounds=fixtures[fixtures.length-1].round;
 return fixtures.map(f=>({...f,id:JSON.stringify([season,leagueId,f.round,f.home,f.away]),competitionId:leagueId,date:policy?europeLeagueRoundDate(policy,f.round,rounds):leagueDate(season,f.round),kickoffHour:17}));
}
export function worldCalendarThrough(fixtures:readonly WorldCalendarFixture[],date:string,hour=17){return fixtures.filter(f=>f.date<date||(f.date===date&&f.kickoffHour<=hour));}
