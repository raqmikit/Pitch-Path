import {getWorldClubById} from '../data/worldDatabase';
// Provisional simulation policies, not certified season-specific regulations.
export const SUPER_CUP_RULES: Readonly<Record<string,{name:string;size:2|4}>> = {
 england:{name:'FA Community Shield',size:2},spain:{name:'Supercopa de España',size:4},germany:{name:'DFL Supercup',size:2},france:{name:'Trophée des Champions',size:2},italy:{name:'Supercoppa Italiana',size:4},portugal:{name:'Supertaça',size:2},belgium:{name:'Belgian Super Cup',size:2},netherlands:{name:'Johan Cruyff Shield',size:2},turkey:{name:'Türkiye Süper Kupası',size:4}
};
export type SuperCupMatch={id:string;home:string;away:string;winner?:string;homeGoals?:number;awayGoals?:number;playedDate?:string;penalties?:[number,number]};
export type SuperCup={country:string;season:number;entrants:string[];round:1|2;matches:SuperCupMatch[];champion?:string;history?:SuperCupMatch[]};
export function createSuperCup(country:string,season:number,ranking:readonly string[],cupFinalists:readonly string[]):SuperCup|undefined {
 const rule=SUPER_CUP_RULES[country]; if(!rule||!ranking[0]||!cupFinalists[0])return;
 const candidates=rule.size===2?[ranking[0],cupFinalists[0],...ranking]:[ranking[0],cupFinalists[0],ranking[1],cupFinalists[1],...ranking];
 const entrants=[...new Set(candidates.filter(Boolean))].slice(0,rule.size); if(entrants.length!==rule.size)return;
 const match=(i:number,h:string,a:string)=>({id:`super-${country}-${season}-1-${i}`,home:h,away:a});
 return {country,season,entrants,round:1,matches:rule.size===2?[match(0,entrants[0],entrants[1])]:[match(0,entrants[0],entrants[3]),match(1,entrants[1],entrants[2])]};
}
export function advanceSuperCup(cup:SuperCup,results:Readonly<Record<string,string>>):SuperCup {
 if(cup.champion)return cup;
 const matches=cup.matches.map(m=>{const winner=results[m.id];if(winner!==m.home&&winner!==m.away)throw Error('Invalid or missing super cup winner');return {...m,winner};});
 if(matches.length===1)return {...cup,matches,champion:matches[0].winner};
 return {...cup,history:[...(cup.history??[]),...matches],round:2,matches:[{id:`super-${cup.country}-${cup.season}-2-0`,home:matches[0].winner!,away:matches[1].winner!}]};
}

// Shared deterministic score rule for both the managed and foreign Super Cups.
export function simulateSuperCupMatch(m:SuperCupMatch,date:string,supplied?:{fixtureId:string;homeGoals:number;awayGoals:number}):SuperCupMatch {
 if(m.winner)return m;let seed=0;for(const c of m.id)seed=(Math.imul(seed,31)+c.charCodeAt(0))>>>0;
 const h=getWorldClubById(m.home),a=getWorldClubById(m.away);
 const homeGoals=supplied?.fixtureId===m.id?supplied.homeGoals:Math.max(0,Math.min(7,Math.floor(seed%4+(h.strength-a.strength)/25+.5)));
 const awayGoals=supplied?.fixtureId===m.id?supplied.awayGoals:Math.max(0,Math.min(7,Math.floor((seed>>>8)%4+(a.strength-h.strength)/25)));
 const penalties=homeGoals===awayGoals?(seed%2?[5,4]:[4,5]) as [number,number]:undefined;
 return {...m,homeGoals,awayGoals,playedDate:date,penalties,winner:homeGoals===awayGoals?(seed%2?m.home:m.away):homeGoals>awayGoals?m.home:m.away};
}
