export type Fixture = {round:number; home:string; away:string};
export type Result = Fixture & {homeGoals:number; awayGoals:number; playedDate?:string};
function validate(ids:readonly string[]) {
 if(ids.length<2 || ids.some(x=>!x.trim()) || new Set(ids).size!==ids.length) throw new Error('Invalid club IDs');
}
/** Circle method, including bye for odd leagues. */
export function leagueFixtures(ids:readonly string[], double=true):Fixture[] {
 validate(ids); const ring:(string|null)[]=[...ids]; if(ring.length%2) ring.push(null);
 const first:Fixture[]=[]; const rounds=ring.length-1;
 for(let r=0;r<rounds;r++) {
  for(let i=0;i<ring.length/2;i++) {const a=ring[i],b=ring[ring.length-1-i]; if(a&&b) first.push({round:r+1,home:(r+i)%2?b:a,away:(r+i)%2?a:b});}
  ring.splice(1,0,ring.pop()!);
 }
 return double?[...first,...first.map(f=>({round:f.round+rounds,home:f.away,away:f.home}))]:first;
}
/** Balance a single encounter per pair by cyclic orientation. For even
 * club counts each side gets floor/ceil((n-1)/2) home games. */
function balancedCycle(ids:readonly string[],fixtures:readonly Fixture[],offset=0):Fixture[]{
 const index=new Map(ids.map((id,i)=>[id,i]));
 return fixtures.map(f=>{
  const a=index.get(f.home)!,b=index.get(f.away)!,d=(b-a+ids.length)%ids.length;
  const keep=d<ids.length/2||(d===ids.length/2&&a<b);
  return {round:f.round+offset,home:keep?f.home:f.away,away:keep?f.away:f.home};
 });
}
/** Shared 1–4 encounter generator. Keep existing two-leg fixture identities;
 * balance odd cycles without claiming the official home allocation. */
export function leagueFixturesForLegs(ids:readonly string[],legs:1|2|3|4=2):Fixture[]{
 const initial=leagueFixtures(ids,legs!==1);
 const rounds=ids.length+ids.length%2-1;
 if(legs===1)return balancedCycle(ids,initial);
 if(legs===4)return [...initial,...initial.map(f=>({...f,round:f.round+2*rounds}))];
 if(legs!==3)return initial;
 return [...initial,...balancedCycle(ids,initial.filter(f=>f.round<=rounds),2*rounds)];
}
export function standings(ids:readonly string[], results:readonly Result[]) {
 validate(ids); const rows=new Map(ids.map(id=>[id,{id,played:0,wins:0,draws:0,losses:0,gf:0,ga:0,points:0}])); const seen=new Set<string>();
 for(const m of results){const h=rows.get(m.home),a=rows.get(m.away); const key=JSON.stringify([m.round,m.home,m.away]);
 if(!h||!a||h===a||seen.has(key)||![m.homeGoals,m.awayGoals].every(n=>Number.isInteger(n)&&n>=0)) throw new Error('Invalid result'); seen.add(key);
 h.played++;a.played++;h.gf+=m.homeGoals;h.ga+=m.awayGoals;a.gf+=m.awayGoals;a.ga+=m.homeGoals;
 if(m.homeGoals>m.awayGoals){h.wins++;a.losses++;h.points+=3;}else if(m.homeGoals<m.awayGoals){a.wins++;h.losses++;a.points+=3;}else{h.draws++;a.draws++;h.points++;a.points++;}
 }
 return [...rows.values()].sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||a.id.localeCompare(b.id));
}
/** Prototype draw: four pots of nine, two opponents per pot, one home and one away.
 * Does NOT enforce UEFA association restrictions or official draw/calendar rules. */
export function europeanPrototype(pots:readonly (readonly string[])[]):Fixture[] {
 if(pots.length!==4||pots.some(p=>p.length!==9)) throw new Error('Four pots of nine required'); validate(pots.flat());
 const out:Fixture[]=[];
 for(let p=0;p<4;p++) for(let i=0;i<9;i++) out.push({round:1,home:pots[p][i],away:pots[p][(i+1)%9]});
 for(let p=0;p<4;p++) for(let q=p+1;q<4;q++) for(let i=0;i<9;i++) {out.push({round:1,home:pots[p][i],away:pots[q][i]});out.push({round:1,home:pots[q][(i+1)%9],away:pots[p][i]});}
 // Round 0 explicitly denotes unscheduled draw; calendar solver still required.
 return out.map(f=>({...f,round:0}));
}
