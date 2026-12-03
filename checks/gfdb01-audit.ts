// GFDB-01: read-only baseline; never writes reference data or save state.
import assert from 'node:assert/strict';
import { WORLD_CONTINENTS, WORLD_COUNTRIES, WORLD_LEAGUES, WORLD_CLUBS, NATIONAL_TEAM_JOBS, generateClubSquad, DOMESTIC_CUPS_CATALOG } from '../src/data/worldDatabase';
import { auditFootballDatabase } from '../src/data/footballAudit';

type Id = {id:string};
function duplicates(rows: readonly Id[]): string[] {
  const seen = new Set<string>(), repeated = new Set<string>();
  for (const row of rows) { if(seen.has(row.id)) repeated.add(row.id); seen.add(row.id); }
  return [...repeated].sort();
}
function auditLinks(continents:readonly Id[], countries:readonly {id:string;continentId:string}[], leagues:readonly {id:string;countryId:string;continentId:string;tier:number}[], clubs:readonly {id:string;leagueId:string;countryId:string;continentId:string;tier:number}[]) {
  const errors:string[]=[];
  for(const [label,rows] of [['continent',continents],['country',countries],['league',leagues],['club',clubs]] as const)
    for(const id of duplicates(rows)) errors.push('Duplicate '+label+' ID: '+id);
  const continentIds=new Set(continents.map(c=>c.id));
  const countryMap=new Map(countries.map(c=>[c.id,c]));
  const leagueMap=new Map(leagues.map(l=>[l.id,l]));
  for(const c of countries) if(!continentIds.has(c.continentId)) errors.push('Missing continent: '+c.id);
  for(const l of leagues) if(countryMap.get(l.countryId)?.continentId!==l.continentId || !continentIds.has(l.continentId)) errors.push('Invalid league country/continent: '+l.id);
  for(const c of clubs) {
    const l=leagueMap.get(c.leagueId);
    if(!l||l.countryId!==c.countryId||l.continentId!==c.continentId||l.tier!==c.tier) errors.push('Invalid club membership: '+c.id);
  }
  return errors;
}
// Positive and negative unit checks for the validator itself.
const co=[{id:'a',continentId:'x'}], le=[{id:'l',countryId:'a',continentId:'x',tier:1}], cl=[{id:'c',leagueId:'l',countryId:'a',continentId:'x',tier:1}];
assert.deepEqual(auditLinks([{id:'x'}],co,le,cl),[]);
assert.equal(auditLinks([{id:'x'}],co,le,[...cl,...cl]).length,1);
assert.equal(auditLinks([{id:'x'}],co,le,[{...cl[0],leagueId:'missing'}]).length,1);
assert.equal(auditLinks([{id:'x'}],co,le,[{...cl[0],tier:2}]).length,1);
assert.equal(auditLinks([],co,le,cl).length,2);
const errors=auditLinks(WORLD_CONTINENTS,WORLD_COUNTRIES,WORLD_LEAGUES,WORLD_CLUBS);
const codes = WORLD_COUNTRIES.map(c=>({id:c.code}));
for (const code of duplicates(codes)) errors.push('Duplicate legacy country code: '+code);
const legacy=auditFootballDatabase();
const historic=new Map(legacy.leagues.filter(r=>r.membershipStatus==='verified-2025/26').map(r=>[r.leagueId,r]));
const byLeague=new Map<string,{clubs:number;namedSeeds:number;generated:number;rosterRows:number;placeholderStadiums:number}>();
const squadIds:Id[]=[];
for(const club of WORLD_CLUBS) {
  const squad=generateClubSquad(club);
  const namedSeeds=club.starPlayers.length;
  const generated=squad.length-namedSeeds;
  if(generated<0) errors.push('Unexpected roster size: '+club.id);
  squadIds.push(...squad);
  const v=byLeague.get(club.leagueId)??{clubs:0,namedSeeds:0,generated:0,rosterRows:0,placeholderStadiums:0};
  v.clubs++;v.namedSeeds+=namedSeeds;v.generated+=generated;v.rosterRows+=squad.length;
  if(!club.stadium.trim()||club.stadium==='—'||club.stadium.includes('افتراضي'))v.placeholderStadiums++;
  byLeague.set(club.leagueId,v);
}
for(const id of duplicates(squadIds))errors.push('Duplicate squad row ID: '+id);
const leagueRows=WORLD_LEAGUES.map(l=>({id:l.id,countryId:l.countryId,tier:l.tier,...(byLeague.get(l.id)??{clubs:0,namedSeeds:0,generated:0,rosterRows:0,placeholderStadiums:0}),membershipEvidence:historic.has(l.id)?'HISTORICAL':'UNKNOWN',membershipSource:historic.get(l.id)?.source??null,verifiedMembershipSeason:historic.has(l.id)?legacy.season:null,currentMembershipCompleteness:null,playerIdentityCompleteness:null}));
const countryRows=WORLD_COUNTRIES.map(c=>({id:c.id,legacyCode:c.code,legacyContinent:c.continentId,currency:c.currencySymbol,leagues:leagueRows.filter(l=>l.countryId===c.id).length,clubs:leagueRows.filter(l=>l.countryId===c.id).reduce((n,l)=>n+l.clubs,0),verifiedCurrentCompleteness:null}));
const sum=(k:'namedSeeds'|'generated'|'rosterRows'|'placeholderStadiums')=>leagueRows.reduce((n,l)=>n+l[k],0);
const report={schemaVersion:1,phase:'GFDB-01',baselineCommit:'de44627bfec1aebfdd9086c0b388291840c5a042',referenceScope:'men; historical and unverified legacy catalog mixed',target:{fifaAssociations:211,confederations:6,source:'https://inside.fifa.com/associations',verifiedOn:'2026-12-03'},counts:{legacyContinentGroups:WORLD_CONTINENTS.length,legacyCountryRows:WORLD_COUNTRIES.length,leagues:WORLD_LEAGUES.length,clubs:WORLD_CLUBS.length,namedPlayerSeedsNotIndependentlyVerified:sum('namedSeeds'),generatedSquadRows:sum('generated'),allSquadRowsNotUniquePeople:squadIds.length,placeholderStadiumClubRows:sum('placeholderStadiums'),nationalJobOffers:NATIONAL_TEAM_JOBS.length,domesticCupDefinitions:DOMESTIC_CUPS_CATALOG.length,historicallyVerifiedLeagueMemberships:historic.size,historicallyVerifiedClubMembershipRows:legacy.verifiedClubs},quality:{independentlyVerifiedCurrentMembershipRows:null,estimatedAttributeCount:null,generatedSquadRows:sum('generated'),unknownCurrentCompleteness:null,historicalMembershipRows:legacy.verifiedClubs},countryRows,leagueRows,structuralErrors:errors,legacyAuditErrors:legacy.errors,notes:['Country rows are not independent associations. Do not interpret their count as verified FIFA coverage.','Named seeds are not verified unique people. Generated rows are simulation only.','Legacy league membership evidence is historical only, not 2026/27.','Null means unmeasured, not zero. Scores require a denominator and evidence.']};
console.log(JSON.stringify(report,null,2));
if(errors.length||legacy.errors.length)process.exitCode=1;
