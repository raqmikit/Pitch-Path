const assert=require('node:assert/strict');
const {planEnglandMovement,ENGLAND_DIVISIONS:divisions}=require(process.argv[2]+'/game/uefaEnglandMovement.js');
const {replayEnglandPlayoffs:replay}=require(process.argv[2]+'/game/uefaEnglandPlayoffs.js');
let tests=0;const eq=(a,b)=>{assert.deepEqual(a,b);tests++},bad=f=>{assert.throws(f);tests++};
const ranks=Object.fromEntries(divisions.map((d,i)=>[d,Array.from({length:i?24:20},(_,j)=>d+'-'+(j+1))]));
const membership=Object.fromEntries(divisions.flatMap(d=>ranks[d].map(id=>[id,d])));const original=JSON.stringify(membership);
const ledgers={};
for(const d of divisions.slice(1)){
 const s=[];let p=replay(2026,d,ranks[d],s);
 while(!p.winner){for(const f of p.fixtures.filter(f=>!s.some(x=>x.id===f.id))){s.push({id:f.id,home:f.home,away:f.away,homeGoals:f.stage==='semi-final'&&f.leg===1?0:2,awayGoals:f.stage==='semi-final'&&f.leg===1?1:0});}p=replay(2026,d,ranks[d],s);}
 ledgers[d]=s;
}
const pending=planEnglandMovement(2026,membership,ranks,{});eq(pending.status,'PLAYOFFS_PENDING');eq(pending.nextMembership,null);
const boundaryPending=planEnglandMovement(2026,membership,ranks,ledgers);eq(boundaryPending.status,'BOUNDARY_APPROVAL_PENDING');eq(boundaryPending.moves.length,22);eq(boundaryPending.nextMembership,null);
const b=['external-a','external-b'].map(clubId=>({clubId,from:'en-national-league',edition:2027,decision:'admitted',source:'https://example.invalid/synthetic-admission'}));
const p=planEnglandMovement(2026,membership,ranks,ledgers,b);eq(p.status,'MOVEMENT_PROJECTION_READY');eq(p.moves.length,24);eq(new Set(p.moves.map(m=>m.clubId)).size,24);eq(Object.keys(p.nextMembership).length,92);eq(divisions.map(d=>Object.values(p.nextMembership).filter(x=>x===d).length),[20,24,24,24]);eq(p.moves.filter(m=>m.to==='en-national-league').length,2);eq(p.moves.filter(m=>m.from==='en-national-league').length,2);eq(p.moves.filter(m=>m.from==='en-premier').length,3);eq(JSON.stringify(membership),original);
for(const d of divisions.slice(1)){const winner=replay(2026,d,ranks[d],ledgers[d]).winner;eq(p.moves.some(m=>m.clubId===winner&&m.from===d),true);}
eq(planEnglandMovement(2026,membership,ranks,JSON.parse(JSON.stringify(ledgers)),JSON.parse(JSON.stringify(b))),p);
bad(()=>planEnglandMovement(2027,membership,ranks,ledgers,b));bad(()=>planEnglandMovement(2026,membership,ranks,ledgers,b.slice(0,1)));bad(()=>planEnglandMovement(2026,membership,ranks,ledgers,[b[0],b[0]]));bad(()=>planEnglandMovement(2026,membership,ranks,ledgers,[{...b[0],clubId:ranks[divisions[0]][0]},b[1]]));bad(()=>planEnglandMovement(2026,membership,ranks,ledgers,[{...b[0],decision:'pending'},b[1]]));bad(()=>planEnglandMovement(2026,membership,ranks,ledgers,[{...b[0],edition:2026},b[1]]));bad(()=>planEnglandMovement(2026,membership,{...ranks,'en-premier':ranks['en-premier'].slice(1)},ledgers,b));bad(()=>planEnglandMovement(2026,membership,{...ranks,'en-premier':[...ranks['en-premier'].slice(1),ranks['en-championship'][0]]},ledgers,b));bad(()=>planEnglandMovement(2026,membership,ranks,{...ledgers,'en-championship':[...ledgers['en-championship'],ledgers['en-championship'][0]]},b));
console.log('England movement tests PASS:',tests);
