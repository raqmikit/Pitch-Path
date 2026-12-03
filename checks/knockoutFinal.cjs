const a=require('node:assert/strict'),out=process.argv[2];
const m=require(out+'/game/managerEngine.js'),c=require(out+'/game/championsCareerEngine.js'),cal=require(out+'/game/unifiedCalendarEngine.js'),db=require(out+'/data/worldDatabase.js');
const k=require(out+'/game/europeanKnockoutEngine.js');
let x=k.startKnockout(Array.from({length:8},(_,i)=>'d'+i),Array.from({length:16},(_,i)=>'p'+i));const t=x.stages[0].ties[0],f=t.fixtures[0];
a.throws(()=>k.recordKnockoutLeg(x,t.id,{...f,homeGoals:-1,awayGoals:0}));a.throws(()=>k.recordKnockoutLeg(x,t.id,{...f,homeGoals:0,awayGoals:0},{home:5,away:4}));
x=k.recordKnockoutLeg(x,t.id,{...f,homeGoals:0,awayGoals:0});a.throws(()=>k.recordKnockoutLeg(x,t.id,{...f,homeGoals:0,awayGoals:0}));
const g=t.fixtures[1];a.throws(()=>k.recordKnockoutLeg(x,t.id,{...g,homeGoals:0,awayGoals:0}));
// Shootout scores are in final-leg home/away order.
x=k.recordKnockoutLeg(x,t.id,{...g,homeGoals:0,awayGoals:0},{home:5,away:4});a.equal(x.stages[0].ties[0].winner,g.home);
let s=m.createManagerCareer({...m.HANSI_FLICK_PRESET,clubId:db.getClubsByCountry('morocco')[0].id});
const initial=c.championsCareer(s,'ucl');s={...s,clubId:initial.entrants[0]};
// Force a valid completed league phase with the user losing every match.
const fixtures=initial.fixtures.map(f=>({...f,played:true,homeGoals:f.homeClubId===s.clubId?0:3,awayGoals:f.awayClubId===s.clubId?0:1}));
s={...s,board:{...s.board,championsCareer:{...initial,fixtures}}};a.ok(c.europeanPhase(c.championsCareer(s)).eliminated.includes(s.clubId));
const clock=JSON.stringify(s.board.clock);s=cal.advanceEuropeanWorld(s,'9999-12-31');a.equal(JSON.stringify(s.board.clock),clock);a.ok(c.championsCareer(s).knockout.champion);a.equal(c.knockoutFixtures(c.championsCareer(s),'ucl').filter(f=>f.played).length,45);a.deepEqual(cal.advanceEuropeanWorld(s,'9999-12-31'),s);console.log('Knockout final PASS: invalid legs, shootout orientation, eliminated user, 45 matches, idempotence');
