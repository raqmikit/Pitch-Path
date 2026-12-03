const a=require('node:assert/strict'),out=process.argv[2],m=require(out+'/game/managerEngine.js'),hub=require(out+'/game/competitionHub.js'),cal=require(out+'/game/unifiedCalendarEngine.js');
const mk=(id,date,home,away,hg,ag,extra={})=>({id,date,homeClubId:home,awayClubId:away,homeGoals:hg,awayGoals:ag,played:true,round:1,competitionId:'league',phase:'round',...extra});
const rows=[mk('1','2026-08-01','a','b',2,0),mk('2','2026-08-02','c','a',1,1),mk('3','2026-08-03','c','a',3,0),mk('4','2026-08-04','a','c',9,0,{played:false}),mk('5','2026-08-05','a','c',9,0,{dateEstimated:true}),mk('6','2026-09-01','a','b',8,0),mk('7','2026-08-06','a','c',null,0),mk('8','2026-08-06','x','y',1,2),mk('1','2026-08-01','a','b',2,0)];
const before=JSON.stringify(rows),f=hub.knownClubForm(rows,'a','2026-08-10');
a.deepEqual(f.matches.map(x=>x.id),['3','2','1']);a.deepEqual([f.wins,f.draws,f.losses,f.gf,f.ga],[1,1,1,3,4]);a.equal(f.matches[0].home,false);a.equal(hub.knownClubForm(rows,'a','2026-08-10',2).matches.length,2);a.equal(hub.knownClubForm(rows,'z','2026-08-10').matches.length,0);a.equal(JSON.stringify(rows),before);
const state=m.createManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'}),snapshot=JSON.stringify(state),calendar=cal.unifiedCalendar(state,true);
const expected=calendar.find(x=>!x.played&&(x.homeClubId===state.clubId||x.awayClubId===state.clubId)),report=hub.nextOpponentReport(state);
a.ok(report);a.equal(report.next.id,expected.id);a.equal(report.next.competitionId,expected.competitionId);a.notEqual(report.opponentId,state.clubId);a.equal(report.own.matches.length,0);a.equal(report.opponent.matches.length,0);a.equal(report.headToHead.matches.length,0);a.equal(JSON.stringify(state),snapshot);
console.log('PASS RC20.0 actual known form, home/away perspective, duplicate/future/estimated exclusion, empty coverage, unified next fixture, read-only state');

// RC20.1: the advice is evidence-limited and never applies a tactic.
const empty=hub.knownClubForm([],'a','2026-08-10'),ready=Array(11).fill(90);
let intel=hub.tacticalIntelligence(empty,empty,ready,'high');
a.equal(intel.ownProfile.goalsPerMatch,null);a.equal(intel.opponentProfile.concededPerMatch,null);a.deepEqual(intel.advice.map(x=>x.id),['coverage']);
const attacking=hub.knownClubForm([mk('a','2026-08-01','a','b',3,2),mk('b','2026-08-02','a','c',2,3),mk('c','2026-08-03','d','a',2,3)],'a','2026-08-10');
const tight=hub.knownClubForm([mk('a','2026-08-01','a','b',0,0),mk('b','2026-08-02','a','c',0,0),mk('c','2026-08-03','d','a',0,0)],'a','2026-08-10');
const input=JSON.stringify([tight,attacking,ready]);intel=hub.tacticalIntelligence(tight,attacking,ready,'medium');
a.equal(intel.opponentProfile.n,3);a.ok(intel.advice.some(x=>x.id==='attack'));a.ok(intel.advice.some(x=>x.id==='defence'));a.ok(intel.advice.some(x=>x.id==='own-attack'));a.equal(JSON.stringify([tight,attacking,ready]),input);
intel=hub.tacticalIntelligence(empty,tight,[...ready.slice(0,10),50],'high');a.ok(intel.advice.some(x=>x.id==='patience'));a.equal(intel.lowReadiness,1);a.equal(intel.advice.find(x=>x.id==='fitness').priority,'caution');
intel=hub.tacticalIntelligence(empty,tight,[90,NaN,101,-1],'medium');a.equal(intel.selectedCount,1);a.ok(intel.advice.some(x=>x.id==='lineup'));
const small=hub.knownClubForm([mk('x','2026-08-01','a','b',10,10),mk('y','2026-08-02','a','c',10,10)],'a','2026-08-10');
intel=hub.tacticalIntelligence(empty,small,ready,'medium');a.deepEqual(intel.advice.map(x=>x.id),['coverage']);
console.log('PASS RC20.1 observed score profiles, sample guard, tactical advice, selected readiness, read-only inputs');
