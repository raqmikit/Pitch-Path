import assert from 'node:assert/strict';
import {UEFA03B_AUDIT,europeLeaguePolicy,europeLeagueRoundDate} from '../src/game/europeLeaguePolicy';
import {rankLeague} from '../src/game/leagueRulesEngine';
import {worldDivisionCalendar} from '../src/game/worldCalendarEngine';
import {europeCareerGroups,initialEuropeWorldCareer,worldLeaguePolicy} from '../src/game/worldCareerEngine';
import {sortLeagueTable} from '../src/game/managerEngine';
const groups=europeCareerGroups(),world=initialEuropeWorldCareer();
assert.equal(UEFA03B_AUDIT.length,19);
assert.equal(UEFA03B_AUDIT.reduce((n,r)=>n+r.clubs,0),384);
for(const audit of UEFA03B_AUDIT){
 const g=groups.find(g=>g.competitionId===audit.id)!;
 assert.equal(g.clubIds.length,audit.clubs);
 const p=worldLeaguePolicy(world,audit.id)!;
 assert.equal(p.expectedRounds,audit.rounds);
 const fixtures=worldDivisionCalendar(1,audit.id,g.clubIds,p);
 assert.equal(fixtures.length,audit.clubs*audit.rounds/2);
 assert.equal(Math.max(...fixtures.map(f=>f.round)),audit.rounds);
 assert.ok(fixtures.every(f=>f.date>=p.start&&f.date<=p.end));
 assert.throws(()=>worldDivisionCalendar(1,audit.id,g.clubIds.slice(1),p));
 assert.throws(()=>europeLeagueRoundDate(p,1,audit.rounds-1));
}
const scores=[{round:1,home:'a',away:'b',homeGoals:1,awayGoals:0},{round:2,home:'b',away:'a',homeGoals:3,awayGoals:1}];
const rows=[{id:'a',points:10,gf:20,ga:10},{id:'b',points:10,gf:10,ga:10}];
const spain=europeLeaguePolicy('es-laliga','2026/27','fa-esp').rules;
const premier=europeLeaguePolicy('en-premier','2026/27','fa-eng').rules;
const italy=europeLeaguePolicy('it-seriea','2026/27','fa-ita').rules;
assert.equal(rankLeague(rows,scores,spain)[0].id,'b');
assert.equal(rankLeague(rows,scores,italy)[0].id,'b');
assert.equal(rankLeague(rows,scores,premier)[0].id,'a');
assert.equal(rankLeague(rows,scores.slice(0,1),spain)[0].id,'a');
const equal=rows.map(r=>({...r,gf:10,ga:10}));
assert.equal(rankLeague(equal,scores,premier)[0].id,'a'); // equal mutual points, away goals decide
const away=[{round:1,home:'a',away:'b',homeGoals:2,awayGoals:1},{round:2,home:'b',away:'a',homeGoals:1,awayGoals:0}];
assert.equal(rankLeague(equal,away,premier)[0].id,'b');
const table=rows.map(r=>({clubId:r.id,played:2,won:1,drawn:0,lost:1,goalsFor:r.gf,goalsAgainst:r.ga,points:r.points,form:[]}));
const matches=scores.map((f,i)=>({id:String(i),round:f.round,homeClubId:f.home,awayClubId:f.away,homeGoals:f.homeGoals,awayGoals:f.awayGoals,played:true}));
assert.equal(sortLeagueTable(table,'spain',matches,spain)[0].clubId,'b');
console.log('UEFA-03B regular league checks PASS');
