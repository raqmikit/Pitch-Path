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
console.log('Europe Final Audit: structural reference coverage PASS; direct-source caveats retained');
