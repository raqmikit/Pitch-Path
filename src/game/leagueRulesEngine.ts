import { leagueFixturesForLegs, type Result } from './competitionEngine';
export type LeagueRules = { win:number; draw:number; loss:number; legs:1|2|3|4; tieBreak:'overall'|'head-to-head'|'premier-league'|'rfef'|'serie-a'|'austria'; status:'simulation' };
// Explicit simulation policy; official country-specific exceptions remain pending.
export function leagueRules(countryId:string):LeagueRules {return {win:3,draw:1,loss:0,legs:2,tieBreak:countryId==='spain'?'head-to-head':'overall',status:'simulation'};}
export function leaguePlan(ids:readonly string[],rules:LeagueRules){const fixtures=leagueFixturesForLegs(ids,rules.legs);return {fixtures,rounds:Math.max(...fixtures.map(f=>f.round)),matches:fixtures.length};}
type Row={id:string;points:number;gf:number;ga:number};
/** Only activate mutual criteria after all distinct scheduled pair encounters.
 * Round is part of identity because the same home/away pairing can recur. */
function mutualComplete(ids:ReadonlySet<string>,games:readonly Result[],legs:LeagueRules['legs']):boolean{
 if(ids.size<2||games.length!==ids.size*(ids.size-1)*legs/2)return false;
 const keys=new Set<string>(),pairs=new Map<string,number>(),directions=new Map<string,number>();
 for(const f of games){
  if(f.home===f.away||!ids.has(f.home)||!ids.has(f.away))return false;
  const key=JSON.stringify([f.round,f.home,f.away]);if(keys.has(key))return false;keys.add(key);
  const pair=JSON.stringify([f.home,f.away].sort()),direction=JSON.stringify([f.home,f.away]);
  pairs.set(pair,(pairs.get(pair)??0)+1);directions.set(direction,(directions.get(direction)??0)+1);
 }
 return pairs.size===ids.size*(ids.size-1)/2&&[...pairs.values()].every(n=>n===legs)&&[...directions.values()].every(n=>n<=Math.ceil(legs/2));
}
export function rankLeague<T extends Row>(rows:readonly T[],results:readonly Result[],rules:LeagueRules):T[]{
 const overall=(a:T,b:T)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id);
 const sorted=[...rows].sort(overall);if(rules.tieBreak==='overall')return sorted;
 if(rules.tieBreak==='premier-league'||rules.tieBreak==='rfef'||rules.tieBreak==='serie-a'||rules.tieBreak==='austria'){
  // Keep the legacy comparator untouched. Official sporting criteria are
  // applied only on the canonical path; final unresolved ties are DISPLAY ONLY.
  const aggregate=(a:T,b:T)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
  const same=(a:T,b:T)=>rules.tieBreak==='premier-league'?aggregate(a,b)===0:a.points===b.points;
  for(let i=0;i<sorted.length;){
   let j=i+1;while(j<sorted.length&&same(sorted[i],sorted[j]))j++;
   const group=sorted.slice(i,j),ids=new Set(group.map(r=>r.id));
   const games=results.filter(r=>ids.has(r.home)&&ids.has(r.away));
   // Until all mutual games are played, use aggregate provisional ranking.
   if(mutualComplete(ids,games,rules.legs)){
    const mini=new Map(group.map(r=>[r.id,{p:0,gd:0,away:0,gf:0}]));
    for(const f of games){const h=mini.get(f.home)!,a=mini.get(f.away)!;h.gd+=f.homeGoals-f.awayGoals;a.gd+=f.awayGoals-f.homeGoals;a.away+=f.awayGoals;h.gf+=f.homeGoals;a.gf+=f.awayGoals;
     h.p+=f.homeGoals>f.awayGoals?rules.win:f.homeGoals===f.awayGoals?rules.draw:rules.loss;
     a.p+=f.awayGoals>f.homeGoals?rules.win:f.awayGoals===f.homeGoals?rules.draw:rules.loss;
    }
    const compare=(a:T,b:T)=>{
     const x=mini.get(a.id)!,y=mini.get(b.id)!;
     if(rules.tieBreak==='premier-league')return y.p-x.p||y.away-x.away||overall(a,b);
     if(rules.tieBreak==='austria')return y.p-x.p||y.gd-x.gd||y.gf-x.gf||overall(a,b);
     if(rules.tieBreak==='rfef'&&group.length===2)return y.gd-x.gd||overall(a,b);
     return y.p-x.p||y.gd-x.gd||overall(a,b);
    };
    sorted.splice(i,group.length,...group.sort(compare));
   }
   i=j;
  }
  return sorted;
 }
 for(let i=0;i<sorted.length;){let j=i+1;while(j<sorted.length&&sorted[j].points===sorted[i].points)j++;
 const group=sorted.slice(i,j);const ids=new Set(group.map(r=>r.id));const games=results.filter(r=>ids.has(r.home)&&ids.has(r.away));
 if(mutualComplete(ids,games,rules.legs)){const mini=new Map(group.map(r=>[r.id,{p:0,gd:0}]));for(const m of games){const h=mini.get(m.home)!,a=mini.get(m.away)!;h.gd+=m.homeGoals-m.awayGoals;a.gd+=m.awayGoals-m.homeGoals;h.p+=m.homeGoals>m.awayGoals?rules.win:m.homeGoals===m.awayGoals?rules.draw:rules.loss;a.p+=m.awayGoals>m.homeGoals?rules.win:m.homeGoals===m.awayGoals?rules.draw:rules.loss;}
 group.sort((a,b)=>mini.get(b.id)!.p-mini.get(a.id)!.p||mini.get(b.id)!.gd-mini.get(a.id)!.gd||overall(a,b));sorted.splice(i,group.length,...group);}
 i=j;}return sorted;
}
