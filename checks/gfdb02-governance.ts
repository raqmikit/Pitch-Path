import assert from 'node:assert/strict';
import { FIFA_ASSOCIATIONS, CONFEDERATIONS, FIFA_GOVERNING_BODY, getAssociation, getAssociationByFifaCode, getAssociationByLegacyCode, getFifaMembers, associationForLegacyCountry } from '../src/data/global/governance';
import { WORLD_COUNTRIES, WORLD_CLUBS, WORLD_LEAGUES } from '../src/data/worldDatabase';
const before=JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES]);
const counts={AFC:46,CAF:54,CONCACAF:35,CONMEBOL:10,OFC:11,UEFA:55} as const;
assert.equal(FIFA_ASSOCIATIONS.length,211);
assert.equal(CONFEDERATIONS.length,6);
assert.equal(new Set(FIFA_ASSOCIATIONS.map(a=>a.id)).size,211);
assert.equal(new Set(FIFA_ASSOCIATIONS.map(a=>a.fifaCode)).size,211);
for(const c of CONFEDERATIONS){assert.equal(c.governingBodyId,FIFA_GOVERNING_BODY.id);assert.equal(getFifaMembers(c.id).length,counts[c.id]);}
for(const a of FIFA_ASSOCIATIONS){
 assert.match(a.fifaCode,/^[A-Z]{3}$/);assert.equal(a.fifaMember,true);
 assert.equal(getAssociation(a.id),a);assert.equal(getAssociationByFifaCode(a.fifaCode),a);
 assert.equal(a.territoryId,null);assert.ok(Object.isFrozen(a));
 assert.ok(a.membershipSourceUrl.startsWith('https://inside.fifa.com/'));
}
assert.equal(getAssociationByFifaCode(' aus ')?.confederationId,'AFC');
assert.equal(getAssociationByFifaCode('ISR')?.confederationId,'UEFA');
assert.equal(getAssociationByFifaCode('KAZ')?.confederationId,'UEFA');
assert.equal(getAssociationByFifaCode('GUY')?.confederationId,'CONCACAF');
assert.equal(getAssociationByFifaCode('SUR')?.confederationId,'CONCACAF');
assert.equal(getAssociationByFifaCode('NMI'),undefined);
assert.equal(getAssociationByFifaCode('XXX'),undefined);
assert.equal(getAssociationByFifaCode('KOS')?.id,'fa-kvx');
assert.equal(getAssociationByFifaCode('SGP')?.id,'fa-sin');
assert.equal(getAssociationByFifaCode('KVX'),undefined);
assert.equal(getAssociationByFifaCode('SIN'),undefined);
assert.equal(getAssociationByLegacyCode('KVX'),getAssociationByFifaCode('KOS'));
assert.equal(getAssociationByLegacyCode('SIN'),getAssociationByFifaCode('SGP'));
assert.equal(getAssociation('fa-kvx')?.joinedFifaOn,'2016-05-13');
assert.equal(FIFA_ASSOCIATIONS.filter(a=>a.fifaCodeQuality==='VERIFIED').length,4);
assert.ok(FIFA_ASSOCIATIONS.filter(a=>a.fifaCodeQuality==='VERIFIED').every(a=>a.profileSourceUrl&&a.profileCheckedOn&&a.officialName));

assert.equal(getAssociation('missing'),undefined);
const legacy=WORLD_COUNTRIES.map(c=>({countryId:c.id,associationId:associationForLegacyCountry(c)?.id}));
assert.ok(legacy.every(c=>c.associationId));
assert.equal(new Set(legacy.map(c=>c.associationId)).size,legacy.length);
assert.equal(JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES]),before);
console.log(JSON.stringify({phase:'GFDB-02',fifaAssociations:FIFA_ASSOCIATIONS.length,confederations:CONFEDERATIONS.length,counts,legacyMappings:legacy,scope:'FIFA members only; legal names, code verification, geographic entities and detailed regulations incomplete',verifiedCodeProfiles:FIFA_ASSOCIATIONS.filter(a=>a.fifaCodeQuality==='VERIFIED').length,referenceMutation:false},null,2));
