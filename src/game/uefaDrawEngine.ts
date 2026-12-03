import { championsDraw, type Entrant } from './championsLeagueEngine';
import { europeanCupDraw } from './europeanCupsEngine';
import type { Fixture } from './competitionEngine';
export type DrawCup='ucl'|'europa'|'conference';
export function validateDraw(cup:DrawCup,pots:readonly (readonly Entrant[])[],fixtures:readonly Fixture[],strict=true):void {
 const conference=cup==='conference', rounds=conference?6:8, size=conference?6:9;
 if(pots.length!==36/size||pots.some(p=>p.length!==size))throw Error('Invalid pots');
 const all=pots.flat(), index=new Map(all.map((c,i)=>[c.id,{...c,pot:Math.floor(i/size)}]));
 if(index.size!==36||all.some(c=>!c.id||!c.association)||fixtures.length!==18*rounds)throw Error('Invalid draw size');
 const pairs=new Set<string>(), slots=new Set<string>();
 const stats=new Map(all.map(c=>[c.id,{home:0,away:0,pots:Array.from({length:pots.length},()=>[0,0]),countries:new Map<string,number>()}]));
 for(const f of fixtures){const a=index.get(f.home),b=index.get(f.away);if(!a||!b||a.id===b.id||!Number.isInteger(f.round)||f.round<1||f.round>rounds)throw Error('Invalid fixture');
 const pair=JSON.stringify([a.id,b.id].sort());if(pairs.has(pair))throw Error('Repeated opponent');pairs.add(pair);
 for(const [x,y,h] of [[a,b,true],[b,a,false]] as const){const k=JSON.stringify([x.id,f.round]);if(slots.has(k))throw Error('Round collision');slots.add(k);const s=stats.get(x.id)!;if(h)s.home++;else s.away++;s.pots[y.pot][h?0:1]++;const n=(s.countries.get(y.association)||0)+1;s.countries.set(y.association,n);if(strict&&(x.association===y.association||n>2))throw Error('Association restriction');}}
 for(const s of stats.values()){if(s.home!==rounds/2||s.away!==rounds/2)throw Error('Unbalanced venues');if(strict){if(conference){if(s.pots.some(p=>p[0]+p[1]!==1))throw Error('Pot restriction');for(let i=0;i<6;i+=2)if(s.pots[i][0]+s.pots[i+1][0]!==1)throw Error('Pot pair venue restriction');}else if(s.pots.some(p=>p[0]!==1||p[1]!==1))throw Error('Pot venue restriction');}}
}
export function uefaDraw(cup:DrawCup,pots:readonly (readonly Entrant[])[],seed=1):Fixture[]{const fixtures=cup==='ucl'?championsDraw(pots,seed):europeanCupDraw(cup,pots,seed);validateDraw(cup,pots,fixtures);return fixtures;}
// Explicitly non-UEFA fallback: balanced venues via an even-degree circulant graph.
export function balancedPreviewDraw(cup:DrawCup,pots:readonly (readonly Entrant[])[]):Fixture[]{const ids=pots.flat().map(c=>c.id),rounds=cup==='conference'?6:8;const ring=[...ids];const fixtures:Fixture[]=[];for(let r=0;r<rounds;r++){for(let i=0;i<18;i++)fixtures.push({round:r+1,home:ring[i],away:ring[35-i]});ring.splice(1,0,ring.pop()!);}
 // Orient Euler cycles so each vertex has equal in/out degree.
 const adj=new Map(ids.map(id=>[id,[] as number[]]));fixtures.forEach((f,i)=>{adj.get(f.home)!.push(i);adj.get(f.away)!.push(i);});const used=new Set<number>();for(const start of ids){let cur=start;while(true){const i=adj.get(cur)!.find(i=>!used.has(i));if(i===undefined)break;used.add(i);const f=fixtures[i];if(f.home!==cur)[f.home,f.away]=[f.away,f.home];cur=f.away;}}
 validateDraw(cup,pots,fixtures,false);return fixtures;}
