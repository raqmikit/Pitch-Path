const assert=require('node:assert/strict');
const {replayEnglandPlayoffs:replay}=require(process.argv[2]+'/game/uefaEnglandPlayoffs.js');
const r=Array.from({length:24},(_,i)=>'club-'+(i+1));
let tests=0;const eq=(a,b)=>{assert.deepEqual(a,b);tests++},bad=f=>{assert.throws(f);tests++};
const score=(f,h=2,a=0,penalties)=>({id:f.id,home:f.home,away:f.away,homeGoals:h,awayGoals:a,...(penalties?{penalties}:{})});
for(const d of ['en-championship','en-league1','en-league2']){
 let s=[],p=replay(2026,d,r,s);const champ=d==='en-championship';eq(p.entrants.length,champ?6:4);eq(p.directPromotion.length,d==='en-league2'?3:2);eq(p.fixtures.length,champ?2:4);
 if(champ){eq(p.fixtures.map(f=>[f.home,f.away]),[['club-5','club-8'],['club-6','club-7']]);s=p.fixtures.map((f,i)=>score(f,i?2:0,i?0:1));p=replay(2026,d,r,s);eq(p.fixtures.slice(2).map(f=>[f.home,f.away]),[['club-8','club-3'],['club-3','club-8'],['club-6','club-4'],['club-4','club-6']]);}
 const semi=p.fixtures.filter(f=>f.stage==='semi-final');s.push(score(semi[0],2,0),score(semi[1],2,0,[5,4]),score(semi[2],1,0),score(semi[3],0,0));p=replay(2026,d,r,s);eq(p.fixtures.length,champ?7:5);const final=p.fixtures.at(-1);eq(final.neutral,true);s.push(score(final,1,1,[4,5]));p=replay(2026,d,r,s);eq(p.winner,final.away);eq(p.promoted.length,d==='en-league2'?4:3);eq(JSON.parse(JSON.stringify(p)),replay(2026,d,r,JSON.parse(JSON.stringify(s))));bad(()=>replay(2026,d,r,[...s,s[0]]));bad(()=>replay(2026,d,r,[s.at(-1)]));bad(()=>replay(2026,d,r,s.map((x,i)=>i?x:{...x,home:'invalid'})));bad(()=>replay(2026,d,r,s.map((x,i)=>i===s.length-1?{...x,penalties:undefined}:x)));bad(()=>replay(2027,d,r,s));
}
console.log('England playoff tests PASS:',tests);
