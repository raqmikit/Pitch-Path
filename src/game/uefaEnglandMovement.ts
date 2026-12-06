import {replayEnglandPlayoffs,ENGLAND_PLAYOFF_DIVISIONS,type EnglandPlayoffDivision,type EnglandPlayoffScore} from './uefaEnglandPlayoffs';
export const ENGLAND_DIVISIONS=['en-premier',...ENGLAND_PLAYOFF_DIVISIONS] as const;
export type EnglandDivision=typeof ENGLAND_DIVISIONS[number];
export type EnglandRankings=Readonly<Record<EnglandDivision,readonly string[]>>;
export type EnglandPlayoffLedgers=Readonly<Record<EnglandPlayoffDivision,readonly EnglandPlayoffScore[]>>;
export type EnglandBoundaryAdmission={clubId:string;from:'en-national-league';edition:2027;decision:'admitted';source:string};
export type EnglandMove={clubId:string;from:EnglandDivision|'en-national-league';to:EnglandDivision|'en-national-league'};
/** Standard sporting movement candidate for the pinned 2026/27 season. No exceptional sanctions,
 * reinstatements or changes to world membership; caller must provide ratified rankings and boundary approvals. */
export function planEnglandMovement(edition:number,membership:Readonly<Record<string,string>>,rankings:EnglandRankings,ledgers:EnglandPlayoffLedgers,boundary:readonly EnglandBoundaryAdmission[]=[]){
 if(edition!==2026)throw Error('Unsupported England movement edition');
 const counts=[20,24,24,24];
 const current=Object.entries(membership).filter(([,d])=>ENGLAND_DIVISIONS.includes(d as EnglandDivision));
 if(current.length!==92)throw Error('Invalid England membership count');
 for(let i=0;i<ENGLAND_DIVISIONS.length;i++){
  const d=ENGLAND_DIVISIONS[i],r=rankings[d],ids=current.filter(([,division])=>division===d).map(([id])=>id);
  if(!Array.isArray(r)||r.length!==counts[i]||ids.length!==counts[i]||new Set(r).size!==r.length||r.some(id=>!id||membership[id]!==d))throw Error('Invalid ratified ranking '+d);
 }
 const playoffs=ENGLAND_PLAYOFF_DIVISIONS.map(d=>replayEnglandPlayoffs(edition,d,rankings[d],ledgers[d]??[]));
 const moves:EnglandMove[]=[];
 const assign=(clubId:string,from:EnglandMove['from'],to:EnglandMove['to'])=>{
  if(moves.some(m=>m.clubId===clubId))throw Error('Duplicate movement');moves.push({clubId,from,to});
 };
 if(boundary.length!==0&&boundary.length!==2)throw Error('Two approved boundary entrants required');
 if(new Set(boundary.map(r=>r.clubId)).size!==boundary.length||boundary.some(r=>!r.clubId||r.from!=='en-national-league'||r.edition!==2027||r.decision!=='admitted'||!r.source.startsWith('https://')||Object.prototype.hasOwnProperty.call(membership,r.clubId)&&membership[r.clubId]!=='en-national-league'))throw Error('Invalid external admission');
 if(playoffs.some(p=>!p.promoted))return {status:'PLAYOFFS_PENDING' as const,playoffs,moves,nextMembership:null};
 const drops=[3,3,4];
 for(let i=0;i<3;i++){
  const upper=ENGLAND_DIVISIONS[i],lower=ENGLAND_DIVISIONS[i+1],promoted=playoffs[i].promoted!;
  if(promoted.length!==drops[i])throw Error('Unbalanced sporting exchange');
  for(const id of rankings[upper].slice(-drops[i]))assign(id,upper,lower);
  for(const id of promoted)assign(id,lower,upper);
 }
 for(const id of rankings['en-league2'].slice(-2))assign(id,'en-league2','en-national-league');
 if(!boundary.length)return {status:'BOUNDARY_APPROVAL_PENDING' as const,playoffs,moves,nextMembership:null};
 for(const r of boundary)assign(r.clubId,'en-national-league','en-league2');
 const next:Record<string,string>=Object.fromEntries(current);
 for(const m of moves){if(m.to==='en-national-league')delete next[m.clubId];else next[m.clubId]=m.to;}
 if(Object.keys(next).length!==92||ENGLAND_DIVISIONS.some((d,i)=>Object.values(next).filter(x=>x===d).length!==counts[i]))throw Error('Unbalanced England membership');
 return {status:'MOVEMENT_PROJECTION_READY' as const,playoffs,moves,nextMembership:next};
}
