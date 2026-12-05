import assert from 'node:assert/strict';
import { COMPETITION_REFERENCES, OFFICIAL_DOMESTIC_REFERENCES, getCompetition } from '../src/data/global/competitions';
import { auditDomesticCoverage, requiredSlots } from '../src/data/global/domesticCoverage';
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
assert.deepEqual(batch3BRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode).sort(),['BOL','HON']);
assert.deepEqual(batch3BRows.filter(r=>r.status==='PRESENT_UNVERIFIED').map(r=>r.fifaCode),['JAM']);
assert.ok(batch3BRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('xk-superliga')?.governingId,'fa-kvx');
assert.equal(getCompetition('xk-cup')?.governingId,'fa-kvx');
assert.equal(getCompetition('jm-challenge-cup')?.evidence,'UNKNOWN');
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
assert.deepEqual(batch3CRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["CUW:national-cup","GAB:national-cup","GUA:national-cup","HAI:national-cup","PLE:league-1","PLE:national-cup"]);
assert.deepEqual(batch3CRows.filter(r=>r.status==='PRESENT_UNVERIFIED').map(r=>r.fifaCode),['BEN']);
assert.ok(batch3CRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('bj-coupe')?.evidence,'UNKNOWN');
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
assert.deepEqual(batch3ERows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),['DOM:national-cup','PHI:national-cup','PRK:national-cup','SDN:national-cup']);
assert.deepEqual(batch3ERows.filter(r=>r.status==='PRESENT_UNVERIFIED').map(r=>r.fifaCode+':'+r.slot),['PRK:league-1']);
assert.ok(batch3ERows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('kp-premier-league')?.evidence,'UNKNOWN');
assert.equal(getCompetition('mw-premiership')?.tier,1);
assert.equal(getCompetition('mw-presidential-fa-cup')?.kind,'national-cup');
for(const [code,id] of [['PRK','kp-fa-cup-top-four'],['ZIM','zw-chibuku-super-cup'],['DOM','do-copa-ldf'],['GUY','gy-elite-league-cup']]) {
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
assert.deepEqual(batch3GRows.filter(r=>r.status==='MISSING').map(r=>r.fifaCode+':'+r.slot).sort(),["AFG:national-cup","CHA:national-cup","CUB:national-cup","GRN:national-cup","LCA:national-cup","MSR:league-1","MSR:national-cup","NEP:national-cup","PNG:national-cup","VIN:national-cup"]);
assert.deepEqual(batch3GRows.filter(r=>r.status==='PRESENT_UNVERIFIED').map(r=>r.fifaCode+':'+r.slot),['CUB:league-1']);
assert.ok(batch3GRows.filter(r=>r.status!=='VERIFIED_IDENTITY').every(r=>r.reviewNotes.length>0));
assert.equal(getCompetition('cu-campeonato-nacional')?.evidence,'UNKNOWN');
assert.equal(getCompetition('tw-presidents-cup')?.kind,'national-cup');
assert.equal(getCompetition('np-national-league')?.tier,1);
assert.ok(OFFICIAL_DOMESTIC_REFERENCES.length>=332);
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--require-complete')&&!report.complete) process.exitCode=1;
