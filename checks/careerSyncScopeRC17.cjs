const assert=require('node:assert/strict');
const out=process.argv[2], {CareerSync,CareerConflict,careerStorageKey}=require(out+'/lib/careerSync.js');
const m=require(out+'/game/managerEngine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
class Store { map=new Map();getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,v)} }
class Cloud {
 state=null;revision=null;writes=0;logs=new Map();
 async load(){return {state:clone(this.state),revision:this.revision}}
 async save(){throw Error('split save forbidden')}
 async log(){throw Error('split log forbidden')}
 async commit(state,expected,entries){
  if(expected!==this.revision)throw new CareerConflict();
  const next=new Map(this.logs);
  for(const e of entries){const s=e.summary,key=JSON.stringify([e.careerScope??'legacy',e.season,s.fixtureId,s.homeClubId,s.awayClubId]);const v=[s.homeGoals,s.awayGoals,s.managerRating,s.outcome];if(next.has(key))assert.deepEqual(next.get(key),v);else next.set(key,v);}
  if(JSON.stringify(state)!==JSON.stringify(this.state)){this.state=clone(state);this.revision=`r${++this.writes}`}
  this.logs=next;return this.revision;
 }
}
(async()=>{
 const cloud=new Cloud(),store=new Store();let a=new CareerSync('scope',store,cloud);const b=new CareerSync('scope',new Store(),cloud);
 const initial=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
 const event={season:initial.season,summary:{fixtureId:'cup:scope:1',round:1,homeClubId:'es-barcelona',awayClubId:'es-realmadrid',homeGoals:2,awayGoals:1,managerRating:8,outcome:'V'}};
 await a.sync();a.stage(initial,event,true);await a.sync();const scope1=a.state.syncCareerId;
 await b.sync();b.stage(initial,undefined,true);await b.sync();const scope2=b.state.syncCareerId;assert.notEqual(scope1,scope2);
 await a.sync();assert.equal(a.state.syncCareerId,scope2);a.close();a=new CareerSync('scope',store,cloud);
 // Same fixture and same result must not be suppressed by receipts from the previous remote career.
 a.stage(a.state,event);assert.equal(JSON.parse(store.getItem(careerStorageKey('scope'))).logs.length,1,'remote career change must invalidate old receipt scope');await a.sync();assert.equal(cloud.logs.size,2);console.log('PASS remote new career: same fixture and result logged after restart');
 // Same-scope refresh must preserve receipts and suppress a genuine replay.
 await b.sync();b.stage(b.state);await b.sync();await a.sync();a.stage(a.state,event);assert.equal(JSON.parse(store.getItem(careerStorageKey('scope'))).logs.length,0);await a.sync();assert.equal(cloud.logs.size,2);console.log('PASS same-scope refresh preserves receipt deduplication');
 // A different result in a third career must also be accepted, not rejected by a stale receipt.
 await b.sync();b.stage(initial,undefined,true);await b.sync();await a.sync();const event2={...event,summary:{...event.summary,homeGoals:4}};a.stage(a.state,event2);await a.sync();assert.equal(cloud.logs.size,3);console.log('PASS new remote scope accepts different score for reused fixture');
 // A dirty branch cannot be silently replaced when another device starts a career.
 const old=a.state;a.stage({...old,coach:{...old.coach,firstName:'Offline'}});await b.sync();b.stage(initial,undefined,true);await b.sync();await assert.rejects(a.sync(),CareerConflict);assert.equal(a.state.coach.firstName,'Offline');await a.resolve('remote');assert.equal(a.state.syncCareerId,b.state.syncCareerId);assert.ok([...store.map.keys()].some(k=>k.startsWith('pitch-path-sync-backup:')));a.stage(a.state,event);await a.sync();assert.equal(cloud.logs.size,4);console.log('PASS dirty branch backup and explicit remote selection preserve new scope');
})().catch(e=>{console.error(e);process.exitCode=1});
