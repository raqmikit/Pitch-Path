import { WORLD_CLUBS } from '../data/worldDatabase';
export const CUP_NAMES = {england:'FA Cup',germany:'DFB-Pokal',spain:'Copa del Rey',italy:'Coppa Italia',france:'Coupe de France',portugal:'Taça de Portugal',belgium:'Belgian Cup',netherlands:'KNVB Cup',turkey:'Türkiye Kupası',greece:'Greek Cup'} as const;
export type CupCountry = keyof typeof CUP_NAMES;
export type CupMatch = {id:string;home:string;away:string};
export type CupScore = {id:string;homeGoals:number;awayGoals:number;penalties?:[number,number]};
export type CupState = {country:CupCountry;round:number;matches:CupMatch[];byes:string[];champion:string|null;history:CupScore[]};
function round(country:CupCountry, ids:string[], number:number, history:CupScore[]):CupState {
 const count=ids.length===1?0:2*(ids.length-2**Math.floor(Math.log2(ids.length-1)));
 const matches:CupMatch[]=[]; for(let i=0;i<count;i+=2) matches.push({id:`${country}-${number}-${i/2}`,home:ids[i],away:ids[i+1]});
 return {country,round:number,matches,byes:ids.length===1?[]:ids.slice(count),champion:ids.length===1?ids[0]:null,history};
}
/** Simplified cup: all modeled domestic clubs, excluding explicitly supplied ineligible IDs. */
export function startCup(country:CupCountry, seed:number, excluded:readonly string[]=[]):CupState {
 if(!Number.isInteger(seed)||!Object.hasOwnProperty.call(CUP_NAMES,country)) throw Error('Invalid cup');
 const ids=WORLD_CLUBS.filter(c=>c.countryId===country&&!excluded.includes(c.id)).map(c=>c.id).sort();
 if(ids.length<2||new Set(ids).size!==ids.length) throw Error('Invalid entrants');
 let s=seed>>>0; for(let i=ids.length-1;i>0;i--){s=(Math.imul(s,1664525)+1013904223)>>>0;const j=s%(i+1);[ids[i],ids[j]]=[ids[j],ids[i]];}
 return round(country,ids,1,[]);
}
export function advanceCup(state:CupState,scores:readonly CupScore[]):CupState {
 if(state.champion||scores.length!==state.matches.length||new Set(scores.map(s=>s.id)).size!==scores.length) throw Error('Invalid round results');
 const winners=state.matches.map(m=>{const s=scores.find(x=>x.id===m.id);if(!s||![s.homeGoals,s.awayGoals].every(n=>Number.isInteger(n)&&n>=0)) throw Error('Invalid score');
 if(s.homeGoals===s.awayGoals){if(!s.penalties||s.penalties.length!==2||!s.penalties.every(n=>Number.isInteger(n)&&n>=0)||s.penalties[0]===s.penalties[1]) throw Error('Decisive penalties required');return s.penalties[0]>s.penalties[1]?m.home:m.away;}
 if(s.penalties) throw Error('Unexpected penalties');return s.homeGoals>s.awayGoals?m.home:m.away;});
 return round(state.country,[...winners,...state.byes],state.round+1,[...state.history,...scores.map(s=>({...s,penalties:s.penalties?[...s.penalties] as [number,number]:undefined}))]);
}
