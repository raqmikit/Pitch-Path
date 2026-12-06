/** England 2026/27 only. Read-only replay of ratified standings and playoff scores. */
export const ENGLAND_PLAYOFF_DIVISIONS=['en-championship','en-league1','en-league2'] as const;
export type EnglandPlayoffDivision=typeof ENGLAND_PLAYOFF_DIVISIONS[number];
export type EnglandPlayoffFixture={id:string;stage:'eliminator'|'semi-final'|'final';leg:number;home:string;away:string;neutral:boolean};
export type EnglandPlayoffScore={id:string;home:string;away:string;homeGoals:number;awayGoals:number;penalties?:readonly [number,number]};
export function replayEnglandPlayoffs(edition:number,division:EnglandPlayoffDivision,ranking:readonly string[],scores:readonly EnglandPlayoffScore[]=[]){
 if(edition!==2026||!ENGLAND_PLAYOFF_DIVISIONS.includes(division)||ranking.length!==24||new Set(ranking).size!==24||ranking.some(id=>!id.trim()))throw Error('Invalid England playoff context');
 const direct=division==='en-league2'?3:2,championship=division==='en-championship';
 const rank=new Map(ranking.map((id,i)=>[id,i+1]));
 const byId=new Map(scores.map(s=>[s.id,s]));if(byId.size!==scores.length)throw Error('Duplicate playoff score');
 const fixtures:EnglandPlayoffFixture[]=[],used=new Set<string>();
 const make=(key:string,stage:EnglandPlayoffFixture['stage'],leg:number,home:string,away:string,neutral=false)=>({id:`eng-playoff:${edition}:${division}:${key}:${leg}`,stage,leg,home,away,neutral});
 const valid=(n:number)=>Number.isSafeInteger(n)&&n>=0;
 function tie(fs:EnglandPlayoffFixture[]):string|null{
  fixtures.push(...fs);let x=0,y=0;const a=fs[0].home,b=fs[0].away;let last:EnglandPlayoffScore|undefined;
  for(const f of fs){const s=byId.get(f.id);if(!s)return null;used.add(f.id);
   if(s.home!==f.home||s.away!==f.away||!valid(s.homeGoals)||!valid(s.awayGoals))throw Error('Invalid playoff score');
   if(f.leg<fs.length&&s.penalties!==undefined)throw Error('Penalties before decisive leg');
   x+=s.home===a?s.homeGoals:s.awayGoals;y+=s.home===a?s.awayGoals:s.homeGoals;last=s;
  }
  if(x!==y){if(last?.penalties!==undefined)throw Error('Unneeded penalties');return x>y?a:b;}
  const p=last?.penalties;if(!Array.isArray(p)||p.length!==2||!p.every(valid)||p[0]===p[1])throw Error('Decisive penalties required');return p[0]>p[1]?last!.home:last!.away;
 }
 let candidates=ranking.slice(direct,direct+(championship?6:4));
 const entrants=[...candidates];
 if(championship){const a=tie([make('e1','eliminator',1,candidates[2],candidates[5])]),b=tie([make('e2','eliminator',1,candidates[3],candidates[4])]);if(a&&b)candidates=[candidates[0],candidates[1],...[a,b].sort((a,b)=>rank.get(a)!-rank.get(b)!)];else candidates=[];}
 let winner:string|null=null;
 if(candidates.length===4){const semi=(key:string,high:string,low:string)=>tie([make(key,'semi-final',1,low,high),make(key,'semi-final',2,high,low)]);const a=semi('s1',candidates[0],candidates[3]),b=semi('s2',candidates[1],candidates[2]);if(a&&b)winner=tie([make('f','final',1,a,b,true)]);}
 if(used.size!==scores.length)throw Error('Score outside available playoff stage or missing earlier leg');
 return {edition,division,entrants,directPromotion:ranking.slice(0,direct),fixtures,winner,promoted:winner?[...ranking.slice(0,direct),winner]:null};
}
