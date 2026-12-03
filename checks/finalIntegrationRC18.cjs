const a=require('node:assert/strict'),out=process.argv[2];
const m=require(out+'/game/managerEngine.js'),cal=require(out+'/game/unifiedCalendarEngine.js'),dates=require(out+'/game/seasonDates.js'),i=require(out+'/game/competitionMatchIntegration.js'),cloud=require(out+'/lib/cloudRows.js');
const clone=x=>JSON.parse(JSON.stringify(x));
let s=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
s=cal.persistCalendarSchedule(s);
const first=cal.nextCalendarEvent(s);
a.ok(first);
for(const d of ['2027-02-29','2027-02-30','2026-11-31','2026-13-01','2026-1-01','',null,undefined])a.equal(dates.isCalendarDate(d),false);
for(const d of ['2028-02-29','2027-02-28','2026-12-31'])a.equal(dates.isCalendarDate(d),true);
const badClock=d=>({...s,board:{...s.board,clock:{...s.board.clock,date:d,hour:17}}});
for(const d of ['2027-02-30',cal.addDays(cal.seasonStart(s.season),731)]){
 const bad=badClock(d);
 a.notEqual(cal.currentCalendarDate(bad),d);
 a.equal(i.readyCompetitionEvent(bad),undefined,'Invalid raw clock must not authorize a match');
 a.equal(i.simulateCompetitionMatch(bad),bad);
 const repaired=m.advanceInGameTime(bad,'matchday').state;
 a.ok(dates.isCalendarDate(repaired.board.clock.date));
 a.ok(repaired.board.clock.date>=cal.currentCalendarDate(bad));
}
const combined=require(out+'/game/combinedWorldCalendar.js');
const { [first.id]:removed, ...otherDates }=s.board.calendarSchedule.dates;
const withDates=dates=>({...s,board:{...s.board,calendarSchedule:{...s.board.calendarSchedule,dates}}});
// Compare identical reservation maps except the single rejected date.
// Removing all other dates changes valid global conflict resolution.
const control=withDates(otherDates);
const expectedGlobal=combined.combinedWorldCalendar(control);
const expectedLocal=cal.unifiedCalendar(control);
for(const invalid of ['2027-02-30',cal.addDays(cal.seasonStart(s.season),731)]){
 const corrupt=withDates({...otherDates,[first.id]:invalid});
 a.deepEqual(combined.combinedWorldCalendar(corrupt),expectedGlobal,'Invalid date ignored by global scheduler');
 a.deepEqual(cal.unifiedCalendar(corrupt),expectedLocal,'Invalid date ignored by local scheduler');
}

const validDate=cal.addDays(first.date,3);
const postponed={...s,board:{...s.board,calendarSchedule:{season:s.season,clubId:s.clubId,dates:{[first.id]:validDate}}}};
const persisted=cal.persistCalendarSchedule(postponed);
a.ok(persisted.board.calendarSchedule.dates[first.id]>=validDate);
const restored=cloud.hydrateCareerSnapshot(clone(cloud.buildCareerRow('rc18-test',persisted).state));
a.deepEqual(cal.nextCalendarEvent(restored),cal.nextCalendarEvent(persisted));
let due=m.advanceInGameTime(restored,'matchday').state;
const event=i.readyCompetitionEvent(due);a.ok(event);
a.equal(event.id,cal.nextCalendarEvent(restored).id);
const played=i.simulateCompetitionMatch(due);
a.notEqual(played,due);
a.equal(played.coach.careerMatches,due.coach.careerMatches+1);
a.ok(played.lastMatch);
a.equal(i.recordCompetitionMatch(played,played.lastMatch),played,'Duplicate completion cannot replay');
console.log('RC18.1 integrated calendar PASS: Gregorian dates, corrupt clock blocked, repair, postponed date, cloud roundtrip, real match, duplicate rejection');
