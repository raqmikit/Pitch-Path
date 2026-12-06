import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {assessEnglandCupParticipation,projectEnglandEuropeanMerit} from '../src/game/uefaEnglandEligibility.mjs';
export function runChecks(assert,inventory,assess,project){
 let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};const bad=f=>{assert.throws(f);n++};
 const base={edition:2026,cup:'en-fa-cup',playerId:'p',clubId:'b',round:6,registration:'eligible'},h={edition:2026,cup:base.cup,playerId:'p',clubId:'a',round:2,matchId:'m',played:true};
 eq(assess(base,[h]).status,'SCOPED_PASS');eq(assess({...base,round:3},[h]).status,'BLOCKED');eq(assess({...base,round:2},[h]).status,'BLOCKED');eq(assess({...base,round:2},[{...h,played:false}]).status,'SCOPED_PASS');eq(assess({...base,registration:'unknown'},[]).status,'PENDING');eq(assess({...base,registration:'ineligible'},[]).status,'BLOCKED');eq(assess(base,[h,{...h,matchId:'m2',clubId:'c'}]).status,'BLOCKED');eq(assess(base,[]).fullEligibilityCertified,false);bad(()=>assess(base,[h,h]));bad(()=>assess(base,[{...h,round:7}]));bad(()=>assess({...base,edition:2027},[]));
 const e={...base,cup:'en-efl-cup',round:7},eh={...h,cup:e.cup,round:6};
 eq(assess(e,[eh]).status,'BLOCKED');eq(assess({...e,round:8,winterTransfer:true},[eh]).status,'SCOPED_PASS');eq(assess({...e,round:8},[eh]).status,'PENDING');eq(assess({...e,loan:true,parentObjects:true},[]).status,'BLOCKED');eq(assess({...e,loan:true},[]).status,'PENDING');eq(assess({...e,loan:true,parentObjects:false},[]).status,'SCOPED_PASS');
 const ranking=['en-arsenal','en-mancity','en-manutd','en-astonvilla','en-liverpool','en-bournemouth','en-sunderland','en-brighton-hove-albion','en-crystal-palace',...Array.from({length:11},(_,i)=>'test-unused-'+i)];
 const q={edition:2026,ranking,clubIds:[...ranking,'test-lower'],faCupWinner:'en-mancity',eflCupWinner:'en-mancity',uclPlaces:5,allocationSource:'https://www.premierleague.com/',externalTitleHolders:[{clubId:'en-crystal-palace',competition:'uel',edition:2026,source:'https://www.uefa.com/'}]};
 const r=project(q);eq(r.entries.length,9);eq(r.entries.filter(x=>x.competition==='ucl').length,5);eq(r.entries.filter(x=>x.competition==='uel').length,3);eq(r.entries.filter(x=>x.competition==='uecl').length,1);eq(r.canSchedule,false);
 const expected=inventory.competitions.flatMap(c=>c.groups.flatMap(g=>g.participantKeys.map(k=>inventory.clubs.find(x=>x.key===k)).filter(x=>x?.associationCode==='ENG').map(x=>[x.referenceClubId,({ucl:'ucl',europa:'uel',conference:'uecl'})[c.competitionId]]))).sort();
 eq(r.entries.map(x=>[x.clubId,x.competition]).sort(),expected);
 eq(project({...q,edition:2027,uclPlaces:4,faCupWinner:'test-lower',externalTitleHolders:[]}).entries.some(x=>x.clubId==='test-lower'&&x.competition==='uel'),true);
 eq(project({...q,externalTitleHolders:[{...q.externalTitleHolders[0],clubId:ranking[0]}]}).status,'TITLEHOLDER_REBALANCING_REQUIRED');
 bad(()=>project({...q,uclPlaces:6}));bad(()=>project({...q,ranking:ranking.slice(1)}));bad(()=>project({...q,faCupWinner:'unknown'}));bad(()=>project({...q,externalTitleHolders:[{...q.externalTitleHolders[0],edition:2025}]}));return n;
}

const inventory=JSON.parse(readFileSync(new URL('../src/data/global/uefa2026ParticipantInventory.json',import.meta.url),'utf8'));console.log('England scoped eligibility PASS',runChecks(assert,inventory,assessEnglandCupParticipation,projectEnglandEuropeanMerit));
