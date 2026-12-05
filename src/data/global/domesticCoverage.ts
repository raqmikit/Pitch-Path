/** GFDB domestic coverage policy v1. Read-only; no competition creation or save writes. */
import { FIFA_ASSOCIATIONS } from './governance';
import { COMPETITION_REFERENCES, type CompetitionReference } from './competitions';
import { COMPETITION_RULES } from './competitionRules';
import { PRIORITY_1B_NOTES } from './priority1bNotes';
import { PRIORITY_2A_NOTES } from './priority2aNotes';
import { PRIORITY_2B_NOTES } from './priority2bNotes';
import { PRIORITY_3A_CODES, PRIORITY_3A_CUP_NOTES } from './priority3aNotes';
import { PRIORITY_3B_CODES, PRIORITY_3B_CUP_NOTES } from './priority3bNotes';
import { PRIORITY_3C_CODES, PRIORITY_3C_SLOT_NOTES } from './priority3cNotes';
import { PRIORITY_3D_CODES, PRIORITY_3D_SLOT_NOTES } from './priority3dNotes';
import { PRIORITY_3E_CODES, PRIORITY_3E_SLOT_NOTES } from './priority3eNotes';
import { PRIORITY_3F_CODES, PRIORITY_3F_SLOT_NOTES } from './priority3fNotes';
import { PRIORITY_3G_CODES, PRIORITY_3G_SLOT_NOTES } from './priority3gNotes';
import { PRIORITY_3H_CODES, PRIORITY_3H_SLOT_NOTES } from './priority3hNotes';

import { PRIORITY_3I_CODES, PRIORITY_3I_SLOT_NOTES } from './priority3iNotes';

import { PRIORITY_3J_GAP_REVIEWS } from './priority3jGapReviews';

// Tombstone IDs are audit metadata only, never competition references.
const REMOVED_UNVERIFIED_SLOT_IDS:Readonly<Record<string,readonly string[]|undefined>>=Object.freeze({
  "PRK:league-1": [
    "kp-premier-league"
  ],
  "SRI:national-cup": [
    "lk-fa-cup"
  ],
  "BEN:national-cup": [
    "bj-coupe"
  ],
  "AIA:national-cup": [
    "ai-presidents-cup"
  ],
  "CUB:league-1": [
    "cu-campeonato-nacional"
  ],
  "JAM:national-cup": [
    "jm-challenge-cup"
  ],
  "TCA:national-cup": [
    "tc-ppl-cup"
  ],
  "VIR:national-cup": [
    "vi-presidents-cup"
  ]
});
export const COVERAGE_POLICY_VERSION = 1;
export const RANKING_SNAPSHOT = Object.freeze({
  edition: '2026-11-25', checkedOn: '2026-12-05',
  officialDateSource: 'https://inside.fifa.com/fifa-rankings/world-ranking/men?dateId=id18217',
  corroboratingTableSource: 'https://scorely.tv/en-au/rankings/fifa/',
  nextOfficialUpdate: '2027-03-31',
  verificationNote: 'Official page confirms edition date; both secondary tables agree on all top 40 positions. Official row data not accessible; retain SECONDARY classification.',
  orderingSource: 'https://betimate.com/en/fifa-ranking',
  orderingEvidence: 'SECONDARY' as const,
  scope: 'Top 40 boundary membership; positions 41–211 transcribed from matching secondary tables for research order only; official row data not directly retrieved.',
  researchBatch3A: PRIORITY_3A_CODES,
  researchBatch3B: PRIORITY_3B_CODES,
  researchBatch3C: PRIORITY_3C_CODES,
  researchBatch3D: PRIORITY_3D_CODES,
  researchBatch3E: PRIORITY_3E_CODES,
  researchBatch3F: PRIORITY_3F_CODES,
  researchBatch3G: PRIORITY_3G_CODES,
  researchBatch3I: PRIORITY_3I_CODES,
  batch3IOrdering: 'https://globalfootballrankings.com/rankings/fifa-world-ranking/men',
  batch3ICorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  researchBatch3H: PRIORITY_3H_CODES,
  batch3HCorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  batch3GCorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  batch3FCorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  batch3ECorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  batch3DCorroboration: 'https://globalfootballrankings.com/rankings/fifa-world-ranking/men',
  batch3CCorroboration: 'https://www.fussball-wm.eu/en/world-ranking',
  batch3BCorroboration: 'https://globalfootballrankings.com/rankings/fifa-world-ranking/men'
});
const top20 = 'ESP ARG FRA ENG POR BRA MAR BEL NED COL GER SUI MEX ITA CRO USA JPN SEN NOR URU'.split(' ');
const next20 = 'DEN AUT IRN ECU CAN EGY AUS CIV NGA KOR PAR ALG TUR SWE RUS UKR HUN POL COD GRE'.split(' ');
export const PRIORITY_FIFA_CODES = Object.freeze([...top20, ...next20]);
export type CoverageSlot = 'league-1'|'league-2'|'league-3'|'national-cup';
export type CoverageStatus = 'VERIFIED_IDENTITY'|'PRESENT_UNVERIFIED'|'MISSING'|'NOT_APPLICABLE';
export const COVERAGE_EXCEPTIONS = Object.freeze([Object.freeze({
  associationId: 'fa-lie', slot: 'league-1' as CoverageSlot, checkedOn: '2026-12-05',
  reason: 'No domestic senior league; member clubs compete in the Swiss pyramid.',
  sourceUrl: 'https://www.lfv.li/breitenfussball/vereinsfussball/erwachsenenfussball',
  corroborationUrl: 'https://www.uefa.com/news-media/news/0259-0f8e74945960-7edf4396fa26-1000--aleksander-ceferin-encouraged-by-liechtenstein-s-progress/'
})]);
export function requiredSlots(code:string):readonly CoverageSlot[] {
  return top20.includes(code) ? ['league-1','league-2','league-3','national-cup'] :
    next20.includes(code) ? ['league-1','league-2','national-cup'] : ['league-1','national-cup'];
}
function matchingSlot(c:CompetitionReference):CoverageSlot|null {
  if(c.kind==='national-cup') return 'national-cup';
  if(c.kind==='league' && (c.tier===1||c.tier===2||c.tier===3)) return ('league-'+c.tier) as CoverageSlot;
  return null;
}
function identitySources(c:CompetitionReference):string[] {
  const sources = c.evidence==='VERIFIED' && c.sourceUrl && c.checkedOn ? [c.sourceUrl] : [];
  // A sourced current rules edition establishes identity, not full rules or playable readiness.
  for(const r of COMPETITION_RULES) if(r.competitionId===c.id && r.evidence==='VERIFIED') sources.push(...r.sourceUrls);
  return [...new Set(sources.filter(u=>u.startsWith('https://')))];
}
export function auditDomesticCoverage(competitions:readonly CompetitionReference[]=COMPETITION_REFERENCES) {
  const memberCodes=new Set(FIFA_ASSOCIATIONS.map(a=>a.fifaCode));
  if(FIFA_ASSOCIATIONS.length!==211||memberCodes.size!==211||new Set(PRIORITY_FIFA_CODES).size!==40||
    PRIORITY_FIFA_CODES.some(code=>!memberCodes.has(code))||PRIORITY_3A_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code))||new Set(PRIORITY_3A_CODES).size!==20||PRIORITY_3B_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||PRIORITY_3A_CODES.some(previous=>previous===String(code)))||new Set(PRIORITY_3B_CODES).size!==20||PRIORITY_3C_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3C_CODES).size!==20||PRIORITY_3D_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3D_CODES).size!==20||PRIORITY_3E_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES,...PRIORITY_3D_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3E_CODES).size!==20||PRIORITY_3F_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES,...PRIORITY_3D_CODES,...PRIORITY_3E_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3F_CODES).size!==20||PRIORITY_3G_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES,...PRIORITY_3D_CODES,...PRIORITY_3E_CODES,...PRIORITY_3F_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3G_CODES).size!==20||PRIORITY_3H_CODES.some(code=>!memberCodes.has(code)||PRIORITY_FIFA_CODES.includes(code)||[...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES,...PRIORITY_3D_CODES,...PRIORITY_3E_CODES,...PRIORITY_3F_CODES,...PRIORITY_3G_CODES].some(previous=>String(previous)===String(code)))||new Set(PRIORITY_3H_CODES).size!==20) throw new Error('Invalid FIFA membership or ranking boundary snapshot');
  const researchedCodes=[...PRIORITY_FIFA_CODES,...PRIORITY_3A_CODES,...PRIORITY_3B_CODES,...PRIORITY_3C_CODES,...PRIORITY_3D_CODES,...PRIORITY_3E_CODES,...PRIORITY_3F_CODES,...PRIORITY_3G_CODES,...PRIORITY_3H_CODES,...PRIORITY_3I_CODES];
  if(PRIORITY_3I_CODES.length!==11||researchedCodes.length!==211||new Set(researchedCodes).size!==211||researchedCodes.some(code=>!memberCodes.has(code))) throw new Error('Invalid full FIFA research partition');
  const domestic=competitions.filter(c=>c.governingScope==='national'&&c.category==='senior'&&c.sex==='male');
  const associations=FIFA_ASSOCIATIONS.map(a=>{
    const candidates=domestic.filter(c=>c.governingId===a.id);
    const required=requiredSlots(a.fifaCode);
    // Legacy Greek groups remain available to saves/simulation. Only supersede in this audit when the current identity is actually sourced.
    const greekCanonical=a.fifaCode==='GRE'&&candidates.some(c=>c.id==='gr-super2'&&matchingSlot(c)==='league-2'&&identitySources(c).length>0);
    const legacyRepresentationIds=greekCanonical?candidates.filter(c=>c.id==='gr-super2-north'||c.id==='gr-super2-south').map(c=>c.id):[];
    const rows=required.map(slot=>{
      const matches=candidates.filter(c=>matchingSlot(c)===slot&&!legacyRepresentationIds.includes(c.id));
      const identities=matches.map(c=>({id:c.id,name:c.nameEn,evidence:c.evidence,identitySources:identitySources(c)}));
      const exception=COVERAGE_EXCEPTIONS.find(e=>e.associationId===a.id&&e.slot===slot);
      const status:CoverageStatus=matches.length ?
        (identities.every(c=>c.identitySources.length>0)?'VERIFIED_IDENTITY':'PRESENT_UNVERIFIED') :
        exception?'NOT_APPLICABLE':'MISSING';
      return {id:a.id+':'+slot,associationId:a.id,fifaCode:a.fifaCode,slot,status,competitions:identities,exception:exception??null,
        exceptionConflict:Boolean(exception&&matches.length),
        gapReview: PRIORITY_3J_GAP_REVIEWS[a.fifaCode+':'+slot]??null,
        removedUnverifiedIds: REMOVED_UNVERIFIED_SLOT_IDS[a.fifaCode+':'+slot]??[],
        reviewNotes: PRIORITY_3I_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3I_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3H_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3H_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3G_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3G_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3F_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3F_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3E_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3E_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3D_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3D_SLOT_NOTES[a.fifaCode+':'+slot]!]:PRIORITY_3C_SLOT_NOTES[a.fifaCode+':'+slot]?[PRIORITY_3C_SLOT_NOTES[a.fifaCode+':'+slot]!]:slot==='national-cup'&&PRIORITY_3B_CUP_NOTES[a.fifaCode]?[PRIORITY_3B_CUP_NOTES[a.fifaCode]!]:slot==='national-cup'&&PRIORITY_3A_CUP_NOTES[a.fifaCode]?[PRIORITY_3A_CUP_NOTES[a.fifaCode]!]:a.fifaCode==='MEX'&&slot==='national-cup'?[PRIORITY_1B_NOTES['mx-national-cup']]:a.fifaCode==='CAN'&&slot==='league-2'?[PRIORITY_2A_NOTES['ca-league-2']]:identities.flatMap(c=>{const note=PRIORITY_1B_NOTES[c.id as keyof typeof PRIORITY_1B_NOTES]??PRIORITY_2A_NOTES[c.id]??PRIORITY_2B_NOTES[c.id];return note?[note]:[];})};
    });
    const extraCompetitionIds=candidates.filter(c=>{const s=matchingSlot(c);return s===null||!required.includes(s);}).map(c=>c.id);
    return {associationId:a.id,fifaCode:a.fifaCode,name:a.territoryLabelEn,confederation:a.confederationId,
      rankBand:top20.includes(a.fifaCode)?'1-20':next20.includes(a.fifaCode)?'21-40':'41-211',rows,extraCompetitionIds,legacyRepresentationIds};
  });
  const rows=associations.flatMap(a=>a.rows);
  const counts={requirements:rows.length,leagueSlots:rows.filter(r=>r.slot!=='national-cup').length,
    cupSlots:rows.filter(r=>r.slot==='national-cup').length,
    verified:rows.filter(r=>r.status==='VERIFIED_IDENTITY').length,
    unverified:rows.filter(r=>r.status==='PRESENT_UNVERIFIED').length,
    missing:rows.filter(r=>r.status==='MISSING').length,
    notApplicable:rows.filter(r=>r.status==='NOT_APPLICABLE').length,
    conflicts:rows.filter(r=>r.exceptionConflict).length};
  const unresolvedRows=rows.filter(r=>r.status==='MISSING'||r.status==='PRESENT_UNVERIFIED');
  const gapResolution={reviewed:unresolvedRows.filter(r=>r.gapReview!==null).length,unreviewed:unresolvedRows.filter(r=>r.gapReview===null).map(r=>r.id),dispositions:unresolvedRows.reduce<Record<string,number>>((acc,r)=>{if(r.gapReview){const key=r.gapReview.disposition;acc[key]=(acc[key]??0)+1;}return acc;},{})};
  const unmappedDomesticIds=domestic.filter(c=>!c.governingId||!FIFA_ASSOCIATIONS.some(a=>a.id===c.governingId)).map(c=>c.id);
  const duplicateIds=competitions.filter((c,i)=>competitions.findIndex(x=>x.id===c.id)!==i).map(c=>c.id);
  const complete=counts.missing===0&&counts.unverified===0&&counts.conflicts===0&&unmappedDomesticIds.length===0&&duplicateIds.length===0;
  return {version:COVERAGE_POLICY_VERSION,ranking:RANKING_SNAPSHOT,counts,complete,associations,gapResolution,unmappedDomesticIds,duplicateIds,
    caveat:'Identity coverage only: group completeness, official rules, memberships and playable readiness require independent verification.'};
}
