import {Fixture,Result} from './competitionEngine';
import {Entrant,championsDraw,championsRanking,championsPlayoffs,championsKnockout,tieWinner} from './championsLeagueEngine';
export type EuropeanCup='europa'|'conference';
export function europeanCupDraw(cup:EuropeanCup,pots:readonly (readonly Entrant[])[],seed=1):Fixture[]{
 if(cup==='europa')return championsDraw(pots,seed);
 if(cup!=='conference'||pots.length!==6||pots.some(p=>p.length!==6))throw Error('Six pots of six required');
 const all=pots.flat();if(new Set(all.map(c=>c.id)).size!==36||all.some(c=>!c.id||!c.association))throw Error('Invalid entrants');
 let s=seed>>>0;const rnd=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const shuffle=<T>(a:readonly T[])=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 // Pair pots via five perfect matchings, plus one internal round.
 for(let attempt=0;attempt<3000;attempt++){
 const p=pots.map(shuffle), edges:{round:number;home:Entrant;away:Entrant}[]=[];
 // Each club hosts exactly three: internal round and cross-pot orientations
 // alternate by club index. Cross pairings preserve index parity.
 for(let a=0;a<6;a++)for(let i=0;i<6;i+=2)edges.push({round:1,home:p[a][i],away:p[a][i+1]});
 const ring=[0,1,2,3,4,5];
 for(let r=0;r<5;r++){
 for(let j=0;j<3;j++){const a=ring[j],b=ring[5-j];const even=shuffle([0,2,4]),odd=shuffle([1,3,5]);for(let i=0;i<6;i++){const k=i%2?odd[(i-1)/2]:even[i/2];const hostA=(r%2===0)===(i%2===1);edges.push({round:r+2,home:hostA?p[a][i]:p[b][k],away:hostA?p[b][k]:p[a][i]});}}
 ring.splice(1,0,ring.pop()!);
 }
 const counts=new Map<string,number>();let ok=true;for(const e of edges)for(const [a,b] of [[e.home,e.away],[e.away,e.home]]){if(a.association===b.association)ok=false;const k=JSON.stringify([a.id,b.association]);const n=(counts.get(k)||0)+1;counts.set(k,n);if(n>2)ok=false;}if(!ok)continue;
 // UEFA Conference: one home and one away against each adjacent pot pair.
 const potIndex=new Map(pots.flatMap((p,i)=>p.map(c=>[c.id,i] as const)));
 // Reorient each pot-pair subgraph (degree two) as cycles, preserving rounds.
 const key=(a:string,b:string)=>JSON.stringify([a,Math.floor(potIndex.get(b)!/2)]);
 const adj=new Map<string,number[]>();edges.forEach((e,i)=>{for(const k of [key(e.home.id,e.away.id),key(e.away.id,e.home.id)]){const list=adj.get(k)||[];list.push(i);adj.set(k,list);}});
 const used=new Set<number>(),oriented:Fixture[]=[];
 for(const start of adj.keys()){let cur=start;while(true){const i=adj.get(cur)!.find(i=>!used.has(i));if(i===undefined)break;used.add(i);const e=edges[i];const forward=key(e.home.id,e.away.id)===cur;oriented.push({round:e.round,home:forward?e.home.id:e.away.id,away:forward?e.away.id:e.home.id});cur=forward?key(e.away.id,e.home.id):key(e.home.id,e.away.id);}}
 if(oriented.length===108)return oriented.sort((a,b)=>a.round-b.round);
 }throw Error('No valid conference draw within search budget');
}
export function europeanCupRanking(cup:EuropeanCup,ids:readonly string[],fixtures:readonly Fixture[],results:readonly Result[]){return championsRanking(ids,fixtures,results,cup==='europa'?144:108);}
export {championsPlayoffs as europeanCupPlayoffs,championsKnockout as europeanCupKnockout,tieWinner};
