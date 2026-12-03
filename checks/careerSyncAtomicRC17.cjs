const assert=require('node:assert/strict');
const out=process.argv[2], {CareerSync,CareerConflict,careerStorageKey}=require(out+'/lib/careerSync.js');
const m=require(out+'/game/managerEngine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
class Store { map=new Map();getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,v)} }
// Transactional mock, not a PostgreSQL execution. Deliberately reject split writes.
class Cloud {
 state=null;revision=null;writes=0;logs=new Map();fail=false;lost=false;beforeCommit=null;
 async load(){return {state:clone(this.state),revision:this.revision}}
 async save(){throw Error('split save forbidden')}
 async log(){throw Error('split log forbidden')}
 async commit(state,expected,entries){
  if(this.beforeCommit){const fn=this.beforeCommit;this.beforeCommit=null;await fn()}
  if(expected!==this.revision)throw new CareerConflict();
  const next=new Map(this.logs);
  for(const e of entries){const s=e.summary,key=JSON.stringify([e.careerScope??'legacy',e.season,s.fixtureId,s.homeClubId,s.awayClubId]);const value=[s.round,s.homeGoals,s.awayGoals,s.managerRating,s.outcome];if(next.has(key))assert.deepEqual(next.get(key).value,value);else next.set(key,{id:e.id,value});}
  if(this.fail)throw Error('transaction rejected');
  if(JSON.stringify(state)!==JSON.stringify(this.state)){this.state=clone(state);this.revision=`r${++this.writes}`}
  this.logs=next;
  if(this.lost){this.lost=false;throw Error('ack lost')}
  return this.revision;
 }
}
(async()=>{
 const cloud=new Cloud(),store=new Store();let a=new CareerSync('atomic',store,cloud);await a.sync();
 const initial=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});a.stage(initial,undefined,true);await a.sync();const base=clone(cloud.state),scope=base.syncCareerId;assert.match(scope,/^[a-f0-9-]{36}$/);
 const event={season:initial.season,summary:{fixtureId:'cup:atomic:1',round:1,homeClubId:'es-barcelona',awayClubId:'es-realmadrid',homeGoals:2,awayGoals:1,managerRating:8,outcome:'V'}};
 const played={...base,coach:{...base.coach,careerMatches:1}};a.stage(played,event);cloud.fail=true;await assert.rejects(a.sync(),/transaction rejected/);assert.deepEqual(cloud.state,base);assert.equal(cloud.logs.size,0);assert.equal(a.pending,true);
 cloud.fail=false;cloud.lost=true;await assert.rejects(a.sync(),/ack lost/);assert.equal(cloud.logs.size,1);assert.equal(cloud.writes,2);a.close();a=new CareerSync('atomic',store,cloud);await a.sync();assert.equal(cloud.writes,2);assert.equal(cloud.logs.size,1);assert.equal(a.pending,false);console.log('PASS atomic rollback, lost acknowledgement and durable retry');
 const bStore=new Store(),b=new CareerSync('atomic',bStore,cloud);await b.sync();b.stage(played,event);const idA=[...cloud.logs.values()][0].id;assert.notEqual(JSON.parse(bStore.getItem(careerStorageKey('atomic'))).logs[0].id,idA);await b.sync();assert.equal(cloud.logs.size,1);assert.equal([...cloud.logs.values()][0].id,idA);assert.equal(cloud.writes,2);console.log('PASS independent device event identity deduplicated');
 const bad={...event,summary:{...event.summary,homeGoals:5}};const c=new CareerSync('atomic',new Store(),cloud);await c.sync();c.stage({...played,coach:{...played.coach,careerMatches:2}},bad);await assert.rejects(c.sync());assert.equal(cloud.writes,2);assert.equal(cloud.logs.size,1);assert.equal(c.pending,true);console.log('PASS conflicting result rolls back snapshot and log');
 const next={...played,coach:{...played.coach,firstName:'Edit A'}};const newer={...next,coach:{...next.coach,firstName:'Edit B'}};a.stage(next);cloud.beforeCommit=()=>a.stage(newer);await a.sync();assert.equal(cloud.state.coach.firstName,'Edit B');assert.equal(cloud.state.syncCareerId,scope);assert.equal(a.pending,false);console.log('PASS local edit during atomic request preserved');
 a.stage(initial,event,true);await a.sync();assert.notEqual(cloud.state.syncCareerId,scope);assert.equal(cloud.logs.size,2);console.log('PASS new career permits reused fixture');
 const oldStore=new Store(),oldCloud=new Cloud();oldStore.setItem(careerStorageKey('old'),JSON.stringify(initial));const old=new CareerSync('old',oldStore,oldCloud);await old.sync();assert.deepEqual(oldCloud.state,clone(initial));old.stage(played,event);await old.sync();assert.equal(oldCloud.logs.size,1);console.log('PASS legacy snapshot and pending event compatibility');
})().catch(e=>{console.error(e);process.exitCode=1});
