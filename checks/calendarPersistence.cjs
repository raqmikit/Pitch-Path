const a=require('node:assert/strict'),out=process.argv[2],m=require(out+'/game/managerEngine.js'),c=require(out+'/game/unifiedCalendarEngine.js'),cloud=require(out+'/lib/cloudRows.js');
let s=m.createManagerCareer(m.HANSI_FLICK_PRESET);s=c.persistCalendarSchedule(s);const f=c.nextCalendarEvent(s);a.equal(s.board.calendarSchedule.dates[f.id],f.date);const restored=cloud.hydrateCareerSnapshot(JSON.parse(JSON.stringify(cloud.buildCareerRow('test-user',s).state)));a.deepEqual(restored.board.calendarSchedule,s.board.calendarSchedule);a.deepEqual(c.nextCalendarEvent(restored),f);const stale={...s,board:{...s.board,calendarSchedule:{...s.board.calendarSchedule,season:s.season+1,dates:{[f.id]:'2028-01-01'}}}};a.equal(c.nextCalendarEvent(stale).date,f.date);const advanced=m.advanceInGameTime(s,'matchday').state;a.ok(advanced.board.calendarSchedule);console.log('Calendar persistence PASS: cloud JSON, stale season isolation, time advancement');

// A valid delayed cup/playoff/world completion date must not be discarded merely
// because it lies beyond the managed league's final round plus 60 days.
const late=c.addDays(c.leagueDate(s.season,s.totalRounds),61);
const delayed={...s,board:{...s.board,clock:{...s.board.clock,date:late,dayIndex:c.weekday(late),hour:17}}};
a.equal(c.currentCalendarDate(delayed),late,'Extended calendar must retain a valid late-season clock');
const lateRestored=cloud.hydrateCareerSnapshot(JSON.parse(JSON.stringify(cloud.buildCareerRow('test-user',delayed).state)));
a.equal(c.currentCalendarDate(lateRestored),late,'Cloud restore must not rewind an extended season');
a.equal(c.advanceCalendar(lateRestored,'matchday',c.addDays(late,-1)).date,late,'Past events cannot rewind the extended clock');
const later=c.addDays(late,7);
a.equal(c.advanceCalendar(lateRestored,'matchday',later).date,later);
const invalid={...delayed,board:{...delayed.board,clock:{...delayed.board.clock,date:c.addDays(c.seasonStart(s.season),731)}}};
a.equal(c.currentCalendarDate(invalid),c.addDays(c.leagueDate(s.season,s.currentRound),-Math.max(0,5-invalid.board.clock.dayIndex)));
console.log('RC17.4 extended season clock PASS: late date, cloud restore, no rewind, future progression, invalid horizon guard');
