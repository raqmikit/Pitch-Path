const assert=require('node:assert/strict');
const out=process.argv[2];
const {CareerSync,CareerConflict}=require(out+'/lib/careerSync.js');
const m=require(out+'/game/managerEngine.js');
const clone=x=>JSON.parse(JSON.stringify(x));
class Store { map=new Map();getItem(k){return this.map.get(k)??null}setItem(k,v){this.map.set(k,v)} }
class Cloud {
  state=null;revision=null;writes=0;logs=new Map();beforeLog=null;
  async load(){return {state:clone(this.state),revision:this.revision}}
  async save(state,expected){assert.equal(expected,this.revision);this.state=clone(state);return this.revision=`r${++this.writes}`}
  async log(entry,expected){
    assert.equal(typeof expected,'string','log must carry the acknowledged career revision');
    if(this.beforeLog){const fn=this.beforeLog;this.beforeLog=null;await fn()}
    if(expected!==this.revision)throw new CareerConflict();
    if(this.logs.has(entry.id))assert.deepEqual(this.logs.get(entry.id),entry);else this.logs.set(entry.id,clone(entry));
  }
}
(async()=>{
 const cloud=new Cloud(),store=new Store(),session=new CareerSync('guard',store,cloud);
 await session.sync();
 const state=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
 session.stage(state);await session.sync();
 const played={...state,coach:{...state.coach,careerMatches:1}};
 const match={season:state.season,summary:{fixtureId:'guard-1',round:1,homeClubId:'es-barcelona',awayClubId:'es-realmadrid',homeGoals:2,awayGoals:1,managerRating:8,outcome:'V'}};
 session.stage(played,match);
 cloud.beforeLog=async()=>{const remoteEdit={...played,coach:{...played.coach,firstName:'Other device'}};await cloud.save(remoteEdit,cloud.revision)};
 await assert.rejects(session.sync(),CareerConflict);
 assert.equal(cloud.logs.size,0);assert.equal(session.pending,true);assert.deepEqual(session.state,clone(played));assert.equal(cloud.state.coach.firstName,'Other device');
 console.log('PASS concurrent remote edit prevents stale log insertion; both branches and outbox retained');
 session.close();const resumed=new CareerSync('guard',store,cloud);await assert.rejects(resumed.sync(),CareerConflict);await resumed.resolve('local');assert.equal(cloud.logs.size,1);assert.equal(resumed.pending,false);assert.deepEqual(cloud.state,clone(played));assert.ok([...store.map.keys()].some(k=>k.startsWith('pitch-path-sync-backup:')));
 resumed.stage(played,match);await resumed.sync();assert.equal(cloud.logs.size,1);
 console.log('PASS restart, explicit local branch recovery, exactly one log after retry');
})().catch(e=>{console.error(e);process.exitCode=1});
