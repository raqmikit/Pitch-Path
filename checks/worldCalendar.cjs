const assert=require('node:assert/strict');
const e=require(process.argv[2]+'/game/worldCareerEngine.js');
const w=e.initialWorldCareer();const events=e.worldCalendar(w);assert.equal(events.length,12570);assert.equal(new Set(events.map(f=>f.id)).size,events.length);
const seen=new Set();for(const f of events){for(const c of [f.home,f.away]){const key=JSON.stringify([c,f.date]);assert(!seen.has(key));seen.add(key);assert.equal(w.membership[c],f.competitionId);}}
const first=events[0];assert.equal(e.worldLeagueResults(w,first.competitionId,first.date,16).length,0);assert.equal(e.worldLeagueResults(w,first.competitionId,first.date,17).length,events.filter(f=>f.competitionId===first.competitionId&&f.date===first.date).length);
assert.deepEqual(e.worldCalendar(JSON.parse(JSON.stringify(w))),events);const next=e.finishWorldSeason(w);assert.equal(e.worldCalendar(next).length,events.length);console.log('World calendar PASS: 12570 fixtures, unique IDs, club dates, kickoff cutoff, restore, rollover');
