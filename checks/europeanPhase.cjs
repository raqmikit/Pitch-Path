const assert=require('node:assert/strict');const {europeanPhase}=require(process.argv[2]+'/game/championsCareerEngine.js');
const ids=Array.from({length:36},(_,i)=>'c'+i);
const fixtures=Array.from({length:18},(_,i)=>({round:1,homeClubId:ids[i],awayClubId:ids[i+18],played:false,homeGoals:null,awayGoals:null}));
const c={entrants:ids,fixtures};assert.equal(europeanPhase(c).ranks.length,36);assert.equal(europeanPhase(c).complete,false);assert.equal(europeanPhase(c).direct.length,0);
fixtures[0]={...fixtures[0],played:true,homeGoals:2,awayGoals:0};assert.equal(europeanPhase(c).ranks[0].id,'c0');assert.equal(europeanPhase(c).ranks[0].points,3);
for(let i=0;i<fixtures.length;i++)fixtures[i]={...fixtures[i],played:true,homeGoals:1,awayGoals:0};const p=europeanPhase(c);assert.equal(p.complete,true);assert.equal(p.direct.length,8);assert.equal(p.playoffs.length,16);assert.equal(p.eliminated.length,12);assert.deepEqual(europeanPhase(JSON.parse(JSON.stringify(c))),p);console.log('European phase PASS');
const {withKnockout,advanceKnockoutRound,knockoutFixtures}=require(process.argv[2]+'/game/championsCareerEngine.js');
for(const cup of ['ucl','europa','conference']){let k=withKnockout({...c,season:2026});const base=cup==='conference'?6:8;for(let i=1;i<=9;i++)k=advanceKnockoutRound(JSON.parse(JSON.stringify(k)),cup,base+i);assert.ok(k.knockout.champion);assert.equal(knockoutFixtures(k,cup).length,45);assert.ok(knockoutFixtures(k,cup).every(f=>f.played));}console.log('Career knockout progression PASS');
