import assert from 'node:assert/strict';
import {WORLD_CLUBS} from '../src/data/worldDatabase';
import {CLUB_REFERENCES,getClubReference,getClubLegacySeed} from '../src/data/global/clubs';
import {getAssociation,FIFA_ASSOCIATIONS} from '../src/data/global/governance';
import {getTerritory,territoryForAssociation} from '../src/data/global/territories';
import {
 FACILITY_REFERENCES,FACILITY_PROFILES,FACILITY_USAGES,ACADEMY_REFERENCES,ACADEMY_FACILITY_LINKS,
 LEGACY_VENUE_CANDIDATES,FACILITY_GUIDELINE_SOURCES,FIFA_RECOMMENDED_FIELD_OF_PLAY,
 FIFA_TRAINING_SITE_CATEGORIES,FIFA_SAFE_CAPACITY_COMPONENTS,calculateMaximumSafeCapacity,
 validateFacilityRegistry,getFacilityReference,getFacilityProfile,getAcademyReference,facilitiesForTerritory,
 academiesForClub,projectClubFacilities,projectAssociationFacilities,facilityUsagesForFacility,RABAT_MOULAY_ABDELLAH_COMPLEX,auditAssociationFacilityCoverage
} from '../src/data/global/facilities';

import {GLOBAL_ACADEMY_ADDITIONS,ACADEMY_ONLY_CLUB_REFERENCES,INDEPENDENT_ACADEMY_OPERATORS,getAcademyClubOperator,createAcademySimulationProfile,academyTalentDevelopmentIndex} from '../src/data/global/globalAcademyAdditions';
const legacyBefore=JSON.stringify([WORLD_CLUBS,CLUB_REFERENCES]);
assert.equal(validateFacilityRegistry(),true);
assert.equal(FACILITY_REFERENCES.length,63);
assert.equal(FACILITY_PROFILES.length,63);
assert.equal(FACILITY_USAGES.length,45);
assert.equal(ACADEMY_REFERENCES.length,110);
assert.equal(ACADEMY_FACILITY_LINKS.length,10);
assert.equal(new Set(FACILITY_REFERENCES.map(x=>x.id)).size,63);
assert.equal(new Set(FACILITY_PROFILES.map(x=>x.facilityId)).size,63);
assert.equal(new Set(FACILITY_USAGES.map(x=>x.id)).size,45);
assert.equal(new Set(ACADEMY_REFERENCES.map(x=>x.id)).size,110);
assert.equal(new Set(ACADEMY_FACILITY_LINKS.map(x=>x.id)).size,10);

for(const f of FACILITY_REFERENCES){
 assert.ok(f.name&&f.id&&f.sourceUrl.startsWith('https://'));
 assert.ok(getTerritory(f.territoryId));
 if(f.id==='training-centre-complejo-celeste'){assert.equal(f.ownerType,'association');assert.equal(f.ownerName,'Asociación Uruguaya de Fútbol');}
 else if(f.id==='stadium-prince-moulay-abdellah-rabat'){assert.equal(f.ownerType,'public');assert.equal(f.ownerName,'Urban Community of Rabat');}
 else {assert.equal(f.ownerType,'unknown');assert.equal(f.ownerName,null);}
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
assert.deepEqual(academiesForClub('es-barcelona').map(a=>a.id),['academy-es-barcelona']);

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
assert.deepEqual(barcaProjection.trainingFacilityIds,['training-centre-ciutat-esportiva-joan-gamper']);
assert.deepEqual(barcaProjection.medicalFacilityIds,['medical-centre-ciutat-esportiva-unit']);
assert.deepEqual(barcaProjection.academyIds,[]); // New evidence checked on 2026-12-05, not backdated.
assert.deepEqual(projectClubFacilities('es-barcelona','2026-12-05').academyIds,['academy-es-barcelona']);
const juba=getFacilityReference('stadium-juba-national')!;
const lusail=getFacilityReference('stadium-lusail')!;
const centenario=getFacilityReference('stadium-estadio-centenario')!;
const dignity=getFacilityReference('stadium-dignity-health-sports-park')!;
const eden=getFacilityReference('stadium-eden-park')!;
assert.equal(getFacilityProfile(juba.id)?.publishedSpectatorCapacity,7000);
assert.equal(getFacilityProfile(lusail.id)?.publishedSpectatorCapacity,88966);
assert.equal(getFacilityProfile(centenario.id)?.publishedSpectatorCapacity,60000);
assert.equal(getFacilityProfile(dignity.id)?.publishedSpectatorCapacity,26000);
assert.equal(dignity.address,'18400 Avalon Blvd, Carson, CA 90746, USA');
assert.equal(dignity.addressSourceUrl,'https://www.dignityhealthsportspark.com/connect/contact-us');
assert.equal(getFacilityReference('training-centre-dhsp-us-soccer')?.kind,'multi-sport-centre');
assert.equal(getFacilityProfile(eden.id)?.publishedSpectatorCapacity,50000);
assert.equal(getFacilityProfile(lusail.id)?.certifiedSafeCapacity,null);
assert.equal(getFacilityProfile(centenario.id)?.capacityAsOf,null);
assert.match(getFacilityProfile(centenario.id)?.capacityBasis??'',/63,000/);
assert.equal(getFacilityProfile(getFacilityReference('training-centre-complejo-celeste')!.id)?.pitchCount,5);
assert.deepEqual(getFacilityProfile('training-centre-complejo-celeste')?.pitchSurfaceCounts,{naturalGrass:4,artificial:1,hybrid:0,beach:0});
assert.equal(getFacilityProfile('training-centre-us-soccer-national-training-centre')?.indoorPitchCount,2);
assert.equal(getFacilityProfile('training-centre-us-soccer-national-training-centre')?.pitchCount,17);
assert.equal(getFacilityProfile('training-centre-korea-football-park')?.pitchCount,7);
assert.equal(getFacilityProfile('training-centre-apia-park')?.pitchCount,3);
assert.equal(getFacilityProfile('training-centre-complexe-mohammed-vi')?.siteAreaHectares,29.3);
assert.equal(getAcademyReference('academy-mohammed-vi-football')?.programme,'national-association');
assert.equal(getFacilityProfile('training-centre-psg-campus')?.pitchCount,17);
assert.equal(getFacilityProfile('training-centre-ciutat-esportiva-joan-gamper')?.pitchCount,9);
assert.deepEqual(getFacilityProfile('training-centre-ciutat-esportiva-joan-gamper')?.pitchSurfaceCounts,{naturalGrass:5,artificial:4,hybrid:0,beach:0});
assert.ok(getFacilityProfile('medical-centre-complexe-mohammed-vi')?.medicalServices?.includes('physiotherapy'));
assert.ok(getFacilityProfile('medical-centre-psg-campus')?.medicalServices?.includes('recovery areas'));
assert.ok(getFacilityProfile('medical-centre-ciutat-esportiva-unit')?.medicalServices?.includes('treatment room'));
const historicalMedical=FACILITY_REFERENCES.filter(f=>f.kind==='medical-centre'&&f.evidence==='HISTORICAL');
assert.equal(historicalMedical.length,5);
assert.ok(historicalMedical.every(f=>f.sourceUrl.includes('inside.fifa.com')&&f.sourceNote?.length));
assert.ok(historicalMedical.every(f=>f.id!=='medical-centre-aspetar-doha'));
const regions=new Set(FACILITY_REFERENCES.map(f=>getTerritory(f.territoryId)?.geographicRegion));
assert.deepEqual([...regions].sort(),['africa','asia','europe','north-america','oceania','south-america']);
assert.ok(FACILITY_REFERENCES.filter(f=>f.address!==null).every(f=>f.addressSourceUrl?.startsWith('https://')));
assert.ok(FACILITY_REFERENCES.filter(f=>!['stadium-lusail','stadium-khalifa-international','stadium-al-bayt','stadium-ahmad-bin-ali','stadium-mbombela','stadium-education-city'].includes(f.id)).every(f=>f.latitude===null&&f.longitude===null&&f.coordinatesSourceUrl===null));
assert.ok(FACILITY_PROFILES.filter(p=>p.pitchSurfaceCounts!==null).every(p=>Object.isFrozen(p.pitchSurfaceCounts)));
assert.ok(FACILITY_PROFILES.filter(p=>p.medicalServices!==null).every(p=>Object.isFrozen(p.medicalServices)));
const psgAcademy=getAcademyReference('academy-psg-campus')!;
const moroccoAcademy=getAcademyReference('academy-mohammed-vi-football')!;
const walesAcademy=getAcademyReference('academy-fifa-talent-wales')!;
const jamaicaAcademy=getAcademyReference('academy-jff-talent-development-jamaica')!;
assert.equal(psgAcademy.clubId,'fr-psg');
assert.equal(moroccoAcademy.associationId,'fa-mar');
assert.equal(walesAcademy.sexScope,'girls');
assert.equal(jamaicaAcademy.sexScope,'mixed');
assert.ok(['academy-fifa-talent-bahrain','academy-fifa-talent-guatemala'].every(id=>getAcademyReference(id)?.evidence==='HISTORICAL'));
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId===walesAcademy.id&&x.facilityId==='training-centre-dragon-park'));
assert.equal(facilityUsagesForFacility('training-centre-psg-campus').length,1);
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId===psgAcademy.id&&x.facilityId==='training-centre-psg-campus'));
const psgProjection=projectClubFacilities('fr-psg','2026-12-04');
assert.deepEqual(psgProjection.trainingFacilityIds,['training-centre-psg-campus']);
assert.deepEqual(psgProjection.academyIds,[psgAcademy.id]);
assert.deepEqual(psgProjection.medicalFacilityIds,['medical-centre-psg-campus']);
const moroccoProjection=projectAssociationFacilities('fa-mar','2026-12-04');
assert.ok(moroccoProjection.trainingFacilityIds.includes('training-centre-complexe-mohammed-vi'));
assert.deepEqual(moroccoProjection.trainingFacilityIds,['training-centre-complexe-mohammed-vi']);
assert.deepEqual(moroccoProjection.academyIds,[moroccoAcademy.id]);
assert.deepEqual(moroccoProjection.medicalFacilityIds,['medical-centre-complexe-mohammed-vi']);
assert.deepEqual(facilityUsagesForFacility('training-centre-complexe-mohammed-vi').map(x=>x.usageType).sort(),['academy-training','national-team-training']);
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId===moroccoAcademy.id&&x.facilityId==='training-centre-complexe-mohammed-vi'));
const uruguayProjection=projectAssociationFacilities('fa-uru','2026-12-04');
assert.ok(uruguayProjection.stadiumIds.includes('stadium-estadio-centenario'));
assert.ok(uruguayProjection.trainingFacilityIds.includes('training-centre-complejo-celeste'));
const samoaProjection=projectAssociationFacilities('fa-sam','2026-12-04');
assert.equal(samoaProjection.evidence,'UNKNOWN');
assert.deepEqual(samoaProjection.trainingFacilityIds,[]);
assert.equal(getFacilityReference('training-centre-apia-park')?.evidence,'HISTORICAL');
assert.equal(getFacilityProfile('training-centre-apia-park')?.evidence,'HISTORICAL');
assert.ok(getFacilityReference('training-centre-apia-park')?.sourceNote?.includes('80% completion'));
const walesProjection=projectAssociationFacilities('fa-wal','2026-12-04');
assert.deepEqual(walesProjection.trainingFacilityIds,['training-centre-dragon-park']);
assert.deepEqual(walesProjection.academyIds,[]);
assert.equal(FACILITY_REFERENCES.filter(f=>f.evidence==='HISTORICAL').length,9);
assert.equal(FACILITY_REFERENCES.filter(f=>f.evidence==='VERIFIED').length,54);
assert.equal(FACILITY_REFERENCES.filter(f=>f.address!==null).length,25);
assert.equal(FACILITY_REFERENCES.filter(f=>f.latitude!==null&&f.longitude!==null).length,6);
for(const id of ['medical-centre-hss-new-york','medical-centre-home-hospital-brasilia','medical-centre-kobe-university-hospital'])assert.equal(getFacilityReference(id)?.evidence,'VERIFIED');
const usaProjection=projectAssociationFacilities('fa-usa','2026-12-04');
assert.deepEqual(usaProjection.trainingFacilityIds,['training-centre-us-soccer-national-training-centre','training-centre-dhsp-us-soccer']);
assert.throws(()=>projectAssociationFacilities('missing-association','2026-12-04'));
assert.throws(()=>projectAssociationFacilities('fa-mar','2026-02-31'));

const noDataProjection=projectClubFacilities('en-arsenal','2026-12-04');
assert.equal(noDataProjection.evidence,'UNKNOWN');
assert.deepEqual(noDataProjection.stadiumIds,[]);
assert.throws(()=>projectClubFacilities('missing-club','2026-12-04'));
assert.throws(()=>projectClubFacilities('de-bayern','2026-02-31'));
assert.throws(()=>projectClubFacilities('de-bayern','2026-13-04'));

const candidateCount=CLUB_REFERENCES.filter(c=>Boolean(getClubLegacySeed(c.id)?.stadiumLabel)).length;
assert.equal(LEGACY_VENUE_CANDIDATES.length,candidateCount);
assert.equal(new Set(LEGACY_VENUE_CANDIDATES.map(x=>x.clubId)).size,LEGACY_VENUE_CANDIDATES.length);
const resolved=LEGACY_VENUE_CANDIDATES.filter(x=>x.resolvedFacilityId!==null);
assert.equal(resolved.length,4);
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
assert.equal(FACILITY_REFERENCES.filter(x=>x.kind==='medical-centre'||x.kind==='first-aid-room').length,15);
assert.ok(FACILITY_PROFILES.every(x=>x.firstAidRoomCount===null&&x.venueOperationsCentre===null&&x.emergencyVehicleAccess===null&&x.safetyCertificateStatus==='unknown'));
assert.ok(FACILITY_PROFILES.every(x=>x.certifiedSafeCapacity===null));
assert.ok(FACILITY_REFERENCES.every(f=>f.sourceUrl.startsWith('https://')&&['2026-12-04','2026-12-05'].includes(f.checkedOn)));

const rabatMain='stadium-prince-moulay-abdellah-rabat',rabatOlympic='stadium-olympic-rabat';
assert.deepEqual(RABAT_MOULAY_ABDELLAH_COMPLEX.facilityIds,[rabatMain,rabatOlympic]);
assert.ok(Object.isFrozen(RABAT_MOULAY_ABDELLAH_COMPLEX.facilityIds));
for(const [id,capacity] of [[rabatMain,68095],[rabatOlympic,21000]] as const){
 const venue=getFacilityReference(id)!;const profile=getFacilityProfile(id)!;
 assert.equal(venue.kind,'stadium');assert.equal(venue.territoryId,'territory-mar');assert.equal(venue.locality,'Rabat');
 assert.equal(venue.latitude,null);assert.equal(venue.longitude,null);
 assert.equal(profile.publishedSpectatorCapacity,capacity);assert.equal(profile.allSeaterCapacity,capacity);
 assert.equal(profile.certifiedSafeCapacity,null);assert.equal(profile.safetyCertificateStatus,'unknown');
 assert.equal(FACILITY_REFERENCES.filter(f=>f.id===id).length,1);
}
assert.match(getFacilityProfile(rabatMain)!.capacityBasis!,/68,700.*planned/);
assert.equal(getFacilityProfile(rabatMain)!.infrastructureSourceUrl,'https://www.sonarges.ma/infrastructures/complexe-moulay-abdellah/');
assert.equal(getFacilityReference(rabatOlympic)!.sourceUrl,'https://www.cafonline.com/afcon2025/stadiums/olympic-stadium-of-rabat/');
assert.ok(!RABAT_MOULAY_ABDELLAH_COMPLEX.facilityIds.includes('training-centre-complexe-mohammed-vi'));
assert.equal(getClubReference('ma-asfar')?.associationId,'fa-mar');
const rabatUses=facilityUsagesForFacility(rabatMain);
assert.equal(rabatUses.length,2);
assert.deepEqual(rabatUses.map(x=>[x.userId,x.effectiveFrom,x.effectiveTo,x.sourceUrl]),[
 ['fa-mar','2025-12-21','2025-12-21','https://www.cafonline.com/afcon2025/news/diaz-and-el-kaabi-fire-morocco-to-winning-start-of-2025-totalenergies-caf-africa-cup-of-nations/'],
 ['ma-asfar','2026-05-24','2026-05-24','https://www.cafonline.com/en/caf-champions-league/news/sundowns-hold-off-far-rabat-to-win-second-totalenergies-caf-champions-league-title/']
]);
assert.equal(facilityUsagesForFacility(rabatOlympic).length,0);
assert.ok(projectAssociationFacilities('fa-mar','2025-12-21').stadiumIds.includes(rabatMain));
assert.ok(!projectAssociationFacilities('fa-mar','2025-12-22').stadiumIds.includes(rabatMain));
assert.deepEqual(projectClubFacilities('ma-asfar','2026-05-24').stadiumIds,[rabatMain]);
assert.deepEqual(projectClubFacilities('ma-asfar','2026-05-23').stadiumIds,[]);
assert.deepEqual(projectClubFacilities('ma-asfar','2026-05-25').stadiumIds,[]);
assert.deepEqual(projectClubFacilities('ma-asfar','2026-12-04').stadiumIds,[]);
assert.equal(LEGACY_VENUE_CANDIDATES.find(x=>x.clubId==='ma-asfar')?.resolutionQuality,'UNKNOWN');

const lusailLocation=getFacilityReference('stadium-lusail')!;
assert.deepEqual([lusailLocation.latitude,lusailLocation.longitude,lusailLocation.coordinatesScope],[25.4208169,51.4901321,'official-navigation-destination']);
assert.equal(lusailLocation.coordinatesSourceUrl,'https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/lusail');
assert.equal(getFacilityReference('stadium-allianz-arena')?.address,'Franz-Beckenbauer-Platz 5, 80939 München, Germany');
assert.equal(getFacilityReference('stadium-eden-park')?.address,'42 Reimers Ave, Kingsland, Auckland 1024, New Zealand');
assert.equal(getFacilityReference('medical-centre-aspetar-doha')?.evidence,'VERIFIED');
assert.equal(getFacilityProfile('training-centre-hkfa-jockey-club')?.pitchCount,6);
assert.equal(getFacilityProfile('training-centre-st-georges-park')?.pitchCount,13);
assert.equal(getFacilityProfile('training-centre-carion-madagascar')?.pitchCount,null);
for(const [associationId,facilityId] of [['fa-hkg','training-centre-hkfa-jockey-club'],['fa-eng','training-centre-st-georges-park'],['fa-mad','training-centre-carion-madagascar']] as const){
 assert.equal(territoryForAssociation(associationId)?.id,getFacilityReference(facilityId)?.territoryId);
 assert.ok(projectAssociationFacilities(associationId,'2026-12-05').trainingFacilityIds.includes(facilityId));
 assert.ok(!projectAssociationFacilities(associationId,'2026-12-04').trainingFacilityIds.includes(facilityId));
}
assert.deepEqual(projectAssociationFacilities('fa-dma','2026-12-05').academyIds,['academy-fifa-talent-dominica']);
assert.equal(getAcademyReference('academy-fifa-talent-dominica')?.sexScope,'mixed');
assert.ok(!ACADEMY_FACILITY_LINKS.some(x=>x.academyId==='academy-fifa-talent-dominica'));
for(const [id,capacity,lat,lon] of [["stadium-khalifa-international",45857,25.2635242,51.4479198],["stadium-al-bayt",68895,25.652146,51.487813],["stadium-ahmad-bin-ali",45032,25.3296079,51.3423104]] as const){
 const f=getFacilityReference(id)!;const p=getFacilityProfile(id)!;
 assert.deepEqual([f.latitude,f.longitude,f.coordinatesScope],[lat,lon,'official-navigation-destination']);
 assert.equal(p.publishedSpectatorCapacity,capacity);
 assert.equal(p.certifiedSafeCapacity,null);
}
assert.equal(getFacilityProfile('stadium-bukit-jalil-national')?.publishedSpectatorCapacity,85500);
assert.equal(getFacilityProfile('stadium-bukit-jalil-national')?.pitchWidthM,null);
assert.equal(getFacilityReference('stadium-bukit-jalil-national')?.latitude,null);
for(const [code,id] of [["nca","training-centre-diriamba"],["vgb","training-centre-bvi-greenland"],["kgz","training-centre-kfu-bishkek"],["alg","training-centre-tlemcen"]] as const){
 assert.equal(territoryForAssociation('fa-'+code)?.id,getFacilityReference(id)?.territoryId);
 assert.ok(projectAssociationFacilities('fa-'+code,'2026-12-05').trainingFacilityIds.includes(id));
}
assert.equal(getFacilityReference('medical-centre-fifa-bangkok')?.evidence,'HISTORICAL');
assert.equal(getFacilityProfile('medical-centre-aspetar-doha')?.evidence,'VERIFIED');
assert.ok(projectAssociationFacilities('fa-aia','2026-12-05').academyIds.includes('academy-fifa-talent-anguilla'));
assert.ok(projectAssociationFacilities('fa-kgz','2026-12-05').academyIds.includes('academy-fifa-talent-kyrgyz'));

const mbombela=getFacilityReference('stadium-mbombela')!;
assert.ok(Math.abs(mbombela.latitude!-(-25-27/60-40/3600))<1e-10);
assert.ok(Math.abs(mbombela.longitude!-(30+55/60+44/3600))<1e-10);
assert.equal(mbombela.coordinatesScope,'official-site-location');
assert.equal(getFacilityProfile(mbombela.id)?.publishedSpectatorCapacity,43500);
assert.equal(getFacilityProfile(mbombela.id)?.wheelchairSpaces,196);
assert.equal(getFacilityProfile('stadium-mt-smart-auckland')?.publishedSpectatorCapacity,null);
assert.equal(getFacilityProfile('stadium-mt-smart-auckland')?.pitchSurface,'hybrid');
assert.equal(getFacilityProfile('training-centre-cardif-luque')?.pitchCount,8);
assert.equal(getFacilityProfile('training-centre-carde-ypane')?.pitchCount,null);
assert.equal(getFacilityReference('training-ground-casa-de-la-verde-achumani')?.evidence,'HISTORICAL');
assert.ok(!projectAssociationFacilities('fa-bol','2026-12-05').trainingFacilityIds.includes('training-ground-casa-de-la-verde-achumani'));
assert.ok(!projectAssociationFacilities('fa-sey','2026-12-05').trainingFacilityIds.includes('training-centre-sff-la-retraite'));
const paraguay=projectAssociationFacilities('fa-par','2026-12-05');
assert.ok(paraguay.trainingFacilityIds.includes('training-centre-carde-ypane'));
assert.ok(paraguay.trainingFacilityIds.includes('training-centre-cardif-luque'));
assert.ok(paraguay.medicalFacilityIds.includes('medical-centre-carde-ypane'));
assert.ok(paraguay.academyIds.includes('academy-fifa-talent-paraguay'));
assert.equal(getAcademyReference('academy-fifa-talent-paraguay')?.evidence,'VERIFIED');
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId==='academy-fifa-talent-paraguay'&&x.facilityId==='training-centre-cardif-luque'));
const solomon=projectAssociationFacilities('fa-sol','2026-12-05');
assert.deepEqual(solomon.trainingFacilityIds,['training-centre-siff-home-of-football']);
assert.deepEqual(solomon.academyIds,['academy-siff-national']);
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId==='academy-siff-national'&&x.facilityId==='training-centre-siff-home-of-football'));
assert.equal(facilityUsagesForFacility('training-centre-siff-home-of-football').length,2);
assert.equal(getFacilityProfile('training-centre-siff-home-of-football')?.pitchCount,2);

const sanSiro=getFacilityReference('stadium-san-siro-milan')!;
assert.equal(getFacilityProfile(sanSiro.id)?.publishedSpectatorCapacity,75817);
assert.equal(getFacilityProfile(sanSiro.id)?.certifiedSafeCapacity,null);
assert.deepEqual(facilityUsagesForFacility(sanSiro.id).map(x=>x.userId).sort(),['it-inter','it-milan']);
for(const clubId of ['it-inter','it-milan']){
 assert.deepEqual(projectClubFacilities(clubId,'2026-12-05').stadiumIds,[sanSiro.id]);
 assert.equal(LEGACY_VENUE_CANDIDATES.find(x=>x.clubId===clubId)?.resolvedFacilityId,sanSiro.id);
}
assert.equal(FACILITY_REFERENCES.filter(f=>f.id===sanSiro.id).length,1);
assert.ok(!FACILITY_REFERENCES.some(f=>f.name==='Generali Stadium'));
assert.equal(getFacilityProfile('stadium-intwari-bujumbura')?.publishedSpectatorCapacity,15000);
assert.ok(projectAssociationFacilities('fa-bdi','2025-10-09').stadiumIds.includes('stadium-intwari-bujumbura'));
assert.ok(!projectAssociationFacilities('fa-bdi','2025-10-10').stadiumIds.includes('stadium-intwari-bujumbura'));
assert.equal(getFacilityProfile('training-centre-jose-sulantay-quilin')?.pitchCount,4);
assert.ok(projectAssociationFacilities('fa-chi','2026-12-05').trainingFacilityIds.includes('training-centre-jose-sulantay-quilin'));
assert.equal(territoryForAssociation('fa-kvx')?.id,'territory-kvx');
assert.equal(getFacilityReference('training-centre-hajvalia-ffk')?.territoryId,'territory-kvx');
assert.ok(projectAssociationFacilities('fa-kvx','2026-12-05').academyIds.includes('academy-fifa-talent-kosovo'));
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId==='academy-fifa-talent-kosovo'&&x.facilityId==='training-centre-hajvalia-ffk'));
assert.equal(getFacilityProfile('training-ground-ad-patel-college-fifa-arena')?.pitchCount,null);
assert.equal(getFacilityProfile('training-ground-ad-patel-college-fifa-arena')?.pitchSurface,'artificial');
assert.equal(facilityUsagesForFacility('training-ground-ad-patel-college-fifa-arena').length,0);
const mtnProjection=projectAssociationFacilities('fa-mtn','2026-12-05');
assert.ok(mtnProjection.trainingFacilityIds.includes('academy-campus-ffrim-nouakchott'));
assert.ok(mtnProjection.medicalFacilityIds.includes('medical-centre-ffrim-academy'));
assert.ok(mtnProjection.academyIds.includes('academy-fifa-talent-mauritania'));
assert.ok(ACADEMY_FACILITY_LINKS.some(x=>x.academyId==='academy-fifa-talent-mauritania'&&x.facilityId==='academy-campus-ffrim-nouakchott'));
assert.equal(getFacilityReference('medical-centre-knvb-zeist')?.address,'Woudenbergseweg 56-58, 3707 HX Zeist, Netherlands');
const educationCity=getFacilityReference('stadium-education-city')!;
assert.deepEqual([educationCity.latitude,educationCity.longitude,educationCity.coordinatesScope],[25.310851,51.424442,'official-navigation-destination']);
assert.equal(getFacilityProfile(educationCity.id)?.publishedSpectatorCapacity,44667);

const coverage=auditAssociationFacilityCoverage('2026-12-05');
assert.equal(coverage.length,FIFA_ASSOCIATIONS.length);
assert.equal(coverage.length,211);
assert.equal(new Set(coverage.map(r=>r.associationId)).size,211);
assert.equal(coverage.find(r=>r.associationId==='fa-dma')?.linkedAcademyCount,1);
assert.ok(coverage.some(r=>r.associationLinkEvidence==='UNKNOWN'));
assert.ok(Object.isFrozen(coverage)&&coverage.every(r=>Object.isFrozen(r)));
assert.throws(()=>auditAssociationFacilityCoverage('2026-02-31'));

assert.equal(JSON.stringify([WORLD_CLUBS,CLUB_REFERENCES]),legacyBefore);
assert.equal(GLOBAL_ACADEMY_ADDITIONS.length,95);
assert.equal(ACADEMY_ONLY_CLUB_REFERENCES.length,31);
for(const [aid,cid] of [['academy-rs-crvena-zvezda','ref-club-rs-crvena-zvezda'],['academy-rs-partizan','ref-club-rs-partizan']] as const){assert.equal(getAcademyReference(aid)?.clubId,cid);assert.equal(getClubReference(cid)?.associationId,'fa-srb');assert.ok(!ACADEMY_ONLY_CLUB_REFERENCES.some(c=>c.id===cid));}
assert.equal(getClubReference('ref-club-hr-dinamo-zagreb')?.associationId,'fa-cro');
assert.equal(INDEPENDENT_ACADEMY_OPERATORS.length,6);
for(const a of GLOBAL_ACADEMY_ADDITIONS){
 assert.equal(a.evidence,'VERIFIED');assert.ok(a.sourceUrl.startsWith('https://'));assert.equal(getAcademyReference(a.id),a);
 if(a.operatorType==='club'){assert.equal(a.clubId,a.operatorId);assert.ok(getAcademyClubOperator(a.operatorId));assert.ok(academiesForClub(a.operatorId).includes(a));assert.ok(projectClubFacilities(a.operatorId,'2026-12-05').academyIds.includes(a.id));}
 if(a.operatorType==='independent'){assert.equal(a.clubId,null);assert.equal(a.associationId,null);}
}
for(const c of ACADEMY_ONLY_CLUB_REFERENCES){assert.equal(c.playable,false);assert.equal(getClubReference(c.id),undefined);assert.ok(!WORLD_CLUBS.some(x=>x.id===c.id));}
// Batch B: exact operator identity, no duplicate academy per operator.
assert.equal(new Set(GLOBAL_ACADEMY_ADDITIONS.map(a=>a.operatorId)).size,GLOBAL_ACADEMY_ADDITIONS.length);
for(const [academyId,clubId] of [['academy-pt-fc-porto','pt-fc-porto'],['academy-es-valencia','es-valencia'],['academy-ar-river','ar-river'],['academy-hr-dinamo-zagreb','ref-club-hr-dinamo-zagreb'],['academy-ci-asec-mimosas','ref-club-ci-asec-mimosas']])assert.equal(getAcademyReference(academyId)?.clubId,clubId);
assert.equal(getAcademyReference('academy-academy-operator-diambars')?.operatorType,'independent');
// Batch C: preserve legacy links and distinguish club, public/independent and association programmes.
for(const [id,club] of [['academy-ar-velez','ar-velez'],['academy-eg-ahly','eg-ahly'],['academy-eg-zamalek','eg-zamalek'],['academy-sa-qadsiah','sa-qadsiah'],['academy-sn-generation-foot','ref-club-sn-generation-foot'],['academy-gh-wafa','ref-club-gh-wafa']])assert.equal(getAcademyReference(id)?.clubId,club);
assert.equal(getAcademyReference('academy-academy-operator-kwara-state')?.operatorType,'independent');
assert.equal(getAcademyReference('academy-academy-operator-jmg-mali')?.clubId,null);
assert.equal(getAcademyReference('academy-fifa-fiji-labasa')?.associationId,'fa-fij');
assert.ok(projectAssociationFacilities('fa-fij','2026-12-05').academyIds.includes('academy-fifa-fiji-labasa'));
assert.equal(ACADEMY_FACILITY_LINKS.filter(x=>x.academyId==='academy-fifa-fiji-labasa').length,0);
const estimate=createAcademySimulationProfile('academy-es-barcelona',{reputation:80,youthCoaching:70,youthRecruitment:60,youthFacilities:50});
assert.equal(estimate.evidence,'ESTIMATED');assert.equal(academyTalentDevelopmentIndex(estimate),64);
assert.throws(()=>createAcademySimulationProfile('academy-es-barcelona',{reputation:101,youthCoaching:70,youthRecruitment:60,youthFacilities:50}));
console.log(JSON.stringify({phase:'GFDB-09.4',facilityRecords:FACILITY_REFERENCES.length,verifiedFacilityRecords:FACILITY_REFERENCES.filter(x=>x.evidence==='VERIFIED').length,historicalFacilityRecords:FACILITY_REFERENCES.filter(x=>x.evidence==='HISTORICAL').length,stadiums:FACILITY_REFERENCES.filter(x=>x.kind==='stadium').length,trainingSites:FACILITY_REFERENCES.filter(x=>x.kind==='training-centre'||x.kind==='training-ground'||x.kind==='multi-sport-centre').length,academies:ACADEMY_REFERENCES.length,facilityUsages:FACILITY_USAGES.length,academyFacilityLinks:ACADEMY_FACILITY_LINKS.length,legacyVenueCandidates:LEGACY_VENUE_CANDIDATES.length,verifiedLegacyVenueResolutions:resolved.length,unknownLegacyVenueCandidates:LEGACY_VENUE_CANDIDATES.length-resolved.length,certifiedSafeCapacities: FACILITY_PROFILES.filter(x=>x.certifiedSafeCapacity!==null).length,medicalFacilities:15,historicalMedicalDirectoryEntries:FACILITY_REFERENCES.filter(x=>x.kind==='medical-centre'&&x.evidence==='HISTORICAL').length,officialAddresses:FACILITY_REFERENCES.filter(x=>x.address!==null&&x.addressSourceUrl!==null).length,verifiedCoordinates:FACILITY_REFERENCES.filter(x=>x.latitude!==null&&x.longitude!==null).length,geographicRegions:[...new Set(FACILITY_REFERENCES.map(x=>getTerritory(x.territoryId)?.geographicRegion))].sort(),sharedTahitiFacility:true,sharedRabatFacility:true,sharedSanSiroFacility:true,associationCoverageRows:coverage.length,associationsWithVerifiedLinks:coverage.filter(r=>r.associationLinkEvidence==='VERIFIED').length,associationCoverage:coverage,capacityMinRule:true,referenceMutation:false,legacySaveMutation:false},null,2));
