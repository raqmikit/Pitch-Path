import assert from 'node:assert/strict';
import {initialEuropeWorldCareer,europeCareerGroups,worldCalendar,worldLeagueResults,worldLeagueTable,worldLeaguePolicy,clubsInWorldLeague,validateWorldCareer} from '../src/game/worldCareerEngine';
import {CLUB_REFERENCES} from '../src/data/global/clubs';
import {REFERENCE_MEMBERSHIPS} from '../src/data/global/clubMemberships';
import {createUnifiedManagerCareer,HANSI_FLICK_PRESET} from '../src/game/managerEngine';
import {leagueCalendar} from '../src/game/unifiedCalendarEngine';
const world=initialEuropeWorldCareer(),groups=europeCareerGroups();
const baseline=JSON.stringify([CLUB_REFERENCES,REFERENCE_MEMBERSHIPS]);
const calendar=worldCalendar(world);
assert.equal(groups.length,137);assert.equal(new Set(calendar.map(f=>f.competitionId)).size,137);
assert.equal(new Set(calendar.map(f=>f.id)).size,calendar.length);
assert.equal(calendar.length,groups.reduce((n,g)=>n+g.clubIds.length*(g.clubIds.length-1)*worldLeaguePolicy(world,g.competitionId)!.rules.legs/2,0));
const byLeague=new Map<string,typeof calendar>();
for(const f of calendar){const list=byLeague.get(f.competitionId)??[];list.push(f);byLeague.set(f.competitionId,list);}
for(const g of groups){
 const p=worldLeaguePolicy(world,g.competitionId)!;
 assert.equal(p.edition,g.edition);assert.ok(['SIMULATION','PARTIAL_SOURCE'].includes(p.rulesStatus));
 assert.deepEqual(clubsInWorldLeague(world,g.competitionId).sort(),[...g.clubIds].sort());
 const events=byLeague.get(g.competitionId)!;
 assert.equal(events.length,g.clubIds.length*(g.clubIds.length-1)*p.rules.legs/2);
 assert.equal(new Set(events.map(f=>JSON.stringify([f.round,f.home,f.away]))).size,events.length);
 const pairCounts=new Map<string,number>();for(const f of events){const key=JSON.stringify([f.home,f.away].sort());pairCounts.set(key,(pairCounts.get(key)??0)+1);}assert.ok([...pairCounts.values()].every(n=>n===p.rules.legs));
 assert.ok(events.every(f=>f.date>=p.start&&f.date<=p.end&&g.clubIds.includes(f.home)&&g.clubIds.includes(f.away)));
 assert.equal(worldLeagueResults(world,g.competitionId,'2025-12-31',17,events).length,0);
 const table=worldLeagueTable(world,g.competitionId,'9999-12-31',17,events);
 assert.equal(table.length,g.clubIds.length);
 assert.ok(table.every(r=>r.played===p.rules.legs*(g.clubIds.length-1)));
 assert.equal(table.reduce((n,r)=>n+r.gf-r.ga,0),0);
}
assert.equal(worldLeaguePolicy(world,'en-premier')!.start,'2026-08-21');
assert.equal(worldLeaguePolicy(world,'de-bundesliga')!.end,'2027-05-22');
assert.equal(worldLeaguePolicy(world,'de-bundesliga2')!.start,'2026-08-07');
assert.ok(groups.some(g=>g.edition==='2026'&&worldLeaguePolicy(world,g.competitionId)!.end.startsWith('2026')));
const fresh=createUnifiedManagerCareer({...HANSI_FLICK_PRESET,clubId:'es-barcelona',eraId:'2026'});
assert.equal(leagueCalendar(fresh)[0].date,worldLeaguePolicy(world,fresh.leagueId)!.start);
assert.equal(JSON.stringify([CLUB_REFERENCES,REFERENCE_MEMBERSHIPS]),baseline);
validateWorldCareer(JSON.parse(JSON.stringify(world)));
console.log('UEFA-03 PASS',{groups:groups.length,fixtures:calendar.length,calendarYearGroups:groups.filter(g=>g.edition==='2026').length});
