import { matchCoefficient, associationSeasonPoints, type Competition, type QualificationOptions } from './uefaQualificationEngine';
export type EuropeanResult = {home:string;away:string;homeGoals:number;awayGoals:number};
export type EuropeanSeasonEvidence = {competition:Competition; entrants:readonly string[]; results:readonly EuropeanResult[]; champion?:string; complete:boolean};
// Only completed, explicitly recorded tournaments can supply title holders.
export function deriveEuropeanAccess(events:readonly EuropeanSeasonEvidence[], associations:Readonly<Record<string,string>>):QualificationOptions {
 const holders:Partial<Record<Competition,string>>={}, points=new Map<string,number>(), seen=new Set<string>(), competitions=new Set<Competition>();
 for(const e of events){if(competitions.has(e.competition))throw Error('Duplicate competition');competitions.add(e.competition);const ids=new Set(e.entrants);if(ids.size!==e.entrants.length)throw Error('Duplicate entrant');for(const id of ids){if(!associations[id]||seen.has(id))throw Error('Invalid entrant');seen.add(id);points.set(id,0);}
 for(const r of e.results){if(!ids.has(r.home)||!ids.has(r.away)||r.home===r.away||![r.homeGoals,r.awayGoals].every(x=>Number.isSafeInteger(x)&&x>=0))throw Error('Invalid result');for(const [id,g,a] of [[r.home,r.homeGoals,r.awayGoals],[r.away,r.awayGoals,r.homeGoals]] as const)points.set(id,points.get(id)!+matchCoefficient(g>a?'win':g===a?'draw':'loss'));}
 if(e.champion){if(!e.complete||!ids.has(e.champion))throw Error('Invalid champion');holders[e.competition]=e.champion;}}
 const groups=new Map<string,number[]>();for(const [id,p] of points){const a=associations[id];groups.set(a,[...(groups.get(a)??[]),p]);}
 const performanceAssociations=events.length===3&&events.every(e=>e.complete)?[...groups].sort((a,b)=>associationSeasonPoints(b[1])-associationSeasonPoints(a[1])||a[0].localeCompare(b[0])).slice(0,2).map(x=>x[0]):[];
 return {titleHolders:holders,performanceAssociations};
}
export type QualifyingTie={id:string;home:string;away:string};
export function qualifyingRound(ids:readonly string[],places:number){if(new Set(ids).size!==ids.length||!Number.isInteger(places)||places<1||places>ids.length||ids.length>2*places)throw Error('Invalid qualifying field');const count=ids.length-places;return {byes:ids.slice(0,ids.length-2*count),ties:Array.from({length:count},(_,i):QualifyingTie=>({id:`q-${i}`,home:ids[ids.length-2*count+i],away:ids[ids.length-1-i]}))};}
export function resolveQualifyingRound(round:ReturnType<typeof qualifyingRound>,winners:Readonly<Record<string,string>>){if(Object.keys(winners).length!==round.ties.length)throw Error('Incomplete qualifying round');return [...round.byes,...round.ties.map(t=>{const w=winners[t.id];if(w!==t.home&&w!==t.away)throw Error('Invalid winner');return w;})];}
