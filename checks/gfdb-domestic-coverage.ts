import assert from 'node:assert/strict';
import { COMPETITION_REFERENCES, OFFICIAL_DOMESTIC_REFERENCES, getCompetition } from '../src/data/global/competitions';
import { auditDomesticCoverage, requiredSlots } from '../src/data/global/domesticCoverage';
import {admitCompetitionCatalogue,inspectCompetitionCatalogue,RETIRED_UNVERIFIED_COMPETITION_IDS} from '../src/data/global/competitionAdmission';
import {COMPETITION_RULES} from '../src/data/global/competitionRules';
import {REFERENCE_MEMBERSHIPS} from '../src/data/global/clubMemberships';
import {getClubReference} from '../src/data/global/clubs';
const before=JSON.stringify(COMPETITION_REFERENCES);
const report=auditDomesticCoverage();
assert.equal(report.associations.length,211);
assert.equal(report.counts.requirements,482);
assert.equal(report.counts.leagueSlots,271);
assert.equal(report.counts.cupSlots,211);
assert.equal(report.associations.filter(a=>a.rankBand==='1-20').length,20);
assert.equal(report.associations.filter(a=>a.rankBand==='21-40').length,20);
assert.equal(report.associations.filter(a=>a.rankBand==='41-211').length,171);
assert.equal(new Set(report.associations.flatMap(a=>a.rows.map(r=>r.id))).size,482);
assert.equal(report.counts.verified+report.counts.unverified+report.counts.missing+report.counts.notApplicable,482);
assert.deepEqual(requiredSlots('MAR'),['league-1','league-2','league-3','national-cup']);
assert.deepEqual(requiredSlots('DEN'),['league-1','league-2','national-cup']);
assert.deepEqual(requiredSlots('LIE'),['league-1','national-cup']);
const empty=auditDomesticCoverage([]);
assert.equal(empty.counts.missing,481);
assert.equal(empty.counts.notApplicable,1);
assert.equal(empty.complete,false);
const england=report.associations.find(a=>a.fifaCode==='ENG')!;
assert.ok(england.extraCompetitionIds.includes('en-league2'));
assert.ok(england.extraCompetitionIds.includes('en-efl-cup'));
assert.ok(england.rows.find(r=>r.slot==='national-cup')?.competitions.every(c=>c.id!=='en-efl-cup'));
assert.equal(report.associations.find(a=>a.fifaCode==='LIE')?.rows.find(r=>r.slot==='league-1')?.status,'NOT_APPLICABLE');
assert.deepEqual(report.unmappedDomesticIds,[]);
assert.deepEqual(report.duplicateIds,[]);
assert.equal(JSON.stringify(COMPETITION_REFERENCES),before);

// Priority-one reference additions must never masquerade as playable legacy competitions.
for(const c of OFFICIAL_DOMESTIC_REFERENCES){assert.equal(c.legacyEngineId,null);assert.equal(c.evidence,'VERIFIED');assert.ok(c.sourceUrl?.startsWith('https://'));assert.ok(getCompetition(c.id)===c);}
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=41);
for(const code of ['MAR','BRA','ARG','USA','JPN']) assert.ok(report.associations.find(a=>a.fifaCode===code)?.rows.every(r=>r.status!=='MISSING'));
assert.equal(report.associations.find(a=>a.fifaCode==='ARG')?.rows.find(r=>r.slot==='league-3')?.competitions.length,2);
// Batch B: all newly sourced slots retain official identity; Mexico's cup remains explicitly unresolved.
for(const code of ['COL','SUI','CRO','SEN','NOR','URU']) assert.ok(report.associations.find(a=>a.fifaCode===code)?.rows.every(r=>r.status==='VERIFIED_IDENTITY'));
const mexico=report.associations.find(a=>a.fifaCode==='MEX')!;
assert.ok(mexico.rows.filter(r=>r.slot!=='national-cup').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.ok(mexico.rows.find(r=>r.slot==='national-cup')?.reviewNotes.length);
assert.equal(getCompetition('no-postnord')?.tier,3);
assert.equal(getCompetition('co-primera-c')?.tier,3);
assert.ok(report.associations.find(a=>a.fifaCode==='COL')?.rows.find(r=>r.slot==='league-3')?.reviewNotes.length);
// Batch C: all priority-one identities except the unresolved Mexico cup are sourced.
const firstBand=report.associations.filter(a=>a.rankBand==='1-20').flatMap(a=>a.rows);
assert.equal(firstBand.length,80);
assert.equal(firstBand.filter(r=>r.status==='VERIFIED_IDENTITY').length,79);
assert.equal(firstBand.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.equal(getCompetition('fr-national')?.nameEn,'Ligue 3');
assert.equal(getCompetition('fr-national')?.legacyEngineId,'fr-national');
assert.equal(getCompetition('be-national-acff')?.nameEn,'Division 1 FFA');
assert.equal(getCompetition('be-national-acff')?.legacyEngineId,'be-national-acff');
assert.ok(firstBand.find(r=>r.fifaCode==='MEX'&&r.slot==='national-cup')?.status==='MISSING');
// Priority 2A: sourced identities and unresolved Canadian second tier.
for(const code of ['DEN','AUT','IRN','ECU','EGY','AUS','CIV','NGA','KOR']) assert.ok(report.associations.find(a=>a.fifaCode===code)?.rows.every(r=>r.status==='VERIFIED_IDENTITY'));
const canada=report.associations.find(a=>a.fifaCode==='CAN')!;
assert.ok(canada.rows.filter(r=>r.slot!=='league-2').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.equal(canada.rows.find(r=>r.slot==='league-2')?.status,'MISSING');
assert.ok(canada.rows.find(r=>r.slot==='league-2')?.reviewNotes.length);
assert.equal(getCompetition('eg-premier')?.legacyEngineId,'eg-premier');
assert.equal(getCompetition('au-championship')?.tier,2);
assert.ok(report.associations.find(a=>a.fifaCode==='IRN')?.rows.find(r=>r.slot==='league-2')?.reviewNotes.length);
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=69);
// Priority 2B: verify current identity coverage; preserve both old Greek group IDs.
for(const code of ['PAR','ALG','TUR','SWE','RUS','UKR','HUN','POL','COD','GRE']) assert.ok(report.associations.find(a=>a.fifaCode===code)?.rows.every(r=>r.status==='VERIFIED_IDENTITY'));
const greece=report.associations.find(a=>a.fifaCode==='GRE')!;
assert.deepEqual(greece.rows.find(r=>r.slot==='league-2')?.competitions.map(c=>c.id),['gr-super2']);
assert.deepEqual([...greece.legacyRepresentationIds].sort(),['gr-super2-north','gr-super2-south']);
assert.equal(getCompetition('gr-super2-north')?.legacyEngineId,'gr-super2-north');
assert.equal(getCompetition('gr-super2-south')?.legacyEngineId,'gr-super2-south');
assert.equal(getCompetition('gr-super2')?.legacyEngineId,null);
const noGreekCanonical=auditDomesticCoverage(COMPETITION_REFERENCES.filter(c=>c.id!=='gr-super2'));
assert.equal(noGreekCanonical.associations.find(a=>a.fifaCode==='GRE')?.rows.find(r=>r.slot==='league-2')?.status,'PRESENT_UNVERIFIED');
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=93);
// Priority 3A: all top-flight identities and 17 national cups; unresolved cups have evidence notes.
const batch3A=['WAL','CMR','MLI','SCO','PAN','SRB','SVK','RSA','SVN','VEN','CHI','PER','CZE','KSA','CRC','IRL','BIH','ROU','BFA','UZB'];
const batch3ARows=report.associations.filter(a=>batch3A.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3ARows.length,40);
assert.ok(batch3ARows.filter(r=>r.slot==='league-1').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.equal(batch3ARows.filter(r=>r.status==='VERIFIED_IDENTITY').length,37);
assert.deepEqual(batch3ARows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode).sort(),['CRC','PAN','PER']);
assert.ok(batch3ARows.filter(r=>r.status==='MISSING').every(r=>r.reviewNotes.length>0&&r.competitions.length===0));
assert.equal(getCompetition('sa-roshn')?.legacyEngineId,'sa-roshn');
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=129);
// Priority 3B: preserve Kosovo stable federation ID and distinguish cup classifications.
const batch3B=['QAT','IRQ','NIR','TUN','ALB','UAE','JAM','HON','GHA','ISL','CPV','JOR','MKD','GEO','FIN','ISR','MNE','KOS','BOL','GUI'];
const batch3BRows=report.associations.filter(a=>batch3B.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3BRows.length,40);
assert.ok(batch3BRows.filter(r=>r.slot==='league-1').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.equal(batch3BRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,37);
assert.deepEqual(batch3BRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode).sort(),["BOL","HON","JAM"]);
assert.equal(batch3BRows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.ok(batch3BRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('xk-superliga')?.governingId,'fa-kvx');
assert.equal(getCompetition('xk-cup')?.governingId,'fa-kvx');
assert.equal(getCompetition('jm-challenge-cup'),undefined);
assert.equal(getCompetition('bo-copa-division-profesional')?.kind,'league-cup');
assert.ok(report.associations.find(a=>a.fifaCode==='BOL')?.extraCompetitionIds.includes('bo-copa-division-profesional'));
assert.equal(getCompetition('qa-qsl')?.legacyEngineId,'qa-qsl');
assert.equal(getCompetition('tn-ligue1')?.legacyEngineId,'tn-ligue1');
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=164);
// Priority 3C: sourced identities, explicit gaps and separately classified revival tournament.
const batch3C=["CUW","OMA","ANG","NZL","BEN","HAI","GAB","SYR","UGA","THA","ZAM","PLE","BUL","BLR","CHN","BHR","GUA","MOZ","VIE","TJK"];
const batch3CRows=report.associations.filter(a=>batch3C.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3CRows.length,40);
assert.equal(batch3CRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,33);
assert.deepEqual(batch3CRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["BEN:national-cup","CUW:national-cup","GAB:national-cup","GUA:national-cup","HAI:national-cup","PLE:league-1","PLE:national-cup"]);
assert.equal(batch3CRows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.ok(batch3CRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('bj-coupe'),undefined);
assert.equal(getCompetition('ps-thousand-martyrs-cup')?.kind,'regional');
assert.ok(report.associations.find(a=>a.fifaCode==='PLE')?.extraCompetitionIds.includes('ps-thousand-martyrs-cup'));
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=197);
// Priority 3D: sourced top flights, cup identities and explicit unresolved national cups.
const batch3D=["SLV","KGZ","LUX","TRI","COM","LBY","GAM","EQG","MAD","ARM","LBN","TAN","TOG","NIG","KEN","IDN","EST","MTN","KAZ","GNB"];
const batch3DRows=report.associations.filter(a=>batch3D.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3DRows.length,40);
assert.ok(batch3DRows.filter(r=>r.slot==='league-1').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.equal(batch3DRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,38);
assert.deepEqual(batch3DRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),['IDN:national-cup','TRI:national-cup']);
assert.ok(batch3DRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0&&r.competitions.length===0));
assert.equal(getCompetition('id-ileague-cup')?.kind,'league-cup');
assert.ok(report.associations.find(a=>a.fifaCode==='IDN')?.extraCompetitionIds.includes('id-ileague-cup'));
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=235);
// Priority 3E: sourced identities, explicit gaps, future scheduled cup and extra league cups.
const batch3E=["PRK","SDN","FRO","AZE","RWA","ZIM","CYP","SUR","NAM","MWI","SLE","NCA","MAS","KUW","PHI","DOM","CGO","BDI","BOT","GUY"];
const batch3ERows=report.associations.filter(a=>batch3E.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3ERows.length,40);
assert.equal(batch3ERows.filter(r=>r.status==='VERIFIED_IDENTITY').length,35);
assert.deepEqual(batch3ERows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["DOM:national-cup","PHI:national-cup","PRK:league-1","PRK:national-cup","SDN:national-cup"]);
assert.equal(batch3ERows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.ok(batch3ERows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('kp-premier-league'),undefined);
assert.equal(getCompetition('mw-premiership')?.tier,1);
assert.equal(getCompetition('mw-presidential-fa-cup')?.kind,'national-cup');
for(const [code,id] of [['ZIM','zw-chibuku-super-cup'],['DOM','do-copa-ldf'],['GUY','gy-elite-league-cup']]) {
 assert.equal(getCompetition(id)?.kind,'league-cup');
 assert.ok(report.associations.find(a=>a.fifaCode===code)?.extraCompetitionIds.includes(id));
}
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=270);
// Priority 3F: preserve association mapping and distinguish championship stages from extra cups.
const batch3F=["IND","TKM","LBR","ETH","LVA","LTU","LES","YEM","SGP","CTA","SOL","HKG","FIJ","SKN","PUR","NCL","MDA","TAH","MYA","VAN"];
const batch3FRows=report.associations.filter(a=>batch3F.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3FRows.length,40);
assert.ok(batch3FRows.filter(r=>r.slot==='league-1').every(r=>r.status==='VERIFIED_IDENTITY'));
assert.equal(batch3FRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,33);
assert.deepEqual(batch3FRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["CTA:national-cup","IND:national-cup","LES:national-cup","MYA:national-cup","PUR:national-cup","SOL:national-cup","VAN:national-cup"]);
assert.ok(batch3FRows.filter(r=>r.status==='MISSING').every(r=>r.reviewNotes.length>0&&r.competitions.length===0));
assert.equal(getCompetition('sg-premier-league')?.governingId,'fa-sin');
assert.equal(getCompetition('sg-cup')?.governingId,'fa-sin');
assert.equal(getCompetition('pf-super-ligue')?.tier,1);
assert.equal(getCompetition('sb-solomon-cup')?.kind,'regional');
for(const [code,id] of [['IND','in-aiff-super-cup'],['LES','ls-nedbank8'],['SOL','sb-solomon-cup']]) assert.ok(report.associations.find(a=>a.fifaCode===code)?.extraCompetitionIds.includes(id));
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=303);
// Priority 3G: evidence classes and national cup gaps remain distinct.
const batch3G=["MLT","CUB","LCA","ATG","VIN","SWZ","PNG","GRN","AFG","SSD","BER","MDV","AND","BRB","MSR","CAM","TPE","NEP","MRI","CHA"];
const batch3GRows=report.associations.filter(a=>batch3G.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3GRows.length,40);
assert.equal(batch3GRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,29);
assert.deepEqual(batch3GRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["AFG:national-cup","CHA:national-cup","CUB:league-1","CUB:national-cup","GRN:national-cup","LCA:national-cup","MSR:league-1","MSR:national-cup","NEP:national-cup","PNG:national-cup","VIN:national-cup"]);
assert.equal(batch3GRows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.ok(batch3GRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('cu-campeonato-nacional'),undefined);
assert.equal(getCompetition('tw-presidents-cup')?.kind,'national-cup');
assert.equal(getCompetition('np-national-league')?.tier,1);
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=332);
// Priority 3H: separate Round Cup championship from knockout, preserve evidence and missing slots.
const batch3H=["BLZ","BAN","ARU","DMA","SRI","ERI","LAO","COK","SAM","MNG","ASA","BHU","MAC","STP","DJI","BRU","PAK","TGA","SOM","GIB"];
const batch3HRows=report.associations.filter(a=>batch3H.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3HRows.length,40);
assert.equal(batch3HRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,31);
assert.deepEqual(batch3HRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["ASA:national-cup","BHU:national-cup","BLZ:national-cup","DMA:national-cup","ERI:national-cup","MNG:national-cup","PAK:league-1","SAM:national-cup","SRI:national-cup"]);
assert.equal(batch3HRows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.ok(batch3HRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('lk-fa-cup'),undefined);
assert.equal(getCompetition('ck-round-cup')?.kind,'league');
assert.equal(getCompetition('ck-knockout-cup')?.kind,'national-cup');
assert.equal(getCompetition('er-club-championship')?.tier,1);
assert.equal(getCompetition('pk-challenge-cup')?.kind,'national-cup');
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=363);
// Priority 3I: final research partition, 18 verified identities, 3 removed provisional cups, one documented exception.
const batch3I=["CAY","TLS","GUM","TCA","SEY","VIR","LIE","BAH","VGB","AIA","SMR"];
const batch3IRows=report.associations.filter(a=>batch3I.includes(a.fifaCode)).flatMap(a=>a.rows);
assert.equal(batch3IRows.length,22);
assert.equal(batch3IRows.filter(r=>r.status==='VERIFIED_IDENTITY').length,18);
assert.deepEqual(batch3IRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),['AIA:national-cup','TCA:national-cup','VIR:national-cup']);
assert.equal(batch3IRows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,0);
assert.equal(batch3IRows.filter(r=>r.status==='NOT_APPLICABLE').length,1);
assert.ok(batch3IRows.every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('li-cup')?.kind,'national-cup');
assert.equal(getCompetition('vg-fa-cup')?.kind,'national-cup');
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=381);
// Priority 3J: the gap registry is advisory and cannot promote unverified slots.
const unresolved3J=report.associations.flatMap(a=>a.rows).filter(r=>r.status==='MISSING'||r.status==='PRESENT_UNVERIFIED');
assert.equal(unresolved3J.length,52);
assert.equal(report.gapResolution.reviewed,52);
assert.deepEqual(report.gapResolution.unreviewed,[]);
assert.ok(unresolved3J.every(r=>r.gapReview&&(r.gapReview.baselineStatus===r.status||r.gapReview.baselineStatus==='PRESENT_UNVERIFIED'&&r.status==='MISSING'&&r.removedUnverifiedIds.length===1)&&r.gapReview.priorSourceUrls.length>0&&r.gapReview.nextEvidence.length>0));
assert.deepEqual(report.gapResolution.dispositions,{"HISTORICAL_OR_INTERRUPTED":16,"CLASSIFICATION_PENDING":14,"RESTART_OR_SUSPENSION":5,"PRIMARY_EVIDENCE_PENDING":4,"NO_CURRENT_COMPETITION_EVIDENCE":13});
assert.equal(report.counts.verified,429);
assert.equal(report.counts.notApplicable,1);
assert.equal(report.complete,false);
assert.equal(empty.counts.missing,481);
// User-directed cleanup: previously unresolved non-playable identities must be absent.
for(const id of ["kp-premier-league","lk-fa-cup","bj-coupe","ai-presidents-cup","cu-campeonato-nacional","jm-challenge-cup","tc-ppl-cup","vi-presidents-cup","kp-fa-cup-top-four"]) assert.equal(getCompetition(id),undefined);
assert.equal(report.counts.missing,52);
assert.equal(report.counts.unverified,0);
assert.equal(report.associations.flatMap(a=>a.rows).filter(r=>r.removedUnverifiedIds.length>0&&r.status==='MISSING'&&r.competitions.length===0).length,8);
assert.ok(!report.associations.find(a=>a.fifaCode==='PRK')?.extraCompetitionIds.includes('kp-fa-cup-top-four'));
// Final admission and relationship regression. Fixtures and save records are never written.
const admission=inspectCompetitionCatalogue(COMPETITION_REFERENCES);
assert.deepEqual(admission.errors,[]);
assert.equal(admission.ok,true);
for(const id of RETIRED_UNVERIFIED_COMPETITION_IDS)assert.equal(getCompetition(id),undefined);
for(const r of COMPETITION_RULES)assert.ok(getCompetition(r.competitionId));
for(const m of REFERENCE_MEMBERSHIPS){
 const c=getClubReference(m.clubId),l=getCompetition(m.competitionId);
 assert.ok(c&&l);assert.equal(l.kind,'league');assert.equal(l.governingId,c.associationId);assert.equal(l.tier,m.tier);
}
const sample=OFFICIAL_DOMESTIC_REFERENCES[0]!;
const candidate={...sample,id:'test-only-admission-probe'};
assert.equal(inspectCompetitionCatalogue([candidate]).ok,true);
assert.throws(()=>admitCompetitionCatalogue([{...candidate,evidence:'UNKNOWN'}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,evidence:'UNKNOWN',legacyEngineId:candidate.id}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,sourceUrl:null}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,sourceUrl:'http://example.invalid'}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,checkedOn:'2026-02-30'}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,governingId:'missing-fa'}]));
assert.throws(()=>admitCompetitionCatalogue([candidate,candidate]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,qualifiesFor:['missing-target']}]));
assert.throws(()=>admitCompetitionCatalogue([{...candidate,id:RETIRED_UNVERIFIED_COMPETITION_IDS[0]!}]));
assert.equal(JSON.stringify(COMPETITION_REFERENCES),before);
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--require-complete')&&!report.complete) process.exitCode=1;
