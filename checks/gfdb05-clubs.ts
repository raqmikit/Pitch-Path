import {EUROPE_REMAINING_L_TEAMS,EUROPE_REMAINING_L_SCOPE_EXCEPTIONS,EUROPE_REMAINING_L_STAGE_RULES} from '../src/data/global/europeRemainingL';
import {EUROPE_REMAINING_K_STAGE_GROUPS,EUROPE_REMAINING_K_SPECIAL_CASES} from '../src/data/global/europeRemainingK';
import assert from 'node:assert/strict';
import {WORLD_CLUBS,WORLD_LEAGUES,WORLD_COUNTRIES} from '../src/data/worldDatabase';
import {getAssociation} from '../src/data/global/governance';
import {getTerritory} from '../src/data/global/territories';
import {LEGACY_CITY_REFERENCES} from '../src/data/global/legacyCities';
import {getCompetition} from '../src/data/global/competitions';
import {CLUB_REFERENCES,LEGACY_CLUB_REFERENCES,IMPORTED_CLUB_REFERENCES,BATCH_C_CLUB_REFERENCES,BATCH_D_CLUB_REFERENCES,BATCH_E_CLUB_REFERENCES,BATCH_F_CLUB_REFERENCES,getClubReference,getClubLegacySeed,clubsForAssociation,emptyClubSeasonProfile} from '../src/data/global/clubs';
import {REFERENCE_MEMBERSHIPS,LEGACY_MEMBERSHIPS,PREMIER_2026_MEMBERSHIPS,EUROPE_2026_MEMBERSHIPS,BATCH_C_2026_MEMBERSHIPS,BATCH_D_2026_MEMBERSHIPS,BATCH_E_2026_MEMBERSHIPS,BATCH_F_2026_MEMBERSHIPS,membershipsForEdition,membershipHistoryForClub,projectCareerMemberships,legacyMembershipForClub} from '../src/data/global/clubMemberships';
import {BATCH_D_TEAMS,BATCH_D_PENDING_GROUPS} from '../src/data/global/europeClubBatchD';
import {BATCH_E_TEAMS,BATCH_E_PENDING_GROUPS} from '../src/data/global/europeClubBatchE';
import {BATCH_F_TEAMS} from '../src/data/global/europeClubBatchF';
import {CLUB_HOME_GEOGRAPHY_REVIEWS,CLUB_IDENTITY_REVIEWS} from '../src/data/global/europeClubIdentityReviews';
import {EUROPE_REMAINING_G_PENDING} from '../src/data/global/europeRemainingG';
import {initialWorldCareer,validateWorldCareer} from '../src/game/worldCareerEngine';
const before=JSON.stringify([WORLD_CLUBS,WORLD_LEAGUES,WORLD_COUNTRIES,CLUB_REFERENCES,REFERENCE_MEMBERSHIPS]);
assert.equal(WORLD_CLUBS.length,849);assert.equal(LEGACY_CLUB_REFERENCES.length,WORLD_CLUBS.length);assert.equal(IMPORTED_CLUB_REFERENCES.length,82);assert.equal(BATCH_C_CLUB_REFERENCES.length,12);assert.equal(BATCH_D_CLUB_REFERENCES.length,6);assert.equal(BATCH_E_CLUB_REFERENCES.length,13);assert.equal(BATCH_F_CLUB_REFERENCES.length,13);assert.equal(CLUB_REFERENCES.length,2192);assert.equal(new Set(CLUB_REFERENCES.map(c=>c.id)).size,CLUB_REFERENCES.length);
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
for(const m of REFERENCE_MEMBERSHIPS){const c=getClubReference(m.clubId),l=getCompetition(m.competitionId);assert.ok(c&&l);assert.equal(l.kind,'league');if(m.crossAssociationSourceUrl){assert.equal(m.clubId,'li-vaduz');assert.equal(c.associationId,'fa-lie');assert.equal(l.governingId,'fa-sui');assert.equal(m.organizerAssociationId,l.governingId);assert.ok(m.crossAssociationSourceUrl.startsWith('https://'));}else assert.equal(l.governingId,c.associationId);assert.equal(l.tier,m.tier);assert.ok(Object.isFrozen(m));if(m.evidence==='VERIFIED'||m.evidence==='HISTORICAL')assert.ok(m.edition&&m.source.startsWith('https://'));else assert.equal(m.edition,null);}
assert.equal(REFERENCE_MEMBERSHIPS.length,2840);
assert.equal(EUROPE_2026_MEMBERSHIPS.length,82);
assert.equal(EUROPE_2026_MEMBERSHIPS.filter(m=>m.crossAssociationSourceUrl).length,1);
assert.equal(IMPORTED_CLUB_REFERENCES.filter(c=>c.teamKind==='RESERVE').length,6);
assert.equal(IMPORTED_CLUB_REFERENCES.filter(c=>c.teamKind==='FIRST_TEAM').length,76);
assert.equal(clubsForAssociation('fa-sui').length,39);
assert.equal(clubsForAssociation('fa-cro').length,42);
assert.equal(clubsForAssociation('fa-lie').length,1);
for(const c of IMPORTED_CLUB_REFERENCES){
 assert.equal(c.legacyClubId,null);assert.equal(c.identityQuality,'UNKNOWN');assert.equal(c.foundedOn,null);
 assert.equal(getClubLegacySeed(c.id),undefined);assert.equal(legacyMembershipForClub(c.id),undefined);
 assert.ok(getAssociation(c.associationId)&&getTerritory(c.territoryId));assert.ok(Object.isFrozen(c));
 assert.ok(!WORLD_CLUBS.some(x=>x.id===c.id));
 assert.equal(membershipHistoryForClub(c.id).length,1);
 if(c.teamKind==='RESERVE'){const p=getClubReference(c.parentClubId!);assert.ok(p);assert.equal(p.teamKind,'FIRST_TEAM');assert.equal(p.associationId,c.associationId);}
 else assert.equal(c.parentClubId,null);
}
assert.equal(getClubReference('hr-dinamo-zagreb'),undefined);
assert.equal(getClubReference('hr-dinamo-zagreb-ii')?.parentClubId,'ref-club-hr-dinamo-zagreb');
assert.ok(getClubReference('ref-club-hr-dinamo-zagreb'));
for(const [id,count] of [['ch-super-league',12],['ch-challenge-league',10],['ch-promotion-league',18],['hr-hnl',10],['hr-prva-nl',16],['hr-druga-nl',16]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
assert.equal(BATCH_C_2026_MEMBERSHIPS.length,136);
assert.equal(new Set(BATCH_C_2026_MEMBERSHIPS.map(m=>m.clubId)).size,136);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED').length,1990);
for(const [id,count] of [['es-laliga',20],['es-segunda',22],['es-primera-a',20],['es-primera-b',20],['fr-ligue1',18],['fr-ligue2',18],['fr-national',18]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
for(const c of BATCH_C_CLUB_REFERENCES){assert.equal(c.legacyClubId,null);assert.equal(getClubLegacySeed(c.id),undefined);assert.equal(legacyMembershipForClub(c.id),undefined);assert.equal(c.identityQuality,'UNKNOWN');}
for(const m of BATCH_C_2026_MEMBERSHIPS){assert.equal(m.evidence,'VERIFIED');assert.ok(m.seasonCompetitionName);if(m.parentClubId)assert.equal(getClubReference(m.parentClubId)?.associationId,getClubReference(m.clubId)?.associationId);}
assert.equal(membershipsForEdition('fr-national','2026/27')[0].seasonCompetitionName,'Ligue 3');
assert.equal(getClubReference('es-ud-ourense')?.id,'es-ud-ourense');assert.equal(getClubReference('es-ourense-cf')?.id,'es-ourense-cf');
assert.equal(BATCH_D_TEAMS.length,148);assert.equal(BATCH_D_2026_MEMBERSHIPS.length,128);
assert.equal(BATCH_D_PENDING_GROUPS.length,0);assert.equal(BATCH_D_PENDING_GROUPS.flatMap(g=>g.teams).length,0);
assert.equal(new Set(BATCH_D_2026_MEMBERSHIPS.map(m=>m.clubId)).size,128);
for(const [id,count] of [['en-premier',20],['en-championship',24],['en-league1',24],['en-league2',24],['pt-primeira',18],['pt-segunda',18]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
for(const id of ['pt-liga3-a','pt-liga3-b']){
 const rows=membershipsForEdition(id,'2026/27');
 assert.equal(rows.length,10);
 assert.ok(rows.every(m=>m.evidence==='VERIFIED'&&m.source==='https://centroderesultados-as-prd.azurewebsites.net/Competition/Details?competitionId=29442&seasonId=106'&&m.checkedOn==='2026-12-05'));
}
assert.equal(membershipsForEdition('pt-liga3-a','2026/27').find(m=>m.clubId==='pt-vitoria-sc-b')?.parentClubId,'pt-vitoria-sc');
assert.equal(clubsForAssociation('fa-por').length,60);
assert.equal(BATCH_D_TEAMS.filter(t=>t.associationId==='fa-por').length,56);
for(const c of BATCH_D_CLUB_REFERENCES){assert.equal(c.legacyClubId,null);assert.equal(getClubLegacySeed(c.id),undefined);assert.equal(legacyMembershipForClub(c.id),undefined);assert.equal(c.identityQuality,'UNKNOWN');}
assert.deepEqual(BATCH_D_CLUB_REFERENCES.map(c=>c.id).sort(),['en-rochdale','en-york-city','pt-leca-fc','pt-louletano','pt-vianense','pt-vitoria-de-sernache']);
for(const m of BATCH_D_2026_MEMBERSHIPS){assert.equal(m.evidence,'VERIFIED');assert.ok(m.seasonCompetitionName);if(m.parentClubId)assert.equal(getClubReference(m.parentClubId)?.associationId,getClubReference(m.clubId)?.associationId);}
assert.equal(BATCH_E_TEAMS.length,117);assert.equal(BATCH_E_2026_MEMBERSHIPS.length,117);
assert.equal(BATCH_E_PENDING_GROUPS.length,0);assert.equal(BATCH_E_PENDING_GROUPS.flatMap(g=>g.teams).length,0);
assert.equal(new Set(BATCH_E_2026_MEMBERSHIPS.map(m=>m.clubId)).size,117);
for(const [id,count] of [['be-pro',18],['be-challenger',15],['nl-eredivisie',18],['nl-eerste',20],['nl-tweede',18]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
for(const [id,count,source] of [['be-national-vv',16,'https://ohleuven.com/teams/u23/kalender/'],['be-national-acff',12,'https://www.raecmons44.be/table/d1-ffa-2026-2027/']] as const){
 const rows=membershipsForEdition(id,'2026/27');
 assert.equal(rows.length,count);
 assert.ok(rows.every(m=>m.evidence==='VERIFIED'&&m.source===source&&m.checkedOn==='2026-12-05'));
}
assert.equal(clubsForAssociation('fa-bel').length,72);
assert.equal(BATCH_E_TEAMS.filter(t=>t.associationId==='fa-bel').length,61);
for(const [id,parent] of [['be-oh-leuven-b','be-oh-leuven'],['be-cercle-brugge-b','be-cercle-brugge'],['be-standard-liege-b','be-standard-liege'],['be-charleroi-b','be-charleroi'],['be-union-saint-gilloise-b','be-union-saint-gilloise']] as const)assert.equal(BATCH_E_2026_MEMBERSHIPS.find(m=>m.clubId===id)?.parentClubId,parent);
for(const c of BATCH_E_CLUB_REFERENCES){assert.equal(c.legacyClubId,null);assert.equal(getClubLegacySeed(c.id),undefined);assert.equal(legacyMembershipForClub(c.id),undefined);assert.equal(c.identityQuality,'UNKNOWN');}
assert.deepEqual(BATCH_E_CLUB_REFERENCES.map(c=>c.id).sort(),["be-cercle-brugge-b","be-charleroi-b","be-flenu","be-habay-la-neuve","be-harelbeke","be-mandel-united","be-meux","be-oh-leuven-b","be-onhaye","be-roeselare","be-standard-liege-b","nl-kloetinge","nl-rohda-raalte"]);
assert.equal(BATCH_E_2026_MEMBERSHIPS.filter(m=>m.parentClubId).length,15);
for(const m of BATCH_E_2026_MEMBERSHIPS){assert.equal(m.evidence,'VERIFIED');assert.ok(m.seasonCompetitionName);if(m.parentClubId)assert.equal(getClubReference(m.parentClubId)?.associationId,getClubReference(m.clubId)?.associationId);}
assert.notEqual(getClubReference('nl-rkav-volendam')?.id,getClubReference('nl-fc-volendam')?.id);
assert.equal(BATCH_F_TEAMS.length,156);assert.equal(BATCH_F_2026_MEMBERSHIPS.length,156);
assert.equal(new Set(BATCH_F_2026_MEMBERSHIPS.map(m=>m.clubId)).size,156);
for(const [id,count] of [['de-bundesliga',18],['de-bundesliga2',18],['de-liga3',20],['it-seriea',20],['it-serieb',20],['it-seriec-a',20],['it-seriec-b',20],['it-seriec-c',20]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
assert.equal(clubsForAssociation('fa-ger').length,60);assert.equal(clubsForAssociation('fa-ita').length,109);
assert.deepEqual(BATCH_F_CLUB_REFERENCES.map(c=>c.id).sort(),["de-fortuna-koln","de-sonnenhof-grossaspach","de-sv-meppen","de-wurzburger-kickers","it-barletta","it-desenzano","it-folgore-caratese","it-grosseto","it-ostiamare","it-savoia","it-scafatese","it-treviso","it-vado"]);
for(const c of BATCH_F_CLUB_REFERENCES){assert.equal(c.legacyClubId,null);assert.equal(getClubLegacySeed(c.id),undefined);assert.equal(legacyMembershipForClub(c.id),undefined);assert.equal(c.identityQuality,'UNKNOWN');}
assert.equal(BATCH_F_2026_MEMBERSHIPS.filter(m=>m.parentClubId).length,5);
for(const m of BATCH_F_2026_MEMBERSHIPS){assert.equal(m.evidence,'VERIFIED');assert.ok(m.seasonCompetitionName);if(m.parentClubId)assert.equal(getClubReference(m.parentClubId)?.associationId,getClubReference(m.clubId)?.associationId);}
assert.equal(BATCH_F_2026_MEMBERSHIPS.find(m=>m.clubId==='it-brescia')?.participantName,'Union Brescia');
assert.ok(membershipsForEdition('de-liga3','2026/27').some(m=>m.clubId==='de-tsv-havelse'));
assert.ok(!membershipsForEdition('de-liga3','2026/27').some(m=>m.clubId==='de-tsv-1860-munchen'));
// Batch G cumulative audit: the reference layer, not a second career simulation.
const nordicVerified=REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED'&&m.edition==='2026');
assert.equal(nordicVerified.length,303);
assert.equal(new Set(nordicVerified.map(m=>m.clubId)).size,303);
assert.equal(nordicVerified.filter(m=>m.parentClubId).length,30);
for(const [id,count] of [["no-eliteserien",16],["no-obos",16],["se-allsvenskan",16],["se-superettan",16],["fi-veikkausliiga",12],["fi-ykkosliiga",10],["is-besta-deild",12],["is-lengjudeild",12]] as const){assert.equal(membershipsForEdition(id,'2026').length,count);assert.equal(membershipsForEdition(id,'2026/27').length,0);}
for(const r of nordicVerified){assert.equal(getClubReference(r.clubId)?.legacyClubId,null);if(r.parentClubId)assert.equal(getClubReference(r.clubId)?.parentClubId,r.parentClubId);}
const currentVerified=REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED'&&m.edition==='2026/27');
assert.equal(currentVerified.length,1687);
assert.equal(new Set(currentVerified.map(m=>m.clubId)).size,1687);
assert.equal(new Set(currentVerified.map(m=>m.competitionId)).size,113);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='HISTORICAL').length,41);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='UNKNOWN').length,809);
assert.deepEqual([1,2,3,4].map(t=>currentVerified.filter(m=>m.tier===t).length),[587,666,410,24]);
const currentById=new Map(currentVerified.map(m=>[m.clubId,m]));
const reserveRows=currentVerified.filter(m=>m.parentClubId);
assert.equal(reserveRows.length,61);
for(const [id,count] of [['at-bundesliga',12],['at-2-liga',16],['dk-superliga',12],['dk-first-division',12]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
for(const r of reserveRows){const p=currentById.get(r.parentClubId!);assert.ok(p&&!p.parentClubId&&p.clubId!==r.clubId);assert.equal(getClubReference(p.clubId)?.associationId,getClubReference(r.clubId)?.associationId);}
assert.equal(CLUB_HOME_GEOGRAPHY_REVIEWS.length,9);
for(const r of CLUB_HOME_GEOGRAPHY_REVIEWS){assert.equal(getClubReference(r.clubId)?.associationId,r.referenceAssociationId);assert.equal(getCompetition((currentById.get(r.clubId)??nordicVerified.find(m=>m.clubId===r.clubId))!.competitionId)?.governingId,r.organizerAssociationId);assert.ok(r.sourceUrl.startsWith('https://'));}
assert.equal(CLUB_IDENTITY_REVIEWS[0].clubId,'it-brescia');assert.equal(CLUB_IDENTITY_REVIEWS[0].previousLegalName,'Feralpisalò');assert.equal(CLUB_IDENTITY_REVIEWS[0].distinctFrom,'Brescia Calcio');assert.equal(currentById.get('it-brescia')?.participantName,'Union Brescia');
assert.equal(getClubReference('it-union-brescia'),undefined);
for(const [id,edition,count] of [["sco-premiership","2026/27",12],["sco-championship","2026/27",10],["ie-premier-division","2026",10],["ie-first-division","2026",10],["nir-premiership","2026/27",12],["nir-championship","2026/27",16],["wal-cymru-premier","2026/27",16],["wal-cymru-north","2026/27",16],["wal-cymru-south","2026/27",16]] as const)assert.equal(membershipsForEdition(id,edition).length,count);
assert.equal(getClubReference('ie-derry-city')?.associationId,'fa-irl');
assert.equal(getClubReference('nir-derry-city'),undefined);
assert.equal(getClubReference('wal-the-new-saints')?.associationId,'fa-wal');
assert.notEqual(getClubReference('nir-bangor')?.id,getClubReference('wal-bangor-city-1876')?.id);
assert.notEqual(getClubReference('wal-newport-city')?.id,getClubReference('en-newport-county')?.id);
for(const [id,count] of [["cz-first-league",16],["cz-second-league",16],["pl-ekstraklasa",18],["pl-i-liga",18],["sk-first-league",12],["sk-second-league",16],["hu-nb1",12],["hu-nb2",16]] as const){assert.equal(membershipsForEdition(id,'2026/27').length,count);}
for(const [id,parent] of [["cz-banik-ostrava-b","cz-banik-ostrava"],["cz-slavia-praha-b","cz-slavia-praha"],["sk-zilina-b","sk-zilina"],["sk-slovan-bratislava-b","sk-slovan-bratislava"]] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal(currentById.get(id)?.parentClubId,parent);}
for(const [id,count] of [["gr-super",14],["gr-super2",16],["gr-gamma-1",10],["gr-gamma-2",11],["gr-gamma-3",11],["gr-gamma-4",11],["gr-gamma-5",11],["gr-gamma-6",12],["gr-gamma-7",12],["gr-gamma-8",12],["gr-gamma-9",11],["gr-gamma-10",12],["tr-super",18],["tr-first",20],["tr-second-white",18],["tr-second-red",17]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
assert.equal(membershipsForEdition('gr-super2-north','2026/27').length,0);
assert.equal(membershipsForEdition('gr-super2-south','2026/27').length,0);
assert.equal(getClubReference('gr-kifissos')?.associationId,'fa-gre');
assert.notEqual(getClubReference('gr-kifissos')?.id,getClubReference('gr-kifisia')?.id);
assert.notEqual(getClubReference('gr-astir-agiou-nikolaou')?.id,getClubReference('gr-agios-nikolaos')?.id);
for(const [id,parent] of [['gr-asteras-tripolis-b','gr-asteras-tripolis'],['gr-olympiacos-b','gr-olympiacos'],['gr-paok-b','gr-paok']] as const)assert.equal(currentById.get(id)?.parentClubId,parent);
for(const [id,count] of [["rs-superliga",14],["rs-prva-liga",16],["ro-superliga",16],["ro-liga2",22],["bg-first-league",14],["bg-second-league",18],["si-prvaliga",10],["si-second-league",16]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
for(const [id,parent] of [['bg-ludogorets-ii','bg-ludogorets'],['bg-cska-sofia-ii','bg-cska-sofia']] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal(currentById.get(id)?.parentClubId,parent);}
for(const id of ["ref-club-rs-crvena-zvezda","ref-club-rs-partizan"])assert.equal(getClubReference(id)?.associationId,'fa-srb');
assert.equal(getClubReference('rs-crvena-zvezda'),undefined);assert.equal(getClubReference('rs-partizan'),undefined);
assert.notEqual(getClubReference('ro-fcsb')?.id,getClubReference('ro-steaua-bucuresti')?.id);
assert.notEqual(getClubReference('ro-dinamo-bucuresti')?.id,getClubReference('ro-cs-dinamo')?.id);
assert.notEqual(getClubReference('bg-cska-sofia')?.id,getClubReference('bg-cska-1948')?.id);
for(const [id,count] of [["ba-premier-league",10],["ba-first-league-fbih",16],["ba-first-league-rs",14],["me-first-league",10],["me-second-league",10],["al-superiore",10],["al-first-division",12],["mk-first-league",10],["mk-second-league",14]] as const)assert.equal(membershipsForEdition(id,'2026/27').length,count);
assert.equal(EUROPE_REMAINING_G_PENDING.length,0);
assert.equal(membershipsForEdition('xk-superliga','2026/27').length,10);
assert.equal(membershipsForEdition('xk-first-league','2026/27').length,18);
assert.equal(clubsForAssociation('fa-kvx').length,28);
for(const [id,source] of [['xk-superliga','https://ffk-kosova.com/garat/Albi-Mall-superliga'],['xk-first-league','https://prishtinaere.com/']] as const)for(const m of membershipsForEdition(id,'2026/27')){assert.equal(m.source,source);assert.equal(getClubReference(m.clubId)?.associationId,'fa-kvx');assert.equal(getClubLegacySeed(m.clubId),undefined);}
assert.notEqual(getClubReference('xk-trepca')?.id,getClubReference('xk-trepca-89')?.id);
assert.notEqual(getClubReference('xk-prishtina')?.id,getClubReference('xk-prishtina-e-re')?.id);
assert.notEqual(getClubReference('ba-velez-mostar')?.id,getClubReference('ba-velez-nevesinje')?.id);
assert.notEqual(getClubReference('ba-radnik-bijeljina')?.id,getClubReference('ba-radnik-hadzici')?.id);
assert.notEqual(getClubReference('mk-shkendija')?.id,getClubReference('mk-shkendija-arachinovo')?.id);
for(const [id,edition,count] of [["ua-premier-league","2026/27",16],["ua-first-league","2026/27",16],["ru-premier-league","2026/27",16],["ru-first-league","2026/27",18],["by-premier-league","2026",16],["by-first-league","2026",18],["md-super-liga","2026/27",8],["md-liga1-a","2026/27",6],["md-liga1-b","2026/27",6]] as const)assert.equal(membershipsForEdition(id,edition).length,count);
for(const [id,parent] of [["ua-kolos-2","ua-kolos-kovalivka"],["ua-polissya-2","ua-polissya"],["by-bate-2","by-bate"],["by-gomel-2","by-gomel"],["by-dinamo-minsk-2","by-dinamo-minsk"],["by-minsk-2","by-minsk"],["md-zimbru-2","md-zimbru"]] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal((currentById.get(id)??nordicVerified.find(m=>m.clubId===id))?.parentClubId,parent);}
assert.equal(clubsForAssociation('fa-rus').length,34);
assert.notEqual(getClubReference('ua-kharkiv')?.id,getClubReference('ua-metalist')?.id);
assert.notEqual(getClubReference('by-ml-vitebsk')?.id,getClubReference('by-vitebsk')?.id);
for(const [id,edition,count] of [["ge-erovnuli","2026",10],["ge-erovnuli2","2026",10],["am-premier-league","2026/27",12],["am-first-league","2026/27",14],["az-premier-league","2026/27",12],["az-first-league","2026/27",10],["kz-premier-league","2026",16],["kz-first-league","2026",14]] as const)assert.equal(membershipsForEdition(id,edition).length,count);
for(const id of ["fa-geo","fa-arm","fa-aze","fa-kaz"]){assert.equal(getAssociation(id)?.confederationId,'UEFA');for(const c of clubsForAssociation(id))assert.equal(getTerritory(c.territoryId)?.geographicRegion,'asia');}
for(const [id,parent] of [["am-urartu-2","am-urartu"],["am-shirak-2","am-shirak"],["am-ararat-2","am-ararat"],["am-sardarapat-2","am-sardarapat"],["am-ararat-armenia-2","am-ararat-armenia"],["am-bkma-2","am-bkma"],["am-pyunik-academy","am-pyunik"],["am-noah-2","am-noah"],["kz-caspi-youth","kz-caspi"],["kz-tobol-youth","kz-tobol"],["kz-elimai-youth","kz-elimai"],["kz-kairat-zhastar","kz-kairat-almaty"],["kz-astana-youth","kz-astana"],["kz-aktobe-youth","kz-aktobe"]] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal((currentById.get(id)??nordicVerified.find(m=>m.clubId===id))?.parentClubId,parent);}
assert.equal(getClubReference('am-hayq'),undefined);
assert.equal(getClubReference('kz-batyr')?.name,'Batyr');
assert.notEqual(getClubReference('am-ararat')?.id,getClubReference('am-ararat-armenia')?.id);
assert.notEqual(getClubReference('am-avshar-ararat')?.id,getClubReference('am-ararat')?.id);
for(const [id,count] of [["ee-premium-liiga",10],["ee-esiliiga",10],["lv-virsliga",10],["lv-first-league",14],["lt-a-lyga",10],["lt-first-league",16]] as const)assert.equal(membershipsForEdition(id,'2026').length,count);
assert.equal(membershipsForEdition('lt-a-lyga','2026').filter(m=>m.evidence==='VERIFIED').length,9);
assert.equal(membershipsForEdition('lt-a-lyga','2026').find(m=>m.clubId==='lt-riteriai')?.evidence,'HISTORICAL');
assert.equal(membershipsForEdition('lt-a-lyga','2026').find(m=>m.clubId==='lt-riteriai')?.source,"https://www.lff.lt/priimtas-sprendimas-del-fk-riteriai-tolimesnio-dalyvavimo-toplygos-pirmenybese/");
for(const [id,parent] of [["ee-flora-u21","ee-flora-tallinn"],["ee-levadia-u21","ee-levadia-tallinn"],["ee-nomme-united-u21","ee-nomme-united"],["ee-nomme-kalju-u21","ee-nomme-kalju"],["lv-riga-2","lv-riga"],["lv-super-nova-2","lv-super-nova"],["lv-rfs-2","lv-rfs"],["lv-tukums-2000-2","lv-tukums-2000"],["lt-zalgiris-vilnius-b","lt-zalgiris-vilnius"],["lt-kauno-zalgiris-b","lt-kauno-zalgiris"],["lt-transinvest-b","lt-transinvest"],["lt-hegelmann-b","lt-hegelmann"],["lt-siauliai-b","lt-siauliai"]] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal(nordicVerified.find(m=>m.clubId===id)?.parentClubId,parent);}
assert.notEqual(getClubReference('lt-zalgiris-vilnius')?.id,getClubReference('lt-kauno-zalgiris')?.id);
assert.notEqual(getClubReference('lv-riga')?.id,getClubReference('lv-riga-mariners')?.id);
assert.notEqual(getClubReference('ee-nomme-united')?.id,getClubReference('ee-nomme-kalju')?.id);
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

// Batch K: stable season memberships and current stage metadata.
for(const [id,count] of [["cy-first-division",14],["cy-second-division",16],["il-premier-league",14],["il-liga-leumit",16],["mt-premier-league",12],["mt-challenge-league",16]] as const){const r=membershipsForEdition(id,'2026/27');assert.equal(r.length,count);assert.ok(r.every(m=>m.evidence==='VERIFIED'&&!m.parentClubId));}
for(const [id,region,count] of [['fa-cyp','asia',30],['fa-isr','asia',30],['fa-mlt','europe',28]] as const){assert.equal(getAssociation(id)?.confederationId,'UEFA');const cs=clubsForAssociation(id);assert.equal(cs.length,count);for(const c of cs){assert.equal(getTerritory(c.territoryId)?.geographicRegion,region);assert.equal(c.teamKind,'FIRST_TEAM');assert.equal(c.legacyClubId,null);}}
assert.deepEqual(EUROPE_REMAINING_K_STAGE_GROUPS[0].groups.map(g=>g.clubIds.length),[6,6]);assert.equal(EUROPE_REMAINING_K_SPECIAL_CASES.length,5);
assert.notEqual(getClubReference('cy-omonia-nicosia')?.id,getClubReference('cy-omonia-29m')?.id);assert.notEqual(getClubReference('cy-omonia-nicosia')?.id,getClubReference('cy-omonia-aradippou')?.id);assert.notEqual(getClubReference('il-maccabi-tel-aviv')?.id,getClubReference('il-hapoel-tel-aviv')?.id);

// Batch L: five remaining associations; calendar seasons and exceptional participants.
for(const [id,edition,count] of [["ad-primera-divisio","2026/27",10],["ad-segona-divisio","2026/27",7],["fo-premier-league","2026",10],["fo-first-division","2026",10],["gi-football-league","2026/27",11],["lu-national-division","2026/27",16],["lu-promotion-honneur","2026/27",16],["sm-campionato","2026/27",16]] as const){const r=membershipsForEdition(id,edition);assert.equal(r.length,count);assert.ok(r.every(m=>m.evidence==='VERIFIED'));}
for(const [id,count] of [['fa-and',17],['fa-fro',20],['fa-gib',11],['fa-lux',32],['fa-smr',16]] as const){assert.equal(getAssociation(id)?.confederationId,'UEFA');const cs=clubsForAssociation(id);assert.equal(cs.length,count);for(const c of cs){assert.equal(getTerritory(c.territoryId)?.geographicRegion,'europe');assert.equal(c.legacyClubId,null);}}
for(const [id,parent] of [["ad-fc-santa-coloma-b","ad-fc-santa-coloma"],["fo-vikingur-2","fo-vikingur"],["fo-b36-2","fo-b36-torshavn"],["fo-nsi-2","fo-nsi-runavik"],["fo-hb-2","fo-hb-torshavn"],["fo-eb-streymur-2","fo-eb-streymur"]] as const){assert.equal(getClubReference(id)?.parentClubId,parent);assert.equal(getClubReference(id)?.teamKind,'RESERVE');assert.equal((currentById.get(id)??nordicVerified.find(m=>m.clubId===id))?.parentClubId,parent);}
assert.equal(getClubReference('sm-san-marino-academy-u22')?.teamKind,'FEDERATION_DEVELOPMENT');assert.equal(getClubReference('sm-san-marino-academy-u22')?.developmentOperatorAssociationId,'fa-smr');assert.equal(getClubReference('sm-san-marino-academy-u22')?.parentClubId,null);
assert.equal(EUROPE_REMAINING_L_SCOPE_EXCEPTIONS.length,3);assert.deepEqual(EUROPE_REMAINING_L_STAGE_RULES[0].expectedSizes,[6,5]);assert.equal(EUROPE_REMAINING_L_STAGE_RULES[0].clubIds,null);assert.equal(EUROPE_REMAINING_L_TEAMS.filter(t=>t.sourceBasis==='OFFICIAL_INDEXED_FIXTURE_AND_FULL_SECONDARY_TABLE').length,2);
assert.notEqual(getClubReference('ad-fc-santa-coloma')?.id,getClubReference('ad-ue-santa-coloma')?.id);assert.notEqual(getClubReference('gi-europa')?.id,getClubReference('gi-europa-point')?.id);
