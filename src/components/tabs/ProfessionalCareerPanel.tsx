import React from 'react';
import type { ManagerCareerState } from '../../types/career';
import { professionalCareer, isUnemployed } from '../../game/professionalCareer';
import { getWorldClubById } from '../../data/worldDatabase';
export function ProfessionalCareerPanel({career,onRenew,onResign}:{career:ManagerCareerState;onRenew:()=>void;onResign:()=>void}) {
 const p=professionalCareer(career);
 return <section className="rounded-xl border border-[var(--fcl-border)] p-4 space-y-3" dir="rtl">
 <h2 className="font-bold text-lg">المسيرة المهنية والعقد</h2>
 <p>النادي: {isUnemployed(career)?"بدون نادٍ":getWorldClubById(p.contract.clubId).name} · بداية العقد: الموسم {p.contract.startSeason} · نهاية العقد: الموسم {p.contract.endSeason}</p>
 <p>الراتب الأسبوعي: {(isUnemployed(career)?0:p.contract.salaryWeekly).toLocaleString()} · ثقة الإدارة: {career.board.confidence}% · السمعة: {career.coach.reputation}</p>
 <button type="button" disabled={isUnemployed(career) || career.board.confidence<65 || p.contract.endSeason>career.season+1} onClick={onRenew} className="rounded-lg bg-emerald-700 text-white px-4 py-2 disabled:opacity-40">طلب تمديد العقد لموسم</button>
 {p.contract.endSeason<=career.season && <p className="text-amber-500">هذا هو الموسم الأخير للعقد.</p>}
 {!isUnemployed(career) && <button type="button" onClick={()=>{if(window.confirm("هل تؤكد الاستقالة؟")) onResign();}}>استقالة</button>}
 <h3 className="font-bold">السجل المهني منذ التحديث</h3>
 {p.history.length===0?<p>لا توجد فترات مكتملة بعد.</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr><th>النادي</th><th>الموسم</th><th>مباريات</th><th>فوز</th><th>تعادل</th><th>خسارة</th></tr></thead><tbody>{p.history.map((h,i)=><tr key={i}><td>{getWorldClubById(h.clubId).name}</td><td>{h.season}</td><td>{h.matches}</td><td>{h.wins}</td><td>{h.draws}</td><td>{h.losses}</td></tr>)}</tbody></table></div>}
 <h3 className="font-bold">الإنجازات المسجلة: {p.achievements.length}</h3>
 <p>آخر تغير للسمعة: {p.reputation.at(-1)?.value ?? career.coach.reputation}</p>
 </section>;
}
