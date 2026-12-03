import React, { useEffect, useMemo, useState } from 'react';
import { ManagerCareerState, PlayerRole, TransferDealType } from '../../types/career';
import { GamePlayerCard } from '../GamePlayerCard';
import { formatMoneyAr } from '../../game/managerEngine';

interface TransfersTabProps {
  career: ManagerCareerState;
  initialSearch?: string;
  onBuyTarget: (targetId: string, dealType: TransferDealType) => void;
}

type MarketFilter = 'ALL' | 'FREE' | PlayerRole;

const ROLE_FILTERS: Array<{ id: MarketFilter; label: string }> = [
  { id: 'ALL', label: 'الكل' },
  { id: 'FREE', label: 'لاعبون أحرار (مجاني)' },
  { id: 'FWD', label: 'هجوم' },
  { id: 'MID', label: 'وسط' },
  { id: 'DEF', label: 'دفاع' },
  { id: 'GK', label: 'حراسة' },
];

const ROLE_LABELS: Record<PlayerRole, string> = {
  GK: 'حارس مرمى',
  DEF: 'مدافع',
  MID: 'خط وسط',
  FWD: 'مهاجم',
};

export const TransfersTab: React.FC<TransfersTabProps> = ({
  career,
  initialSearch = '',
  onBuyTarget,
}) => {
  const [roleFilter, setRoleFilter] = useState<MarketFilter>('ALL');
  const [affordableOnly, setAffordableOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [maxAge, setMaxAge] = useState<number>(40);

  useEffect(() => {
    if (initialSearch) setSearchQuery(initialSearch);
  }, [initialSearch]);

  const hideExact = Boolean(career.board.experienceSettings?.hideExactAttributes);
  const discountRate = Math.max(0, Math.min(0.12, (career.coach.attributes.negotiation - 40) * 0.002));

  const targets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return career.transferMarket.filter((t) => {
      if (roleFilter === 'FREE') {
        if (t.askingPrice > 0) return false;
      } else if (roleFilter !== 'ALL' && t.role !== roleFilter) {
        return false;
      }
      if (t.age > maxAge) return false;
      if (
        q &&
        !t.name.toLowerCase().includes(q) &&
        !t.fromClubName.toLowerCase().includes(q) &&
        !t.nationality.toLowerCase().includes(q)
      ) {
        return false;
      }
      const negotiated =
        t.askingPrice <= 0
          ? 0
          : Math.round((t.askingPrice * (1 - discountRate)) / 100_000) * 100_000;
      const loanFee =
        t.askingPrice <= 0
          ? 0
          : Math.max(100_000, Math.round((negotiated * 0.18) / 50_000) * 50_000);
      if (affordableOnly && loanFee > career.board.transferBudget) return false;
      return true;
    });
  }, [
    career.transferMarket,
    career.board.transferBudget,
    roleFilter,
    affordableOnly,
    discountRate,
    searchQuery,
    maxAge,
  ]);

  return (
    <div className="space-y-6">
      {/* Budget Header */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <div className="text-xs text-[var(--fcl-muted)]">ميزانية الانتقالات المتاحة</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-3xl text-[#F59E0B]">
            {formatMoneyAr(career.board.transferBudget)}
          </div>
          <div className="mt-1 text-xs text-[var(--fcl-muted)]">
            يدعم الشراء النهائي · الإعارة (18%) · اللاعبين الأحرار
          </div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <div className="text-xs text-[var(--fcl-muted)]">مهارة التفاوض للمدرب</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-3xl text-[#10B981]">
            {career.coach.attributes.negotiation}/100
          </div>
          <div className="mt-1 text-xs text-[var(--fcl-muted)]">
            خصم تفاوضي تلقائي: {Math.round(discountRate * 100)}%
          </div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <div className="text-xs text-[var(--fcl-muted)]">شبكة الكشافة العالمية</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-3xl text-[var(--fcl-text)]">
            المستوى {career.staff.scoutLevel}/5
          </div>
          <div className="mt-1 text-xs text-[var(--fcl-muted)]">
            {career.transferMarket.length} نجماً وموهبة وحراً تحت المراقبة
          </div>
        </div>
      </section>

      {/* Filter & Live Search Bar */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)]">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  roleFilter === f.id
                    ? 'bg-[#10B981] text-[#05120B]'
                    : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setAffordableOnly((prev) => !prev)}
            className={`h-9 px-4 rounded-lg border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              affordableOnly
                ? 'bg-[#10B981]/16 border-[#10B981] text-[#10B981]'
                : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)] text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
            }`}
          >
            {affordableOnly ? 'عرض الجميع' : 'المتاح ضمن الميزانية فقط'}
          </button>
        </div>

        {/* Live Search + Max Age Filter */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 mb-5">
          <div className="sm:col-span-8">
            <input
              type="search"
              aria-label="بحث في سوق الانتقالات بالاسم أو النادي"
              placeholder="ابحث باسم اللاعب، النادي، أو الجنسية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 px-3.5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)] placeholder:text-[var(--fcl-muted)]"
            />
          </div>
          <div className="sm:col-span-4">
            <select
              aria-label="تصفية حسب الحد الأقصى للعمر"
              value={maxAge}
              onChange={(e) => setMaxAge(Number(e.target.value))}
              className="w-full h-9 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs font-semibold text-[var(--fcl-text)]"
            >
              <option value={40}>كل الأعمار (حتى 40 سنة)</option>
              <option value={21}>مواهب شابة (≤ 21 سنة)</option>
              <option value={25}>تحت 25 سنة (≤ 25)</option>
              <option value={29}>أقل من 30 سنة (≤ 29)</option>
            </select>
          </div>
        </div>

        {/* Market Cards */}
        {targets.length === 0 ? (
          <p className="py-8 text-center text-sm text-[var(--fcl-muted)]">
            لا يوجد لاعبون مطابقون للفلاتر الحالية. يمكنك تعديل البحث أو استكشاف اللاعبين الأحرار.
          </p>
        ) : (
          <div className="pp-market-grid grid grid-cols-1 md:grid-cols-2 gap-4">
            {targets.map((t) => {
              const isFree = t.askingPrice <= 0;
              const finalPrice = isFree
                ? 0
                : Math.round((t.askingPrice * (1 - discountRate)) / 100_000) * 100_000;
              const loanPrice = isFree
                ? 0
                : Math.max(100_000, Math.round((finalPrice * 0.18) / 50_000) * 50_000);
              const canAffordBuy = career.board.transferBudget >= finalPrice;
              const canAffordLoan = career.board.transferBudget >= loanPrice;
              const caDisplay = hideExact
                ? `${Math.max(45, t.ca - 2)}-${Math.min(99, t.ca + 2)}`
                : `${t.ca}`;
              const paDisplay = hideExact
                ? `${Math.max(50, t.pa - 3)}-${Math.min(99, t.pa + 2)}`
                : `${t.pa}`;

              return (
                <div
                  key={t.id}
                  className="pp-market-card rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <GamePlayerCard player={{...t,shirtNumber:0}} rating={caDisplay}/>
                    <div className="min-w-0 flex-1">
                      <div className="font-display font-bold text-lg text-[var(--fcl-text)]">
                        {t.name}
                      </div>
                      <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                        {ROLE_LABELS[t.role]} · {t.age} سنة · {t.nationality} · {t.fromClubName}
                      </div>
                    </div>
                    <div className="text-left font-mono-tabular shrink-0">
                      <div className="text-base font-extrabold text-[#10B981]">
                        {caDisplay}
                        <span className="text-xs text-[var(--fcl-muted)]"> / {paDisplay}</span>
                      </div>
                      <div className="text-[11px] text-[var(--fcl-muted)]">
                        {hideExact ? 'تقدير الكشافة' : 'CA / PA'}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--fcl-border)]">
                    <div className="text-xs">
                      <span className="text-[var(--fcl-muted)] block">
                        {isFree ? 'حالة الانتقال' : 'السعر بعد التفاوض'}
                      </span>
                      <span
                        className={`font-mono-tabular font-bold text-sm ${
                          isFree ? 'text-[#10B981]' : 'text-[#F59E0B]'
                        }`}
                      >
                        {isFree ? 'انتقال مجاني (0 €)' : formatMoneyAr(finalPrice)}
                      </span>
                      <span className="text-[var(--fcl-muted)] mr-2">
                        · راتب {formatMoneyAr(t.wageDemandWeekly)}/أسبوع
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!isFree && (
                        <button
                          type="button"
                          disabled={!canAffordLoan}
                          onClick={() => onBuyTarget(t.id, 'loan')}
                          className="h-9 px-3 rounded-lg bg-[var(--fcl-elevated)] hover:bg-[#10B981]/20 disabled:opacity-40 border border-[#10B981]/35 text-[var(--fcl-text)] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                        >
                          إعارة ({formatMoneyAr(loanPrice)})
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={!canAffordBuy}
                        onClick={() => onBuyTarget(t.id, 'permanent')}
                        className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-40 text-[#05120B] font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                      >
                        {isFree ? 'توقيع مجاني' : canAffordBuy ? 'شراء نهائي' : 'ميزانية غير كافية'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
