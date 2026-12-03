const a=require('node:assert/strict'),out=process.argv[2],m=require(out+'/game/managerEngine.js'),i=require(out+'/game/competitionMatchIntegration.js'),c=require(out+'/game/unifiedCalendarEngine.js'),e=require(out+'/game/championsCareerEngine.js'),sCup=require(out+'/game/superCupEngine.js'),stats=require(out+'/game/competitionStatistics.js'),finance=require(out+'/game/competitionFinance.js'),cloud=require(out+'/lib/cloudRows.js');
// Competition-flow fixture: a deep 24+ player squad with additional eligible reserves.
// Only these synthetic careers receive reserves; production roster generation is unchanged.
const fresh=(clubId='es-barcelona')=>{
 const state=m.createManagerCareer({...m.HANSI_FLICK_PRESET,clubId});
 const roles=['GK','GK','DEF','DEF','DEF','MID','MID','MID','FWD','FWD'];
 const used=new Set(state.squad.map(p=>p.shirtNumber));
 const reserves=roles.map((role,j)=>{
   const base=state.squad.find(p=>p.role===role);a.ok(base);
   let shirt=40+j;while(used.has(shirt))shirt++;used.add(shirt);
   return {...base,id:'qa-reserve-'+clubId+'-'+j,name:'QA reserve '+j,shirtNumber:shirt,age:24,stamina:100,chronicFatigue:0,injuredRounds:0,medical:undefined,isStarter:false,seasonApps:0,seasonGoals:0,seasonAssists:0};
 });
 return {...state,squad:[...state.squad,...reserves]};
};
const due=s=>{const f=c.nextCalendarEvent(s);a.ok(f);return {...s,board:{...s.board,clock:{...s.board.clock,date:f.date,hour:f.kickoffHour}}};};
const lineup=require(out+'/game/preMatchLineup.js'),tactics=require(out+'/game/tacticsAndDevEngine.js');
// Explicit actions by the synthetic coach, never an implicit repair by the match engine.
function chooseEligibleReplacements(s){
 const before=lineup.reviewMatchLineup(s);
 if(before.valid)return s;
 a.equal(i.simulateCompetitionMatch(s),s,'invalid lineup must block kickoff');
 const preserved=before.advanced.slots.filter(x=>x.playerId);
 for(const slot of before.advanced.slots.filter(x=>!x.playerId)){
   const current=lineup.reviewMatchLineup(s),role=current.meta.slots[slot.slotIndex].role;
   const eligible=current.bench.filter(p=>p.injuredRounds===0&&lineup.roleFit(p,role)!=='ineligible').sort((a,b)=>Number(b.role===role)-Number(a.role===role)||a.id.localeCompare(b.id));
   a.ok(eligible.length,'synthetic coach requires a healthy replacement at '+role+' slot '+slot.slotIndex+'; bench='+current.bench.map(p=>p.role+':'+p.injuredRounds).join(','));
   s=tactics.swapOrAssignPlayerToSlot(s,slot.slotIndex,eligible[0].id).state;
 }
 a.ok(lineup.reviewMatchLineup(s).valid,'manual replacements must restore valid lineup');
 for(const slot of preserved)a.equal(lineup.reviewMatchLineup(s).advanced.slots[slot.slotIndex].playerId,slot.playerId);
 return s;
}
const live=(s,f,homeGoals=3,awayGoals=1)=>({...m.simulateDetailedMatch(s,f,42),fixtureId:f.id,homeGoals,awayGoals,simulated:false,userScorers:[]});
function play(s,type,score=[3,1]){s=due(s);const f=i.readyCompetitionEvent(s);a.equal(f.competitionType,type);a.ok(i.isUserEvent(s,f));s=chooseEligibleReplacements(s);const input=live(s,f,...score);a.equal(i.recordCompetitionMatch(s,{...input,fixtureId:'wrong'}),s);a.equal(i.recordCompetitionMatch(s,{...input,homeGoals:-1}),s);const n=i.recordCompetitionMatch(s,input);a.notEqual(n,s);a.equal(n.lastMatch.fixtureId,f.id);a.equal(n.lastMatch.homeGoals,score[0]);a.equal(n.lastMatch.awayGoals,score[1]);a.equal(n.coach.careerMatches,s.coach.careerMatches+1);a.equal(i.recordCompetitionMatch(n,input),n);const d=n.board.competitionMatchDetails.find(d=>d.fixtureId===f.id&&d.competitionId===f.competitionId);a.ok(d);a.equal(d.simulated,false);a.equal(d.attribution,'events');a.equal(d.homeGoals,score[0]);a.equal(d.awayGoals,score[1]);a.ok(stats.careerCompetitionResults(n).some(r=>r.id===f.id&&r.competitionId===f.competitionId&&r.homeGoals===score[0]&&r.awayGoals===score[1]));stats.validateCompetitionStatistics(n);const restored=cloud.hydrateCareerSnapshot(JSON.parse(JSON.stringify(cloud.buildCareerRow('rc15',n).state)));a.ok(restored.board.competitionMatchDetails.some(d=>d.key===n.board.competitionMatchDetails.find(d=>d.fixtureId===f.id).key));return [n,f];}
let s=fresh();a.equal(i.readyCompetitionEvent(s),undefined);a.equal(i.simulateCompetitionMatch(s),s);
let seen=new Set();for(let step=0;step<30&&seen.size<3;step++){s=due(s);const f=i.readyCompetitionEvent(s);if(i.isUserEvent(s,f)&&!seen.has(f.competitionType)&&['league','cup','europe'].includes(f.competitionType)){const [n]=play(s,f.competitionType);s=n;seen.add(f.competitionType);}else {if(i.isUserEvent(s,f))s=chooseEligibleReplacements(s);const n=i.simulateCompetitionMatch(s);a.notEqual(n,s);s=n;}}
a.deepEqual([...seen].sort(),['cup','europe','league']);
let sc=fresh();const superCup=sCup.createSuperCup('spain',sc.season,[sc.clubId,'es-real-madrid','es-atletico'],['es-athletic','es-real-sociedad']);a.ok(superCup);sc={...sc,board:{...sc.board,superCup}};let f=c.nextCalendarEvent(sc);a.equal(f.competitionType,'super');let goals=f.homeClubId===sc.clubId?[4,0]:[0,4];[sc]=play(sc,'super',goals);a.equal(sc.board.superCup.round,2);f=c.nextCalendarEvent(sc);a.equal(f.competitionType,'super');[sc]=play(sc,'super',[1,1]);const final=sc.board.superCup.matches[0];a.ok(sc.board.superCup.champion);a.ok(final.penalties);a.equal(final.homeGoals,1);a.equal(final.awayGoals,1);const settled=finance.settleCompetitionFinance(undefined,sc);a.ok(settled.board.competitionFinance.some(x=>x.competitionId==='super-spain'));a.equal(finance.settleCompetitionFinance(settled,settled).board.transferBudget,settled.board.transferBudget);
console.log('Competition match integration PASS: calendar gate, league/local cup/European phase/Super Cup, exact live score, duplicate rejection, competition detail, cloud round-trip and shootout');
// Seed a valid completed European league phase with the managed club ranked 9–24.
let eu=fresh();const initial=e.championsCareer(eu,'ucl');let phase;for(let seed=1;seed<100;seed++){const fixtures=initial.fixtures.map((f,j)=>({...f,played:true,homeGoals:(j+seed)%4,awayGoals:(j*3+seed*7)%5}));phase={...initial,fixtures};if(e.europeanPhase(phase).playoffs.includes(eu.clubId))break;}a.ok(e.europeanPhase(phase).playoffs.includes(eu.clubId));
eu={...eu,fixtures:eu.fixtures.map(f=>({...f,played:true,homeGoals:1,awayGoals:0})),board:{...eu.board,domesticCups:[],championsCareer:e.withKnockout(phase)}};let f1=c.nextCalendarEvent(eu);a.equal(f1.competitionType,'europe');a.ok(f1.id.includes('playoff'));[eu]=play(eu,'europe',[1,1]);let f2=c.nextCalendarEvent(eu);a.equal(f2.competitionType,'europe');a.ok(f2.id.includes('playoff'));a.notEqual(f2.id,f1.id);[eu]=play(eu,'europe',[0,0]);const tie=e.championsCareer(eu).knockout.stages[0].ties.find(t=>t.results.some(r=>r.home===eu.clubId||r.away===eu.clubId));a.equal(tie.results.length,2);a.ok(tie.penalties);a.ok(tie.winner);a.equal(tie.results[1].homeGoals,0);a.equal(tie.results[1].awayGoals,0);
// Playoff path uses the same guarded recording interface as all other competitions.
const w=require(out+'/game/worldCareerEngine.js');const world=w.initialWorldCareer();const plan=w.finishWorldSeason(world).lastSeason.promotionPlayoffs[0];const results=w.worldLeagueResults(world,plan.lower,'9999-12-31');let pr=fresh(plan.matches[0].home);const byPair=new Map(results.map(r=>[r.home+'|'+r.away,r]));pr={...pr,fixtures:pr.fixtures.map(f=>({...f,played:true,homeGoals:byPair.get(f.homeClubId+'|'+f.awayClubId).homeGoals,awayGoals:byPair.get(f.homeClubId+'|'+f.awayClubId).awayGoals})),pendingSeasonRecap:{},board:{...pr.board,domesticCups:[],superCup:undefined}};[pr]=play(pr,'promotion',[3,0]);a.ok(pr.board.promotionScores);a.equal(c.seasonReady(pr),false);const pf=c.nextCalendarEvent(pr);[pr]=play(pr,'promotion',pf.homeClubId===pr.clubId?[3,0]:[0,3]);if(c.worldSeasonCompletionDate(pr)){a.equal(c.seasonReady(pr),false);a.equal(m.advanceManagerSeason(pr),pr);pr=m.advanceInGameTime(pr,"matchday").state;}a.equal(c.seasonReady(pr),true);
console.log('Unified European two-leg and promotion playoff PASS: aggregate shootout, semifinals/final and season gate');
