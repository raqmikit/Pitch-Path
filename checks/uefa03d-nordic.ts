import assert from 'node:assert/strict';
import {UEFA03D_AUDIT,europeLeaguePolicy,europeLeagueRoundDate} from '../src/game/europeLeaguePolicy';
import {worldDivisionCalendar} from '../src/game/worldCalendarEngine';
import {initialEuropeWorldCareer,europeCareerGroups,worldLeaguePolicy,worldLeagueStageStatus,worldLeagueTable} from '../src/game/worldCareerEngine';
import {leagueFixturesForLegs,standings} from '../src/game/competitionEngine';
const world=initialEuropeWorldCareer(),groups=europeCareerGroups();
assert.equal(UEFA03D_AUDIT.length,12);assert.equal(UEFA03D_AUDIT.reduce((n,r)=>n+r.clubs,0),154);
for(const row of UEFA03D_AUDIT){
 const g=groups.find(g=>g.competitionId===row.id)!;assert.equal(g.clubIds.length,row.clubs);assert.equal(g.edition,row.edition);
 const p=worldLeaguePolicy(world,row.id)!;assert.equal(p.expectedRounds,row.rounds);
 const fs=worldDivisionCalendar(1,row.id,g.clubIds,p);
 assert.equal(fs.length,row.clubs*(row.clubs-1)*p.rules.legs/2);
 assert.equal(new Set(fs.map(f=>f.id)).size,fs.length);
 assert.equal(Math.max(...fs.map(f=>f.round)),row.rounds);
 assert.ok(fs.every(f=>f.date>=p.start&&f.date<=p.end));
 assert.equal(worldLeagueStageStatus(world,row.id,'2025-01-01',17,fs)!.complete,false);
 assert.equal(worldLeagueStageStatus(world,row.id,'9999-12-31',17,fs)!.complete,true);
 assert.equal(worldLeagueStageStatus(world,row.id,'9999-12-31',17,fs)!.finalAdjudicationAllowed,false);
 assert.ok(worldLeagueTable(world,row.id,'9999-12-31',17,fs).every(r=>r.played===p.rules.legs*(row.clubs-1)));
}
const p=(id:string)=>worldLeaguePolicy(world,id)!;
assert.equal(p('fi-ykkosliiga').rules.legs,3);assert.equal(p('fo-premier-league').rules.legs,3);assert.equal(p('fo-first-division').rules.legs,3);
assert.equal(europeLeagueRoundDate(p('dk-superliga'),17,22),'2026-12-06');
assert.equal(europeLeagueRoundDate(p('dk-superliga'),18,22),'2027-02-21');
assert.equal(europeLeagueRoundDate(p('se-allsvenskan'),11,30),'2026-07-04');
assert.equal(p('fi-veikkausliiga').phase!.split!.championshipRounds,10);
assert.equal(p('fi-veikkausliiga').phase!.split!.relegationRounds,5);
const ids=Array.from({length:10},(_,i)=>'club-'+i),fs=leagueFixturesForLegs(ids,3);
assert.equal(fs.length,135);
for(const id of ids){const homes=fs.filter(f=>f.home===id).length;assert.ok(homes===13||homes===14);assert.equal(fs.filter(f=>f.home===id||f.away===id).length,27);}
const scores=fs.map(f=>({...f,homeGoals:1,awayGoals:0}));assert.equal(standings(ids,scores).reduce((n,r)=>n+r.points,0),405);
const faroe=groups.find(g=>g.competitionId==='fo-first-division')!;
const fcal=worldDivisionCalendar(1,faroe.competitionId,faroe.clubIds,p(faroe.competitionId));
assert.equal(worldLeagueStageStatus(world,faroe.competitionId,'2025-01-01',17,fcal)!.reservePromotion('fo-hb-2'),'BLOCKED_TOP_TIER');
assert.equal(europeLeaguePolicy('fi-ykkosliiga','2026/27','fa-fin').rules.legs,2);
assert.equal(groups.length,137);
console.log('UEFA-03D Nordic checks PASS');
