import {projectDomesticCup} from './unifiedDomesticCup';
import {WORLD_LEAGUES,DOMESTIC_CUPS_CATALOG} from '../data/worldDatabase';
import {worldExtraCompetitions} from './worldExtraCompetitions';
import {combinedWorldCalendar} from './combinedWorldCalendar';
import {worldDomesticCalendar} from './worldDomesticCalendar';
import {worldClubBudget} from './worldCareerEngine';
import type {ManagerCareerState} from '../types/career';
import {championsCareer,knockoutFixtures} from './championsCareerEngine';
export type FinanceEntry={id:string;season:number;clubId:string;competitionId:string;kind:'participation'|'broadcast'|'tickets'|'performance'|'champion'|'legacy';amount:number;credit:boolean};
export const EUROPE_FINANCE={ucl:{participation:18000000,broadcast:500000,tickets:350000,win:2100000,draw:700000,champion:12000000},europa:{participation:4000000,broadcast:180000,tickets:180000,win:450000,draw:150000,champion:5000000},conference:{participation:3000000,broadcast:100000,tickets:120000,win:300000,draw:100000,champion:3000000}} as const;
export function competitionEntitlements(s:ManagerCareerState,clubId=s.clubId):FinanceEntry[]{
 const rows:FinanceEntry[]=[];const add=(competitionId:string,key:string,kind:FinanceEntry['kind'],amount:number,credit=true)=>{if(Number.isSafeInteger(amount)&&amount>0)rows.push({id:JSON.stringify([s.season,clubId,competitionId,key]),season:s.season,clubId:clubId,competitionId,kind,amount,credit});};
 const mine=(f:{homeClubId:string;awayClubId:string})=>f.homeClubId===clubId||f.awayClubId===clubId;
 for(const c of s.board.domesticCups??[]){if(c.season!==s.season)continue;for(const f of c.ties.filter(f=>f.played&&mine(f))){add(c.id,f.id+':broadcast','broadcast',50000);if(f.homeClubId===clubId)add(c.id,f.id+':tickets','tickets',75000);}for(const f of c.ties.filter(f=>f.played&&mine(f)&&f.leg!==1&&f.winnerClubId===clubId)){const final=c.completed&&c.championClubId===clubId&&f.stage===c.currentStage;const unified=!!s.worldCareer?.domesticCupOverrides?.[s.countryId];add(c.id,f.id,c.prizeMoneyWinner>0&&!unified?'legacy':final?'champion':'performance',c.prizeMoneyWinner>0?(final?c.prizeMoneyWinner:Math.round(c.prizeMoneyWinner*.15)):(final?1000000:100000),unified||c.prizeMoneyWinner===0);}}
 if(s.continentId==='europe')for(const cup of ['ucl','europa','conference'] as const){const c=championsCareer(s,cup);if(!c.entrants.includes(clubId))continue;const p=EUROPE_FINANCE[cup];add(cup,'entry','participation',p.participation);for(const f of [...c.fixtures,...knockoutFixtures(c,cup)].filter(f=>f.played&&mine(f)&&f.homeGoals!==null&&f.awayGoals!==null)){add(cup,f.id+':broadcast','broadcast',p.broadcast);if(f.homeClubId===clubId)add(cup,f.id+':tickets','tickets',p.tickets);const diff=(f.homeGoals!-f.awayGoals!)*(f.homeClubId===clubId?1:-1);add(cup,f.id+':result','performance',diff>0?p.win:diff===0?p.draw:0);}if(c.knockout?.champion===clubId)add(cup,'champion','champion',p.champion);}
 const sc=s.board.superCup;if(sc?.season===s.season&&sc.entrants.includes(clubId)){const id='super-'+sc.country;add(id,'entry','participation',250000);for(const f of [...(sc.history??[]),...sc.matches])if(f.winner&&(f.home===clubId||f.away===clubId)){add(id,f.id+':broadcast','broadcast',100000);if(f.winner===clubId)add(id,f.id+':win','performance',150000);}if(sc.champion===clubId)add(id,'champion','champion',500000);}
 return rows;
}
// Existing saves: mark already earned events as historical, without paying them again.
export function settleCompetitionFinance(previous:ManagerCareerState|undefined,next:ManagerCareerState):ManagerCareerState{
 const same=previous?.clubId===next.clubId&&previous.season===next.season;
 const ledger=new Map<string,FinanceEntry>();for(const e of previous?.board.competitionFinance??[])ledger.set(e.id,e);for(const e of next.board.competitionFinance??[])ledger.set(e.id,e);
 if(same&&previous&&!previous.board.competitionFinance)for(const e of competitionEntitlements(previous))if(e.kind!=='participation')ledger.set(e.id,{...e,credit:false});
 if(previous&&previous.season!==next.season&&previous.clubId===next.clubId&&previous.pendingSeasonRecap){const e:FinanceEntry={id:JSON.stringify([previous.season,previous.clubId,previous.leagueId,'season-prize']),season:previous.season,clubId:previous.clubId,competitionId:previous.leagueId,kind:'legacy',amount:previous.pendingSeasonRecap.prizeMoney,credit:false};if(Number.isSafeInteger(e.amount)&&e.amount>0&&!ledger.has(e.id))ledger.set(e.id,e);}
 const aiLedger=new Map<string,FinanceEntry>();for(const e of [...(previous?.board.competitionAIAccounts??[]),...(next.board.competitionAIAccounts??[])])aiLedger.set(e.id,e);
 // A club already paid while controlled by the manager must not earn that event again as AI.
 for(const account of competitionClubAccounts(next))if(account.clubId!==next.clubId)for(const e of account.entries)if(!aiLedger.has(e.id)&&!ledger.has(e.id))aiLedger.set(e.id,e);
 const world=next.worldCareer;
 // Foreign Super Cup receipts share the exact managed fixture keys, so hiring
 // in a different country or closing the season cannot pay an event twice.
 const clock=next.board.clock;
 if(world?.season===next.season&&clock&&(world.lastSeason||world.superCupOverrides)&&(!previous||previous.season!==next.season||previous.countryId!==next.countryId||previous.board.clock?.date!==clock.date||previous.board.clock?.hour!==clock.hour)){
  for(const cup of worldExtraCompetitions(world,clock.date,clock.hour,combinedWorldCalendar(next),next.countryId)){
   if(!cup.id.startsWith('super-')||!cup.events.some(f=>f.result))continue;
   const add=(clubId:string,key:string,kind:FinanceEntry['kind'],amount:number)=>{
    const e:FinanceEntry={id:JSON.stringify([next.season,clubId,cup.id,key]),season:next.season,clubId,competitionId:cup.id,kind,amount,credit:true};
    if(clubId!==next.clubId&&!aiLedger.has(e.id)&&!ledger.has(e.id))aiLedger.set(e.id,e);
   };
   for(const id of cup.entrants)add(id,'entry','participation',250000);
   for(const f of cup.events){if(!f.result)continue;const key=JSON.parse(f.id)[2],r=f.result,winner=r.homeGoals>r.awayGoals||r.homeGoals===r.awayGoals&&(r.penalties?.[0]??0)>(r.penalties?.[1]??0)?f.home:f.away;add(f.home,key+':broadcast','broadcast',100000);add(f.away,key+':broadcast','broadcast',100000);add(winner,key+':win','performance',150000);}
   if(cup.champion)add(cup.champion,'champion','champion',500000);
  }
 }
 // Previously managed domestic editions keep their original receipt identifiers.
 // Use the actual bracket, including aggregate winners, rather than a new foreign draw.
 const settleSnapshots=(source:ManagerCareerState,date:string,hour:number,includeAdopted=false)=>{
  const w=source.worldCareer;if(!w?.domesticCupOverrides)return;
  const schedule=combinedWorldCalendar(source);
  for(const [country,cups] of Object.entries(w.domesticCupOverrides))if(country!==source.countryId||includeAdopted)for(const snapshot of cups){if(country===source.countryId&&!snapshot.legacySingleLeg)continue;
   const c=projectDomesticCup(snapshot,date,hour,schedule).cup;
   const add=(clubId:string,key:string,kind:FinanceEntry['kind'],amount:number)=>{if(!Number.isSafeInteger(amount)||amount<=0)return;const e:FinanceEntry={id:JSON.stringify([source.season,clubId,c.id,key]),season:source.season,clubId,competitionId:c.id,kind,amount,credit:true};if(!ledger.has(e.id)&&!aiLedger.has(e.id))aiLedger.set(e.id,e);};
   for(const t of c.ties)if(t.played&&(country!==source.countryId||t.id.startsWith('['))){add(t.homeClubId,t.id+':broadcast','broadcast',50000);add(t.awayClubId,t.id+':broadcast','broadcast',50000);add(t.homeClubId,t.id+':tickets','tickets',75000);if(t.leg!==1&&t.winnerClubId){const final=c.completed&&c.championClubId===t.winnerClubId&&t.stage===c.currentStage;add(t.winnerClubId,t.id,final?'champion':'performance',c.prizeMoneyWinner>0?(final?c.prizeMoneyWinner:Math.round(c.prizeMoneyWinner*.15)):(final?1000000:100000));}}
  }
 };
 if(previous&&previous.clubId!==next.clubId&&previous.season===next.season&&previous.board.clock)settleSnapshots(previous,previous.board.clock.date,previous.board.clock.hour);
 if(clock&&world?.season===next.season)settleSnapshots(next,clock.date,clock.hour,!!previous&&previous.countryId!==next.countryId);
 if(previous&&previous.season+1===next.season)settleSnapshots(previous,'9999-12-31',17);
 // World league prizes use the completed season's actual rankings, not the next year's membership.
 if(previous&&world&&previous.season+1===next.season&&world.season===next.season){
  for(const [leagueId,ranking] of Object.entries(world.lastSeason?.rankings??{})){
   const prize=WORLD_LEAGUES.find(l=>l.id===leagueId)?.prizeMoneyChampion??0;
   ranking.forEach((clubId,index)=>{
    if(clubId===previous.clubId)return;
    const amount=Math.round(prize*Math.max(.2,1-index*.12));
    const e:FinanceEntry={id:JSON.stringify([previous.season,clubId,leagueId,'season-prize']),season:previous.season,clubId,competitionId:leagueId,kind:'performance',amount,credit:true};
    if(amount>0&&!aiLedger.has(e.id)&&!ledger.has(e.id))aiLedger.set(e.id,e);
   });
  }
  // The managed country's cup uses the actual career results above. Never pay the
  // independent world simulation for a country already represented by the career.
  const localCountries=new Set([previous.countryId,...Object.keys(previous.worldCareer?.domesticCupOverrides??{})]);
  for(const e of [...ledger.values(),...aiLedger.values()])if(e.season===previous.season){
   const def=DOMESTIC_CUPS_CATALOG.find(d=>d.id===e.competitionId);
   if(def&&!e.id.includes('world-cup:'))localCountries.add(def.countryId);
  }
  for(const cup of worldDomesticCalendar(previous.season,'9999-12-31')){
   if(localCountries.has(cup.country)||!cup.champion||world.lastSeason?.cups[cup.country]!==cup.champion)continue;
   const def=DOMESTIC_CUPS_CATALOG.find(d=>d.countryId===cup.country);if(!def)continue;
   const finalRound=Math.max(...cup.events.map(e=>e.round));
   const add=(clubId:string,key:string,kind:FinanceEntry['kind'],amount:number)=>{
    if(clubId===previous.clubId||amount<=0||!Number.isSafeInteger(amount))return;
    const e:FinanceEntry={id:JSON.stringify([previous.season,clubId,def.id,'world-cup:'+key]),season:previous.season,clubId,competitionId:def.id,kind,amount,credit:true};
    if(!aiLedger.has(e.id)&&!ledger.has(e.id))aiLedger.set(e.id,e);
   };
   for(const match of cup.events){if(!match.result)continue;const r=match.result;
    add(match.home,match.id+':home-broadcast','broadcast',50000);
    add(match.away,match.id+':away-broadcast','broadcast',50000);
    add(match.home,match.id+':tickets','tickets',75000);
    const winner=(r.homeGoals>r.awayGoals||(r.homeGoals===r.awayGoals&&(r.penalties?.[0]??0)>(r.penalties?.[1]??0)))?match.home:match.away;
    const final=match.round===finalRound;
    add(winner,match.id+':award',final?'champion':'performance',def.prizeMoneyWinner>0?(final?def.prizeMoneyWinner:Math.round(def.prizeMoneyWinner*.15)):(final?1000000:100000));
   }
  }
  if(previous.worldCareer?.season===previous.season)for(const cup of worldExtraCompetitions(previous.worldCareer,'9999-12-31',17,combinedWorldCalendar(previous),previous.countryId)){
   if(!cup.champion||!cup.id.startsWith('super-')&&localCountries.has(cup.country))continue;
   const superCup=cup.id.startsWith('super-');const def=DOMESTIC_CUPS_CATALOG.find(d=>d.id===cup.id);
   const add=(clubId:string,key:string,kind:FinanceEntry['kind'],amount:number)=>{if(clubId===previous.clubId||amount<=0||!Number.isSafeInteger(amount))return;const e:FinanceEntry={id:JSON.stringify([previous.season,clubId,cup.id,key]),season:previous.season,clubId,competitionId:cup.id,kind,amount,credit:true};if(!aiLedger.has(e.id)&&!ledger.has(e.id))aiLedger.set(e.id,e);};
   if(superCup)for(const id of cup.entrants)add(id,'entry','participation',250000);
   const finalRound=Math.max(...cup.events.map(f=>f.round));
   for(const f of cup.events){if(!f.result)continue;const r=f.result,winner=r.homeGoals>r.awayGoals||r.homeGoals===r.awayGoals&&(r.penalties?.[0]??0)>(r.penalties?.[1]??0)?f.home:f.away;
    const key=superCup?JSON.parse(f.id)[2]:'world-extra:'+f.id;
    add(f.home,key+':broadcast','broadcast',superCup?100000:50000);add(f.away,key+':broadcast','broadcast',superCup?100000:50000);
    if(superCup)add(winner,key+':win','performance',150000);else{add(f.home,key+':tickets','tickets',75000);const final=f.round===finalRound;add(winner,key+':award',final?'champion':'performance',def?.prizeMoneyWinner?(final?def.prizeMoneyWinner:Math.round(def.prizeMoneyWinner*.15)):(final?1000000:100000));}
   }
   if(superCup)add(cup.champion,'champion','champion',500000);
  }

 }

 const budgets={...world?.competitionBudgets};
 if(world&&previous&&previous.clubId!==next.clubId&&Object.prototype.hasOwnProperty.call(world.membership,previous.clubId))budgets[previous.clubId]=previous.board.transferBudget;
 // Migrate RC11.1 saves by replaying their unique AI receipts once. New receipts are incremental.
 const applied=new Set((world?.competitionBudgets?next.board.competitionAIAccounts??[]:[]).map(e=>e.id));
 for(const e of aiLedger.values())if(world&&Object.prototype.hasOwnProperty.call(world.membership,e.clubId)&&!applied.has(e.id)){
  budgets[e.clubId]=(budgets[e.clubId]??worldClubBudget(world,e.clubId))+e.amount;
 }
 // AI income already in a newly hired club's budget is not payable a second time.
 for(const e of aiLedger.values())if(e.clubId===next.clubId&&!ledger.has(e.id))ledger.set(e.id,{...e,credit:false});
 let bonus=0;for(const e of competitionEntitlements(next))if(!ledger.has(e.id)){ledger.set(e.id,e);if(e.credit)bonus+=e.amount;}
 const hired=previous&&previous.clubId!==next.clubId&&world&&Object.prototype.hasOwnProperty.call(world.membership,next.clubId);
 const transferBudget=(hired?(budgets[next.clubId]??next.board.transferBudget):next.board.transferBudget)+bonus;
 if(world&&Object.prototype.hasOwnProperty.call(world.membership,next.clubId))budgets[next.clubId]=transferBudget;
 return {...next,...(world?{worldCareer:{...world,competitionBudgets:budgets},jobOffers:next.jobOffers.map(o=>o.clubId&&Object.prototype.hasOwnProperty.call(world.membership,o.clubId)?{...o,transferBudget:budgets[o.clubId]??worldClubBudget(world,o.clubId)}:o)}:{}),board:{...next.board,competitionFinance:[...ledger.values()],competitionAIAccounts:[...aiLedger.values()],transferBudget}};
}
export function competitionFinanceReport(s:ManagerCareerState){const entries=(s.board.competitionFinance??[]).filter(e=>e.season===s.season&&e.clubId===s.clubId);return {entries,total:entries.reduce((n,e)=>n+e.amount,0),credited:entries.reduce((n,e)=>n+(e.credit?e.amount:0),0)};}

// Read-only accounting for all entrants in the competitions represented by this career.
export function competitionClubAccounts(s:ManagerCareerState){
 const ids=new Set<string>([s.clubId]);
 for(const c of s.board.domesticCups??[])if(c.season===s.season)for(const f of c.ties){ids.add(f.homeClubId);ids.add(f.awayClubId);}
 if(s.continentId==='europe')for(const cup of ['ucl','europa','conference'] as const)for(const id of championsCareer(s,cup).entrants)ids.add(id);
 if(s.board.superCup?.season===s.season)for(const id of s.board.superCup.entrants)ids.add(id);
 return [...ids].map(clubId=>{const entries=competitionEntitlements(s,clubId);return {clubId,entries,total:entries.reduce((n,e)=>n+e.amount,0)};});
}
