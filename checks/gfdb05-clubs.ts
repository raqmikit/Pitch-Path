import assert from 'node:assert/strict';
import {WORLD_CLUBS,WORLD_LEAGUES,WORLD_COUNTRIES} from '../src/data/worldDatabase';
import {getAssociation} from '../src/data/global/governance';
import {getTerritory} from '../src/data/global/territories';
import {LEGACY_CITY_REFERENCES} from '../src/data/global/legacyCities';
import {getCompetition} from '../src/data/global/competitions';
import {CLUB_REFERENCES,getClubReference,getClubLegacySeed,clubsForAssociation,emptyClubSeasonProfile} from '../src/data/global/clubs';
import {REFERENCE_MEMBERSHIPS,LEGACY_MEMBERSHIPS,PREMIER_2026_MEMBERSHIPS,membershipsForEdition,membershipHistoryForClub,projectCareerMemberships,legacyMembershipForClub} from '../src/data/global/clubMemberships';
import {initialWorldCareer,validateWorldCareer} from '../src/game/worldCareerEngine';
const before=JSON.stringify([WORLD_CLUBS,WORLD_LEAGUES,WORLD_COUNTRIES,CLUB_REFERENCES,REFERENCE_MEMBERSHIPS]);
assert.equal(CLUB_REFERENCES.length,WORLD_CLUBS.length);assert.equal(new Set(CLUB_REFERENCES.map(c=>c.id)).size,CLUB_REFERENCES.length);
assert.equal(LEGACY_MEMBERSHIPS.length,WORLD_CLUBS.length);
const cities=new Set(LEGACY_CITY_REFERENCES.map(c=>c.id));
for(const old of WORLD_CLUBS){
 const c=getClubReference(old.id),seed=getClubLegacySeed(old.id),m=legacyMembershipForClub(old.id);
 assert.ok(c&&seed&&m);assert.equal(c.id,old.id);assert.equal(c.sex,'male');assert.equal(c.legacyClubId,old.id);
 assert.ok(getAssociation(c.associationId)&&getTerritory(c.territoryId));assert.ok(!c.cityId||cities.has(c.cityId));
 assert.ok(clubsForAssociation(c.associationId).includes(c));assert.ok(Object.isFrozen(c)&&Object.isFrozen(seed));
 assert.equal(seed.economicQuality,'ESTIMATED');assert.equal(seed.transferBudget,old.transferBudget);
 assert.equal(seed.currencyCode,null);assert.equal(m.competitionId,old.leagueId);assert.equal(m.tier,old.tier);
 const profile=emptyClubSeasonProfile(c.id,'2026/27');assert.ok(profile);assert.equal(profile.revenue,null);assert.equal(profile.ownerId,null);assert.equal(profile.evidence,'UNKNOWN');
}
assert.equal(getClubReference('missing'),undefined);assert.equal(emptyClubSeasonProfile('missing','2026'),undefined);
assert.equal(emptyClubSeasonProfile(CLUB_REFERENCES[0].id,'bad'),undefined);
assert.equal(new Set(REFERENCE_MEMBERSHIPS.map(r=>JSON.stringify([r.clubId,r.competitionId,r.edition]))).size,REFERENCE_MEMBERSHIPS.length);
for(const m of REFERENCE_MEMBERSHIPS){const c=getClubReference(m.clubId),l=getCompetition(m.competitionId);assert.ok(c&&l);assert.equal(l.kind,'league');assert.equal(l.governingId,c.associationId);assert.equal(l.tier,m.tier);assert.ok(Object.isFrozen(m));if(m.evidence==='VERIFIED'||m.evidence==='HISTORICAL')assert.ok(m.edition&&m.source.startsWith('https://'));else assert.equal(m.edition,null);}
const prior=membershipsForEdition('en-premier','2025/26');const current=membershipsForEdition('en-premier','2026/27');
assert.equal(prior.length,20);assert.equal(current.length,20);assert.equal(PREMIER_2026_MEMBERSHIPS.length,20);
assert.equal(membershipsForEdition('de-liga3','2025/26').length,20);assert.equal(membershipsForEdition('en-premier','2027/28').length,0);
const p=new Set(prior.map(x=>x.clubId)),n=new Set(current.map(x=>x.clubId));
assert.deepEqual([...n].filter(id=>!p.has(id)).sort(),['en-coventry','en-hull-city','en-ipswich-town']);
assert.deepEqual([...p].filter(id=>!n.has(id)).sort(),['en-burnley','en-west-ham-united','en-wolverhampton-wanderers']);
assert.equal(membershipHistoryForClub('en-arsenal').filter(x=>x.edition!==null).length,2);
// Two real legacy career states; change division membership only in one, retaining division sizes.
const a=initialWorldCareer(1);const b=initialWorldCareer(2);
const bTop=Object.keys(b.membership).find(id=>b.membership[id]==='en-premier')!;
const bSecond=Object.keys(b.membership).find(id=>b.membership[id]==='en-championship')!;
assert.ok(bTop&&bSecond);b.membership[bTop]='en-championship';b.membership[bSecond]='en-premier';
validateWorldCareer(a);validateWorldCareer(b);
const aBefore=JSON.stringify(a),bBefore=JSON.stringify(b);
const x=projectCareerMemberships('career-a',a),y=projectCareerMemberships('career-b',b);
assert.equal(x.length,Object.keys(a.membership).length);assert.equal(y.length,Object.keys(b.membership).length);
assert.equal(x.find(r=>r.clubId===bTop)?.leagueId,'en-premier');assert.equal(y.find(r=>r.clubId===bTop)?.leagueId,'en-championship');
assert.equal(y.find(r=>r.clubId===bTop)?.season,2);assert.ok(x.every(r=>r.careerId==='career-a'&&r.evidence==='GENERATED'));
assert.ok(y.every(r=>r.careerId==='career-b'&&Object.isFrozen(r)));
assert.throws(()=>projectCareerMemberships('',a));assert.throws(()=>projectCareerMemberships('bad',{...a,membership:{}}));
assert.equal(JSON.stringify(a),aBefore);assert.equal(JSON.stringify(b),bBefore);
assert.equal(JSON.stringify([WORLD_CLUBS,WORLD_LEAGUES,WORLD_COUNTRIES,CLUB_REFERENCES,REFERENCE_MEMBERSHIPS]),before);
console.log(JSON.stringify({phase:'GFDB-05',clubs:CLUB_REFERENCES.length,legacyMemberships:LEGACY_MEMBERSHIPS.length,referenceMemberships:REFERENCE_MEMBERSHIPS.length,verifiedCurrent:REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED').length,historical:REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='HISTORICAL').length,unknown:REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='UNKNOWN').length,clubsWithCity:CLUB_REFERENCES.filter(c=>c.cityId!==null).length,careerProjectionRows:x.length,referenceMutation:false,legacySaveMutation:false,coverage:'membership only; individual club identities and financial profiles unverified'},null,2));
