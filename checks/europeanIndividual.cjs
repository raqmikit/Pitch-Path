const a=require('node:assert/strict'),out=process.argv[2],m=require(out+'/game/managerEngine.js'),db=require(out+'/data/worldDatabase.js'),c=require(out+'/game/championsCareerEngine.js'),w=require(out+'/game/combinedWorldCalendar.js');
let s=m.createManagerCareer({...m.HANSI_FLICK_PRESET,clubId:db.getClubsByCountry('morocco')[0].id});
const f=w.combinedWorldCalendar(s).find(f=>f.competitionId==='ucl');
a.equal(c.simulateEuropeanFixture(s,'ucl',f.id,f.date,f.date,16),s);
const n=c.simulateEuropeanFixture(s,'ucl',f.id,f.date,f.date,17);a.equal(c.championsCareer(n).fixtures.filter(x=>x.played).length,1);a.equal(c.championsCareer(n).fixtures.find(x=>x.id===f.id).playedDate,f.date);a.deepEqual(n.board.clock,s.board.clock);a.equal(c.simulateEuropeanFixture(n,'ucl',f.id,f.date,f.date),n);console.log('European individual fixture PASS');
