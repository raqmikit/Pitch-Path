import {getAssociation} from './governance';
import {getClubReference} from './clubs';
export type OfficialRole='referee'|'assistant'|'video';
const source='https://inside.fifa.com/en/associations/MAR/referees';
const rows:readonly (readonly [string,string,number,readonly OfficialRole[]])[]=[
 ['ref-mar-berrada','Achraf Berrada',2026,['referee']],
 ['ref-mar-el-baroudi','Mohamed El Baroudi',2025,['referee']],
 ['ref-mar-el-fariq','Hamza El Fariq',2023,['referee','video']],
 ['ref-mar-jayed','Jalal Jayed',2019,['referee','video']],
 ['ref-mar-brinsi','Zakaria Brinsi',2019,['assistant','video']]
];
export const OFFICIALS=Object.freeze(rows.map(([id,name,internationalSince,roles])=>Object.freeze({id,name,associationId:'fa-mar',internationalSince,roles:Object.freeze([...roles]),listYear:2026,checkedOn:'2026-12-03',source,quality:'VERIFIED' as const,strictness:null})));
export const getOfficial=(id:string)=>OFFICIALS.find(r=>r.id===id);
export function assignReferenceCrew(homeId:string,awayId:string,year:number,crew:readonly {officialId:string;role:OfficialRole}[],neutral=false){
 const home=getClubReference(homeId),away=getClubReference(awayId);
 if(!home||!away||homeId===awayId||crew.filter(r=>r.role==='referee').length!==1||new Set(crew.map(r=>r.officialId)).size!==crew.length)throw Error('Invalid crew');
 for(const r of crew){const p=getOfficial(r.officialId);if(!p||!getAssociation(p.associationId)||p.listYear!==year||!p.roles.includes(r.role)||neutral&&[home.associationId,away.associationId].includes(p.associationId))throw Error('Ineligible reference official');}
 return Object.freeze(crew.map(r=>Object.freeze({...r,quality:'GENERATED' as const})));
}
export interface AgentReference {readonly id:string;readonly name:string;readonly licenceStatus:'active'|'inactive'|'unknown';readonly observedOn:string|null;readonly source:string|null}
export const AGENT_DIRECTORY='https://agents.fifa.com/directory/';
export const AGENTS:readonly AgentReference[]=Object.freeze([]);
export interface RepresentationReference {readonly agentId:string;readonly clientId:string;readonly clientType:'player'|'coach'|'club';readonly startDate:string|null;readonly endDate:string|null;readonly exclusive:boolean|null;readonly fee:number|null;readonly quality:'UNKNOWN'}
/** No real representation is inferred from a licence or a name. */
export function unknownRepresentation(agentId:string,clientId:string,clientType:RepresentationReference['clientType']):RepresentationReference{
 if(!agentId.trim()||!clientId.trim())throw Error('Missing reference');
 return Object.freeze({agentId,clientId,clientType,startDate:null,endDate:null,exclusive:null,fee:null,quality:'UNKNOWN'});
}
