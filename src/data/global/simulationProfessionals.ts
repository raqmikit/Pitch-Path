/** GFDB-08 simulation-only professionals. Every identity here is fictional. */
export interface SimulatedReferee {
 readonly id:string;readonly displayName:string;readonly role:'referee';
 readonly nationality:null;readonly associationId:null;
 readonly attributes:Readonly<{strictness:number;positioning:number;decisionMaking:number;consistency:number;communication:number}>;
 readonly quality:'GENERATED';
}
export interface SimulatedFootballAgent {
 readonly id:string;readonly displayName:string;readonly agencyId:string;readonly agencyName:string;
 readonly nationality:null;readonly licenceStatus:'not-applicable';
 readonly marketScope:'global-simulation';
 readonly attributes:Readonly<{negotiation:number;networkReach:number;marketKnowledge:number;playerCare:number;professionalism:number}>;
 readonly quality:'GENERATED';
}
const score=(index:number,offset:number,modulus:number)=>35+((index*37+offset*19+index*offset*7)% (modulus-34));
export const SIMULATION_REFEREES:readonly SimulatedReferee[]=Object.freeze(Array.from({length:24},(_,i)=>{
 const n=i+1;return Object.freeze({id:'sim-ref-'+String(n).padStart(3,'0'),displayName:'Simulation Referee '+String(n).padStart(3,'0'),role:'referee' as const,nationality:null,associationId:null,attributes:Object.freeze({strictness:score(n,1,96),positioning:score(n,2,96),decisionMaking:score(n,3,96),consistency:score(n,4,96),communication:score(n,5,96)}),quality:'GENERATED' as const});
}));
export const SIMULATION_AGENTS:readonly SimulatedFootballAgent[]=Object.freeze(Array.from({length:32},(_,i)=>{
 const n=i+1,id='sim-agent-'+String(n).padStart(3,'0'),agencyId='sim-agency-'+String(n).padStart(3,'0');
 return Object.freeze({id,displayName:'Simulation Football Agent '+String(n).padStart(3,'0'),agencyId,agencyName:'Fictional Sports Agency '+String(n).padStart(3,'0'),nationality:null,licenceStatus:'not-applicable' as const,marketScope:'global-simulation' as const,attributes:Object.freeze({negotiation:score(n,6,96),networkReach:score(n,7,96),marketKnowledge:score(n,8,96),playerCare:score(n,9,96),professionalism:score(n,10,96)}),quality:'GENERATED' as const});
}));
const refereeIndex=new Map(SIMULATION_REFEREES.map(p=>[p.id,p]));
const agentIndex=new Map(SIMULATION_AGENTS.map(p=>[p.id,p]));
export const getSimulationReferee=(id:string)=>refereeIndex.get(id);
export const getSimulationAgent=(id:string)=>agentIndex.get(id);
