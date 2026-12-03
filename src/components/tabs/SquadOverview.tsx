import React, { useMemo, useState } from 'react';
import type { ManagerCareerState, PlayerRole } from '../../types/career';
import { matchReadiness, rehabilitationStatus } from '../../game/medicalEngine';
import { expiringContract, needsRotation, selectSquadPlayers, squadOverview, type SquadStatus, type SquadOrder } from '../../game/squadOverview';

const roles:Record<PlayerRole,string>={GK:'حارس',DEF:'دفاع',MID:'وسط',FWD:'هجوم'};
const statuses:[SquadStatus,string][]=[['all','الجميع'],['starter','الأساسيون'],['bench','الاحتياط'],['injured','المصابون'],['recovery','العائدون من الإصابة'],['rotation','جاهزية منخفضة'],['contract','عقود تنتهي قريباً']];
const orders:[SquadOrder,string][]=[['readiness','الجاهزية'],['morale','المعنويات'],['apps','المشاركات'],['goals','الأهداف'],['contract','أقرب انتهاء عقد'],['name','الاسم']];
const field='w-full min-w-0 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2 text-sm text-[var(--fcl-text)]';
export function SquadOverview({career,onOpenPlayer}:{career:ManagerCareerState;onOpenPlayer:(id:string)=>void}){
  const [query,setQuery]=useState('');
  const [role,setRole]=useState<PlayerRole|'all'>('all');
  const [status,setStatus]=useState<SquadStatus>('all');
  const [order,setOrder]=useState<SquadOrder>('readiness');
  const summary=useMemo(()=>squadOverview(career.squad),[career.squad]);
  const players=useMemo(()=>selectSquadPlayers(career.squad,query,role,status,order),[career.squad,query,role,status,order]);
  return <section aria-label="نظرة عامة على الفريق" dir="rtl" className="min-w-0 space-y-4 rounded-xl border border-[var(--fcl-border)] bg-[var(--fcl-card)] p-3 sm:p-5">
    <header><h2 className="text-lg font-extrabold">مركز إدارة الفريق</h2><p className="mt-1 text-xs text-[var(--fcl-muted)]">حالة اللاعبين الحالية · مؤشرات من بيانات المسيرة، وليست توقعات لنتائج المباريات.</p></header>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
      {[
        {label:'عدد اللاعبين',value:summary.total,filter:'all' as const},
        {label:'الأساسيون',value:summary.starters,filter:'starter' as const},
        {label:'المصابون',value:summary.injured,filter:'injured' as const},
        {label:'جاهزية أقل من 65%',value:summary.rotation,filter:'rotation' as const},
        {label:'عقود خلال سنة',value:summary.contracts,filter:'contract' as const},
      ].map(item=><button type="button" key={item.filter} aria-pressed={status===item.filter} onClick={()=>{setStatus(item.filter);setRole('all');setQuery('');}} className="min-w-0 rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-3 text-right hover:border-emerald-400"><span className="block text-xs text-[var(--fcl-muted)]">{item.label}</span><strong className="block mt-1 text-xl tabular-nums">{item.value}</strong></button>)}
      {[['متوسط الجاهزية',summary.readiness],['متوسط المعنويات',summary.morale]].map(([label,value])=><div key={label} className="min-w-0 rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-3"><span className="block text-xs text-[var(--fcl-muted)]">{label}</span><strong className="block mt-1 text-xl tabular-nums">{value}%</strong></div>)}
    </div>
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <label className="text-xs min-w-0">البحث عن لاعب<input className={field} value={query} onChange={e=>setQuery(e.target.value)} placeholder="الاسم، الجنسية أو الرقم"/></label>
      <label className="text-xs min-w-0">المركز<select className={field} value={role} onChange={e=>setRole(e.target.value as PlayerRole|'all')}><option value="all">كل المراكز</option>{Object.entries(roles).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <label className="text-xs min-w-0">حالة اللاعب<select className={field} value={status} onChange={e=>setStatus(e.target.value as SquadStatus)}>{statuses.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
      <label className="text-xs min-w-0">ترتيب حسب<select className={field} value={order} onChange={e=>setOrder(e.target.value as SquadOrder)}>{orders.map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs"><span role="status">اللاعبون المعروضون: {players.length} / {summary.total}</span><button type="button" className="text-emerald-400 underline" onClick={()=>{setQuery('');setRole('all');setStatus('all');setOrder('readiness');}}>إعادة ضبط الفلاتر</button></div>
    <div className="grid grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-3">
      {players.map(p=><article key={p.id} data-testid="squad-overview-player" className="min-w-0 space-y-2 rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-3">
        <div className="flex items-start gap-2"><span className="shrink-0 rounded-md bg-emerald-500/15 text-emerald-400 px-2 py-1 font-bold">#{p.shirtNumber}</span><div className="flex-1 min-w-0"><button type="button" onClick={()=>onOpenPlayer(p.id)} className="text-right font-bold break-words hover:text-emerald-400">{p.name}</button><p className="text-xs text-[var(--fcl-muted)] break-words">{roles[p.role]} · {p.age} سنة · {p.nationality}</p></div><span className="text-xs shrink-0">{p.isStarter?'أساسي':'احتياطي'}</span></div>
        <div className="grid grid-cols-2 gap-2 text-xs">{[['الجاهزية',matchReadiness(p)],['المعنويات',p.morale],['اللياقة',p.stamina],['المستوى الحالي',p.form]].map(([label,value])=><div key={label}><div className="flex justify-between gap-1"><span>{label}</span><span className="tabular-nums">{value}%</span></div><div className="h-1.5 mt-1 rounded-full bg-slate-700 overflow-hidden"><div className="h-full bg-emerald-400" style={{width:Math.max(0,Math.min(100,Number(value)))+'%'}}/></div></div>)}</div>
        <div className="grid grid-cols-3 gap-1 text-xs text-center"><span>مباريات <strong className="block">{p.seasonApps}</strong></span><span>أهداف <strong className="block">{p.seasonGoals}</strong></span><span>تمريرات <strong className="block">{p.seasonAssists}</strong></span></div>
        <p className="text-xs break-words">{p.isLoan?'لاعب معار':'العقد: '+p.contractYears+' سنة'}{expiringContract(p)?' · قرب انتهاء العقد':''}</p>
        <p className={'text-xs break-words '+(p.injuredRounds>0||needsRotation(p)?'text-amber-400':'text-[var(--fcl-muted)]')}>{rehabilitationStatus(p)}{needsRotation(p)?' · يُستحسن تقييم الراحة':''}</p>
      </article>)}
    </div>
    {!players.length&&<p className="text-center text-sm py-8 text-[var(--fcl-muted)]">لا يوجد لاعب يطابق الفلاتر الحالية.</p>}
  </section>;
}
