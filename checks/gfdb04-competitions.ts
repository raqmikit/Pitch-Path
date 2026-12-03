import assert from 'node:assert/strict';
import {WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,DOMESTIC_CUPS_CATALOG} from '../src/data/worldDatabase';
import {SUPER_CUP_RULES} from '../src/game/superCupEngine';
import {CONFEDERATIONS,FIFA_ASSOCIATIONS,getAssociation} from '../src/data/global/governance';
import {COMPETITION_REFERENCES,DOMESTIC_LEAGUE_REFERENCES,DOMESTIC_CUP_REFERENCES,DOMESTIC_SUPER_CUP_REFERENCES,GLOBAL_COMPETITION_REFERENCES,getCompetition,competitionsForAssociation,competitionsForConfederation,getLegacyLeagueSimulationRules} from '../src/data/global/competitions';
import {COMPETITION_RULES,getCompetitionRules,rulesForCompetition} from '../src/data/global/competitionRules';
const before=JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,DOMESTIC_CUPS_CATALOG]);
assert.equal(new Set(COMPETITION_REFERENCES.map(c=>c.id)).size,COMPETITION_REFERENCES.length);
assert.equal(DOMESTIC_LEAGUE_REFERENCES.length,WORLD_LEAGUES.length);
assert.equal(DOMESTIC_CUP_REFERENCES.length,DOMESTIC_CUPS_CATALOG.length);
assert.equal(DOMESTIC_SUPER_CUP_REFERENCES.length,Object.keys(SUPER_CUP_RULES).length);
for(const l of WORLD_LEAGUES){const r=getCompetition(l.id);assert.ok(r);assert.equal(r.legacyEngineId,l.id);assert.equal(r.tier,l.tier);assert.equal(getLegacyLeagueSimulationRules(l.id)?.status,'simulation');}
for(const c of COMPETITION_REFERENCES){
 assert.equal(c.sex,'male');assert.ok(Object.isFrozen(c));assert.equal(getCompetition(c.id),c);
 if(c.governingScope==='national'){assert.ok(c.governingId&&getAssociation(c.governingId));assert.ok(competitionsForAssociation(c.governingId).includes(c));}
 if(c.governingScope==='continental')assert.ok(CONFEDERATIONS.some(x=>x.id===c.governingId));
 if(c.governingScope==='international')assert.equal(c.governingId,'fifa');
 for(const target of c.qualifiesFor){assert.ok(getCompetition(target));assert.notEqual(target,c.id);}
}
for(const c of CONFEDERATIONS){const rows=competitionsForConfederation(c.id);assert.ok(rows.length>=2);assert.ok(rows.some(x=>x.id==='wcq-'+c.id.toLowerCase()&&x.qualifiesFor.includes('fifa-world-cup')));}
assert.equal(new Set(COMPETITION_RULES.map(r=>JSON.stringify([r.competitionId,r.edition,r.revision]))).size,COMPETITION_RULES.length);
for(const r of COMPETITION_RULES){
 assert.ok(getCompetition(r.competitionId));assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.sourceUrls));assert.equal(getCompetitionRules(r.competitionId,r.edition,r.revision),r);
 assert.ok(r.sourceUrls.length>0&&r.sourceUrls.every(u=>u.startsWith('https://')));
 assert.ok(r.participants>0&&r.revision>0);
 if(r.groups!==null&&r.groupSize!==null)assert.equal(r.groups*r.groupSize,r.participants);
 if(r.directKnockout!==null&&r.eliminatedAfterFirstPhase!==null)assert.equal(r.directKnockout+(r.playoffEntrants??0)+r.eliminatedAfterFirstPhase,r.participants);
 assert.equal(getCompetitionRules(r.competitionId,'2099/00'),undefined);
}
assert.equal(getCompetitionRules('ucl','2026/27')?.matchesPerTeam,8);
assert.equal(getCompetitionRules('europa','2026/27')?.playoffEntrants,16);
assert.equal(getCompetitionRules('conference','2026/27')?.matchesPerTeam,6);
assert.equal(getCompetitionRules('en-premier','2026/27')?.totalMatches,380);
assert.equal(getCompetitionRules('en-premier','2026/27')?.relegationPlaces,3);
assert.equal(getCompetitionRules('fifa-world-cup','2026')?.participants,48);
assert.equal(getCompetitionRules('fifa-world-cup','2026')?.bestThirdAdvance,8);
assert.equal(getCompetitionRules('mens-olympic-football','2028'),undefined);
assert.equal(rulesForCompetition('missing').length,0);
assert.equal(getCompetition('missing'),undefined);
assert.equal(JSON.stringify([WORLD_COUNTRIES,WORLD_CLUBS,WORLD_LEAGUES,DOMESTIC_CUPS_CATALOG]),before);
console.log(JSON.stringify({phase:'GFDB-04',counts:{total:COMPETITION_REFERENCES.length,domesticLeagues:DOMESTIC_LEAGUE_REFERENCES.length,domesticCups:DOMESTIC_CUP_REFERENCES.length,domesticSuperCups:DOMESTIC_SUPER_CUP_REFERENCES.length,global:GLOBAL_COMPETITION_REFERENCES.length,partialSourcedRuleEditions:COMPETITION_RULES.length,associationsWithDomesticCoverage:FIFA_ASSOCIATIONS.filter(a=>competitionsForAssociation(a.id).length>0).length},referenceMutation:false,coverage:'reference records, not full official rules or new playable tournaments'},null,2));
