// Integrity checks for the canonical regular league schedule, not a second engine.
export type RegularEvent={id:string;competitionId:string;round:number;home:string;away:string;date:string;kickoffHour:number};
export type ManagedResult={round:number;homeClubId:string;awayClubId:string;played:boolean;playedDate?:string;homeGoals:number|null;awayGoals:number|null};
export const regularKey=(season:number,leagueId:string,round:number,home:string,away:string)=>JSON.stringify([season,leagueId,round,home,away]);
export function validRegularDate(d:unknown):d is string {
 return typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
}
export function validRegularScore(score:unknown):score is [number,number] {
 return Array.isArray(score)&&score.length===2&&score.every(n=>Number.isSafeInteger(n)&&n>=0);
}
export function assertRegularLock(expected:RegularEvent|undefined,date:unknown,score:unknown,horizon:string):void {
 if(!expected||!validRegularDate(date)||date<expected.date||date>horizon||(score!==undefined&&!validRegularScore(score)))throw Error('Invalid canonical regular fixture lock');
}
export function regularStageComplete(season:number,leagueId:string,expected:readonly RegularEvent[],observed:readonly RegularEvent[],date:string,hour:number,locks:Readonly<Record<string,string>>={},managed?:readonly ManagedResult[]):boolean {
 if(!expected.length||!validRegularDate(date)||!Number.isInteger(hour)||hour<0||hour>23||observed.length!==expected.length)return false;
 const byId=new Map(expected.map(f=>[f.id,f]));
 if(byId.size!==expected.length)return false;
 const due=(d:string,h:number)=>validRegularDate(d)&&(d<date||d===date&&h<=hour);
 const seen=new Set<string>();
 for(const f of observed){const e=byId.get(f.id),actual=locks[f.id]??f.date;
  if(!e||seen.has(f.id)||e.competitionId!==f.competitionId||e.round!==f.round||e.home!==f.home||e.away!==f.away||!validRegularDate(actual)||actual<e.date||!due(actual,f.kickoffHour))return false;
  seen.add(f.id);
 }
 if(!managed)return true;
 if(managed.length!==expected.length)return false;
 const results=new Set<string>();
 for(const f of managed){const key=regularKey(season,leagueId,f.round,f.homeClubId,f.awayClubId),e=byId.get(key);
  if(!e||results.has(key)||!f.played||!validRegularScore([f.homeGoals,f.awayGoals])||!f.playedDate||f.playedDate<e.date||!due(f.playedDate,e.kickoffHour)||(locks[key]!==undefined&&locks[key]!==f.playedDate))return false;
  results.add(key);
 }
 return true;
}
