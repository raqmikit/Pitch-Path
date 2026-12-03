import { leagueFixtures, type Result } from './competitionEngine';
export type LeagueRules = { win:number; draw:number; loss:number; legs:1|2; tieBreak:'overall'|'head-to-head'; status:'simulation' };
// Explicit simulation policy; official country-specific exceptions remain pending.
export function leagueRules(countryId:string):LeagueRules {return {win:3,draw:1,loss:0,legs:2,tieBreak:countryId==='spain'?'head-to-head':'overall',status:'simulation'};}
export function leaguePlan(ids:readonly string[],rules:LeagueRules){const fixtures=leagueFixtures(ids,rules.legs===2);return {fixtures,rounds:Math.max(...fixtures.map(f=>f.round)),matches:fixtures.length};}
type Row={id:string;points:number;gf:number;ga:number};
export function rankLeague<T extends Row>(rows:readonly T[],results:readonly Result[],rules:LeagueRules):T[]{
 const overall=(a:T,b:T)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id);
 const sorted=[...rows].sort(overall);if(rules.tieBreak==='overall')return sorted;
 for(let i=0;i<sorted.length;){let j=i+1;while(j<sorted.length&&sorted[j].points===sorted[i].points)j++;
 const group=sorted.slice(i,j);const ids=new Set(group.map(r=>r.id));const games=results.filter(r=>ids.has(r.home)&&ids.has(r.away));
 const pairs=new Set(games.map(r=>JSON.stringify([r.home,r.away])));
 if(group.length>1&&games.length===group.length*(group.length-1)&&pairs.size===games.length){const mini=new Map(group.map(r=>[r.id,{p:0,gd:0}]));for(const m of games){const h=mini.get(m.home)!,a=mini.get(m.away)!;h.gd+=m.homeGoals-m.awayGoals;a.gd+=m.awayGoals-m.homeGoals;h.p+=m.homeGoals>m.awayGoals?rules.win:m.homeGoals===m.awayGoals?rules.draw:rules.loss;a.p+=m.awayGoals>m.homeGoals?rules.win:m.homeGoals===m.awayGoals?rules.draw:rules.loss;}
 group.sort((a,b)=>mini.get(b.id)!.p-mini.get(a.id)!.p||mini.get(b.id)!.gd-mini.get(a.id)!.gd||overall(a,b));sorted.splice(i,group.length,...group);}
 i=j;}return sorted;
}
