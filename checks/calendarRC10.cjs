const a=require('node:assert/strict'),r=process.argv[2],c=require(r+'/game/unifiedCalendarEngine.js');
const event=(id,date,played=false,homeClubId='user')=>({id,date,played,homeClubId,awayClubId:'other'});
const input=[event('history','2026-09-10',true),event('a','2026-09-09'),event('b','2026-09-10'),event('c','2026-09-11'),event('world','2026-09-11',false,'ai')];
const result=c.resolveCalendarConflicts(input,'user','2026-09-11');
a.equal(result.find(f=>f.id==='history').date,'2026-09-10');a.equal(result.find(f=>f.id==='world').date,'2026-09-11');
a.deepEqual(result.filter(f=>['a','b','c'].includes(f.id)).map(f=>f.date),['2026-09-12','2026-09-14','2026-09-16']);a.equal(input[1].date,'2026-09-09');
a.deepEqual(c.resolveCalendarConflicts(JSON.parse(JSON.stringify(input)),'user','2026-09-11'),result);
console.log('RC10 calendar PASS: overdue fixtures, rest, immutable history, AI isolation, deterministic JSON');
