import assert from 'node:assert/strict';
import {initialEuropeWorldCareer,initialWorldCareer,worldCalendar,clubsInWorldLeague,syncCanonicalLeagueResults,previewCanonicalEnglandPlayoffs,worldLeagueStageStatus,finishWorldSeason} from '../src/game/worldCareerEngine';
import {getCompetition} from '../src/data/global/competitions';
import {worldDomesticCalendar} from '../src/game/worldDomesticCalendar';
import {ENGLAND_PLAYOFF_DIVISIONS,type EnglandPlayoffScore} from '../src/game/uefaEnglandPlayoffs';
const initial=initialEuropeWorldCareer(),calendar=worldCalendar(initial);
for(const id of ENGLAND_PLAYOFF_DIVISIONS){
 const ranking=clubsInWorldLeague(initial,id).sort(),fixtures=calendar.filter(f=>f.competitionId===id);
 assert.equal(ranking.length,24);
 assert.equal(fixtures.length,552);
 const managed=fixtures.map(f=>({round:f.round,homeClubId:f.home,awayClubId:f.away,played:true,playedDate:f.date,homeGoals:ranking.indexOf(f.home)<ranking.indexOf(f.away)?2:0,awayGoals:ranking.indexOf(f.home)<ranking.indexOf(f.away)?0:2}));
 const world=syncCanonicalLeagueResults(initial,id,managed)!;
 const before=JSON.stringify(world);
 assert.equal(previewCanonicalEnglandPlayoffs(world,id,'2026-07-01',17,fixtures,managed),null);
 assert.equal(previewCanonicalEnglandPlayoffs(world,id,'2027-06-01',17,fixtures.slice(1),managed),null);
 assert.equal(previewCanonicalEnglandPlayoffs(initial,id,'2027-06-01',17,fixtures,managed),null);
 let p=previewCanonicalEnglandPlayoffs(world,id,'2027-06-01',17,fixtures,managed)!;
 assert.ok(p);
 assert.deepEqual(p.directPromotion,ranking.slice(0,id==='en-league2'?3:2));
 assert.deepEqual(worldLeagueStageStatus(world,id,'2027-06-01',17,fixtures,managed)!.englandPlayoffPlan,p);
 const scores:EnglandPlayoffScore[]=[];
 while(!p.winner){
  const unseen=p.fixtures.filter(f=>!scores.some(s=>s.id===f.id));
  assert.ok(unseen.length>0);
  for(const f of unseen)scores.push({id:f.id,home:f.home,away:f.away,homeGoals:f.stage==='semi-final'&&f.leg===1?0:2,awayGoals:f.stage==='semi-final'&&f.leg===1?1:0});
  p=previewCanonicalEnglandPlayoffs(world,id,'2027-06-01',17,fixtures,managed,scores)!;
 }
 assert.equal(p.fixtures.length,id==='en-championship'?7:5);
 assert.equal(p.promoted!.length,id==='en-league2'?4:3);
 assert.equal(JSON.stringify(world),before);
 assert.throws(()=>finishWorldSeason(world),/UEFA season rollover/);
 assert.equal(previewCanonicalEnglandPlayoffs(initialWorldCareer(),id,'2027-06-01'),null);
}
assert.equal(getCompetition('en-efl-trophy')?.legacyEngineId,null);
assert.equal(getCompetition('en-efl-trophy')?.kind,'league-cup');
assert.deepEqual(worldDomesticCalendar(1,'2027-06-01',17,calendar,initial),[]);
console.log('England canonical projection integration PASS');
