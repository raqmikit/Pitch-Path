/** Fictional match officials and representation; never attributed to real licensed people. */
import {SIMULATION_REFEREES,SIMULATION_AGENTS} from './simulationProfessionals';
export interface GeneratedMatchOfficial {readonly id:string;readonly officialId?:string;readonly role:'referee';readonly quality:'GENERATED';readonly realOfficialId:null;}
const stableIndex=(value:string,length:number)=>{let hash=2166136261;for(let i=0;i<value.length;i++)hash=Math.imul(hash^value.charCodeAt(i),16777619)>>>0;return hash%length;};
export function generatedMatchOfficial(season:number,fixtureId:string):GeneratedMatchOfficial{
 if(!Number.isSafeInteger(season)||season<1||!fixtureId.trim())throw Error('Invalid fixture scope');
 const profile=SIMULATION_REFEREES[stableIndex(JSON.stringify([season,fixtureId]),SIMULATION_REFEREES.length)];
 return {id:JSON.stringify(['generated-official',season,fixtureId]),officialId:profile.id,role:'referee' as const,quality:'GENERATED' as const,realOfficialId:null};
}
export interface GeneratedTransferRepresentation {readonly id:string;readonly quality:'GENERATED';readonly agentId:string|null;readonly agencyId?:string|null;readonly fee:number|null;readonly status:'simulated-assigned'|'unassigned';}
export function generatedTransferRepresentation(season:number,clubId:string,targetId:string):GeneratedTransferRepresentation{
 if(!Number.isSafeInteger(season)||season<1||!clubId.trim()||!targetId.trim())throw Error('Invalid transfer scope');
 const agent=SIMULATION_AGENTS[stableIndex(JSON.stringify([season,clubId,targetId]),SIMULATION_AGENTS.length)];
 return {id:JSON.stringify(['generated-representation',season,clubId,targetId]),quality:'GENERATED' as const,agentId:agent.id,agencyId:agent.agencyId,fee:null,status:'simulated-assigned' as const};
}
