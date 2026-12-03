import assert from 'node:assert/strict';
import {WORLD_CLUBS,GLOBAL_TRANSFER_TARGETS,generateClubSquad} from '../src/data/worldDatabase';
import {VERIFIED_PLAYER_PROFILES,verifiedIdentityForLegacy,hasVerifiedDuplicate} from '../src/data/global/playerIdentity';
import {clubPlayerReferences,clubPlayerSimulationSeeds,clubRegistrationCandidates,unknownPlayerContract,transferTargetReferences,unresolvedTransferMatches,projectCareerPlayerContract} from '../src/data/global/players';
import {buyTransferTarget} from '../src/game/managerEngine';
import type {ManagerCareerState} from '../src/types/career';
const before=JSON.stringify([WORLD_CLUBS,GLOBAL_TRANSFER_TARGETS]);
const referenceIds=new Set<string>(),legacyIds=new Set<string>();let named=0,generated=0,verified=0;
for(const c of WORLD_CLUBS){
 const refs=clubPlayerReferences(c.id),sim=clubPlayerSimulationSeeds(c.id),reg=clubRegistrationCandidates(c.id);
 assert.equal(refs.length,sim.length);assert.equal(refs.length,reg.length);
 for(const p of refs){
  assert.ok(!legacyIds.has(p.legacyId));legacyIds.add(p.legacyId);
  assert.ok(!referenceIds.has(p.id));referenceIds.add(p.id);
  assert.ok(Object.isFrozen(p));assert.equal(p.sex,'male');assert.equal(p.eligibilityQuality,'UNKNOWN');assert.equal(p.eligibilityAssociationIds.length,0);
  if(p.identityQuality==='GENERATED')generated++;else named++;
  if(p.identityQuality==='VERIFIED'){verified++;assert.ok(p.birthDate&&p.source.startsWith('https://'));}
  else assert.equal(p.birthDate,null);
 }
 for(const s of sim){assert.ok(refs.some(p=>p.id===s.playerId&&p.legacyId===s.legacyId));assert.ok(Object.isFrozen(s.attributes));assert.equal(Object.keys(s.attributes).length,19);assert.ok(Object.values(s.attributes).every(v=>v>=20&&v<=99));assert.ok(s.quality==='GENERATED'||s.quality==='ESTIMATED');}
 for(const r of reg){assert.equal(r.clubId,c.id);assert.equal(r.edition,null);}
}
assert.equal(verified,VERIFIED_PLAYER_PROFILES.length);
const targets=transferTargetReferences();
assert.equal(targets.length,GLOBAL_TRANSFER_TARGETS.length);
for(const profile of VERIFIED_PLAYER_PROFILES){
 for(const alias of profile.legacyAliases){
  const row=GLOBAL_TRANSFER_TARGETS.find(t=>t.id===alias)??WORLD_CLUBS.flatMap(c=>c.starPlayers.map((p,i)=>({...p,id:c.id+'-real-'+i}))).find(p=>p.id===alias);
  assert.ok(row,'Missing verified alias '+alias);assert.equal(verifiedIdentityForLegacy(row)?.id,profile.id);
 }
}
const barca=WORLD_CLUBS.find(c=>c.id==='es-barcelona')!;
const yamal=generateClubSquad(barca).find(p=>p.id==='es-barcelona-real-8')!;
const target=GLOBAL_TRANSFER_TARGETS.find(t=>t.id==='tr-yamal')!;
assert.ok(yamal&&target);
assert.ok(hasVerifiedDuplicate([yamal],target));
assert.ok(hasVerifiedDuplicate([{...yamal,id:'signed-tr-yamal-2'}],target));
assert.equal(hasVerifiedDuplicate([{...yamal,id:'unrelated-person'}],target),false);
assert.equal(verifiedIdentityForLegacy({...yamal,name:'wrong name'}),undefined);
const stale={squad:[yamal],transferMarket:[target],season:1} as ManagerCareerState;
const rejected=buyTransferTarget(stale,target.id);
assert.equal(rejected.success,false);assert.equal(rejected.state,stale);
const a=projectCareerPlayerContract('career-a',1,barca.id,yamal);
const b=projectCareerPlayerContract('career-b',2,'es-realmadrid',{...yamal,contractYears:1,salaryWeekly:12345,isLoan:true});
assert.equal(a.playerId,b.playerId);assert.notEqual(a.careerId,b.careerId);assert.equal(a.clubId,barca.id);assert.equal(b.dealType,'loan');assert.equal(b.remainingYears,1);assert.equal(a.quality,'GENERATED');
const generatedPlayer=generateClubSquad(barca).find(p=>p.id.includes('-gen-'))??generateClubSquad(WORLD_CLUBS.find(c=>c.starPlayers.length===0)!)[0];
assert.notEqual(projectCareerPlayerContract('a',1,barca.id,generatedPlayer).playerId,projectCareerPlayerContract('b',1,barca.id,generatedPlayer).playerId);
assert.throws(()=>projectCareerPlayerContract('',1,barca.id,yamal));
assert.throws(()=>projectCareerPlayerContract('a',0,barca.id,yamal));
assert.equal(unknownPlayerContract(a.playerId,barca.id).salary,null);
assert.equal(unknownPlayerContract(a.playerId,barca.id).endDate,null);
assert.deepEqual(clubPlayerReferences('missing'),[]);
const review=unresolvedTransferMatches();
assert.ok(review.every(r=>r.quality==='UNKNOWN'&&r.candidateLegacyIds.every(id=>legacyIds.has(id))));
assert.equal(JSON.stringify([WORLD_CLUBS,GLOBAL_TRANSFER_TARGETS]),before);
console.log(JSON.stringify({phase:'GFDB-06',legacySquadRows:legacyIds.size,namedSeedRows:named,generatedRows:generated,verifiedProfileRows:verified,transferTargets:targets.length,unresolvedTransferMatchGroups:review.length,unresolvedTransferMatches:review,verifiedContractRows:0,referenceMutation:false,duplicateSigningGuard:true},null,2));
