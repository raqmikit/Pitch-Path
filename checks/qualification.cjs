const assert=require('node:assert/strict');const q=require(process.argv[2]);
const seasons=Array.from({length:12},(_,i)=>({association:'A'+i,ranking:Array.from({length:12},(_,j)=>`${i}-${j}`),cupWinner:`${i}-8`,access:{ucl:3,uel:3,uecl:3}}));
for(let year=0;year<5;year++){const entrants=q.qualify(seasons);assert.equal(entrants.length,108);assert.equal(new Set(entrants.map(e=>e.id)).size,108);for(const c of ['ucl','uel','uecl']){const e=entrants.filter(x=>x.competition===c);assert.equal(e.length,36);const pots=q.seedPots(e,Object.fromEntries(e.map((x,i)=>[x.id,i])),c==='uecl'?6:4);assert.equal(pots.flat().length,36);}assert.equal(entrants.filter(e=>e.reason==='cup').length,12);seasons.forEach(s=>s.ranking.push(s.ranking.shift()));}
assert.equal(q.qualify([{association:'X',ranking:['a','b','c'],cupWinner:'a',access:{ucl:1,uel:1,uecl:1}}])[1].id,'b');assert.equal(q.fiveYearCoefficient(Array.from({length:6},(_,i)=>({season:2020+i,points:2})),2025),10);assert.equal(q.associationSeasonPoints([2,4,0]),2);assert.equal(q.matchCoefficient('win',true),1);assert.throws(()=>q.qualify([seasons[0],seasons[0]]));assert.throws(()=>q.fiveYearCoefficient([{season:2025,points:-1}],2025));console.log('PASS: five seasons, 108 unique qualifiers per season, three 36-club fields, cup fallback, seeding, rolling coefficients, invalid inputs');
const advanced=q.qualifyAdvanced(seasons,{titleHolders:{ucl:'0-11',uel:'1-11',uecl:'2-11'},performanceAssociations:['A3','A4']});
assert.equal(advanced.length,108);assert.equal(new Set(advanced.map(x=>x.id)).size,108);
for(const c of ['ucl','uel','uecl'])assert.equal(advanced.filter(x=>x.competition===c).length,36);
assert.equal(advanced.find(x=>x.id==='0-11').competition,'ucl');assert.equal(advanced.find(x=>x.id==='1-11').competition,'ucl');assert.equal(advanced.find(x=>x.id==='2-11').competition,'uel');
assert.equal(advanced.filter(x=>x.reason==='performance').length,2);
assert.throws(()=>q.qualifyAdvanced(seasons,{titleHolders:{ucl:'unknown'}}));
assert.throws(()=>q.qualifyAdvanced(seasons,{performanceAssociations:['A3','A3']}));
assert.deepEqual(q.qualifyAdvanced(seasons),q.qualifyAdvanced(seasons));
console.log('PASS: advanced title holders, performance places, rebalancing, unique fields and invalid options');
