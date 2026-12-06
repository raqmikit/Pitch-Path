// England-only sporting candidates; no inferred registration or UEFA admission.
export function assessEnglandCupParticipation(q,history=[]){
 const {edition,cup,playerId,clubId,round,registration}=q;
 if(edition!==2026||!['en-fa-cup','en-efl-cup'].includes(cup)||!playerId||!clubId||!Number.isInteger(round)||round<0||round>(cup==='en-fa-cup'?13:8)||!['eligible','ineligible','unknown'].includes(registration))throw Error('Invalid participation query');
 if(!Array.isArray(history)||new Set(history.map(x=>x.matchId)).size!==history.length||history.some(x=>!x.matchId||x.playerId!==playerId||x.cup!==cup||x.edition!==edition||!x.clubId||!Number.isInteger(x.round)||x.round<0||x.round>round||typeof x.played!=='boolean'))throw Error('Invalid participation ledger');
 const result=(status,reason)=>({status,reason,fullEligibilityCertified:false});
 if(registration==='ineligible')return result('BLOCKED','Registration');
 if(registration==='unknown')return result('PENDING','Registration');
 const played=history.filter(x=>x.played),clubs=new Set(played.map(x=>x.clubId)),other=played.filter(x=>x.clubId!==clubId);
 if(new Set([...clubs,clubId]).size>2)return result('BLOCKED','Third club');
 if(other.some(x=>x.round===round))return result('BLOCKED','Same round');
 if(cup==='en-fa-cup'){
  if(other.length&&round<6)return result('BLOCKED','Second club in qualifying');
  return result('SCOPED_PASS','FA Rules 95–96');
 }
 if(q.loan===true&&q.parentObjects!==false)return result(q.parentObjects===true?'BLOCKED':'PENDING','Parent club objection');
 if(round===7&&other.some(x=>x.round===6))return result('BLOCKED','Different semifinal clubs');
 if(other.length&&!(round===8&&q.winterTransfer===true)&&q.otherClubPermission!==true)return result('PENDING','Second club permission');
 return result('SCOPED_PASS','EFL scoped conditions');
}
export function projectEnglandEuropeanMerit(q){
 const {edition,ranking,clubIds,faCupWinner,eflCupWinner,uclPlaces,allocationSource,externalTitleHolders=[]}=q;
 if(!Number.isInteger(edition)||edition<2026||!Array.isArray(ranking)||ranking.length!==20||new Set(ranking).size!==20||!Array.isArray(clubIds)||new Set(clubIds).size!==clubIds.length||!ranking.every(x=>typeof x==='string'&&clubIds.includes(x))||!clubIds.includes(faCupWinner)||!clubIds.includes(eflCupWinner)||![4,5].includes(uclPlaces)||!/^https:\/\//.test(allocationSource))throw Error('Invalid sporting input');
 const entries=[],used=new Set();
 const add=(clubId,competition,reason)=>{if(used.has(clubId))throw Error('Duplicate sporting entry');used.add(clubId);entries.push({clubId,competition,reason});};
 const next=()=>ranking.find(x=>!used.has(x));
 ranking.slice(0,uclPlaces).forEach(x=>add(x,'ucl','league'));
 add(next(),'uel','league');
 add(used.has(faCupWinner)?next():faCupWinner,'uel','FA Cup route');
 add(used.has(eflCupWinner)?next():eflCupWinner,'uecl','EFL Cup route');
 if(new Set(externalTitleHolders.map(x=>x.clubId)).size!==externalTitleHolders.length||externalTitleHolders.some(x=>!clubIds.includes(x.clubId)||!['ucl','uel'].includes(x.competition)||x.edition!==edition||!/^https:\/\//.test(x.source)))throw Error('Invalid titleholder evidence');
 if(externalTitleHolders.some(x=>used.has(x.clubId)))return {status:'TITLEHOLDER_REBALANCING_REQUIRED',entries,canSchedule:false};
 externalTitleHolders.forEach(x=>add(x.clubId,x.competition,'titleholder'));
 return {status:'SPORTING_CANDIDATES_ONLY',entries,canSchedule:false};
}
