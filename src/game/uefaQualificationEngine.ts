import type {Entrant} from './championsLeagueEngine';
export type Competition='ucl'|'uel'|'uecl';
export type Access={ucl:number;uel:number;uecl:number};
export type DomesticSeason={association:string;ranking:readonly string[];cupWinner:string;access:Access};
export type Qualified=Entrant & {competition:Competition;reason:'league'|'cup'|'title'|'performance'};
const competitions:Competition[]=['ucl','uel','uecl'];
// Configurable simulation allocation, not an official UEFA access list.
export function qualify(seasons:readonly DomesticSeason[]):Qualified[]{
 const associations=new Set<string>(), clubs=new Set<string>(), out:Qualified[]=[];
 for(const s of seasons){if(!s.association||associations.has(s.association))throw Error('Duplicate association');associations.add(s.association);
 for(const id of s.ranking){if(!id||clubs.has(id))throw Error('Duplicate club');clubs.add(id);}
 if(!s.ranking.includes(s.cupWinner))throw Error('Cup winner missing from eligible ranking');
 const total=competitions.reduce((n,c)=>{const v=s.access[c];if(!Number.isSafeInteger(v)||v<0)throw Error('Invalid access');return n+v;},0);if(total>s.ranking.length)throw Error('Insufficient clubs');
 const used=new Set<string>();for(const c of competitions){for(let i=0;i<s.access[c];i++){const cup=c==='uel'&&i===0&&!used.has(s.cupWinner);const id=cup?s.cupWinner:s.ranking.find(x=>!used.has(x))!;used.add(id);out.push({id,association:s.association,competition:c,reason:cup?'cup':'league'});}}
 }return out;
}
export type SeasonPoints={season:number;points:number};
export function fiveYearCoefficient(history:readonly SeasonPoints[],latest:number):number{if(!Number.isSafeInteger(latest))throw Error('Invalid season');const seen=new Set<number>();let total=0;for(const r of history){if(!Number.isSafeInteger(r.season)||r.season>latest||seen.has(r.season)||!Number.isFinite(r.points)||r.points<0)throw Error('Invalid coefficient history');seen.add(r.season);if(r.season>=latest-4)total+=r.points;}return total;}
export function associationSeasonPoints(clubPoints:readonly number[]):number{if(!clubPoints.length||clubPoints.some(p=>!Number.isFinite(p)||p<0))throw Error('Invalid club points');return clubPoints.reduce((a,b)=>a+b,0)/clubPoints.length;}
export function matchCoefficient(result:'win'|'draw'|'loss',qualifying=false):number{if(!['win','draw','loss'].includes(result))throw Error('Invalid result');return (result==='win'?2:result==='draw'?1:0)*(qualifying?0.5:1);}
export function seedPots(entrants:readonly Entrant[],coefficients:Readonly<Record<string,number>>,potCount:4|6):Entrant[][]{if(![4,6].includes(potCount)||entrants.length!==36||new Set(entrants.map(e=>e.id)).size!==36||entrants.some(e=>!e.id||!e.association||!Number.isFinite(coefficients[e.id])||coefficients[e.id]<0))throw Error('Invalid seeding data');const sorted=[...entrants].sort((a,b)=>coefficients[b.id]-coefficients[a.id]||a.id.localeCompare(b.id));return Array.from({length:potCount},(_,i)=>sorted.slice(i*36/potCount,(i+1)*36/potCount));}

// Fixed-size simulation fields. Title holders and performance places are protected;
// remaining places are rebalanced without duplicating clubs across competitions.
export type QualificationOptions={titleHolders?:Partial<Record<Competition,string>>;performanceAssociations?:readonly string[]};
export function qualifyAdvanced(seasons:readonly DomesticSeason[], options:QualificationOptions={}):Qualified[]{
 const baseline=qualify(seasons), owner=new Map(seasons.flatMap(s=>s.ranking.map(id=>[id,s] as const)));
 const targets:Record<Competition,number>={ucl:0,uel:0,uecl:0};
 for(const q of baseline)targets[q.competition]++;
 const out:Qualified[]=[],used=new Set<string>();
 const add=(id:string,c:Competition,reason:Qualified['reason'])=>{const s=owner.get(id);if(!s||used.has(id)||out.filter(q=>q.competition===c).length>=targets[c])return false;out.push({id,association:s.association,competition:c,reason});used.add(id);return true;};
 const holders=options.titleHolders??{};
 for(const id of Object.values(holders))if(!owner.has(id))throw Error('Unknown title holder');
 if(new Set(Object.values(holders)).size!==Object.values(holders).length)throw Error('Duplicate title holder');
 if(new Set(options.performanceAssociations??[]).size!==(options.performanceAssociations??[]).length)throw Error('Duplicate performance association');
 for(const c of competitions){
  const protectedIds=c==='ucl'?[holders.ucl,holders.uel]:c==='uel'?[holders.uecl]:[];
  for(const id of protectedIds)if(id&&!used.has(id)&&!add(id,c,'title'))throw Error('Insufficient protected places');
  if(c==='ucl')for(const association of options.performanceAssociations??[]){
   const s=seasons.find(x=>x.association===association);if(!s)throw Error('Unknown performance association');
   const id=s.ranking.find(id=>!used.has(id)&&!baseline.some(q=>q.id===id&&q.competition==='ucl'));
   if(id&&!add(id,c,'performance'))throw Error('Insufficient performance places');
  }
  for(const q of baseline.filter(q=>q.competition===c))add(q.id,c,q.reason);
  // First restore vacancies within the affected association, then use remaining eligible clubs.
  for(const s of seasons){const missing=s.access[c]-out.filter(q=>q.competition===c&&q.association===s.association).length;
   for(let i=0;i<missing;i++){const id=c==='uel'&&!used.has(s.cupWinner)?s.cupWinner:s.ranking.find(id=>!used.has(id));if(id)add(id,c,id===s.cupWinner&&c==='uel'?'cup':'league');}}
  for(const s of seasons)for(const id of s.ranking)add(id,c,'league');
  if(out.filter(q=>q.competition===c).length!==targets[c])throw Error('Unfilled competition');
 }
 return out;
}
