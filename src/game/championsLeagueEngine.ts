import {Fixture,Result,standings} from './competitionEngine';
import {playoffTie,tieWinner} from './playoffEngine';
export type Entrant={id:string;association:string};
// Construct eight perfect matchings: each pair of pots meets twice, and
// each pot has two internal opponents. Internal matches are distributed
// across rounds by a bounded randomized search for a valid edge coloring.
export function championsDraw(pots:readonly (readonly Entrant[])[],seed=1):Fixture[]{
 if(pots.length!==4||pots.some(p=>p.length!==9))throw Error('Four pots of nine required');
 const all=pots.flat();if(new Set(all.map(c=>c.id)).size!==36||all.some(c=>!c.id||!c.association))throw Error('Invalid entrants');
 let s=seed>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const shuffle=<T>(a:readonly T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 // Each pot's directed 9-cycle is split into three matchings of three.
 // Pair pots in three distinct patterns; on each of six cross rounds,
 // reserve internal matches for two pots and use cross matches elsewhere.
 // General edge coloring below handles all eight rounds without clashes.
 for(let attempt=0;attempt<300;attempt++){
 const p=pots.map(shuffle);const edges:{home:Entrant;away:Entrant}[]=[];
 for(let a=0;a<4;a++)for(let i=0;i<9;i++)edges.push({home:p[a][i],away:p[a][(i+1)%9]});
 for(let a=0;a<4;a++)for(let b=a+1;b<4;b++)for(let i=0;i<9;i++){edges.push({home:p[a][i],away:p[b][i]},{home:p[b][(i+1)%9],away:p[a][i]});}
 if(edges.some(e=>e.home.association===e.away.association))continue;
 const counts=new Map<string,number>();let ok=true;for(const e of edges)for(const [a,b] of [[e.home,e.away],[e.away,e.home]]){const k=JSON.stringify([a.id,b.association]);const n=(counts.get(k)||0)+1;counts.set(k,n);if(n>2)ok=false;}if(!ok)continue;
 const masks=new Map(all.map(c=>[c.id,0]));const colors=Array(144).fill(-1);let budget=200000;
 function solve(left:number):boolean{if(!left)return true;if(--budget<0)return false;let best=-1,opts=0,min=9;for(let i=0;i<edges.length;i++)if(colors[i]<0){const e=edges[i];const m=255&~(masks.get(e.home.id)!|masks.get(e.away.id)!);let n=0;for(let v=m;v;v&=v-1)n++;if(!n)return false;if(n<min){best=i;opts=m;min=n;if(n===1)break;}}const e=edges[best];for(const c of shuffle([0,1,2,3,4,5,6,7])){const bit=1<<c;if(!(opts&bit))continue;colors[best]=c;masks.set(e.home.id,masks.get(e.home.id)!|bit);masks.set(e.away.id,masks.get(e.away.id)!|bit);if(solve(left-1))return true;colors[best]=-1;masks.set(e.home.id,masks.get(e.home.id)!&~bit);masks.set(e.away.id,masks.get(e.away.id)!&~bit);}return false;}
 if(solve(144))return edges.map((e,i)=>({round:colors[i]+1,home:e.home.id,away:e.away.id})).sort((a,b)=>a.round-b.round);
 }throw Error('No valid draw found within search budget');
}
export function championsRanking(ids:readonly string[],fixtures:readonly Fixture[],results:readonly Result[],expected=144,allowPartial=false){if(ids.length!==36||fixtures.length!==expected)throw Error('Invalid league phase');const key=(f:Fixture)=>JSON.stringify([f.round,f.home,f.away]);const pending=new Set(fixtures.map(key));if(pending.size!==expected)throw Error('Duplicate fixture');for(const r of results)if(!pending.delete(key(r)))throw Error('Unexpected result');if(pending.size&&!allowPartial)throw Error('Incomplete league phase');const ranks=standings(ids,results).map(r=>({...r,awayGoals:results.filter(m=>m.away===r.id).reduce((s,m)=>s+m.awayGoals,0),awayWins:results.filter(m=>m.away===r.id&&m.awayGoals>m.homeGoals).length})).sort((a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf||b.awayGoals-a.awayGoals||b.wins-a.wins||b.awayWins-a.awayWins||a.id.localeCompare(b.id));return {ranks,direct:ranks.slice(0,8).map(r=>r.id),playoffs:ranks.slice(8,24).map(r=>r.id),eliminated:ranks.slice(24).map(r=>r.id)};}
export function championsPlayoffs(ranked:readonly string[]){if(ranked.length!==16||new Set(ranked).size!==16)throw Error('16 playoff entrants required');return ranked.slice(0,8).map((id,i)=>playoffTie(ranked[15-i],id,true));}
export function championsKnockout(ids:readonly string[]){if(![16,8,4,2].includes(ids.length)||new Set(ids).size!==ids.length)throw Error('Invalid knockout entrants');return Array.from({length:ids.length/2},(_,i)=>playoffTie(ids[i],ids[ids.length-1-i],ids.length!==2));}
export {tieWinner};
