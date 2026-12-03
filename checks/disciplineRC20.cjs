const a=require('node:assert/strict'),out=process.argv[2],d=require(out+'/game/disciplineEngine.js'),m=require(out+'/game/managerEngine.js'),line=require(out+'/game/preMatchLineup.js'),t=require(out+'/game/tacticsAndDevEngine.js'),cal=require(out+'/game/unifiedCalendarEngine.js');
const s=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'}),fixture=cal.unifiedCalendar(s).find(x=>x.homeClubId===s.clubId||x.awayClubId===s.clubId),id=fixture.competitionId,p=line.reviewMatchLineup(s).advanced.slots[1].playerId,player=s.squad.find(x=>x.id===p),limit=d.yellowLimit(id,s.leagueId);
const row=(n,y=1,comp=id,season=s.season,version=1)=>({key:JSON.stringify([season,comp,n]),season,clubId:s.clubId,competitionId:comp,disciplineVersion:version,players:y?[{playerId:p,name:player.name,yellow:y}]:[]});
const cards=Array.from({length:limit},(_,i)=>row(i,2)),before=JSON.stringify(cards);
a.equal(d.disciplineLedger(cards,s.season,s.clubId,id,s.leagueId).players[0].yellow,limit);
a.equal(d.disciplineLedger([...cards,cards[0],row(90,1,'other')],s.season,s.clubId,id,s.leagueId).players[0].pending,1);
a.equal(d.disciplineLedger([...cards,row(91,0)],s.season,s.clubId,id,s.leagueId).players[0].pending,0);
a.equal(d.disciplineLedger(cards,s.season+1,s.clubId,id,s.leagueId).players.length,0);
const old={...cards[0]};delete old.disciplineVersion;a.equal(d.disciplineLedger([old],s.season,s.clubId,id,s.leagueId).players.length,0);
a.equal(JSON.stringify(cards),before);
const banned={...s,board:{...s.board,competitionMatchDetails:cards}};
a.ok(d.nextSuspensions(banned,id).has(p));a.ok(!d.nextSuspensions(banned,'other').has(p));a.equal(line.reviewMatchLineup(banned,id).valid,false);a.equal(line.preparedMatchCareer(banned),null);a.equal(t.swapOrAssignPlayerToSlot(banned,2,p).state,banned);
const picked=t.autoPickSquadForMatch(banned,'best').state;a.ok(!line.reviewMatchLineup(picked,id).ids.has(p));
const sim=m.simulateDetailedMatch(s,fixture,42);a.ok(sim.events.filter(x=>x.type==='yellow').every(x=>x.playerId&&line.reviewMatchLineup(s).ids.has(x.playerId)));
console.log('PASS RC20.3 caution threshold, competition isolation, one-match service, season reset, old save compatibility, no duplicates, manual and automatic lineup eligibility');

// RC20.3.1: actual active player removal and persistent sanctions.
const live=require(out+'/game/engine3d/footballSim.js'),db=require(out+'/data/worldDatabase.js'),det=require(out+'/game/competitionMatchDetails.js');
const make=()=>live.createUnifiedMatchState({homeClub:db.getWorldClubById(fixture.homeClubId),awayClub:db.getWorldClubById(fixture.awayClubId),userClubId:s.clubId,userSquad:s.squad,userTactics:s.tactics,userAdvancedTactics:t.ensureAdvancedTactics(s),seed:42});
let match=make(),victim=match.players.find(x=>x.team===match.userTeam&&x.isControlled);a.ok(victim);
victim.goals=1;match.ball.ownerId=victim.id;
a.equal(live.issueMatchCard(match,victim.id,'yellow'),'yellow');a.equal(match.players.length,22);
a.equal(live.issueMatchCard(match,victim.id,'yellow'),'red');a.equal(match.players.length,21);a.equal(match.players.filter(x=>x.team===match.userTeam).length,10);a.equal(match.ball.ownerId,null);a.ok(match.players.some(x=>x.team===match.userTeam&&x.isControlled));a.equal(live.issueMatchCard(match,victim.id,'red'),null);
a.equal(live.performSubstitution3D(match,victim.id,match.userBench[0].id),false);
live.resetPositionsForKickoff(match,'home');a.equal(match.players.length,21);live.applyTacticalUpdate3D(match,match.userTeam,{formation:'4-4-2'});a.equal(match.players.length,21);
const payload=live.buildMatchCompletionPayload(match);a.ok(payload.userScorers.some(x=>x.playerId===victim.squadId));a.equal(payload.events.filter(x=>x.type==='red').length,1);
const recorded=det.recordCompetitionDetail(s,{...s,board:{...s.board}},id,{...fixture,played:true,homeGoals:0,awayGoals:0},{simulated:false,events:payload.events});
a.equal(recorded.board.competitionMatchDetails[0].players.find(x=>x.playerId===victim.squadId).dismissal,'second_yellow');
a.equal(d.disciplineForCompetition(recorded,id).players.find(x=>x.playerId===victim.squadId).pending,1);
match=make();const keeper=match.players.find(x=>x.team===match.userTeam&&x.role==='GK');a.equal(live.issueMatchCard(match,keeper.id,'red'),'red');a.equal(match.players.filter(x=>x.team===match.userTeam&&x.role==='GK').length,1);a.equal(match.players.length,21);
const red={...row(200,0),players:[{playerId:p,name:player.name,dismissal:'direct'}]};
a.equal(d.disciplineLedger([red],s.season,s.clubId,id,s.leagueId).players[0].pending,2);
a.equal(d.disciplineLedger([red,row(201,0)],s.season,s.clubId,id,s.leagueId).players[0].pending,1);
a.equal(d.disciplineLedger([red,row(201,0),row(202,0)],s.season,s.clubId,id,s.leagueId).players[0].pending,0);
a.equal(d.disciplineLedger([red,red],s.season,s.clubId,id,s.leagueId).players[0].pending,2);
const redState={...s,board:{...s.board,competitionMatchDetails:[red]}};a.ok(d.nextSuspensions(redState).has(p));a.equal(line.preparedMatchCareer(redState),null);
let redCount=0;for(let seed=1;seed<=150;seed++){const res=m.simulateDetailedMatch(s,fixture,seed);for(const e of res.events.filter(x=>x.type==='red')){redCount++;a.ok(e.playerId);a.ok(!res.events.some(g=>g.type==='goal'&&g.playerId===e.playerId&&g.minute>=e.minute));}}
a.ok(redCount>0,'instant referee generates dismissals');
console.log('PASS RC20.3.1 shared live dismissal, no replacement, emergency keeper, scorer preservation, direct/second yellow sanctions and instant referee');
