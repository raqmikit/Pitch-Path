const a=require('node:assert/strict'),out=process.argv[2],m=require(out+'/game/managerEngine.js'),t=require(out+'/game/tacticsAndDevEngine.js'),r=require(out+'/game/preMatchLineup.js'),live=require(out+'/game/engine3d/footballSim.js'),cloud=require(out+'/lib/cloudRows.js'),calendar=require(out+'/game/unifiedCalendarEngine.js'),integration=require(out+'/game/competitionMatchIntegration.js');
const fresh=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
const ids=s=>r.reviewMatchLineup(s).advanced.slots.map(x=>x.playerId);
const serialized=s=>JSON.parse(JSON.stringify(s));
let s=r.preparedMatchCareer(fresh);a.ok(s,'initial eleven valid');
const original=ids(s);a.equal(new Set(original).size,11);a.deepEqual(new Set(original),new Set(fresh.squad.filter(p=>p.isStarter).map(p=>p.id)));
const bench=r.reviewMatchLineup(s).bench.find(p=>p.role!=='GK'&&p.injuredRounds===0);a.ok(bench);
const meta=t.getFormationMeta(s.tactics.formation);
const pos=meta.slots.findIndex(x=>x.role!=='GK'&&x.role!==bench.role);
a.ok(pos>0);const displaced=ids(s)[pos];
s=t.swapOrAssignPlayerToSlot(s,pos,bench.id).state;
a.equal(ids(s)[pos],bench.id);a.ok(r.reviewMatchLineup(s).bench.some(p=>p.id===displaced));
a.ok(r.reviewMatchLineup(s).warnings.some(x=>x.includes(bench.name)));a.ok(r.reviewMatchLineup(s).valid);
a.equal(new Set(ids(s)).size,11);
const swapped=ids(s);const other=pos===1?2:1;
s=t.swapOrAssignPlayerToSlot(s,other,bench.id).state;a.equal(ids(s)[other],bench.id);a.equal(ids(s)[pos],swapped[other]);
a.equal(t.swapOrAssignPlayerToSlot(s,0,bench.id).state,s);
const injured={...s,squad:s.squad.map(p=>p.id===displaced?{...p,injuredRounds:2}:p)};
a.equal(t.swapOrAssignPlayerToSlot(injured,pos,displaced).state,injured);
const prior=s;s=t.clearTacticalSlot(s,other);a.equal(ids(s)[other],null);a.equal(r.reviewMatchLineup(s).vacancies,1);a.equal(r.preparedMatchCareer(s),null);
a.ok(r.reviewMatchLineup(s).bench.some(p=>p.id===bench.id));a.equal(s.squad.filter(p=>p.isStarter).length,10);
const vacantRestore=cloud.hydrateCareerSnapshot(serialized(cloud.buildCareerRow('test',s).state));a.equal(ids(vacantRestore)[other],null);a.equal(r.preparedMatchCareer(vacantRestore),null);
const reformed=t.applyAdvancedTacticsPatch(s,{}, {formation:'4-4-2'});a.deepEqual(new Set(ids(reformed).filter(Boolean)),new Set(ids(s).filter(Boolean)));a.equal(r.reviewMatchLineup(reformed).vacancies,1);
a.deepEqual(ids(t.undoTacticsChange(s)),ids(prior));
s=t.swapOrAssignPlayerToSlot(s,other,bench.id).state;a.deepEqual(ids(s),ids(prior));a.ok(r.reviewMatchLineup(s).valid);
const patch={shootFrequency:'more',dribbleFrequency:'less',passRisk:'risky',positioning:'roam',widthBehavior:'stay_wider',pressIntensity:'urgent',markTighter:true};
const oldBonus=t.computeAdvancedTacticalBonuses(s);
s=t.applyAdvancedTacticsPatch(s,{slots:t.ensureAdvancedTactics(s).slots.map(x=>x.slotIndex===other?{...x,instructions:patch}:x)});
a.notDeepEqual(t.computeAdvancedTacticalBonuses(s),oldBonus);
const snapshot=cloud.hydrateCareerSnapshot(serialized(cloud.buildCareerRow('test',s).state));a.deepEqual(serialized(t.ensureAdvancedTactics(snapshot).slots),serialized(t.ensureAdvancedTactics(s).slots));
const bad={...s,board:{...s.board,advancedTactics:{...s.board.advancedTactics,slots:s.board.advancedTactics.slots.map(x=>x.slotIndex===pos?{...x,playerId:bench.id}:x)}}};a.equal(r.preparedMatchCareer(bad),null);a.ok(r.reviewMatchLineup(bad).blockers.some(x=>x.includes('تكرار')));
const tired={...s,squad:s.squad.map(p=>p.id===bench.id?{...p,stamina:40}:p)};a.ok(r.reviewMatchLineup(tired).valid);a.ok(r.reviewMatchLineup(tired).warnings.some(x=>x.includes('جاهزية منخفضة')));
const unavailable={...s,squad:s.squad.map(p=>p.id===bench.id?{...p,injuredRounds:2}:p)};a.equal(r.preparedMatchCareer(unavailable),null);a.ok(r.reviewMatchLineup(unavailable).unavailable.includes(bench.name));
const club=id=>({id,name:id,shortName:id.slice(0,3),division:1,primaryColor:'#123456',secondaryColor:'#abcdef',accentColor:'#ffffff',strength:80,stadium:'Test'});
for(const isHome of [true,false]){
 const match=live.createUnifiedMatchState({homeClub:club(isHome?s.clubId:'test-opponent'),awayClub:club(isHome?'test-opponent':s.clubId),userClubId:s.clubId,userSquad:s.squad,userTactics:s.tactics,userAdvancedTactics:t.ensureAdvancedTactics(s),seed:42});
 const actual=match.players.filter(p=>p.team===match.userTeam).sort((a,b)=>a.slotIndex-b.slotIndex);
 a.deepEqual(actual.map(p=>p.squadId),ids(s));a.deepEqual(actual.map(p=>p.role),meta.slots.map(x=>x.role));
 a.deepEqual(actual[other].tacticalAssignment.instructions,patch);a.equal(actual[other].tacticalAssignment.roleId,t.ensureAdvancedTactics(s).slots[other].roleId);
 a.ok(match.userBench.every(p=>!ids(s).includes(p.id)&&s.squad.some(x=>x.id===p.id)));
}
let due=s;for(let k=0;k<20;k++){const f=calendar.nextCalendarEvent(due);a.ok(f);due={...due,board:{...due.board,clock:{...due.board.clock,date:f.date,hour:f.kickoffHour}}};if(integration.isUserEvent(due,f))break;due=integration.simulateCompetitionMatch(due);}
const fixture=integration.readyCompetitionEvent(due);a.ok(fixture&&integration.isUserEvent(due,fixture));
const invalid=t.clearTacticalSlot(due,other);a.equal(integration.simulateCompetitionMatch(invalid),invalid);
for(let seed=1;seed<=12;seed++){const result=m.simulateDetailedMatch(due,fixture,seed);a.ok(result.userScorers.every(x=>ids(due).includes(x.playerId)));}
console.log('RC19 PREMATCH PASS: bench exchange, position swap, empty slot, manual refill, role warning, duplicate and injury guard, undo, formation preservation, cloud roundtrip, exact home/away live assignments and bench, instant match gate and scorer identity');
