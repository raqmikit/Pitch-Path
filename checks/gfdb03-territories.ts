import assert from 'node:assert/strict';
import { FIFA_ASSOCIATIONS,getAssociationByFifaCode } from '../src/data/global/governance';
import { TERRITORIES,ASSOCIATION_TERRITORIES,territoryForAssociation,territoryForLegacyCountry,getTerritory } from '../src/data/global/territories';
import { SENIOR_NATIONAL_TEAMS,ENGLAND_DEVELOPMENT_TEAMS,SUPPORTED_MALE_TEAM_CATEGORIES,seniorTeamForAssociation,nationalTeamForLegacyJob,selectNationalSquad } from '../src/data/global/nationalTeams';
import { LEGACY_CITY_REFERENCES,cityForLegacyClub } from '../src/data/global/legacyCities';
import { WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,NATIONAL_TEAM_JOBS } from '../src/data/worldDatabase';
const before=JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,NATIONAL_TEAM_JOBS,TERRITORIES,SENIOR_NATIONAL_TEAMS]);
assert.equal(TERRITORIES.length,211);assert.equal(ASSOCIATION_TERRITORIES.length,211);assert.equal(SENIOR_NATIONAL_TEAMS.length,211);
for(const rows of [TERRITORIES,SENIOR_NATIONAL_TEAMS,LEGACY_CITY_REFERENCES])assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
for(const a of FIFA_ASSOCIATIONS){
 const t=territoryForAssociation(a.id),n=seniorTeamForAssociation(a.id);
 assert.ok(t&&n);assert.equal(n.territoryId,t.id);assert.equal(n.sex,'male');assert.equal(n.category,'senior');
 assert.equal(n.ranking,null);assert.ok(Object.isFrozen(n)&&Object.isFrozen(t));
}
const territory=(code:string)=>territoryForAssociation(getAssociationByFifaCode(code)!.id)!;
assert.equal(territory('AUS').geographicRegion,'oceania');assert.equal(territory('ISR').geographicRegion,'asia');
assert.equal(territory('KAZ').geographicRegion,'asia');assert.equal(territory('GUY').geographicRegion,'south-america');
assert.equal(territory('SUR').geographicRegion,'south-america');assert.equal(territory('GUM').geographicRegion,'oceania');
assert.equal(territory('ENG').isoAlpha2,null);assert.equal(territory('SCO').isoAlpha2,null);assert.equal(territory('KOS').isoAlpha2,null);
assert.equal(territory('TAH').isoScope,'parent-area');assert.equal(territory('SGP').isoAlpha2,'SG');
for(const c of WORLD_COUNTRIES)assert.ok(territoryForLegacyCountry(c));
for(const c of LEGACY_CITY_REFERENCES){assert.ok(getTerritory(c.territoryId));assert.equal(c.quality,'UNKNOWN');}
for(const c of WORLD_CLUBS){const city=cityForLegacyClub(c.id);if(city){const country=WORLD_COUNTRIES.find(x=>x.id===c.countryId)!;assert.equal(city.territoryId,territoryForLegacyCountry(country)?.id);}}
for(const j of NATIONAL_TEAM_JOBS)assert.ok(nationalTeamForLegacyJob(j.id));
const team='nt-mar-senior';const input=['p1','p2'];const a=selectNationalSquad('career-a',team,input,()=> 'eligible','p1');
const b=selectNationalSquad('career-b',team,['p3'],()=> 'eligible');
input.push('p4');assert.deepEqual(a.playerIds,['p1','p2']);assert.deepEqual(b.playerIds,['p3']);assert.notEqual(a.careerId,b.careerId);
assert.throws(()=>selectNationalSquad('career-a',team,['p1'],()=> 'unknown'));
assert.throws(()=>selectNationalSquad('career-a',team,['p1'],()=> 'ineligible'));
assert.throws(()=>selectNationalSquad('career-a',team,['p1','p1'],()=> 'eligible'));
assert.throws(()=>selectNationalSquad('career-a',team,['p1'],()=> 'eligible','p2'));
assert.throws(()=>selectNationalSquad('career-a','missing',[],()=> 'eligible'));
assert.equal(JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,NATIONAL_TEAM_JOBS,TERRITORIES,SENIOR_NATIONAL_TEAMS]),before);
console.log(JSON.stringify({phase:'GFDB-03',territories:TERRITORIES.length,seniorMenTeams:SENIOR_NATIONAL_TEAMS.length,legacyCityCandidates:LEGACY_CITY_REFERENCES.length,legacyNationalJobAliases:NATIONAL_TEAM_JOBS.length,supportedCategories:SUPPORTED_MALE_TEAM_CATEGORIES,geographyCandidateRows:TERRITORIES.filter(t=>t.geographicQuality==='UNKNOWN').length,verifiedRankings:0,verifiedYouthTeams:ENGLAND_DEVELOPMENT_TEAMS.length,careerSelectionIsolation:true,referenceMutation:false},null,2));
