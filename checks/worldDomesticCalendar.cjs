const assert=require('node:assert/strict');
const {worldDomesticCalendar}=require(process.argv[2]+'/game/worldDomesticCalendar.js');
const e=require(process.argv[2]+'/game/worldCareerEngine.js');
const w=e.initialWorldCareer();const early=worldDomesticCalendar(1,'2026-08-01');const all=worldDomesticCalendar(1,'9999-12-31');
assert.equal(all.length,10);assert(early.every(c=>!c.champion&&c.events.every(f=>!f.result)));
const ids=new Set();for(const c of all){assert(c.champion);assert.equal(c.finalists.length,2);for(const f of c.events){assert(!ids.has(f.id));ids.add(f.id);assert(f.result);assert.notEqual(f.home,f.away);}}
const first=early[0].events[0];assert(!worldDomesticCalendar(1,first.date,16)[0].events[0].result);assert(worldDomesticCalendar(1,first.date,17)[0].events[0].result);
const next=e.finishWorldSeason(w);for(const c of all)assert.equal(next.lastSeason.cups[c.country],c.champion);
assert.deepEqual(e.worldCompetitionCalendar(w,first.date),e.worldCompetitionCalendar(JSON.parse(JSON.stringify(w)),first.date));
console.log('World domestic calendar PASS: 10 cups, '+ids.size+' matches, cutoff, deterministic rollover, restore');
