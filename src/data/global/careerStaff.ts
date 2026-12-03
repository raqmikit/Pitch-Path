/** GFDB-07 — project existing career mechanics, not a second staff/employment engine. */
import type {ManagerCareerState,StaffState,CoachAttributes} from '../../types/career';
import {professionalCareer,isUnemployed} from '../../game/professionalCareer';
import {medicalStaffLevel} from '../../game/medicalEngine';
import {getClubReference} from './clubs';
import type {StaffRole} from './coachesStaff';
export interface CareerCoachProjection {
 readonly careerId:string;readonly id:string;readonly displayName:string;
 readonly clubId:string|null;readonly status:'employed'|'unemployed';readonly season:number;
 readonly salaryWeekly:number|null;readonly contractStartSeason:number|null;readonly contractEndSeason:number|null;
 readonly contractOrigin:'stored'|'legacy-fallback'|'none';
 readonly reputation:number;readonly attributes:Readonly<CoachAttributes>;
 readonly history:readonly Readonly<ReturnType<typeof professionalCareer>['history'][number]>[];
 readonly quality:'GENERATED';
}
export function projectCareerCoach(careerId:string,state:ManagerCareerState):CareerCoachProjection {
 if(!careerId.trim()||!Number.isSafeInteger(state.season)||state.season<1||!getClubReference(state.clubId))throw Error('Invalid career coach scope');
 const p=professionalCareer(state),unemployed=isUnemployed(state);
 if(!unemployed&&(p.contract.clubId!==state.clubId||!getClubReference(p.contract.clubId)))throw Error('Invalid career employment reference');
 return Object.freeze({careerId,id:'career-coach:'+encodeURIComponent(careerId),displayName:[state.coach.firstName,state.coach.lastName].join(' ').trim(),clubId:unemployed?null:state.clubId,status:unemployed?'unemployed':'employed',season:state.season,salaryWeekly:unemployed?null:p.contract.salaryWeekly,contractStartSeason:unemployed?null:p.contract.startSeason,contractEndSeason:unemployed?null:p.contract.endSeason,contractOrigin:unemployed?'none':state.professional?.schema===1?'stored':'legacy-fallback',reputation:state.coach.reputation,attributes:Object.freeze({...state.coach.attributes}),history:Object.freeze(p.history.map(r=>Object.freeze({...r}))),quality:'GENERATED'});
}
const roleFields:readonly (readonly [StaffRole,keyof StaffState])[]=Object.freeze([
 ['assistant-coach','assistantLevel'],['performance-analyst','analystLevel'],['fitness-coach','fitnessLevel'],['scout','scoutLevel'],['team-doctor','doctorLevel'],['physiotherapist','physioLevel']
]);
export interface CareerStaffCapability {
 readonly id:string;readonly careerId:string;readonly clubId:string;readonly role:StaffRole;
 readonly level:number;readonly origin:'stored'|'legacy-default';readonly quality:'GENERATED';
 readonly personId:null;
}
/** Legacy staff values are anonymous role capacity, not individuals or invented salaries. */
export function projectCareerStaff(careerId:string,state:ManagerCareerState):readonly CareerStaffCapability[] {
 if(!careerId.trim()||!getClubReference(state.clubId))throw Error('Invalid staff scope');
 if(isUnemployed(state))return Object.freeze([]);
 return Object.freeze(roleFields.map(([role,field])=>Object.freeze({id:JSON.stringify([careerId,state.clubId,role]),careerId,clubId:state.clubId,role,level:medicalStaffLevel(state.staff[field]),origin:state.staff[field]===undefined?'legacy-default' as const:'stored' as const,quality:'GENERATED' as const,personId:null})));
}
