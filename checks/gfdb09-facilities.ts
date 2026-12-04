import assert from 'node:assert/strict';
import {WORLD_CLUBS} from '../src/data/worldDatabase';
import {CLUB_REFERENCES,getClubReference,getClubLegacySeed} from '../src/data/global/clubs';
import {getAssociation} from '../src/data/global/governance';
import {getTerritory,territoryForAssociation} from '../src/data/global/territories';
import {
 FACILITY_REFERENCES,FACILITY_PROFILES,FACILITY_USAGES,ACADEMY_REFERENCES,ACADEMY_FACILITY_LINKS,
 LEGACY_VENUE_CANDIDATES,FACILITY_GUIDELINE_SOURCES,FIFA_RECOMMENDED_FIELD_OF_PLAY,
 FIFA_TRAINING_SITE_CATEGORIES,FIFA_SAFE_CAPACITY_COMPONENTS,calculateMaximumSafeCapacity,
 validateFacilityRegistry,getFacilityReference,getFacilityProfile,getAcademyReference,facilitiesForTerritory,
 academiesForClub,projectClubFacilities
} from '../src/data/global/facilities';

const legacyBefore=JSON.stringify([WORLD_CLUBS,CLUB_REFERENCES]);
assert.equal(validateFacilityRegistry(),true);
assert.equal(FACILITY_REFERENCES.length,4);
assert.equal(FACILITY_PROFILES.length,4);
assert.equal(FACILITY_USAGES.length,5);
assert.equal(ACADEMY_REFERENCES.length,2);
assert.equal(ACADEMY_FACILITY_LINKS.length,2);
assert.equal(new Set(FACILITY_REFERENCES.map(x=>x.id)).size,4);
assert.equal(new Set(FACILITY_PROFILES.map(x=>x.facilityId)).size,4);
assert.equal(new Set(FACILITY_USAGES.map(x=>x.id)).size,5);
assert.equal(new Set(ACADEMY_REFERENCES.map(x=>x.id)).size,2);
assert.equal(new Set(ACADEMY_FACILITY_LINKS.map(x=>x.id)).size,2);

for(const f of FACILITY_REFERENCES){
 assert.ok(f.name&&f.id&&f.sourceUrl.startsWith('https://'));
 assert.ok(getTerritory(f.territoryId));
 assert.equal(f.ownerType,'unknown');
 assert.equal(f.ownerName,null);
 assert.equal(getFacilityReference(f.id),f);
 assert.ok(Object.isFrozen(f));
}
for(const p of FACILITY_PROFILES){
 assert.ok(getFacilityReference(p.facilityId));
 assert.equal(p.certifiedSafeCapacity,null);
 assert.equal(calculateMaximumSafeCapacity(p.safeCapacityFactors),null);
 assert.ok(Object.isFrozen(p.safeCapacityFactors));
}
const allianz=getFacilityReference('stadium-allianz-arena')!;
const allianzProfile=getFacilityProfile(allianz.id)!;
assert.equal(allianz.name,'Allianz Arena');
assert.equal(allianzProfile.publishedSpectatorCapacity,75000);
assert.equal(allianzProfile.allSeaterCapacity,70000);
assert.equal(allianzProfile.pitchLengthM,105);
assert.equal(allianzProfile.pitchWidthM,68);
assert.equal(allianzProfile.certifiedSafeCapacity,null);

const campNou=getFacilityReference('stadium-spotify-camp-nou')!;
const campNouProfile=getFacilityProfile(campNou.id)!;
assert.equal(campNouProfile.publishedSpectatorCapacity,62652);
assert.equal(campNouProfile.capacityAsOf,'2026-03-10');
assert.match(campNouProfile.capacityBasis!,/Phase 1C/);
assert.equal(campNouProfile.certifiedSafeCapacity,null);

const campus=getFacilityReference('training-centre-fc-bayern-campus')!;
const campusProfile=getFacilityProfile(campus.id)!;
assert.equal(campus.openedOn,'2017-08-01');
assert.equal(campusProfile.pitchCount,8);
assert.equal(campusProfile.siteAreaHectares,30);
assert.equal(campusProfile.publishedSpectatorCapacity,2500);
assert.equal(campusProfile.rehabilitationAreaSqM,1000);
assert.equal(campusProfile.residentialApartments,35);

const tahitiPitch=getFacilityReference('training-ground-ftf-pirae-artificial-pitch')!;
const tahitiProfile=getFacilityProfile(tahitiPitch.id)!;
assert.equal(tahitiPitch.locality,'Pirae');
assert.equal(tahitiPitch.openedYear,2023);
assert.equal(tahitiPitch.territoryId,territoryForAssociation('fa-tah')?.id);
assert.equal(tahitiProfile.pitchSurface,'artificial');
assert.equal(tahitiProfile.pitchCount,1);
assert.equal(getAssociation('fa-tah')?.fifaCode,'TAH');

const bayernAcademy=getAcademyReference('academy-fc-bayern')!;
const tahitiAcademy=getAcademyReference('academy-fifa-tahiti')!;
assert.equal(bayernAcademy.clubId,'de-bayern');
assert.equal(bayernAcademy.sexScope,'mixed');
assert.deepEqual(bayernAcademy.ageGroups,['U9','U10','U11','U12','U13','U14','U15','U16','U17','U18','U19']);
assert.equal(tahitiAcademy.associationId,'fa-tah');
assert.equal(tahitiAcademy.initialMaleIntake,20);
assert.equal(tahitiAcademy.ageGroups,null);
assert.equal(tahitiAcademy.sexScope,'unknown');
assert.equal(tahitiAcademy.recognition,'FIFA Talent Academy');
assert.ok(tahitiAcademy.sourceNote?.includes('not verified'));
assert.equal(academiesForClub('de-bayern')[0],bayernAcademy);
assert.equal(academiesForClub('es-barcelona').length,0);

const tahitiUses=FACILITY_USAGES.filter(x=>x.facilityId===tahitiPitch.id);
assert.deepEqual(tahitiUses.map(x=>x.usageType).sort(),['competition-use','national-team-training']);
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId===tahitiAcademy.id&&x.facilityId===tahitiPitch.id));
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId===bayernAcademy.id&&x.facilityId===campus.id));

const bayernProjection=projectClubFacilities('de-bayern','2026-12-04');
assert.deepEqual(bayernProjection.stadiumIds,['stadium-allianz-arena']);
assert.deepEqual(bayernProjection.trainingFacilityIds,[campus.id]);
assert.deepEqual(bayernProjection.academyIds,[bayernAcademy.id]);
assert.deepEqual(bayernProjection.medicalFacilityIds,[]);
assert.equal(bayernProjection.evidence,'VERIFIED');
const barcaProjection=projectClubFacilities('es-barcelona','2026-12-04');
assert.deepEqual(barcaProjection.stadiumIds,['stadium-spotify-camp-nou']);
assert.deepEqual(barcaProjection.trainingFacilityIds,[]);
assert.deepEqual(barcaProjection.academyIds,[]);
const noDataProjection=projectClubFacilities('en-arsenal','2026-12-04');
assert.equal(noDataProjection.evidence,'UNKNOWN');
assert.deepEqual(noDataProjection.stadiumIds,[]);
assert.throws(()=>projectClubFacilities('missing-club','2026-12-04'));
assert.throws(()=>projectClubFacilities('de-bayern','2026-02-31'));
assert.throws(()=>projectClubFacilities('de-bayern','2026-13-04'));

const candidateCount=CLUB_REFERENCES.filter(c=>getClubLegacySeed(c.id)?.stadiumLabel!==null).length;
assert.equal(LEGACY_VENUE_CANDIDATES.length,candidateCount);
assert.equal(new Set(LEGACY_VENUE_CANDIDATES.map(x=>x.clubId)).size,LEGACY_VENUE_CANDIDATES.length);
const resolved=LEGACY_VENUE_CANDIDATES.filter(x=>x.resolvedFacilityId!==null);
assert.equal(resolved.length,2);
assert.ok(resolved.every(x=>x.labelQuality==='UNKNOWN'&&x.resolutionQuality==='VERIFIED'&&x.resolutionSourceUrl?.startsWith('https://')));
assert.equal(LEGACY_VENUE_CANDIDATES.find(x=>x.clubId==='de-bayern')?.resolvedFacilityId,allianz.id);
assert.equal(LEGACY_VENUE_CANDIDATES.find(x=>x.clubId==='es-barcelona')?.resolvedFacilityId,campNou.id);
assert.ok(LEGACY_VENUE_CANDIDATES.filter(x=>!x.resolvedFacilityId).every(x=>x.resolutionQuality==='UNKNOWN'));

assert.deepEqual(FIFA_RECOMMENDED_FIELD_OF_PLAY.lengthM,105);
assert.deepEqual(FIFA_RECOMMENDED_FIELD_OF_PLAY.widthM,68);
assert.ok(FIFA_RECOMMENDED_FIELD_OF_PLAY.sourceUrl.startsWith('https://'));
assert.equal(FIFA_TRAINING_SITE_CATEGORIES.length,3);
assert.deepEqual(FIFA_SAFE_CAPACITY_COMPONENTS,['holdingCapacity','entryCapacity','exitCapacity','emergencyEvacuationCapacity']);
assert.equal(calculateMaximumSafeCapacity({holdingCapacity:80000,entryCapacity:60000,exitCapacity:65000,emergencyEvacuationCapacity:55000}),55000);
assert.equal(calculateMaximumSafeCapacity({holdingCapacity:80000,entryCapacity:null,exitCapacity:65000,emergencyEvacuationCapacity:55000}),null);
assert.throws(()=>calculateMaximumSafeCapacity({holdingCapacity:-1,entryCapacity:60000,exitCapacity:65000,emergencyEvacuationCapacity:55000}));
assert.equal(FACILITY_GUIDELINE_SOURCES.stadiumGuidelines.startsWith('https://'),true);
assert.equal(FACILITY_GUIDELINE_SOURCES.safeCapacityRegulations.startsWith('https://'),true);
assert.equal(FACILITY_REFERENCES.filter(x=>x.kind==='medical-centre'||x.kind==='first-aid-room').length,0);
assert.ok(FACILITY_PROFILES.every(x=>x.firstAidRoomCount===null&&x.venueOperationsCentre===null&&x.emergencyVehicleAccess===null&&x.safetyCertificateStatus==='unknown'));
assert.equal(JSON.stringify([WORLD_CLUBS,CLUB_REFERENCES]),legacyBefore);
console.log(JSON.stringify({phase:'GFDB-09.1',verifiedFacilities:FACILITY_REFERENCES.length,stadiums:FACILITY_REFERENCES.filter(x=>x.kind==='stadium').length,trainingSites:FACILITY_REFERENCES.filter(x=>x.kind==='training-centre'||x.kind==='training-ground').length,academies:ACADEMY_REFERENCES.length,facilityUsages:FACILITY_USAGES.length,academyFacilityLinks:ACADEMY_FACILITY_LINKS.length,legacyVenueCandidates:LEGACY_VENUE_CANDIDATES.length,verifiedLegacyVenueResolutions:resolved.length,unknownLegacyVenueCandidates:LEGACY_VENUE_CANDIDATES.length-resolved.length,certifiedSafeCapacities: FACILITY_PROFILES.filter(x=>x.certifiedSafeCapacity!==null).length,medicalFacilitiesVerified:0,sharedTahitiFacility:true,capacityMinRule:true,referenceMutation:false,legacySaveMutation:false},null,2));
