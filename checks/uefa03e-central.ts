import assert from 'node:assert/strict';
import {UEFA03E_AUDIT,UEFA03D_AUDIT,europeLeagueRoundDate} from '../src/game/europeLeaguePolicy';
import {initialEuropeWorldCareer,europeCareerGroups,worldLeaguePolicy,worldLeagueStageStatus,worldLeagueTable} from '../src/game/worldCareerEngine';
import {worldDivisionCalendar} from '../src/game/worldCalendarEngine';
import {leagueFixturesForLegs} from '../src/game/competitionEngine';
import {rankLeague} from '../src/game/leagueRulesEngine';
const world=initialEuropeWorldCareer(),groups=europeCareerGroups();
assert.equal(UEFA03E_AUDIT.length,13);
assert.equal(UEFA03E_AUDIT.reduce((n,r)=>n+r.clubs,0),192);
assert.equal(UEFA03D_AUDIT.length,12);
for(const row of UEFA03E_AUDIT){
 const g=groups.find(g=>g.competitionId===row.id)!;
 assert.equal(g.clubIds.length,row.clubs);
 const p=worldLeaguePolicy(world,row.id)!;
 const fs=worldDivisionCalendar(1,row.id,g.clubIds,p);
 assert.equal(fs.length,row.clubs*(row.clubs-1)*p.rules.legs/2);
 assert.equal(Math.max(...fs.map(f=>f.round)),row.rounds);
 assert.equal(new Set(fs.map(f=>f.id)).size,fs.length);
 assert.equal(worldLeagueStageStatus(world,row.id,'9999-12-31',17,fs)!.complete,true);
 assert.equal(worldLeagueStageStatus(world,row.id,'9999-12-31',17,fs)!.finalAdjudicationAllowed,false);
 assert.ok(worldLeagueTable(world,row.id,'9999-12-31',17,fs).every(r=>r.played===p.rules.legs*(row.clubs-1)));
}
const p=(id:string)=>worldLeaguePolicy(world,id)!;
assert.equal(p('at-bundesliga').phase!.carryover,'FULL');
assert.equal(p('ch-super-league').expectedRounds,33);
assert.equal(p('ch-challenge-league').rules.legs,4);
assert.equal(p('hu-nb1').expectedRounds,33);
assert.equal(p('cz-first-league').phase!.placementPlayoffLegs,2);
assert.equal(europeLeagueRoundDate(p('pl-ekstraklasa'),18,34),'2026-12-12');
assert.equal(europeLeagueRoundDate(p('pl-ekstraklasa'),19,34),'2027-01-30');
const ids=Array.from({length:10},(_,i)=>'c'+i),fs=leagueFixturesForLegs(ids,4);
assert.equal(fs.length,180);
for(const id of ids){assert.equal(fs.filter(f=>f.home===id).length,18);assert.equal(fs.filter(f=>f.away===id).length,18);}
const a=groups.find(g=>g.competitionId==='at-2-liga')!;
const stage=worldLeagueStageStatus(world,a.competitionId,'2025-01-01',17,worldDivisionCalendar(1,a.competitionId,a.clubIds,p(a.competitionId)))!;
assert.equal(stage.reservePromotion('at-rapid-wien-ii'),'BLOCKED_TOP_TIER');
assert.equal(stage.reservePromotion('at-young-violets'),'BLOCKED_TOP_TIER');
assert.equal(groups.length,137);
console.log('UEFA-03E checks PASS');
