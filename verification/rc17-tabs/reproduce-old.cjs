const assert=require('node:assert/strict'),out=process.argv[2],{CareerSync,careerStorageKey}=require(out+'/lib/careerSync.js'),m=require(out+'/game/managerEngine.js');
class Store {map=new Map();beforeWrite=null;getItem(k){return this.map.get(k)??null}setItem(k,v){if(this.beforeWrite){const f=this.beforeWrite;this.beforeWrite=null;f()}this.map.set(k,v)}}
const s=new Store(),cloud={},a=new CareerSync('race',s,cloud),b=new CareerSync('race',s,cloud),initial=m.createUnifiedManagerCareer({...m.HANSI_FLICK_PRESET,clubId:'es-barcelona'});
const A={...initial,coach:{...initial.coach,firstName:'A'}},B={...initial,coach:{...initial.coach,firstName:'B'}};
let accepted=0;s.beforeWrite=()=>{b.stage(B);accepted++};a.stage(A);accepted++;
console.log('Accepted writers:',accepted,'persisted:',JSON.parse(s.getItem(careerStorageKey('race'))).state.coach.firstName);
assert.equal(accepted,1,'at most one competing writer may commit');
