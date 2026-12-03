import type {CupTie,DomesticCupState} from '../types/career';
import {DOMESTIC_CUPS_CATALOG,getWorldClubById,WORLD_CLUBS,getClubsByCountry,getDomesticCupDefsByCountry} from '../data/worldDatabase';
import {aggregateScore,twoLegStage,usesExtraTime,orderCupEntrants} from './domesticCupRules';
import {addDays,seasonStart} from './seasonDates';
import type {WorldCalendarFixture} from './worldCalendarEngine';
import type {WorldCupEvent} from './worldDomesticCalendar';
export function domesticWorldId(season:number,id:string){try{const key=JSON.parse(id);if(Array.isArray(key)&&key[0]===season&&['cup','secondary'].includes(key[1])&&key.length===3)return id;}catch{}return JSON.stringify([season,'unified-cup',id]);}
export const domesticTwoLeg=(cup:DomesticCupState,stage:number)=>!cup.legacySingleLeg&&twoLegStage(cup.id,stage,cup.stageCount??4);
// Adopt the existing deterministic foreign bracket without redrawing played rounds.
// Its original single-leg policy is retained for this edition only.
export function adoptLegacyDomesticCup(id:DomesticCupState['id'],season:number,events:readonly WorldCupEvent[],champion:string|null,byes?:readonly string[]):DomesticCupState|undefined{
 const def=DOMESTIC_CUPS_CATALOG.find(d=>d.id===id);if(!def||!events.length)return;
 const entrants=WORLD_CLUBS.filter(c=>c.countryId===def.countryId).map(c=>c.id).sort();const first=new Set(events.filter(f=>f.round===1).flatMap(f=>[f.home,f.away]));
 const ties:CupTie[]=events.map(f=>{const r=f.result;const winner=r?(r.homeGoals>r.awayGoals||r.homeGoals===r.awayGoals&&(r.penalties?.[0]??0)>(r.penalties?.[1]??0)?f.home:f.away):null;return {id:f.id,stage:f.round-1,homeClubId:f.home,awayClubId:f.away,played:!!r,homeGoals:r?.homeGoals??null,awayGoals:r?.awayGoals??null,winnerClubId:winner,scheduledDate:f.date,...(r?{playedDate:f.date}:{}),...(r?.penalties?{decidedByPenalties:true,penScoreAr:r.penalties.join('-')+' ر.ت'}:{})};});
 return {id,code:def.code,nameAr:def.nameAr,officialName:def.officialName,season,currentStage:Math.max(...ties.map(t=>t.stage)),stageCount:Math.ceil(Math.log2(entrants.length)),entrantIds:entrants,preliminaryByes:byes?[...byes]:entrants.filter(x=>!first.has(x)),completed:!!champion,championClubId:champion,userEliminated:false,prizeMoneyWinner:def.prizeMoneyWinner,finalVenueAr:def.finalVenueAr,summaryAr:def.participantsSummaryAr,legacySingleLeg:true,ties};
}
export function advanceDomesticBracket(cup:DomesticCupState,ties:CupTie[]):DomesticCupState{
 const stage=cup.currentStage, current=ties.filter(t=>t.stage===stage);
 if(!current.length||current.some(t=>!t.played))return {...cup,ties};
 const first=domesticTwoLeg(cup,stage)&&!current.some(t=>t.leg===2);
 const all=[...ties];
 if(first){for(const t of current)all.push({id:t.id+'-leg2',stage,leg:2,firstLegId:t.id,homeClubId:t.awayClubId,awayClubId:t.homeClubId,played:false,homeGoals:null,awayGoals:null,winnerClubId:null});return {...cup,ties:all};}
 const winners=current.filter(t=>t.leg!==1&&t.winnerClubId).map(t=>t.winnerClubId!);
 if(stage===0)winners.push(...(cup.preliminaryByes??[]));
 if(stage<(cup.stageCount??4)-1&&winners.length>=2){for(let i=0;i+1<winners.length;i+=2)all.push({id:`${cup.id}-s${cup.season}-st${stage+1}-t${i/2}`,stage:stage+1,homeClubId:winners[i],awayClubId:winners[i+1],played:false,homeGoals:null,awayGoals:null,winnerClubId:null});return {...cup,currentStage:stage+1,ties:all};}
 return {...cup,ties:all,completed:true,championClubId:winners[0]??null};
}
export function simulateDomesticOpponent(cup:DomesticCupState,tie:CupTie,date:string):CupTie{
 let h=2166136261;for(const ch of tie.id)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;let s=h||1234567;const rand=()=>{s=(s*1664525+1013904223)>>>0;return s/0xffffffff;};
 const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));const sample=(lambda:number)=>{let g=0;for(let i=0;i<6;i++)if(rand()<lambda/5.4)g++;return g;};
 const hs=getWorldClubById(tie.homeClubId).strength+1.8,as=getWorldClubById(tie.awayClubId).strength;
 let hg=sample(clamp(1.25+(hs-as)*.055+(rand()-.5)*.6,.3,3.8)),ag=sample(clamp(1.05+(as-hs)*.055+(rand()-.5)*.6,.25,3.6));
 const first=tie.leg!==2&&domesticTwoLeg(cup,tie.stage);
 if(first)return {...tie,leg:1,played:true,playedDate:date,homeGoals:hg,awayGoals:ag,winnerClubId:null};
 const prior=tie.leg===2?cup.ties.find(t=>t.id===tie.firstLegId):undefined;if(tie.leg===2&&!prior)throw Error('Missing first leg');
 let [ah,aa]=aggregateScore(hg,ag,prior);const et=ah===aa&&usesExtraTime(cup.id,tie.stage,cup.stageCount??4);
 if(et){hg+=sample(clamp((1.25+(hs-as)*.055)/3,.1,1.2));ag+=sample(clamp((1.05+(as-hs)*.055)/3,.1,1.2));[ah,aa]=aggregateScore(hg,ag,prior);}
 const pen=ah===aa;let homeWins=ah>aa,penScoreAr:string|undefined;if(pen){homeWins=rand()<clamp(.5+(hs-as)*.008,.35,.68);const w=4+Math.floor(rand()*2);penScoreAr=homeWins?`${w}-${w-1} ر.ت`:`${w-1}-${w} ر.ت`;}
 return {...tie,played:true,playedDate:date,homeGoals:hg,awayGoals:ag,winnerClubId:homeWins?tie.homeClubId:tie.awayClubId,...(prior?{aggregateHomeGoals:ah,aggregateAwayGoals:aa}:{}),...(et?{playedExtraTime:true}:{}),...(pen?{decidedByPenalties:true,penScoreAr}:{})};
}
export function domesticCupBaseDate(cup:DomesticCupState,tie:CupTie){const base=tie.scheduledDate??addDays(seasonStart(cup.season),(cup.id==='en-efl-cup'?11:18)+tie.stage*28+(tie.leg===2?7:0));const prior=cup.ties.filter(t=>t.played&&t.playedDate&&(tie.leg===2?t.stage===tie.stage&&t.leg===1:t.stage===tie.stage-1)).map(t=>t.playedDate!).sort().pop();return prior?[base,addDays(prior,tie.leg===2?7:2)].sort().pop()!:base;}
export function projectDomesticCup(snapshot:DomesticCupState,date:string,hour=17,schedule:readonly WorldCalendarFixture[]=[]){
 const byId=new Map(schedule.map(f=>[f.id,f]));let cup=snapshot;
 for(let i=0;i<24&&!cup.completed;i++){
  const ties=cup.ties.map(t=>{if(t.played||t.stage!==cup.currentStage)return t;const d=[domesticCupBaseDate(cup,t),byId.get(domesticWorldId(cup.season,t.id))?.date??''].sort().pop()!;return d<date||d===date&&hour>=(byId.get(domesticWorldId(cup.season,t.id))?.kickoffHour??17)?simulateDomesticOpponent(cup,t,d):t;});
  if(ties.every((t,j)=>t===cup.ties[j]))break;cup=advanceDomesticBracket(cup,ties);
 }
 const events:WorldCupEvent[]=cup.ties.map(t=>{const id=domesticWorldId(cup.season,t.id),d=t.playedDate??[domesticCupBaseDate(cup,t),byId.get(id)?.date??''].sort().pop()!;const p=t.penScoreAr?.match(/^(\d+)-(\d+)/);return {id,competitionId:cup.id,round:t.stage*2+(t.leg??1),home:t.homeClubId,away:t.awayClubId,date:d,kickoffHour:byId.get(id)?.kickoffHour??17,...(t.played&&t.homeGoals!==null&&t.awayGoals!==null?{result:{id,homeGoals:t.homeGoals,awayGoals:t.awayGoals,...(p?{penalties:[+p[1],+p[2]] as [number,number]}:{})},winner:t.winnerClubId??undefined,leg:t.leg,tieId:t.id}: {})};});
 const final=cup.completed?cup.ties.find(t=>t.stage===cup.currentStage&&t.winnerClubId===cup.championClubId):undefined;
 return {cup,events,champion:cup.championClubId,finalists:final&&cup.championClubId?[cup.championClubId,final.homeClubId===cup.championClubId?final.awayClubId:final.homeClubId]:[]};
}
export function validateDomesticOverrides(season:number,overrides:Record<string,DomesticCupState[]>){
 if(!overrides||typeof overrides!=='object'||Array.isArray(overrides))throw Error('Invalid domestic cup overrides');
 for(const [country,cups] of Object.entries(overrides)){
  if(!Array.isArray(cups)||new Set(cups.map(c=>c?.id)).size!==cups.length)throw Error('Invalid domestic cup editions');
  for(const c of cups){const def=DOMESTIC_CUPS_CATALOG.find(d=>d.id===c?.id&&d.countryId===country);if(!def||c.season!==season||!Array.isArray(c.ties)||!Array.isArray(c.entrantIds)||new Set(c.entrantIds).size!==c.entrantIds.length||!Number.isSafeInteger(c.currentStage)||c.currentStage<0||c.currentStage>=(c.stageCount??4)||c.completed!==!!c.championClubId||c.championClubId&&!c.entrantIds.includes(c.championClubId))throw Error('Invalid domestic cup edition');
   const ids=new Set<string>();for(const t of c.ties){if(!t||typeof t.id!=='string'||ids.has(t.id)||t.homeClubId===t.awayClubId||!c.entrantIds.includes(t.homeClubId)||!c.entrantIds.includes(t.awayClubId)||!Number.isSafeInteger(t.stage)||t.stage<0||t.stage>c.currentStage||t.played&&(![t.homeGoals,t.awayGoals].every(n=>Number.isSafeInteger(n)&&n!>=0)||t.winnerClubId!==null&&![t.homeClubId,t.awayClubId].includes(t.winnerClubId)||typeof t.playedDate!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(t.playedDate)||!Number.isFinite(Date.parse(t.playedDate)))||!t.played&&(t.homeGoals!==null||t.awayGoals!==null||t.winnerClubId!==null))throw Error('Invalid domestic cup tie');ids.add(t.id);}
  }
 }
}

export function createDomesticEditions(
  countryId: string,
  userClubId: string,
  season: number
): DomesticCupState[] {
  const cupDefs = getDomesticCupDefsByCountry(countryId);
  if (cupDefs.length === 0) return [];
  const countryClubs = getClubsByCountry(countryId);
  if (countryClubs.length < 2 || !countryClubs.some(c=>c.id===userClubId)) return [];

  return cupDefs.map((cupDef, cupIdx) => {
    let seed=(season * 997 + (cupIdx + 1) * 419 + countryId.length * 13)>>>0;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/0xffffffff;};
    let bracketClubs = countryClubs.map(c=>c.id).sort();
    for(let i=bracketClubs.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[bracketClubs[i],bracketClubs[j]]=[bracketClubs[j],bracketClubs[i]];}
    bracketClubs = orderCupEntrants(cupDef.id, bracketClubs.map(id=>countryClubs.find(c=>c.id===id)!)).map(c=>c.id);
    const stageCount = Math.ceil(Math.log2(bracketClubs.length));
    const matchCount = bracketClubs.length - 2**(stageCount-1);
    const ties: CupTie[] = [];
    for(let i=0;i<matchCount*2;i+=2) ties.push({id:`${cupDef.id}-s${season}-st0-t${i/2}`,stage:0,homeClubId:bracketClubs[i],awayClubId:bracketClubs[i+1],played:false,homeGoals:null,awayGoals:null,winnerClubId:null});
    return {
      id: cupDef.id,
      code: cupDef.code,
      nameAr: cupDef.nameAr,
      officialName: cupDef.officialName,
      season,
      currentStage: 0,
      stageCount, entrantIds: bracketClubs, preliminaryByes: bracketClubs.slice(matchCount*2),
      completed: false,
      userEliminated: false,
      championClubId: null,
      prizeMoneyWinner: cupDef.prizeMoneyWinner,
      finalVenueAr: cupDef.finalVenueAr,
      summaryAr: cupDef.participantsSummaryAr,
      ties,
    };
  });
}

export function initialDomesticEditions(season:number){return Object.fromEntries([...new Set(DOMESTIC_CUPS_CATALOG.map(d=>d.countryId))].filter(country=>country!=='morocco').map(country=>[country,createDomesticEditions(country,getClubsByCountry(country)[0].id,season)]));}
