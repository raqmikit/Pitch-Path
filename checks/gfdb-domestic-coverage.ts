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
console.log(JSON.stringify(report,null,2));
if(process.argv.includes('--require-complete')&&!report.complete) process.exitCode=1;
