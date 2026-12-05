import {disciplineForCompetition} from './disciplineEngine';
import {reviewMatchLineup,roleFit} from './preMatchLineup';
import {matchReadiness} from './medicalEngine';
import {ensureDevelopmentCenter} from './tacticsAndDevEngine';
import {domesticWorldId} from './unifiedDomesticCup';
import type {ManagerCareerState, Fixture} from '../types/career';
import {careerCompetitions,type CompetitionEntry} from './competitionRegistry';
import {unifiedCalendar,leagueCalendar,cupDate,currentCalendarDate} from './unifiedCalendarEngine';
import {worldEuropeanCalendar} from './worldEuropeanCalendar';
import {combinedWorldCalendar} from './combinedWorldCalendar';
import {championsCareer,type CareerEuropeanCup} from './championsCareerEngine';
import {competitionEntrants} from './competitionStatistics';
import {competitionFinanceReport} from './competitionFinance';
import {leagueRules} from './leagueRulesEngine';
import {worldLeaguePolicy} from './worldCareerEngine';
import {CUP_RULES} from './domesticCupRules';
import {SUPER_CUP_RULES} from './superCupEngine';
import {getLeagueById} from '../data/worldDatabase';

export type HubCompetition=Omit<CompetitionEntry,'kind'> & {kind:CompetitionEntry['kind']|'promotion'};
export type HubMatch=Fixture & {competitionId:string;date?:string;kickoffHour?:number;phase:string;leg?:number;winner?:string;penalties?:string;dateEstimated?:boolean};
export const HUB_VIEWS=['overview','standings','matches','statistics','finance','rules','history'] as const;
export type HubView=typeof HUB_VIEWS[number];
const involves=(f:Fixture,clubId:string)=>f.homeClubId===clubId||f.awayClubId===clubId;
const stageNames:Record<string,string>={playoff:'الملحق الأوروبي',round16:'دور 16',quarterfinal:'ربع النهائي',semifinal:'نصف النهائي',final:'النهائي'};
export function hubEuropeanStage(round:number,id:CareerEuropeanCup){const base=id==='conference'?6:8;return round<=base?'مرحلة الدوري':stageNames[['playoff','round16','quarterfinal','semifinal','final'][Math.min(4,Math.floor((round-base-1)/2))]];}
export function hubCompetitions(state:ManagerCareerState,calendar=unifiedCalendar(state,true)):HubCompetition[]{
 const list:HubCompetition[]=careerCompetitions(state).filter(c=>c.season===state.season);
 const playoff=calendar.filter(f=>f.competitionId==='promotion'&&involves(f,state.clubId));
 const saved=Object.entries(state.board.promotionScores??{}).filter(([id,f])=>id.startsWith(`promotion:${state.season}:`)&&(f.home===state.clubId||f.away===state.clubId));
 if(playoff.length||saved.length){const matches=new Set([...playoff.map(f=>f.id),...saved.map(([id])=>id)]),done=new Set([...playoff.filter(f=>f.played).map(f=>f.id),...saved.map(([id])=>id)]);list.push({id:'promotion',name:'ملحق الصعود',kind:'promotion',season:state.season,status:playoff.some(f=>!f.played)?'active':saved.some(([,f])=>{const home=f.home===state.clubId;return home?(f.homeGoals<f.awayGoals||(f.homeGoals===f.awayGoals&&!!f.penalties&&f.penalties[0]<f.penalties[1])):(f.awayGoals<f.homeGoals||(f.homeGoals===f.awayGoals&&!!f.penalties&&f.penalties[1]<f.penalties[0]));})?'eliminated':'completed',played:done.size,total:matches.size});}
 return list;
}
export function hubSelection(entries:readonly HubCompetition[],selected:string){return entries.find(c=>c.id===selected)??entries[0];}
export function hubMatches(state:ManagerCareerState,id:string,calendar=unifiedCalendar(state,true)):HubMatch[]{
 const agenda=new Map(calendar.filter(f=>f.competitionId===id).map(f=>[f.id,f]));const rows=new Map<string,HubMatch>();
 const add=(f:Fixture,phase:string,date?:string,extra:Partial<HubMatch>={})=>{const a=agenda.get(f.id);rows.set(f.id,{...f,competitionId:id,phase,...extra,date:a?.date??f.playedDate??date,kickoffHour:a?.kickoffHour??17,dateEstimated:f.played&&!f.playedDate&&!(a&&'playedDate' in a&&a.playedDate)});};
 if(id===state.leagueId){for(const f of leagueCalendar(state))add(f,`الجولة ${f.round}`,f.date);}
 const cupIndex=state.board.domesticCups?.findIndex(c=>c.id===id&&c.season===state.season)??-1;
 if(cupIndex>=0){const c=state.board.domesticCups![cupIndex],dates=new Map<string,string>();const global=state.worldCareer?.domesticCupOverrides?.[state.countryId]?new Map(combinedWorldCalendar(state).filter(f=>f.competitionId===id).map(f=>[f.id,f.date])):undefined;for(const t of c.ties){const label=t.stage===(c.stageCount??4)-1?'النهائي':t.stage===(c.stageCount??4)-2?'نصف النهائي':`الدور ${t.stage+1}`;const key=`${t.stage}:${t.leg??1}`;if(!dates.has(key))dates.set(key,cupDate(state,cupIndex,t.stage,t.leg));add({...t,round:t.stage+1},label,global?.get(domesticWorldId(c.season,t.id))??dates.get(key),{leg:t.leg,winner:t.winnerClubId??undefined,penalties:t.decidedByPenalties?t.penScoreAr:undefined});}}
 if(state.continentId==='europe'&&(id==='ucl'||id==='europa'||id==='conference')){
  const dates=new Map(combinedWorldCalendar(state).filter(f=>f.competitionId===id).map(f=>[f.id,f.date]));const c=championsCareer(state,id);const meta=new Map<string,Partial<HubMatch>>();
  for(const stage of c.knockout?.stages??[])for(const tie of stage.ties)tie.fixtures.forEach((_,j)=>meta.set(`${id}-${c.season}-${tie.id}-${j}`,{leg:tie.fixtures.length===2?j+1:undefined,winner:j===tie.fixtures.length-1?tie.winner:undefined,penalties:j===tie.fixtures.length-1&&tie.penalties?`${tie.penalties.home} – ${tie.penalties.away}`:undefined}));
  for(const f of worldEuropeanCalendar(state).filter(f=>f.competitionId===id))add(f,hubEuropeanStage(f.round,id),dates.get(f.id)??f.date,meta.get(f.id));
 }
 const sc=state.board.superCup;if(sc?.season===state.season&&id===`super-${sc.country}`)for(const f of [...(sc.history??[]),...sc.matches]){const final=sc.entrants.length===2||f.id.endsWith('-2-0');add({id:f.id,round:final?2:1,homeClubId:f.home,awayClubId:f.away,homeGoals:f.homeGoals??null,awayGoals:f.awayGoals??null,played:!!f.winner,playedDate:f.playedDate},final?'النهائي':'نصف النهائي',undefined,{winner:f.winner,penalties:f.penalties?.join(" – ")});}
 if(id==='promotion'){for(const f of agenda.values()){const saved=state.board.promotionScores?.[f.id];add({...f,playedDate:saved?.playedDate},f.round===2?'النهائي':'نصف النهائي',f.date,{penalties:saved?.penalties?.join(' – '),winner:f.played&&'winner' in f?f.winner:undefined});}for(const [key,f] of Object.entries(state.board.promotionScores??{})){if(!key.startsWith(`promotion:${state.season}:`)||rows.has(key)||!(f.home===state.clubId||f.away===state.clubId))continue;add({id:key,round:key.endsWith(':3')?2:1,homeClubId:f.home,awayClubId:f.away,homeGoals:f.homeGoals,awayGoals:f.awayGoals,played:true,playedDate:f.playedDate},key.endsWith(':3')?'النهائي':'نصف النهائي',undefined,{penalties:f.penalties?.join(' – ')});}}
 return [...rows.values()].sort((a,b)=>(a.date??'9999').localeCompare(b.date??'9999')||a.round-b.round||a.id.localeCompare(b.id));
}
export function hubMatchFilter(rows:readonly HubMatch[],clubId:string,scope:'all'|'club',status:'all'|'played'|'pending',query=''){
 return rows.filter(f=>(scope==='all'||involves(f,clubId))&&(status==='all'||(status==='played')===f.played)&&(!query||`${f.homeClubId} ${f.awayClubId} ${f.phase}`.toLowerCase().includes(query.toLowerCase())));
}
export function hubNextAction(state:ManagerCareerState,id:string,calendar=unifiedCalendar(state,true)){
 const event=calendar.find(f=>!f.played);if(!event||event.competitionId!==id)return {kind:'none' as const};
 const today=currentCalendarDate(state),hour=state.board.clock?.hour??8;
 return {kind:today>event.date||(today===event.date&&hour>=event.kickoffHour)?'ready' as const:'advance' as const,event};
}
export function hubSummary(state:ManagerCareerState,id:string,rows:readonly HubMatch[]){
 const mine=rows.filter(f=>involves(f,state.clubId)),played=mine.filter(f=>f.played&&f.homeGoals!==null&&f.awayGoals!==null);
 let wins=0,draws=0,losses=0,gf=0,ga=0;for(const f of played){const home=f.homeClubId===state.clubId,a=(home?f.homeGoals:f.awayGoals)!,b=(home?f.awayGoals:f.homeGoals)!;gf+=a;ga+=b;if(a>b)wins++;else if(a===b)draws++;else losses++;}
 const entrants=id==='promotion'?[...new Set(rows.flatMap(f=>[f.homeClubId,f.awayClubId]))]:competitionEntrants(state,id);
 const finance=competitionFinanceReport(state).entries.filter(e=>e.competitionId===id);return {entrants,wins,draws,losses,gf,ga,played:played.length,next:mine.find(f=>!f.played),last:played[played.length-1],finance,total:finance.reduce((n,e)=>n+e.amount,0)};
}
export function hubRules(state:ManagerCareerState,id:string):string[]{
 const p=worldLeaguePolicy(state.worldCareer,id);if(p)return [`الفوز ${p.rules.win} نقاط · التعادل ${p.rules.draw} · الخسارة ${p.rules.loss}`,`${p.rules.legs} مواجهات لكل خصم · ${p.expectedRounds??'غير محدد'} جولة عادية`,p.rulesStatus==='PARTIAL_SOURCE'?'معايير ترتيب موثقة جزئياً':'قواعد ترتيب مؤقتة للمحاكاة','الحسم النهائي والمراحل الإضافية والصعود والهبوط غير معتمدة بعد.'];
 if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE')return ['هذه المسابقة غير مفعلة في المسيرة الأوروبية الحالية.'];
 if(id===state.leagueId){const r=leagueRules(state.countryId),l=getLeagueById(id);return [`الفوز ${r.win} نقاط · التعادل ${r.draw} · الخسارة ${r.loss}`,`${r.legs} مواجهات لكل خصم`,r.tieBreak==='head-to-head'?'المواجهات المباشرة ضمن قواعد الترتيب':'فارق الأهداف ضمن قواعد الترتيب',`الصعود: ${l.promotionSpots} · الهبوط: ${l.relegationSpots} · التأهل القاري: ${l.continentalSpots} (مواقع النموذج)`,`جائزة البطل في النموذج: ${l.prizeMoneyChampion.toLocaleString()} €`];}
 const c=state.board.domesticCups?.find(c=>c.id===id&&c.season===state.season);if(c){const r=CUP_RULES[c.id];return ['خروج المغلوب',`${c.stageCount??4} أدوار`,r.earlyEntryLowerTiers?'دخول مبكر للدرجات الدنيا':'قرعة حسب النموذج',!c.legacySingleLeg&&r.twoLegSemiFinalTarget?'نصف النهائي ذهاب وإياب':'أدوار بنظام مباراة واحدة',`جائزة البطل في النموذج: ${c.prizeMoneyWinner.toLocaleString()} €`];}
 if(id==='ucl'||id==='europa'||id==='conference'){const c=championsCareer(state,id);return [`${c.entrants.length} نادياً · ${id==='conference'?6:8} مباريات لكل نادٍ في مرحلة الدوري`,'المراكز 1–8: دور 16 · 9–24: الملحق · 25–36: إقصاء','الأدوار الإقصائية ذهاب وإياب، النهائي مباراة واحدة',c.restrictedDraw?'القرعة اجتازت قيود المحرك':'قرعة بديلة غير مطابقة لجميع قيود UEFA'];}
 if(id.startsWith('super-')){const r=SUPER_CUP_RULES[id.slice(6)];return [`${r?.size??0} أندية · خروج المغلوب`,'التأهل حسب نتائج الموسم السابق في النموذج'];}
 if(id==='promotion')return ['ملحق الصعود وفق القواعد المطبقة على الدرجة','نتيجة المباراة تحدد التأهل؛ ركلات الترجيح منفصلة عن الأهداف'];return [];
}

/** RC20.0: only use known completed results with a reliable date; never forecast
 * form or invent results for competitions not covered by the saved career. */
export function knownClubForm(rows:readonly HubMatch[],clubId:string,throughDate:string,limit=5){
 const seen=new Set<string>();
 const matches=rows.filter(f=>involves(f,clubId)&&f.played&&!f.dateEstimated&&!!f.date&&f.date<=throughDate&&Number.isSafeInteger(f.homeGoals)&&Number.isSafeInteger(f.awayGoals)&&f.homeGoals!>=0&&f.awayGoals!>=0)
 .sort((a,b)=>b.date!.localeCompare(a.date!)||b.round-a.round||a.competitionId.localeCompare(b.competitionId)||a.id.localeCompare(b.id))
 .filter(f=>{const key=JSON.stringify([f.competitionId,f.id]);if(seen.has(key))return false;seen.add(key);return true;})
 .slice(0,Math.max(0,limit)).map(f=>{
  const home=f.homeClubId===clubId,gf=(home?f.homeGoals:f.awayGoals)!,ga=(home?f.awayGoals:f.homeGoals)!;
  return {id:f.id,competitionId:f.competitionId,date:f.date!,opponentId:home?f.awayClubId:f.homeClubId,home,gf,ga,outcome:gf>ga?'W' as const:gf<ga?'L' as const:'D' as const};
 });
 return {matches,wins:matches.filter(f=>f.outcome==='W').length,draws:matches.filter(f=>f.outcome==='D').length,losses:matches.filter(f=>f.outcome==='L').length,gf:matches.reduce((n,f)=>n+f.gf,0),ga:matches.reduce((n,f)=>n+f.ga,0)};
}
export function nextOpponentReport(state:ManagerCareerState){
 const calendar=unifiedCalendar(state,true);
 const next=calendar.find(f=>!f.played&&involves(f,state.clubId));
 if(!next)return null;
 const opponentId=next.homeClubId===state.clubId?next.awayClubId:next.homeClubId;
 const entries=hubCompetitions(state,calendar);
 const ids=[...new Set(entries.map(e=>e.id))];
 const rows=ids.flatMap(id=>hubMatches(state,id,calendar));
 const throughDate=currentCalendarDate(state);
 return {next,opponentId,throughDate,competitionIds:ids,own:knownClubForm(rows,state.clubId,throughDate),opponent:knownClubForm(rows,opponentId,throughDate),headToHead:knownClubForm(rows.filter(f=>involves(f,opponentId)),state.clubId,throughDate)};
}

/** RC20.1: descriptive score evidence, not a prediction of the opponent's
 * formation, pressing, or individual behaviour. Advice never mutates tactics. */
export function tacticalScoreProfile(form:ReturnType<typeof knownClubForm>){
 const n=form.matches.length;
 return {n,goalsPerMatch:n?form.gf/n:null,concededPerMatch:n?form.ga/n:null,
  cleanSheets:form.matches.filter(m=>m.ga===0).length,failedToScore:form.matches.filter(m=>m.gf===0).length,
  coverage:n<3?'insufficient' as const:'limited' as const};
}
export type TacticalAdvice={id:string;priority:'review'|'caution'|'info';reason:string;action:string};
export function tacticalIntelligence(own:ReturnType<typeof knownClubForm>,opponent:ReturnType<typeof knownClubForm>,selectedReadiness:readonly number[],pressing:ManagerCareerState['tactics']['pressing']){
 const ownProfile=tacticalScoreProfile(own),opponentProfile=tacticalScoreProfile(opponent);
 const advice:TacticalAdvice[]=[];
 const readiness=selectedReadiness.filter(n=>Number.isFinite(n)&&n>=0&&n<=100);
 const lowReadiness=readiness.filter(n=>n<65).length;
 if(readiness.length!==11)advice.push({id:'lineup',priority:'review',reason:'لا تتوفر جاهزية 11 لاعباً مختاراً.',action:'راجع التشكيلة اليدوية قبل تقييم شدة الضغط.'});
 if(lowReadiness>0)advice.push({id:'fitness',priority:pressing==='high'?'caution':'review',reason:lowReadiness+' من اللاعبين المختارين جاهزيتهم أقل من 65%.',action:pressing==='high'?'راجع الضغط العالي وفكّر في تخفيضه أو إراحة اللاعبين المتعبين.':'راجع خيارات الاستشفاء والتبديل قبل المباراة.'});
 if(opponentProfile.coverage==='insufficient')advice.push({id:'coverage',priority:'info',reason:'عينة الخصم أقل من 3 مباريات مؤكدة.',action:'لا تستنتج أسلوب لعب الخصم من عينة غير كافية.'});
 else{
  const n=opponentProfile.n;
  if(opponent.gf>=2*n)advice.push({id:'defence',priority:'caution',reason:'الخصم سجّل بمعدل هدفين أو أكثر في '+n+' مباريات معروفة.',action:'راجع توازن الدفاع وتغطية المساحات قبل اعتماد خطة هجومية.'});
  if(opponent.ga>=2*n)advice.push({id:'attack',priority:'review',reason:'الخصم استقبل بمعدل هدفين أو أكثر في '+n+' مباريات معروفة.',action:'فكّر في زيادة المبادرة الهجومية إذا سمحت جاهزية فريقك؛ لا تتوافر بيانات عن مواضع ضعفه.'});
  if(opponentProfile.cleanSheets>=Math.ceil(n*0.6))advice.push({id:'patience',priority:'review',reason:'حافظ الخصم على شباكه في '+opponentProfile.cleanSheets+' من '+n+' مباريات.',action:'راجع تنوع حلول صناعة الفرص والتحلي بالصبر دون افتراض طريقة دفاع محددة.'});
 }
 if(ownProfile.coverage==='limited'){
  const n=ownProfile.n;
  if(ownProfile.failedToScore>=Math.ceil(n*0.6))advice.push({id:'own-attack',priority:'review',reason:'لم يسجل فريقك في '+ownProfile.failedToScore+' من '+n+' مباريات معروفة.',action:'راجع اختيار المهاجمين وتوازن التعليمات الهجومية.'});
  if(own.ga>=2*n)advice.push({id:'own-defence',priority:'review',reason:'استقبل فريقك هدفين أو أكثر في المتوسط خلال '+n+' مباريات.',action:'راجع التغطية الدفاعية والجاهزية؛ النتائج وحدها لا تحدد سبب استقبال الأهداف.'});
 }
 if(!advice.length)advice.push({id:'neutral',priority:'info',reason:'لا توجد إشارة قوية وفق الحدود الحالية والعينة المحدودة.',action:'احتفظ بحرية اختيار الخطة وراجع ظروف المباراة.'});
 return {ownProfile,opponentProfile,selectedCount:readiness.length,lowReadiness,advice};
}

/** RC20.2: derived preparation state, not a second lineup/training store.
 * The existing kickoff gate remains authoritative; recommendations are optional. */
export function matchPreparation(state:ManagerCareerState,report=nextOpponentReport(state)){
 if(!report)return null;
 const review=reviewMatchLineup(state,report.next.competitionId);
 const discipline=disciplineForCompetition(state,report.next.competitionId);
 const selected=state.squad.filter(p=>review.ids.has(p.id)&&p.injuredRounds===0&&!discipline.suspendedIds.has(p.id));
 const low=selected.filter(p=>matchReadiness(p)<65).map(p=>({id:p.id,name:p.name,readiness:matchReadiness(p)}));
 const intensity=ensureDevelopmentCenter(state).weeklyIntensity;
 const intelligence=tacticalIntelligence(report.own,report.opponent,selected.map(matchReadiness),state.tactics.pressing);
 const today=currentCalendarDate(state);
 const days=Math.max(0,Math.round((Date.parse(report.next.date+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000));
 const replacements=review.advanced.slots.flatMap(s=>{
  const p=state.squad.find(x=>x.id===s.playerId),role=review.meta.slots[s.slotIndex]?.role;
  if(!p||!role||(matchReadiness(p)>=65&&!discipline.suspendedIds.has(p.id)))return [];
  const candidates=review.bench.filter(x=>x.injuredRounds===0&&!discipline.suspendedIds.has(x.id)&&roleFit(x,role)==='natural'&&matchReadiness(x)>=65)
   .sort((a,b)=>matchReadiness(b)-matchReadiness(a)||b.ca-a.ca||a.id.localeCompare(b.id)).slice(0,3)
   .map(x=>({id:x.id,name:x.name,readiness:matchReadiness(x)}));
  return [{slot:s.slotIndex,player:p.name,candidates}];
 });
 return {fixtureId:report.next.id,competitionId:report.next.competitionId,date:report.next.date,days,
  lineupValid:review.valid,filled:review.filled,blockers:review.blockers,warnings:review.warnings,
  selectedReady:selected.length,averageReadiness:selected.length?Math.round(selected.reduce((n,p)=>n+matchReadiness(p),0)/selected.length):null,
  low,intensity,trained:state.trainedThisRound,replacements,
  trainingAdvice:low.length?'recovery' as const:days<=1?'light' as const:'balanced' as const,
  opponentSample:report.opponent.matches.length,advice:intelligence.advice,discipline};
}
