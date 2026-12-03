const assert=require('node:assert/strict'),out=process.argv[2];
const {CareerSync,careerStorageKey}=require(out+'/lib/careerSync.js');
const {CareerTabLease,CareerTabWriteError,GuestCareerWriter}=require(out+'/lib/careerTabLease.js');
const m=require(out+'/game/managerEngine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
class Store {map=new Map();getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,v)}}
class Locks {busy=new Set();async request(name,options,callback){assert.equal(options.mode,'exclusive');assert.equal(options.ifAvailable,true);if(this.busy.has(name))return callback(null);this.busy.add(name);try{return await callback({name,mode:'exclusive'})}finally{this.busy.delete(name)}}}
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const store=new Store(),locks=new Locks();let cloudState=null,rev=null,calls=0,entries=new Map(),onCommit=null;
 const cloud={async load(){return {state:clone(cloudState),revision:rev}},async save(){throw Error('split save forbidden')},async log(){throw Error('split log forbidden')},async commit(state,expected,logs){assert.equal(expected,rev);calls++;if(onCommit)await onCommit();cloudState=clone(state);rev='r'+calls;for(const l of logs)entries.set(l.id,l);return rev}};
 const key=careerStorageKey('A'),other=careerStorageKey('B');
 const initial=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
 const lease=await CareerTabLease.acquire(key,locks),a=new CareerSync('A',store,cloud,lease);
 await assert.rejects(CareerTabLease.acquire(key,locks),e=>e instanceof CareerTabWriteError&&e.code==='busy');
 const bLease=await CareerTabLease.acquire(other,locks);assert.throws(()=>new CareerSync('A',store,cloud,bLease),/another career/);bLease.release();
 const gKey=careerStorageKey(),gLease=await CareerTabLease.acquire(gKey,locks),guest=new GuestCareerWriter(gKey,store,gLease);guest.save(initial);await assert.rejects(CareerTabLease.acquire(gKey,locks),/another tab/);
 assert.equal(JSON.parse(store.getItem(gKey)).version,2);guest.close();await tick();const guest2=new GuestCareerWriter(gKey,store,await CareerTabLease.acquire(gKey,locks));store.setItem(gKey,JSON.stringify({...initial,coach:{...initial.coach,firstName:'External'}}));assert.throws(()=>guest2.save(initial),/changed in another tab/);assert.equal(JSON.parse(store.getItem(gKey)).coach.firstName,'External');guest2.close();
 await assert.rejects(CareerTabLease.acquire(key,null),e=>e.code==='unsupported');console.log('PASS exclusive account/guest writer, independent account, wrong scope, unsupported browser and stale guest snapshot');
 await a.sync();const event={season:initial.season,summary:{fixtureId:'test-tabs-1',round:1,homeClubId:'es-barcelona',awayClubId:'es-realmadrid',homeGoals:3,awayGoals:1,managerRating:8,outcome:'V'}};
 const state={...initial,coach:{...initial.coach,firstName:'Writer A'}};a.stage(state,event,true);
 let entered,unblock;const started=new Promise(r=>entered=r),waiting=new Promise(r=>unblock=r);onCommit=()=>{entered();return waiting};
 const flight=a.sync();await started;a.close();assert.throws(()=>a.stage(initial),/closed/);await assert.rejects(CareerTabLease.acquire(key,locks),/another tab/);unblock();await assert.rejects(flight,/closed/);await tick();onCommit=null;
 const b=new CareerSync('A',store,cloud,await CareerTabLease.acquire(key,locks));assert.equal(b.state.coach.firstName,'Writer A');assert.equal(b.pending,true);await b.sync();assert.equal(entries.size,1);assert.equal(b.pending,false);b.stage(b.state,event);await b.sync();assert.equal(entries.size,1);console.log('PASS closed session holds lock while request pending; successor restores journal and lost acknowledgement without duplicate');
 // Close during conflict-resolution load must also hold the lease.
 let resolveLoad,loadEntered;const loadReady=new Promise(r=>loadEntered=r),loadWait=new Promise(r=>resolveLoad=r);const load=cloud.load;cloud.load=async()=>{loadEntered();await loadWait;return load()};
 const resolving=b.resolve('remote');await loadReady;b.close();await assert.rejects(CareerTabLease.acquire(key,locks),/another tab/);resolveLoad();await assert.rejects(resolving,/closed/);await tick();const finalLease=await CareerTabLease.acquire(key,locks);const c=new CareerSync('A',store,cloud,finalLease);assert.equal(c.state.coach.firstName,'Writer A');c.close();console.log('PASS close during conflict resolution holds lock until operation settles');
})().catch(e=>{console.error(e);process.exitCode=1});
