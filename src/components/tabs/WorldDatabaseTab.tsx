import { combinedWorldCalendar } from '../../game/combinedWorldCalendar';
import { currentCalendarDate } from "../../game/unifiedCalendarEngine";
import { worldLeagueTable, careerLeagueClubs, europeCareerGroups, worldLeaguePolicy, worldLeagueStageStatus, hasCanonicalEuropeMembership } from '../../game/worldCareerEngine';
import React, { useMemo, useState } from 'react';
import { ContinentId, ManagerCareerState } from '../../types/career';
import {
  DATA_SOURCES_CATALOG,
  HISTORICAL_ERAS,
  WORLD_CLUBS,
  WORLD_CONTINENTS,
  WORLD_COUNTRIES,
  WORLD_LEAGUES,
  getCountriesByContinent,
  getDomesticCupDefsByCountry,
  getLeaguesByCountry,
} from '../../data/worldDatabase';
import { formatMoneyAr, getEuropeEngineCatalogue } from '../../game/managerEngine';
import { ClubCrest } from '../ClubCrest';

interface WorldDatabaseTabProps {
  career: ManagerCareerState;
  onApplyQuickMod: (patch: { bonusBudget?: number; bonusReputation?: number }) => void;
}

export const WorldDatabaseTab: React.FC<WorldDatabaseTabProps> = ({
  career,
  onApplyQuickMod,
}) => {
  const [continentId, setContinentId] = useState<ContinentId>(career.continentId);
  const countries = useMemo(() => getCountriesByContinent(continentId), [continentId]);
  const [countryId, setCountryId] = useState<string>(
    countries.some((c) => c.id === career.countryId) ? career.countryId : countries[0].id
  );

  const effectiveCountryId = countries.some((c) => c.id === countryId)
    ? countryId
    : countries[0].id;
  const leagues = useMemo(() => getLeaguesByCountry(effectiveCountryId), [effectiveCountryId]);
  const [leagueId, setLeagueId] = useState<string>(leagues[0]?.id ?? career.leagueId);
  const effectiveLeagueId = leagues.some((l) => l.id === leagueId)
    ? leagueId
    : (leagues[0]?.id ?? career.leagueId);

  const selectedLeague = leagues.find((l) => l.id === effectiveLeagueId) ?? leagues[0];
  const clubs = useMemo(() => careerLeagueClubs(career.worldCareer, effectiveLeagueId), [effectiveLeagueId, career.worldCareer]);
  const [copiedJson, setCopiedJson] = useState(false);
  const europe = useMemo(() => getEuropeEngineCatalogue(), []);
  const [europeAssociationId,setEuropeAssociationId] = useState('fa-eng');
  const association = europe.associations.find(a=>a.id===europeAssociationId) ?? europe.associations[0];
  const associationClubs = europe.clubs.filter(c=>c.associationId===association.id);
  const associationCompetitions = europe.competitions.filter(c=>c.governingId===association.id);
  const currentMembershipByClub = new Map(europe.currentMemberships.map(m=>[m.clubId,m]));
  const europeanCompetitionById = new Map(europe.competitions.map(c=>[c.id,c]));
  const nationalTeam = europe.nationalTeams.find(t=>t.associationId===association.id);
  const groups = useMemo(()=>europeCareerGroups(),[]);
  const associationGroups=groups.filter(g=>g.associationId===association.id);
  const [selectedEuropeGroup,setSelectedEuropeGroup]=useState('');
  const activeEuropeGroup=associationGroups.find(g=>g.competitionId===selectedEuropeGroup)??associationGroups[0];
  const canonical=hasCanonicalEuropeMembership(career.worldCareer);
  const groupPolicy=activeEuropeGroup&&worldLeaguePolicy(career.worldCareer,activeEuropeGroup.competitionId);
  const liveEuropeTable=useMemo(()=>{
    if(!canonical||!career.worldCareer||!activeEuropeGroup)return [];
    if(activeEuropeGroup.competitionId===career.leagueId)return career.table.map(r=>({id:r.clubId,played:r.played,points:r.points,gf:r.goalsFor,ga:r.goalsAgainst}));
    return worldLeagueTable(career.worldCareer,activeEuropeGroup.competitionId,currentCalendarDate(career),career.board.clock?.hour??8,combinedWorldCalendar(career));
  },[canonical,career,activeEuropeGroup?.competitionId]);
  const stageStatus=useMemo(()=>canonical&&career.worldCareer&&activeEuropeGroup?worldLeagueStageStatus(career.worldCareer,activeEuropeGroup.competitionId,currentCalendarDate(career),career.board.clock?.hour??8,combinedWorldCalendar(career),activeEuropeGroup.competitionId===career.leagueId?career.fixtures:undefined):null,[canonical,career,activeEuropeGroup?.competitionId]);
  const referenceClubNames=useMemo(()=>new Map(europe.clubs.map(c=>[c.id,c.name])),[europe]);


  const handleExportSnapshot = () => {
    const payload = {
      schema: 'FCL-Master-Mod-v2',
      exportedAt: new Date().toISOString(),
      eraId: career.board.eraId ?? '2026',
      coach: `${career.coach.firstName} ${career.coach.lastName}`,
      clubId: career.clubId,
      leagueId: career.leagueId,
      squadCount: career.squad.length,
      transferBudget: career.board.transferBudget,
    };
    try {
      void navigator.clipboard?.writeText(JSON.stringify(payload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2500);
    } catch {
      setCopiedJson(true);
    }
  };

  return (
    <div className="space-y-6">
      {/* World Database Summary Header */}
      <section
        aria-label="إحصائيات موسوعة العالم الكروي"
        className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-xs font-bold text-emerald-400">FCL MASTER DATABASE &amp; MOD EDITOR</div>
            <h2 className="mt-0.5 font-display font-bold text-2xl text-[var(--fcl-text)]">
              موسوعة العالم الكروي ومحرّر البيانات
            </h2>
            <p className="text-xs text-[var(--fcl-muted)] mt-1">
              استكشف الاتحادات القارية، الدول، قوانين الدوريات والدرجات، الأندية والنجوم، ومصادر البيانات المرخصة.
            </p>
          </div>
          <div className="grid grid-cols-4 gap-3 text-center font-mono-tabular">
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2">
              <div className="text-lg font-extrabold text-emerald-400">{WORLD_CONTINENTS.length}</div>
              <div className="text-[11px] text-[var(--fcl-muted)]">اتحادات</div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2">
              <div className="text-lg font-extrabold text-[var(--fcl-text)]">{WORLD_COUNTRIES.length}</div>
              <div className="text-[11px] text-[var(--fcl-muted)]">دولة</div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2">
              <div className="text-lg font-extrabold text-sky-300">{WORLD_LEAGUES.length}</div>
              <div className="text-[11px] text-[var(--fcl-muted)]">دوري</div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2">
              <div className="text-lg font-extrabold text-amber-300">{WORLD_CLUBS.length}</div>
              <div className="text-[11px] text-[var(--fcl-muted)]">نادٍ</div>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="قاعدة بيانات UEFA" className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
        <h2 className="font-bold text-xl">UEFA — قاعدة البيانات الأوروبية</h2>
        <p className="text-sm text-[var(--fcl-muted)]">المصدر المرجعي المعتمد لمحرك المسيرة والبحث. العضويات الرسمية الحالية منفصلة عن عضويات المسيرة القديمة؛ قابلية اللعب تتطلب استكمال محاكاة المسابقات.</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
          <div className="rounded-lg border border-[var(--fcl-border)] p-2">الاتحادات: {europe.associations.length}</div>
          <div className="rounded-lg border border-[var(--fcl-border)] p-2">المنتخبات: {europe.nationalTeams.length}</div>
          <div className="rounded-lg border border-[var(--fcl-border)] p-2">الأندية المرجعية: {europe.clubs.length}</div>
          <div className="rounded-lg border border-[var(--fcl-border)] p-2">عضويات الموسم: {europe.currentMemberships.length}</div>
        </div>
        <label className="block text-sm font-bold" htmlFor="uefa-association-select">الاتحاد الوطني</label>
        <select id="uefa-association-select" className="w-full rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-2 text-[var(--fcl-text)]" value={association.id} onChange={e=>setEuropeAssociationId(e.target.value)}>
          {europe.associations.map(a=><option key={a.id} value={a.id}>{a.nameAr??a.territoryLabelEn} ({a.fifaCode})</option>)}
        </select>
        <div className="rounded-lg border border-[var(--fcl-border)] p-3 space-y-1">
          <h3 className="font-bold text-emerald-400">{association.officialName??association.nameAr??association.territoryLabelEn}</h3>
          {nationalTeam&&<p className="text-sm">منتخب {nationalTeam.nameAr??nationalTeam.name} · {nationalTeam.fifaCode} · قائمة اللاعبين غير محملة</p>}
          {association.id==='fa-rus'&&<p className="text-sm text-amber-300">العضوية الوطنية منفصلة عن أهلية المشاركة القارية؛ حالة التعليق في الجرد الأوروبي محفوظة.</p>}
        </div>
        <h3 className="font-bold">المسابقات المحلية ({associationCompetitions.length})</h3>
        {associationCompetitions.length===0&&<p className="text-sm text-[var(--fcl-muted)]">لا توجد مسابقة مسجلة في النطاق الحالي.</p>}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {associationCompetitions.map(c=><article key={c.id} className="rounded-lg border border-[var(--fcl-border)] p-2 text-sm">
            <div className="font-semibold">{c.nameAr??c.nameEn}</div>
            <div className="text-[var(--fcl-muted)]">{c.kind}{c.tier!==null?' · الدرجة '+c.tier:''} · {c.evidence}</div>
          </article>)}
        </div>
        <h3 className="font-bold">الدوريات والمجموعات — نتائج المسيرة</h3>
        {associationGroups.length===0?<p className="text-sm text-[var(--fcl-muted)]">لا توجد مجموعة دوري محلية في النطاق المرجعي.</p>:<>
          <select aria-label="المجموعة المحلية" value={activeEuropeGroup?.competitionId??''} onChange={e=>setSelectedEuropeGroup(e.target.value)} className="w-full rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-2 text-sm">
            {associationGroups.map(g=><option key={g.competitionId} value={g.competitionId}>{europeanCompetitionById.get(g.competitionId)?.nameEn??g.competitionId} · {g.edition} · {g.clubIds.length}</option>)}
          </select>
          {activeEuropeGroup&&<p className="text-xs text-[var(--fcl-muted)]">{activeEuropeGroup.playable?'متاحة للتدريب المباشر':'محاكاة نتائج الأندية دون قوائم لاعبين'} · الدرجة {activeEuropeGroup.tier} · {groupPolicy?groupPolicy.start+' — '+groupPolicy.end:''}</p>}
          {canonical?<div className="overflow-x-auto"><p className="text-xs text-amber-300">نتائج اللعبة لا نتائج حقيقية. {groupPolicy?.rules.legs===1?'مواجهة واحدة لكل زوج من الأندية':groupPolicy?.rules.legs===4?'أربع مواجهات لكل زوج من الأندية':groupPolicy?.rules.legs===3?'ثلاث مواجهات لكل زوج من الأندية':groupPolicy?.format==='REGULAR_DOUBLE_ROUND_ROBIN'?'عدد الجولات العادية مطابق للجرد المدقق':'نظام ذهاب وإياب للمحاكاة'}؛ {groupPolicy?.rulesStatus==='PARTIAL_SOURCE'?'معايير ترتيب موثقة جزئياً، والحسم النهائي غير معتمد':'ترتيب محاكاة'}؛ {groupPolicy?.calendarStatus==='SOURCED_WINDOW'?'حدود جولات موسمية موثقة، مواعيد مولدة':groupPolicy?.calendarStatus==='PARTIAL_WINDOW'?'حدود موسمية موثقة جزئياً، مواعيد مولدة':'تقويم مولد'}. {groupPolicy?.pending&&' توجد قواعد نهائية قيد التدقيق.'}</p>
            {stageStatus&&<div className="text-xs border border-[var(--fcl-border)] p-2 rounded space-y-1">
              <p>{stageStatus.status==='MEMBERSHIP_CONFLICT'?'تعارض عدد الأندية مع اللائحة الرسمية؛ النتائج غير معتمدة للحسم النهائي':stageStatus.complete?'انتهت المرحلة العادية — الحسم النهائي معلق':'المرحلة العادية'}</p>
              {stageStatus.phase.sharedStageGroups&&<p>المرحلة التالية مشتركة بين المجموعات: {stageStatus.phase.sharedStageGroups.join(' / ')}؛ الأعداد أدناه تخص المرحلة المشتركة.</p>}
              {stageStatus.phase.split&&<p>مرحلة التتويج: {stageStatus.phase.split.championshipTeams} نادٍ / {stageStatus.phase.split.championshipRounds} جولة؛ {stageStatus.phase.lowerStageLabel==='CHALLENGE'?'مجموعة التحدي':'البقاء والهبوط'}: {stageStatus.phase.split.relegationGroups} مجموعة من {stageStatus.phase.split.relegationTeamsPerGroup} / {stageStatus.phase.split.relegationRounds} جولات. التنفيذ النهائي معلق.</p>}
              {stageStatus.phase.middleGroup&&<p>مجموعة وسطى: المراكز {stageStatus.phase.middleGroup.ranks.join('–')} / {stageStatus.phase.middleGroup.rounds} جولات، التنفيذ معلق.</p>}
              {stageStatus.phase.mixedNextStage&&<p>تتأهل المراكز {stageStatus.phase.mixedNextStage.topRanks.join('–')} لمرحلة التتويج؛ المراكز {stageStatus.phase.mixedNextStage.lowerRanks.join('–')} تنضم إلى {stageStatus.phase.mixedNextStage.externalTeams} أندية من الدرجة الثانية. التنفيذ معلق.</p>}
              {stageStatus.phase.carryover==='MUTUAL_HALF_FLOOR'&&<p>تُنصف نقاط المواجهات بين الأندية المتأهلة فقط مع التقريب للأسفل؛ التنفيذ معلق.</p>}
              {stageStatus.phase.historicalExclusion&&<p>نادي مستبعد رسمياً؛ محفوظ في التاريخ ولا يدخل جدول المباريات الحالي.</p>}
              {stageStatus.phase.carryover==='FULL'&&<p>تُنقل جميع نقاط المرحلة العادية دون تنصيف.</p>}
              {stageStatus.phase.carryover==='HALF_ROUNDING_PENDING'&&<p>تنصيف نقاط المرحلة العادية مقرر؛ قاعدة التقريب والحسم النهائي قيد التدقيق.</p>}
              {stageStatus.phase.reserveRelegation==='PROHIBITED'&&<p>الفرق الرديفة محمية من الهبوط بنهاية هذا الموسم وفق اللائحة؛ التنفيذ معلق.</p>}
              {stageStatus.phase.nextEditionClubs&&<p>عدد الأندية المقرر للموسم التالي: {stageStatus.phase.nextEditionClubs}؛ لم تتغير العضويات الحالية.</p>}
              {stageStatus.phase.placementPlayoffRanks&&<p>ملحق تحديد المراكز: {stageStatus.phase.placementPlayoffRanks.join('–')}، بنظام مباراتي ذهاب وإياب لكل دور؛ التنفيذ معلق.</p>}
              {stageStatus.phase.postRegularRounds&&<p>مرحلة لاحقة موثقة: {stageStatus.phase.postRegularRounds} جولات، التنفيذ معلق.</p>}
              {stageStatus.phase.externalPlayoffRank!==undefined&&<p>الرتبة المرتبطة بالملحق بين الدرجات: {stageStatus.phase.externalPlayoffRank}؛ التنفيذ معلق.</p>}
              {stageStatus.phase.reserveTopTier==='PARENT_IN_TARGET'&&<p>يمنع صعود الرديف عندما يكون النادي الأم في الدرجة المستهدفة؛ الترخيص والحسم معلقان.</p>}
              {stageStatus.phase.playoffRanks&&<p>نطاق الملحق الموثق: {stageStatus.phase.playoffRanks.join('–')} (الأهلية والحسم معلقان).</p>}
              {stageStatus.phase.periodMatches&&<p>فترات الموسم: {stageStatus.phase.periodMatches.join(' / ')} مباريات؛ نتائج الفترات غير معتمدة.</p>}
              {stageStatus.phase.directRelegation!==undefined&&<p>عدد الهابطين المباشرين في اللائحة: {stageStatus.phase.directRelegation}</p>}
              {stageStatus.phase.reserveTopTier==='PROHIBITED'&&<p>الفرق B غير مؤهلة للصعود للدرجة الأولى.</p>}
              {stageStatus.phase.formatSource&&<a href={stageStatus.phase.formatSource} target="_blank" rel="noreferrer" className="underline">مصدر نظام المسابقة</a>}
            </div>}
            <table className="w-full text-xs text-right"><thead><tr><th>م</th><th>النادي</th><th>لعب</th><th>فارق</th><th>نقاط</th></tr></thead><tbody>
              {liveEuropeTable.map((r,i)=><tr key={r.id} className="border-t border-[var(--fcl-border)]"><td>{i+1}</td><td>{referenceClubNames.get(r.id)??r.id}</td><td>{r.played}</td><td>{r.gf-r.ga}</td><td>{r.points}</td></tr>)}
            </tbody></table>
          </div>:<p className="text-xs text-[var(--fcl-muted)]">المسيرة القديمة لا تعرض نتائج النظام الموسمي الجديد.</p>}
        </>}
        <h3 className="font-bold">الأندية ({associationClubs.length})</h3>
        <div className="max-h-96 overflow-auto rounded-lg border border-[var(--fcl-border)] divide-y divide-[var(--fcl-border)]">
          {associationClubs.map(c=>{
            const m=currentMembershipByClub.get(c.id),l=m&&europeanCompetitionById.get(m.competitionId);
            return <div key={c.id} className="p-2 text-sm"><div className="font-semibold">{c.name}{c.teamKind==='RESERVE'?' · رديف':c.teamKind==='FEDERATION_DEVELOPMENT'?' · تطوير':''}</div>
              <div className="text-xs text-[var(--fcl-muted)]">{l?(l.nameAr??l.nameEn)+' · '+m!.edition:'لا توجد عضوية موسمية مؤكدة'}</div></div>;
          })}
        </div>
        <h3 className="font-bold">المسابقات القارية للأندية</h3>
        {europe.continentalInventory.competitions.map(c=><div key={c.competitionId} className="rounded-lg border border-[var(--fcl-border)] p-2 text-sm">
          <strong>{europeanCompetitionById.get(c.competitionId)?.nameEn??c.competitionId}</strong>
          <div className="text-[var(--fcl-muted)]">مرحلة الدوري: {c.groups.find(g=>g.stage==='LEAGUE_PHASE')?.participantKeys.length??0} · جميع المشاركات المسجلة: {c.groups.reduce((n,g)=>n+g.participantKeys.length,0)}</div>
        </div>)}
        {europe.competitions.filter(c=>c.governingId==='UEFA'&&c.kind==='super-cup').map(c=><p key={c.id} className="text-sm">{c.nameAr??c.nameEn}</p>)}
        <h3 className="font-bold">مسابقات المنتخبات الوطنية</h3>
        {europe.nationalTeamCompetitions.map(c=><p key={c.id} className="text-sm">{c.nameAr??c.nameEn} · {c.category}</p>)}
        <p className="text-xs text-[var(--fcl-muted)]">لا تُستنتج قائمة المشاركين أو مواعيد المباريات أو نتائج المنتخبات من عضوية الاتحاد وحدها.</p>
      </section>

      {/* Interactive Hierarchical Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section
          aria-label="مستكشف القارات والدول والدوريات"
          className="lg:col-span-8 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4"
        >
          {/* 1. Continents */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {WORLD_CONTINENTS.map((cont) => (
              <button
                key={cont.id}
                type="button"
                onClick={() => {
                  setContinentId(cont.id);
                  const nextCountries = getCountriesByContinent(cont.id);
                  if (nextCountries[0]) {
                    setCountryId(nextCountries[0].id);
                    const nextLeagues = getLeaguesByCountry(nextCountries[0].id);
                    if (nextLeagues[0]) setLeagueId(nextLeagues[0].id);
                  }
                }}
                className={`rounded-lg p-2.5 text-right border transition-colors cursor-pointer ${
                  continentId === cont.id
                    ? 'bg-emerald-500/18 border-emerald-400/50 text-[var(--fcl-text)]'
                    : 'bg-[#0A130E] border-white/8 text-emerald-100/75 hover:border-white/20'
                }`}
              >
                <div className="text-xs font-bold">{cont.order}. {cont.nameAr}</div>
                <div className="text-[11px] text-emerald-300 font-mono-tabular">{cont.confederation}</div>
              </button>
            ))}
          </div>

          {/* 2. Countries */}
          <div className="flex flex-wrap gap-2">
            {countries.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setCountryId(c.id);
                  const ls = getLeaguesByCountry(c.id);
                  if (ls[0]) setLeagueId(ls[0].id);
                }}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  effectiveCountryId === c.id
                    ? 'bg-emerald-500 text-[#05120B] border-emerald-400 font-bold'
                    : 'bg-[#0A130E] text-emerald-100/80 border-white/10 hover:border-white/25'
                }`}
              >
                {c.nameAr} ({c.code}) · {c.languageAr}
              </button>
            ))}
          </div>

          {/* 3. Leagues & Rules */}
          <div className="flex flex-wrap gap-2">
            {leagues.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => setLeagueId(l.id)}
                className={`h-9 px-3.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                  effectiveLeagueId === l.id
                    ? 'bg-sky-400/20 text-sky-200 border-sky-400/50'
                    : 'bg-[#0A130E] text-emerald-100/75 border-white/8'
                }`}
              >
                {l.nameAr} · {l.tierLabelAr}
                {l.transfermarktCode ? ` (${l.transfermarktCode})` : ''}
              </button>
            ))}
          </div>

          {getDomesticCupDefsByCountry(effectiveCountryId).length > 0 && (
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[#F59E0B]/30 p-3.5 space-y-2">
              <div className="text-xs font-bold text-[#F59E0B]">
                {'الكؤوس المحلية المتاحة في المحاكاة'}
              </div>
              <div className={`grid grid-cols-1 ${getDomesticCupDefsByCountry(effectiveCountryId).length > 1 ? 'sm:grid-cols-2' : ''} gap-2.5 text-xs`}>
                {getDomesticCupDefsByCountry(effectiveCountryId).map((cup) => (
                  <div
                    key={cup.id}
                    className="rounded-md bg-[var(--fcl-card)] border border-[var(--fcl-border)] px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--fcl-text)]">{cup.nameAr}</span>
                      <span className="font-mono-tabular text-[11px] font-bold text-[#F59E0B]">
                        {cup.code}
                      </span>
                    </div>
                    <div className="text-[11px] text-[var(--fcl-muted)] mt-0.5">{cup.venueAr}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedLeague && (
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100/75">
              <span>
                السمعة: <strong className="text-[var(--fcl-text)] font-mono-tabular">{selectedLeague.reputation}/100</strong> ·
                جائزة البطل: <strong className="text-emerald-300 font-mono-tabular">{formatMoneyAr(selectedLeague.prizeMoneyChampion)}</strong>
              </span>
              <span>
                التقنية: <strong className="text-[var(--fcl-text)]">VAR مفعل</strong> ·
                مقاعد الصعود/القاري: <strong className="text-sky-300 font-mono-tabular">{selectedLeague.promotionSpots || selectedLeague.continentalSpots}</strong> ·
                الهبوط: <strong className="text-rose-300 font-mono-tabular">{selectedLeague.relegationSpots}</strong>
              </span>
            </div>
          )}

          {career.worldCareer && <p className="text-xs text-[var(--fcl-muted)]">الموسم {career.worldCareer.season} · {clubs.length} نادياً · العضوية الحالية للدوريات المدعومة</p>}
          {career.worldCareer && effectiveLeagueId !== career.leagueId && (()=>{
            const date=currentCalendarDate(career);
            const rows=worldLeagueTable(career.worldCareer,effectiveLeagueId,date,career.board.clock?.hour??8,combinedWorldCalendar(career));
            if(!rows.length)return null;
            return <div className="overflow-x-auto rounded-lg border border-[var(--fcl-border)] p-3">
              <h3 className="font-bold text-sm mb-2">ترتيب الدوري حتى {date}</h3>
              <table className="w-full text-xs text-center"><thead><tr><th>#</th><th>النادي</th><th>لعب</th><th>ف</th><th>ت</th><th>خ</th><th>+/-</th><th>نقاط</th></tr></thead><tbody>{rows.map((r,i)=><tr key={r.id} className="border-t border-[var(--fcl-border)]"><td>{i+1}</td><td className="text-start py-2">{clubs.find(c=>c.id===r.id)?.name??r.id}</td><td>{r.played}</td><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{r.gf-r.ga}</td><td>{r.points}</td></tr>)}</tbody></table>
            </div>;
          })()}
          {/* 4. Clubs List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {clubs.map((cl) => (
              <div
                key={cl.id}
                className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5 flex items-start gap-3"
              >
                <ClubCrest club={cl} size={38} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-[var(--fcl-text)] truncate">{cl.name}</div>
                    <span className="font-mono-tabular text-xs font-bold text-emerald-300 shrink-0">
                      قوة {cl.strength}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--fcl-muted)] mt-0.5 truncate">
                    {cl.city} · ملعب {cl.stadium} · ميزانية {formatMoneyAr(cl.transferBudget)}
                  </div>
                  {cl.starPlayers.length > 0 && (
                    <div className="text-[11px] text-amber-200/85 mt-1 truncate">
                      النجوم: {cl.starPlayers.slice(0, 3).map((s) => s.name).join(' · ')}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right: Data Sources Pipeline, Historical Eras & Mod Editor */}
        <div className="lg:col-span-4 space-y-6">
          <section
            aria-label="محرر التعديلات والباتشات"
            className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3"
          >
            <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              محرر البيانات والباتشات (FCL Editor)
            </h3>
            <p className="text-xs text-[var(--fcl-muted)]">
              صدّر لقطة بيانات مسيرتك بصيغة JSON أو اختبر سيناريوهات المالك المستثمر وتطوير السمعة.
            </p>
            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleExportSnapshot}
                className="w-full h-9 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-xs cursor-pointer"
              >
                {copiedJson ? 'تم نسخ ملف المسيرة JSON إلى الحافظة!' : 'تصدير بيانات المسيرة (JSON Mod)'}
              </button>
              <button
                type="button"
                onClick={() => onApplyQuickMod({ bonusBudget: 25_000_000 })}
                className="w-full h-9 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-[var(--fcl-text)] font-semibold text-xs cursor-pointer"
              >
                سيناريو مستثمر جديد (+25 م€ لميزانية النادي)
              </button>
              <button
                type="button"
                onClick={() => onApplyQuickMod({ bonusReputation: 8 })}
                className="w-full h-9 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-[var(--fcl-text)] font-semibold text-xs cursor-pointer"
              >
                ترقية سمعة المدرب (+8 سمعة للاختبار)
              </button>
            </div>
          </section>

          <section
            aria-label="الحقب التاريخية"
            className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
          >
            <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">الحقب التاريخية المدعومة</h3>
            <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
              الحقبة الحالية للمسيرة: <strong className="text-emerald-300">{career.board.eraId ?? '2026'}</strong>
            </p>
            <ul className="mt-3 space-y-2">
              {HISTORICAL_ERAS.map((era) => (
                <li
                  key={era.id}
                  className={`rounded-lg px-3 py-2 text-xs border ${
                    (career.board.eraId ?? '2026') === era.id
                      ? 'bg-emerald-500/12 border-emerald-400/35 text-[var(--fcl-text)]'
                      : 'bg-[#0A130E] border-white/8 text-emerald-100/75'
                  }`}
                >
                  <div className="font-bold">{era.titleAr}</div>
                  <div className="text-[11px] text-[var(--fcl-muted)] mt-0.5">{era.subtitleAr}</div>
                </li>
              ))}
            </ul>
          </section>

          <section
            aria-label="مصادر البيانات وجودتها"
            className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
          >
            <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">مصادر البيانات وتصنيف الجودة</h3>
            <ul className="mt-3 divide-y divide-white/8 text-xs">
              {DATA_SOURCES_CATALOG.map((src) => (
                <li key={src.name} className="py-2.5 flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-[var(--fcl-text)]">{src.name}</div>
                    <div className="text-[11px] text-[var(--fcl-muted)]">{src.typeAr}</div>
                  </div>
                  <span
                    className={`font-mono-tabular text-[10px] font-bold shrink-0 ${
                      src.quality === 'VERIFIED'
                        ? 'text-emerald-300'
                        : src.quality === 'ESTIMATED'
                          ? 'text-amber-300'
                          : 'text-sky-300'
                    }`}
                  >
                    {src.quality}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
