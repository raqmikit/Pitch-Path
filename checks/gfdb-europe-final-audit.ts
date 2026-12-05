/** Europe Final Audit: current reference layer only. */
import assert from 'node:assert/strict';
import audit from '../src/data/global/europeFinalAudit2026.json';
import {FIFA_ASSOCIATIONS,getAssociationByFifaCode} from '../src/data/global/governance';
import {getCompetition} from '../src/data/global/competitions';
import {CLUB_REFERENCES,getClubReference} from '../src/data/global/clubs';
import {REFERENCE_MEMBERSHIPS,membershipsForEdition} from '../src/data/global/clubMemberships';
import {EUROPE_REMAINING_L_TEAMS} from '../src/data/global/europeRemainingL';
import {UEFA_2026_INVENTORY,UEFA_2026_MISSING_PRIMARY,UEFA_2026_ASSOCIATION_STATUS} from '../src/data/global/uefa2026Participants';
import {WORLD_CLUBS} from '../src/data/worldDatabase';
const conf=FIFA_ASSOCIATIONS.filter(a=>a.confederationId==='UEFA');
assert.equal(conf.length,55);
assert.deepEqual(audit.associations.map(a=>a.associationId).sort(),conf.map(a=>a.id).sort());
assert.equal(CLUB_REFERENCES.length,audit.baseline.clubReferences);
assert.equal(REFERENCE_MEMBERSHIPS.length,audit.baseline.memberships);
assert.equal(WORLD_CLUBS.length,audit.baseline.engineClubs);
assert.equal(new Set(CLUB_REFERENCES.map(c=>c.id)).size,CLUB_REFERENCES.length);
assert.equal(new Set(REFERENCE_MEMBERSHIPS.map(m=>JSON.stringify([m.clubId,m.competitionId,m.edition]))).size,REFERENCE_MEMBERSHIPS.length);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED').length,audit.baseline.verified);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='HISTORICAL').length,audit.baseline.historical);
assert.equal(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='UNKNOWN').length,audit.baseline.unknown);
const current=REFERENCE_MEMBERSHIPS.filter(m=>(m.edition==='2026'||m.edition==='2026/27')&&(m.evidence==='VERIFIED'||m.evidence==='HISTORICAL'));
assert.equal(current.length,audit.baseline.currentSeasonEntriesAllTiers);
assert.equal(new Set(current.map(m=>JSON.stringify([m.clubId,m.edition]))).size,current.length);
assert.equal(new Set(current.map(m=>JSON.stringify([m.competitionId,m.edition]))).size,audit.baseline.currentSeasonGroupsAllTiers);
const top2=current.filter(m=>m.tier<=2), keys=new Set<string>();
let historical=0,t1=0,t2=0,calendar=0,split=0;
for(const a of audit.associations){
 assert.equal(getAssociationByFifaCode(a.fifaCode)?.id,a.associationId);
 const tier1=a.groups.filter(g=>g.tier===1),tier2=a.groups.filter(g=>g.tier===2);
 if(a.associationId==='fa-lie'){assert.equal(a.groups.length,0);assert.equal(a.exception?.status,'NO_DOMESTIC_LEAGUE');}
 else {assert.equal(tier1.length,1);if(a.associationId==='fa-gib'||a.associationId==='fa-smr'){assert.equal(tier2.length,0);assert.equal(a.exception?.status,'NO_SECOND_SENIOR_TIER');}else assert.ok(tier2.length>0);}
 for(const g of a.groups){
  const c=getCompetition(g.competitionId);assert.ok(c);assert.equal(c.kind,'league');assert.equal(c.governingId,a.associationId);assert.equal(c.tier,g.tier);
  const k=JSON.stringify([g.competitionId,a.edition]);assert.ok(!keys.has(k));keys.add(k);
  const members=membershipsForEdition(g.competitionId,a.edition);
  assert.equal(members.length,g.expectedEntries,g.competitionId);
  assert.equal(members.filter(m=>m.evidence==='HISTORICAL').length,g.historicalEntries,g.competitionId);
  assert.equal(members.filter(m=>m.evidence==='VERIFIED').length,g.expectedEntries-g.historicalEntries,g.competitionId);
  for(const m of members){const club=getClubReference(m.clubId);assert.ok(club);assert.equal(m.tier,g.tier);assert.ok(m.source.startsWith('https://'));if(club.associationId!==a.associationId){assert.equal(m.clubId,'li-vaduz');assert.equal(a.associationId,'fa-sui');assert.equal(club.associationId,'fa-lie');assert.ok(m.crossAssociationSourceUrl);}}
  historical+=g.historicalEntries;if(g.tier===1)t1+=members.length;else t2+=members.length;
  if(a.edition==='2026')calendar+=members.length;else split+=members.length;
 }
}
assert.equal(keys.size,audit.totals.groups);
assert.deepEqual([t1,t2,historical,calendar,split],[audit.totals.tier1Entries,audit.totals.tier2Entries,audit.totals.historicalEntries,audit.totals.calendar2026Entries,audit.totals.season2026_27Entries]);
assert.equal(top2.length,t1+t2);
assert.deepEqual([...new Set(top2.map(m=>JSON.stringify([m.competitionId,m.edition])))].sort(),[...keys].sort());
assert.equal(audit.associations.filter(a=>a.groups.some(g=>g.tier===1)).length,audit.totals.domesticTier1Associations);
assert.equal(audit.associations.filter(a=>a.groups.some(g=>g.tier===2)).length,audit.totals.domesticTier2Associations);
const allReserves=current.filter(m=>m.parentClubId);
assert.equal(allReserves.length,91);
assert.equal(top2.filter(m=>m.parentClubId).length,68);
for(const m of allReserves){const club=getClubReference(m.clubId),parent=getClubReference(m.parentClubId!);assert.equal(club?.teamKind,'RESERVE');assert.equal(club?.parentClubId,parent?.id);assert.ok(parent);assert.equal(parent.teamKind,'FIRST_TEAM');assert.equal(parent.associationId,club?.associationId);assert.ok(current.some(p=>p.clubId===parent.id&&p.edition===m.edition));}
assert.equal(getClubReference('sm-san-marino-academy-u22')?.teamKind,'FEDERATION_DEVELOPMENT');
assert.equal(getClubReference('sm-san-marino-academy-u22')?.developmentOperatorAssociationId,'fa-smr');
assert.equal(current.filter(m=>m.evidence==='HISTORICAL').length,1);
assert.equal(current.find(m=>m.evidence==='HISTORICAL')?.clubId,'lt-riteriai');
for(const id of audit.evidenceReviews[0].clubIds){const t=EUROPE_REMAINING_L_TEAMS.find(c=>c.id===id);assert.ok(t);assert.equal(t.sourceBasis,'OFFICIAL_INDEXED_FIXTURE_AND_FULL_SECONDARY_TABLE');assert.equal(t.sourceUrl,audit.evidenceReviews[0].officialIndexedFixtureUrl);assert.ok(t.supportingSourceUrls.includes(audit.evidenceReviews[0].secondaryFullLeagueUrl));assert.equal(membershipsForEdition('ad-segona-divisio','2026/27').find(m=>m.clubId===id)?.source,t.sourceUrl);}
const inventory=UEFA_2026_INVENTORY;assert.equal(inventory.clubs.length,237);assert.equal(UEFA_2026_MISSING_PRIMARY.length,0);
const participantKeys=new Set(inventory.clubs.map(c=>c.key));assert.equal(participantKeys.size,237);
const canonicalIds=new Set<string>();for(const c of inventory.clubs){assert.equal(c.matchStatus,'PRIMARY_REFERENCE');assert.ok(c.referenceClubId);const club=getClubReference(c.referenceClubId);assert.ok(club);assert.equal(club.associationId,getAssociationByFifaCode(c.associationCode)?.id);assert.ok(!canonicalIds.has(c.referenceClubId));canonicalIds.add(c.referenceClubId);}
const phase=inventory.competitions.flatMap(c=>c.groups[0].participantKeys);
assert.equal(phase.length,108);assert.equal(new Set(phase).size,108);assert.ok(phase.every(k=>participantKeys.has(k)));
const competitionRows=inventory.competitions.flatMap(c=>c.groups.flatMap(g=>g.participantKeys));assert.equal(competitionRows.length,322);assert.equal(new Set(competitionRows).size,237);assert.ok(competitionRows.every(k=>participantKeys.has(k)));
assert.equal(UEFA_2026_ASSOCIATION_STATUS.find(a=>a.associationId==='fa-rus')?.status,'SUSPENDED_UNTIL_FURTHER_NOTICE');
// Final validation below retains the original structural assertions.

// Final Validation: exact source snapshot membership tuples, not just totals.
import validation from '../src/data/global/europeFinalValidation2026.json';
import snap0 from '../src/data/global/europeClubMembershipBatchA.json';
import snap1 from '../src/data/global/europeClubMembershipBatchC.json';
import snap2 from '../src/data/global/europeClubMembershipBatchD.json';
import snap3 from '../src/data/global/europeClubMembershipBatchE.json';
import snap4 from '../src/data/global/europeClubMembershipBatchF.json';
import snap5 from '../src/data/global/europeRemainingBatchA.json';
import snap6 from '../src/data/global/europeRemainingBatchB.json';
import snap7 from '../src/data/global/europeRemainingBatchC.json';
import snap8 from '../src/data/global/europeRemainingBatchD.json';
import snap9 from '../src/data/global/europeRemainingBatchE.json';
import snap10 from '../src/data/global/europeRemainingBatchF.json';
import snap11 from '../src/data/global/europeRemainingBatchG.json';
import snap12 from '../src/data/global/europeRemainingBatchH.json';
import snap13 from '../src/data/global/europeRemainingBatchI.json';
import snap14 from '../src/data/global/europeRemainingBatchJ.json';
import snap15 from '../src/data/global/europeRemainingBatchK.json';
import snap16 from '../src/data/global/europeRemainingBatchL.json';
type AuditSourceSnapshot={edition?:string;leagues:readonly {competitionId:string;tier:number;edition?:string;teams:readonly {id:string;parentClubId?:string|null}[]}[]};
const validationSnapshots:readonly AuditSourceSnapshot[]=[snap0,snap1,snap2,snap3,snap4,snap5,snap6,snap7,snap8,snap9,snap10,snap11,snap12,snap13,snap14,snap15,snap16];
const canonical=(id:string|null)=>id==='hr-dinamo-zagreb'?'ref-club-hr-dinamo-zagreb':id;
const fingerprint=(s:string)=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,'0');};
const allSnapshotTuples:string[]=[];
assert.equal(validationSnapshots.length,17);
assert.equal(validation.snapshots.length,validationSnapshots.length);
for(let i=0;i<validationSnapshots.length;i++){
 const raw=validationSnapshots[i], expected=validation.snapshots[i];
 const rows=raw.leagues.flatMap(l=>l.teams.map(t=>({id:canonical(t.id),competitionId:l.competitionId,edition:l.edition??raw.edition,tier:l.tier,parentId:canonical(t.parentClubId??null)})));
 const tuples=rows.map(t=>JSON.stringify([t.id,t.competitionId,t.edition,t.tier,t.parentId])).sort();
 assert.equal(rows.length,expected.rows,expected.file);
 assert.equal(raw.leagues.length,expected.groups,expected.file);
 assert.equal(new Set(rows.map(t=>JSON.stringify([t.id,t.edition]))).size,rows.length,expected.file);
 assert.equal(rows.filter(t=>t.parentId).length,expected.reserves,expected.file);
 assert.equal(rows.filter(t=>t.parentId&&t.tier<=2).length,expected.top2Reserves,expected.file);
 assert.equal(fingerprint(tuples.join('\n')),expected.fingerprint,expected.file);
 for(const t of rows)if(t.parentId){assert.ok(rows.some(p=>p.id===t.parentId&&p.edition===t.edition&&!p.parentId),expected.file+' '+t.id);}
 allSnapshotTuples.push(...tuples);
}
assert.equal(allSnapshotTuples.length,validation.snapshotTotals.rows);
assert.equal(new Set(allSnapshotTuples).size,allSnapshotTuples.length);
assert.deepEqual(allSnapshotTuples.sort(),current.map(m=>JSON.stringify([m.clubId,m.competitionId,m.edition,m.tier,m.parentClubId??null])).sort());
assert.equal(validation.legacyReserveReferenceCorrections.length,29);
for(const pair of validation.legacyReserveReferenceCorrections){
 const club=getClubReference(pair.clubId),parent=getClubReference(pair.parentClubId);
 assert.ok(club&&parent);assert.equal(club.legacyClubId,club.id);assert.equal(club.teamKind,'RESERVE');assert.equal(club.parentClubId,parent.id);
 assert.equal(club.teamKindEvidence?.edition,'2026/27');assert.ok(club.teamKindEvidence?.sourceUrl.startsWith('https://'));
 assert.equal(parent.teamKind,'FIRST_TEAM');assert.equal(parent.parentClubId,null);
 assert.equal(current.find(m=>m.clubId===club.id)?.parentClubId,parent.id);
}
const armReview=validation.sourceReviews.find(s=>s.competitionId==='am-first-league')!;
const armMembers=membershipsForEdition('am-first-league','2026/27');
assert.equal(armReview.status,'FEDERATION_DIRECT_CONFIRMED');assert.equal(armMembers.length,14);
assert.equal(armMembers.filter(m=>m.parentClubId).length,8);
assert.ok(armMembers.every(m=>m.source==="https://www.ffa.am/hy/first-league/table"));
assert.deepEqual(armMembers.map(m=>m.clubId).sort(),Object.keys({"am-olympia":"Օլիմպիա","am-bkma-2":"ԲԿՄԱ-2","am-bentonit":"Բենտոնիտ","am-andranik":"Անդրանիկ","am-avshar-ararat":"Ավշար Արարատ","am-lernayin-artsakh":"Լեռնային Արցախ","am-sardarapat-2":"Սարդարապատ ՖԱ-2","am-mika":"ՄԻԿԱ","am-urartu-2":"ՈՒրարտու-2","am-ararat-2":"Արարատ-2","am-noah-2":"Նոա-2","am-pyunik-academy":"Փյունիկ Ակադեմիա","am-shirak-2":"Շիրակ-2","am-ararat-armenia-2":"Արարատ-Արմենիա-2"}).sort());
assert.equal(getClubReference('am-hayq'),undefined);
assert.equal(validation.sourceReviews.find(s=>s.competitionId==='xk-first-league')?.status,'OFFICIAL_CLUB_COMPLETE_FEDERATION_FORMAT_CONFIRMED_DIRECT_TABLE_PENDING');
assert.equal(validation.sourceReviews.find(s=>s.competitionId==='ad-segona-divisio')?.status,'OFFICIAL_INDEXED_FIXTURE_DIRECT_TABLE_PENDING');
console.log('Europe Final Validation: exact snapshot comparison and legacy reserve role checks PASS; source caveats remain');
