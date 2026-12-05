import assert from 'node:assert/strict';
import {leagueFixturesForLegs,leagueFixtures,standings} from '../src/game/competitionEngine';
import {rankLeague,leagueRules,type LeagueRules} from '../src/game/leagueRulesEngine';
import {initialEuropeWorldCareer,europeCareerGroups,worldLeaguePolicy,worldCalendar,normalizeCareerResults} from '../src/game/worldCareerEngine';
let matches=0,cases=0;
for(let n=2;n<=30;n++)for(const legs of [1,2,3,4] as const){
 const ids=Array.from({length:n},(_,i)=>'c'+i),fs=leagueFixturesForLegs(ids,legs),byPair=new Map<string,number>(),occ=new Set<string>();
 assert.equal(fs.length,n*(n-1)*legs/2);
 for(const f of fs){const k=JSON.stringify([f.home,f.away].sort());byPair.set(k,(byPair.get(k)??0)+1);for(const id of [f.home,f.away]){const key=f.round+':'+id;assert.ok(!occ.has(key));occ.add(key);}}
 assert.ok([...byPair.values()].every(n=>n===legs));
 for(const id of ids){const home=fs.filter(f=>f.home===id).length,away=fs.filter(f=>f.away===id).length;assert.equal(home+away,(n-1)*legs);assert.ok(Math.abs(home-away)<=1);}
 if(legs===2)assert.deepEqual(fs,leagueFixtures(ids));
 const table=standings(ids,fs.map(f=>({...f,homeGoals:1,awayGoals:0})));
 assert.equal(table.reduce((n,r)=>n+r.points,0),3*fs.length);assert.equal(table.reduce((n,r)=>n+r.gf-r.ga,0),0);cases++;matches+=fs.length;
}
assert.equal(cases,116);assert.equal(matches,44950);
const rows=[{id:'a',points:10,gf:20,ga:1},{id:'b',points:10,gf:10,ga:5}],rules:LeagueRules={...leagueRules('spain'),legs:4};
const games=leagueFixturesForLegs(['a','b'],4).map(f=>({...f,homeGoals:f.home==='b'?1:0,awayGoals:f.away==='b'?1:0}));
assert.equal(rankLeague(rows,games,rules)[0].id,'b');assert.equal(rankLeague(rows,games.slice(0,3),rules)[0].id,'a');assert.equal(rankLeague(rows,[...games.slice(0,3),games[0]],rules)[0].id,'a');
const normalized=games.map(f=>({round:f.round,homeClubId:f.home,awayClubId:f.away,played:true,homeGoals:f.homeGoals,awayGoals:f.awayGoals}));
assert.deepEqual(normalizeCareerResults(['a','b'],normalized,4),games);assert.throws(()=>normalizeCareerResults(['a','b'],[...normalized.slice(0,3),normalized[0]],4));
const world=initialEuropeWorldCareer(),groups=europeCareerGroups(),calendar=worldCalendar(world);
assert.equal(groups.length,137);assert.equal(Object.keys(world.membership).length,1990);
for(const g of groups){const p=worldLeaguePolicy(world,g.competitionId)!;const fs=calendar.filter(f=>f.competitionId===g.competitionId);assert.equal(fs.length,g.clubIds.length*(g.clubIds.length-1)*p.rules.legs/2);}
assert.equal(worldLeaguePolicy(world,'si-prvaliga')!.expectedRounds,36);assert.equal(worldLeaguePolicy(world,'ie-premier-division')!.expectedRounds,36);
console.log('UEFA-03H integration checks PASS',{cases,matches,groups:groups.length});
