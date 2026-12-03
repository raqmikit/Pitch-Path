import type { SquadPlayer, StaffState } from '../types/career';
export type InjuryKind = 'muscle' | 'ankle' | 'knee' | 'overload' | 'unspecified';
export interface MedicalRecord { kind: InjuryKind; initialRounds: number; recoveryRounds: number; episodes: number; rehabProgress?: number; }
const clamp = (n:number,a:number,b:number) => Math.max(a,Math.min(b,n));
export function injuryRisk(p: SquadPlayer, load:number, doctor:number):number {
  if(p.injuredRounds>0) return 0;
  return clamp(.008 + Math.max(0,load-55)*.003 + Math.max(0,75-p.stamina)*.003 + chronicFatigue(p)*.0015 + Math.max(0,p.age-29)*.004 + ((p.medical?.recoveryRounds??0)>0?.08:0) - (clamp(doctor,1,5)-1)*.008, .003,.35);
}
export function advanceMedical(p:SquadPlayer, load:number, doctor:number, random:()=>number, supervisedRehab = false, staff?: StaffState): Pick<SquadPlayer,'injuredRounds'|'medical'|'stamina'> {
  const old=p.medical;
  const support = staff ? medicalSupport(staff) : { prevention: 0, recoveryBonus: 0, physio: 1, center: 1 };
  doctor = medicalStaffLevel(doctor);
  if(p.injuredRounds>0){
    const remaining=p.injuredRounds-1;
    const initial=Math.max(1,old?.initialRounds??p.injuredRounds);
    const progress=remaining===0?70:Math.round(clamp((1-remaining/initial)*70,0,70));
    return {injuredRounds:remaining, stamina:clamp(p.stamina+8+doctor+support.recoveryBonus+(supervisedRehab?4:0),35,100),medical:{kind:old?.kind??'unspecified',initialRounds:old?.initialRounds??p.injuredRounds,recoveryRounds:remaining===0?2:0,episodes:old?.episodes??1,rehabProgress:progress}};
  }
  if(random()<Math.max(.001,injuryRisk(p,load,doctor)-support.prevention)*(supervisedRehab?.65:1)){
    const r=random(); const kind:InjuryKind=r<.45?'muscle':r<.72?'ankle':r<.94?'overload':'knee';
    const base=kind==='knee'?8:kind==='muscle'?3:2;
    const duration=Math.max(1,base+Math.floor(random()*3)-Math.floor((doctor-1)/2)-Math.floor((support.physio+support.center-2)/4));
    return {injuredRounds:duration,stamina:Math.min(p.stamina,65),medical:{kind,initialRounds:duration,recoveryRounds:0,episodes:(old?.episodes??0)+1,rehabProgress:0}};
  }
  return {injuredRounds:0,stamina:p.stamina,medical:old?{...old,recoveryRounds:Math.max(0,old.recoveryRounds-1),rehabProgress:old.recoveryRounds>0?clamp((old.rehabProgress??70)+(supervisedRehab?20:15)+support.recoveryBonus,0,100):100}:undefined};
}
export const injuryLabel:Record<InjuryKind,string>={muscle:'إصابة عضلية',ankle:'إصابة الكاحل',knee:'إصابة الركبة',overload:'إجهاد بدني',unspecified:'إصابة غير محددة'};

/** Persistent fatigue is distinct from immediate energy. Legacy saves start at zero. */
export function chronicFatigue(p: SquadPlayer): number {
  return clamp(Number.isFinite(p.chronicFatigue) ? p.chronicFatigue! : 0, 0, 100);
}
export function matchReadiness(p: SquadPlayer): number {
  if (p.injuredRounds > 0) return 0;
  return Math.round(clamp(p.stamina - chronicFatigue(p)*.45 - ((p.medical?.recoveryRounds ?? 0)>0 ? 10 : 0), 0, 100));
}
export function afterMatchFitness(p: SquadPlayer, pressing: number, fitnessLevel: number, burden = 0): Pick<SquadPlayer,'stamina'|'chronicFatigue'> {
  const played = p.isStarter && p.injuredRounds === 0;
  const travel = clamp(burden, 0, 18);
  const cost = Math.max(4, pressing - fitnessLevel*1.2) + travel;
  return {stamina: played ? clamp(Math.round(p.stamina-cost),35,100) : clamp(p.stamina+14-travel*.4,40,100),
    chronicFatigue: clamp(Math.round(chronicFatigue(p)*.86 + (played ? cost*.85 : -8+travel*.4)),0,100)};
}
export function afterTrainingFatigue(p: SquadPlayer, load: number, recovery: boolean): number {
  return clamp(Math.round(chronicFatigue(p) + (recovery || p.injuredRounds>0 ? -10 : (load-45)*.18)),0,100);
}

/** Estimated travel burden; restDays is optional until the dated calendar exists. */
export function matchScheduleBurden(home: boolean, sameCity: boolean, sameCountry: boolean, restDays?: number): number {
  const travel = home ? 0 : sameCity && sameCountry ? 1 : sameCountry ? 3 : 7;
  const congestion = typeof restDays === 'number' && Number.isFinite(restDays) ? clamp((5-Math.max(0,restDays))*2,0,10) : 0;
  return travel + congestion;
}

export function rehabilitationStatus(p: SquadPlayer): string {
  if(p.injuredRounds>0) return p.injuredRounds > Math.max(1,(p.medical?.initialRounds??p.injuredRounds)/2) ? "العلاج الطبي" : "التأهيل البدني";
  if((p.medical?.recoveryRounds??0)>0) return "عودة تدريجية · "+(p.medical?.rehabProgress??70)+"%";
  return "متاح للمشاركة";
}

/** Legacy careers retain baseline medical support. */
export function medicalStaffLevel(value?: number): number {
  return clamp(Number.isFinite(value) ? Math.round(value!) : 1, 1, 5);
}
export function medicalSupport(staff: StaffState) {
  const doctor = medicalStaffLevel(staff.doctorLevel);
  const physio = medicalStaffLevel(staff.physioLevel);
  const center = medicalStaffLevel(staff.medicalCenterLevel);
  return { doctor, physio, center, prevention: (center-1)*.003, recoveryBonus: (physio-1)*1.5+(center-1)*.5 };
}

/** Replace unavailable starters without overriding healthy manager selections. */
export function repairMedicalLineup(squad: SquadPlayer[]): SquadPlayer[] {
  const selected = new Set(squad.filter(p => p.isStarter && p.injuredRounds === 0).map(p => p.id));
  const unavailable = squad.filter(p => p.isStarter && p.injuredRounds > 0);
  for (const injured of unavailable) {
    const candidates = squad.filter(p => p.injuredRounds === 0 && !selected.has(p.id));
    const score = (p: SquadPlayer) => p.ca * .65 + matchReadiness(p) * .35;
    const same = candidates.filter(p => p.role === injured.role);
    const replacement = (same.length ? same : candidates).sort((a,b) => score(b)-score(a))[0];
    if (replacement && selected.size < 11) selected.add(replacement.id);
  }
  return squad.map(p => ({...p, isStarter: selected.has(p.id)}));
}
