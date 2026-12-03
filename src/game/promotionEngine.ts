import { addDays, leagueDate } from './seasonDates';
import { leagueFixtures, standings, Result } from './competitionEngine';
export type Membership = {id:string; leagueId:string};
export type Division = {id:string; countryId:string; tier:number};
export type Exchange = {upper:string; lower:string; count:number};
/** Explicit balanced exchanges; rankings must cover every club in affected divisions. */
export function rollover<T extends Membership>(clubs:readonly T[], divisions:readonly Division[], rankings:Readonly<Record<string,readonly string[]>>, exchanges:readonly Exchange[]) {
 const leagues=new Map(divisions.map(d=>[d.id,d])); const byId=new Map(clubs.map(c=>[c.id,c]));
 if(leagues.size!==divisions.length||byId.size!==clubs.length) throw Error('Duplicate IDs');
 const moves=new Map<string,string>(); const top=new Map<string,number>(), bottom=new Map<string,number>();
 const checked=new Set<string>();
 function rank(id:string){const r=rankings[id]; if(!checked.has(id)){const members=clubs.filter(c=>c.leagueId===id);if(!r||r.length!==members.length||new Set(r).size!==r.length||r.some(x=>byId.get(x)?.leagueId!==id))throw Error('Invalid ranking '+id);checked.add(id);}return r;}
 for(const e of exchanges){const u=leagues.get(e.upper),l=leagues.get(e.lower);if(!u||!l||u.countryId!==l.countryId||l.tier!==u.tier+1||!Number.isInteger(e.count)||e.count<1)throw Error('Invalid exchange');
 const ur=rank(u.id),lr=rank(l.id);const b=bottom.get(u.id)||0,t=top.get(l.id)||0;
 if(b+e.count+(top.get(u.id)||0)>ur.length||t+e.count+(bottom.get(l.id)||0)>lr.length)throw Error('Overlapping promotion/relegation');
 const assign=(id:string,to:string)=>{if(moves.has(id))throw Error('Duplicate move');moves.set(id,to);};
 ur.slice(ur.length-b-e.count,ur.length-b).forEach(id=>assign(id,l.id));lr.slice(t,t+e.count).forEach(id=>assign(id,u.id));bottom.set(u.id,b+e.count);top.set(l.id,t+e.count);
 }
 return {clubs:clubs.map(c=>moves.has(c.id)?{...c,leagueId:moves.get(c.id)!,tier:leagues.get(moves.get(c.id)!)!.tier}: {...c}),moves:[...moves].map(([id,to])=>({id,from:byId.get(id)!.leagueId,to}))};
}
export function completedRanking(ids:readonly string[],results:readonly Result[]){const expected=new Set(leagueFixtures(ids).map(f=>JSON.stringify([f.round,f.home,f.away])));for(const r of results)if(!expected.delete(JSON.stringify([r.round,r.home,r.away])))throw Error('Unexpected fixture');if(expected.size)throw Error('Incomplete season');return standings(ids,results).map(r=>r.id);}
/** Simulation policy only: one exchange per adjacent group pair, two for single-group tiers. No official eligibility/playoffs. */
export function previewExchanges(divisions:readonly Division[]):Exchange[]{const out:Exchange[]=[];for(const country of new Set(divisions.map(d=>d.countryId))){const ds=divisions.filter(d=>d.countryId===country);for(const tier of new Set(ds.map(d=>d.tier))){const upper=ds.filter(d=>d.tier===tier).sort((a,b)=>a.id.localeCompare(b.id)),lower=ds.filter(d=>d.tier===tier+1).sort((a,b)=>a.id.localeCompare(b.id));if(!lower.length)continue;for(let i=0;i<Math.max(upper.length,lower.length);i++)out.push({upper:upper[i%upper.length].id,lower:lower[i%lower.length].id,count:upper.length===1&&lower.length===1?2:1});}}return out;}

/** Configurable simulation policy, not a verified federation rulebook. */
export function promotionPolicy(country:string,tier:number){
 const counts:Record<string,number>={england:3,spain:3,germany:2,italy:3,france:2,portugal:2,belgium:2,netherlands:2,turkey:3,greece:2};
 return {count:country==='england'&&tier===3?4:counts[country]??2,playoff:['england','spain','italy','portugal','netherlands'].includes(country),status:'simulation' as const};
}
export type PromotionScores = Record<string,{home:string;away:string;homeGoals:number;awayGoals:number;playedDate?:string;penalties?:[number,number]}>;
export function seasonPromotion<T extends Membership>(clubs:readonly T[],divisions:readonly Division[],rankings:Readonly<Record<string,readonly string[]>>,season:number,strength:(id:string)=>number, scores:PromotionScores={}){
 const routes=previewExchanges(divisions).map(e=>({...e}));
 const adjusted:Record<string,string[]> = Object.fromEntries(Object.entries(rankings).map(([id,r])=>[id,[...r]]));
 const playoffs:{upper:string;lower:string;matches:{id:string;date:string;stage:"semi-final"|"final";home:string;away:string;homeGoals:number;awayGoals:number;winner:string;penalties?:[number,number]}[];winner:string}[]=[];
 for(const e of routes){const u=divisions.find(d=>d.id===e.upper)!;const l=divisions.find(d=>d.id===e.lower)!;const single=divisions.filter(d=>d.countryId===u.countryId&&d.tier===u.tier).length===1&&divisions.filter(d=>d.countryId===l.countryId&&d.tier===l.tier).length===1;
 if(!single)continue;const policy=promotionPolicy(u.countryId,u.tier);const r=adjusted[l.id];if(!r)throw Error('Missing ranking');e.count=policy.count;
 // Reserve bottom places for the next boundary; only select from the upper half.
 if(!policy.playoff||r.length<2*(e.count+3))continue;
 const candidates=r.slice(e.count-1,e.count+3);const matches:typeof playoffs[number]['matches']=[];
 const start=addDays(leagueDate(season,2*(r.length-(r.length%2===0?1:0))),4);
 const play=(home:string,away:string)=>{let seed=2166136261;for(const c of `${season}:${u.id}:${home}:${away}`)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;const delta=(strength(home)-strength(away))/25;let homeGoals=Math.max(0,Math.min(7,Math.floor(seed%4+delta)));let awayGoals=Math.max(0,Math.min(7,Math.floor((seed>>>8)%4-delta)));const id=`promotion:${season}:${l.id}:${matches.length+1}`;const override=scores[id];if(override){if(override.home!==home||override.away!==away||![override.homeGoals,override.awayGoals].every(x=>Number.isSafeInteger(x)&&x>=0)|| (override.homeGoals===override.awayGoals?(!Array.isArray(override.penalties)||override.penalties.length!==2||!override.penalties.every(x=>Number.isSafeInteger(x)&&x>=0)||override.penalties[0]===override.penalties[1]):override.penalties!==undefined))throw Error("Invalid playoff score");homeGoals=override.homeGoals;awayGoals=override.awayGoals;}const winner=homeGoals===awayGoals?(override?.penalties?(override.penalties[0]>override.penalties[1]?home:away):(seed%2?home:away)):homeGoals>awayGoals?home:away;matches.push({id:`promotion:${season}:${l.id}:${matches.length+1}`,date:override?.playedDate??addDays(start,matches.length===2?7:0),stage:matches.length===2?"final":"semi-final",home,away,homeGoals,awayGoals,winner,...(homeGoals===awayGoals?{penalties:override?.penalties??((winner===home?[5,4]:[4,5]) as [number,number])}:{})});return winner;};
 const winner=play(play(candidates[0],candidates[3]),play(candidates[1],candidates[2]));r.splice(r.indexOf(winner),1);r.splice(e.count-1,0,winner);playoffs.push({upper:u.id,lower:l.id,matches,winner});
 }
 const next=rollover(clubs,divisions,adjusted,routes);return {...next,playoffs};
}
