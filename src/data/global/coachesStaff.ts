/** GFDB-07 — sourced professional identities; independent of club and career. */
import {getClubReference} from './clubs';
import {getNationalTeam} from './nationalTeams';
import type {DataQuality} from './governance';
export const STAFF_ROLES=Object.freeze(['head-coach','assistant-coach','goalkeeping-coach','fitness-coach','performance-analyst','tactical-analyst','sporting-director','technical-director','academy-director','youth-coach','scout','team-doctor','physiotherapist','nutritionist','sports-psychologist','transfer-officer','media-officer'] as const);
export type StaffRole=typeof STAFF_ROLES[number];
export interface ProfessionalReference {
 readonly id:string;readonly name:string;readonly primaryRole:StaffRole;
 readonly scope:'mens-football';readonly identityQuality:DataQuality;
 readonly sourceUrl:string;readonly checkedOn:string;
 readonly birthDate:string|null;readonly nationalityAssociationId:string|null;
 readonly languages:readonly string[]|null;readonly licence:string|null;
}
export interface AppointmentEvidence {
 readonly id:string;readonly professionalId:string;
 readonly employerType:'club'|'national-team';readonly employerId:string;readonly role:StaffRole;
 readonly observationDate:string;readonly startDate:string|null;readonly endDate:string|null;
 readonly observation:'appointment-announced'|'listed-on-staff-page';readonly evidence:'VERIFIED'|'HISTORICAL';
 readonly sourceUrl:string;readonly checkedOn:string;
}
const checkedOn='2026-12-03';
const barcaStaff='https://www.fcbarcelona.com/en/football/first-team/news/4057613/hansi-flicks-staffR';
const barcaCurrent='https://www.fcbarcelona.com/en/football/equipe-premiere/joueurs';
const flick='https://www.fcbarcelona.com/en/news/4029886/hansi-flick-did-you-knowx';
const psg='https://www.psg.fr/en/staff/luis-enrique';
const fa='https://www.thefa.com/news/2024/oct/16/fa-appoint-thomas-tuchel-as-england-mens-senior-head-coach-20241510';
type Seed=readonly [id:string,name:string,role:StaffRole,sourceUrl:string,birthDate?:string,licence?:string];
const seeds:readonly Seed[]=[
 ['coach-hansi-flick','Hansi Flick','head-coach',flick,'1965-02-24'],
 ['coach-luis-enrique','Luis Enrique','head-coach',psg],
 ['coach-thomas-tuchel','Thomas Tuchel','head-coach',fa],
 ['staff-marcus-sorg','Marcus Sorg','assistant-coach',barcaStaff],
 ['staff-toni-tapalovic','Toni Tapalović','assistant-coach',barcaStaff],
 ['staff-heiko-westermann','Heiko Westermann','assistant-coach',barcaStaff],
 ['staff-jose-ramon-de-la-fuente','José Ramón de la Fuente','goalkeeping-coach',barcaStaff],
 ['staff-anthony-barry','Anthony Barry','assistant-coach',fa,undefined,'UEFA Pro']
];
export const PROFESSIONAL_REFERENCES:readonly ProfessionalReference[]=Object.freeze(seeds.map(([id,name,primaryRole,sourceUrl,birthDate,licence])=>Object.freeze({id,name,primaryRole,scope:'mens-football' as const,identityQuality:'VERIFIED' as const,sourceUrl,checkedOn,birthDate:birthDate??null,nationalityAssociationId:null,languages:null,licence:licence??null})));
const byId=new Map(PROFESSIONAL_REFERENCES.map(p=>[p.id,p]));
export const getProfessionalReference=(id:string)=>byId.get(id);
export const COACH_REFERENCES=Object.freeze(PROFESSIONAL_REFERENCES.filter(p=>p.primaryRole==='head-coach'));
export const STAFF_REFERENCES=Object.freeze(PROFESSIONAL_REFERENCES.filter(p=>p.primaryRole!=='head-coach'));
const appoint=(professionalId:string,employerType:AppointmentEvidence['employerType'],employerId:string,role:StaffRole,observationDate:string,startDate:string|null,sourceUrl:string,observation:AppointmentEvidence['observation']):AppointmentEvidence=>{
 if(!getProfessionalReference(professionalId)||!(employerType==='club'?getClubReference(employerId):getNationalTeam(employerId)))throw Error('Missing professional/employer identity');
 return Object.freeze({id:JSON.stringify([professionalId,employerType,employerId,role,observationDate,observation]),professionalId,employerType,employerId,role,observationDate,startDate,endDate:null,observation,evidence:observation==='appointment-announced'?'HISTORICAL':'VERIFIED',sourceUrl,checkedOn});
};
export const APPOINTMENT_EVIDENCE:readonly AppointmentEvidence[]=Object.freeze([
 appoint('coach-hansi-flick','club','es-barcelona','head-coach','2024-05-29',null,'https://www.fcbarcelona.com/en/news/4029878/hansi-flick-is-the-new-fc-barcelona-coach/amp','appointment-announced'),
 appoint('coach-luis-enrique','club','fr-psg','head-coach','2023-07-05','2023-07-05','https://www.psg.fr/en/content/a-new-record-for-luis-enrique-havre-ac-paris-saint-germain-ligue-1-2026-2027','appointment-announced'),
 appoint('coach-thomas-tuchel','national-team','nt-eng-senior','head-coach','2024-10-16',null,fa,'appointment-announced'),
 appoint('staff-anthony-barry','national-team','nt-eng-senior','assistant-coach','2024-10-16',null,fa,'appointment-announced'),
 ...(['coach-hansi-flick','staff-marcus-sorg','staff-toni-tapalovic','staff-heiko-westermann'] as const).map(id=>appoint(id,'club','es-barcelona',getProfessionalReference(id)!.primaryRole,checkedOn,null,barcaCurrent,'listed-on-staff-page')),
 appoint('coach-luis-enrique','club','fr-psg','head-coach',checkedOn,null,'https://www.psg.fr/en/mens-football/staff','listed-on-staff-page')
]);
export const appointmentHistory=(professionalId:string)=>Object.freeze(APPOINTMENT_EVIDENCE.filter(r=>r.professionalId===professionalId));
export const appointmentsForEmployer=(type:AppointmentEvidence['employerType'],id:string)=>Object.freeze(APPOINTMENT_EVIDENCE.filter(r=>r.employerType===type&&r.employerId===id));
/** Observation snapshot, not inferred open-ended employment. Unknown does not mean unemployed. */
export const observedStaffOn=(type:AppointmentEvidence['employerType'],id:string,date:string)=>Object.freeze(appointmentsForEmployer(type,id).filter(r=>r.observation==='listed-on-staff-page'&&r.observationDate===date));
export interface ReferenceEmploymentContract {
 readonly professionalId:string;readonly employerId:string;readonly employerType:AppointmentEvidence['employerType'];readonly role:StaffRole;
 readonly startDate:string|null;readonly endDate:string|null;readonly salary:number|null;readonly currencyCode:string|null;
 readonly status:'UNKNOWN';readonly evidence:'UNKNOWN';
}
export function unknownEmploymentContract(professionalId:string,employerType:AppointmentEvidence['employerType'],employerId:string,role:StaffRole):ReferenceEmploymentContract|undefined{
 if(!getProfessionalReference(professionalId)||!STAFF_ROLES.includes(role)||!(employerType==='club'?getClubReference(employerId):getNationalTeam(employerId)))return undefined;
 return Object.freeze({professionalId,employerId,employerType,role,startDate:null,endDate:null,salary:null,currencyCode:null,status:'UNKNOWN',evidence:'UNKNOWN'});
}
