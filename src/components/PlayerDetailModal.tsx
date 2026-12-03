import React, { useMemo, useState } from 'react';
import { SquadPlayer } from '../types/career';
import { computeMarketValueEstimate, computePlayerDetailedAttrs } from '../data/worldDatabase';
import { formatMoneyAr } from '../game/managerEngine';
import { PlayerAvatarGraphic } from './PlayerAvatarGraphic';

interface PlayerDetailModalProps {
  player: SquadPlayer;
  onClose: () => void;
  onTalk: (playerId: string, topic: 'praise' | 'promise' | 'discipline') => void;
}

const ROLE_AR: Record<SquadPlayer['role'], string> = {
  GK: 'حارس مرمى (GK)',
  DEF: 'مدافع (DEF)',
  MID: 'خط وسط (MID)',
  FWD: 'مهاجم (FWD)',
};

function AttrRow({ label, value }: { label: string; value: number }) {
  const tone =
    value >= 85 ? 'text-emerald-300' : value >= 75 ? 'text-white' : 'text-emerald-100/70';
  return (
    <div className="flex items-center justify-between gap-2 text-xs py-1 border-b border-white/6 last:border-b-0">
      <span className="text-emerald-100/75">{label}</span>
      <span className={`font-mono-tabular font-bold ${tone}`}>{value}</span>
    </div>
  );
}

export const PlayerDetailModal: React.FC<PlayerDetailModalProps> = ({
  player,
  onClose,
  onTalk,
}) => {
  const detailed = useMemo(() => computePlayerDetailedAttrs(player), [player]);
  const [simContractYears, setSimContractYears] = useState(player.contractYears);
  const relationship = player.relationship ?? 76;

  const estimatedValue = useMemo(
    () =>
      computeMarketValueEstimate(
        Math.max(1_000_000, player.marketValue),
        player.age,
        player.ca,
        player.pa,
        simContractYears
      ),
    [player.marketValue, player.age, player.ca, player.pa, simContractYears]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`ملف اللاعب ${player.name}`}
      className="pp-game-dialog fixed inset-0 z-50 flex items-center justify-center bg-[#060C09]/85 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-3xl rounded-xl bg-[#0F1B15] border border-white/12 p-5 sm:p-6 shadow-2xl my-auto">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3.5">
            <PlayerAvatarGraphic player={player} size={64} />
            <div>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                {player.name}
              </h2>
              <p className="text-xs text-emerald-100/65 mt-0.5">
                {ROLE_AR[player.role]} · {player.nationality} · {player.age} سنة ·{' '}
                {player.isLoan ? 'مُعار لموسم واحد' : `عقد ${player.contractYears} سنوات`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-left font-mono-tabular">
              <div className="text-[11px] text-emerald-100/60">المستوى / الإمكانات</div>
              <div className="text-lg font-extrabold text-white">
                {player.ca} <span className="text-emerald-400 text-sm">/ {player.pa}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="h-9 px-3.5 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-xs font-semibold text-white cursor-pointer"
            >
              إغلاق
            </button>
          </div>
        </div>

        {/* 3-Column Detailed Attributes: Technical / Physical / Mental */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-lg bg-[#0A130E] border border-white/8 p-3.5">
            <div className="text-xs font-bold text-emerald-400 mb-2">الخصائص الفنية</div>
            {detailed.technical.map((a) => (
              <AttrRow key={a.labelAr} label={a.labelAr} value={a.value} />
            ))}
          </div>

          <div className="rounded-lg bg-[#0A130E] border border-white/8 p-3.5">
            <div className="text-xs font-bold text-sky-300 mb-2">الخصائص البدنية</div>
            {detailed.physical.map((a) => (
              <AttrRow key={a.labelAr} label={a.labelAr} value={a.value} />
            ))}
          </div>

          <div className="rounded-lg bg-[#0A130E] border border-white/8 p-3.5">
            <div className="text-xs font-bold text-amber-300 mb-2">الخصائص الذهنية</div>
            {detailed.mental.map((a) => (
              <AttrRow key={a.labelAr} label={a.labelAr} value={a.value} />
            ))}
          </div>
        </div>

        {/* Relationship + 1-on-1 Talk + Market Value Calculator */}
        <div className="mt-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-7 rounded-lg bg-[#0A130E] border border-white/8 p-4 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-white">العلاقة مع المدرب والمحادثة الفردية</span>
              <span className="font-mono-tabular font-bold text-emerald-300">
                الثقة: {relationship}% · المعنويات: {player.morale}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-400"
                style={{ width: `${relationship}%` }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                onClick={() => onTalk(player.id, 'praise')}
                className="h-9 px-3 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/35 text-xs font-bold text-emerald-300 cursor-pointer whitespace-nowrap"
              >
                إشادة بالأداء
              </button>
              <button
                type="button"
                onClick={() => onTalk(player.id, 'promise')}
                className="h-9 px-3 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
              >
                وعد بدقائق لعب
              </button>
              <button
                type="button"
                onClick={() => onTalk(player.id, 'discipline')}
                className="h-9 px-3 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-xs font-semibold text-amber-200 cursor-pointer whitespace-nowrap"
              >
                توجيه صارم
              </button>
            </div>
          </div>

          <div className="md:col-span-5 rounded-lg bg-[#0A130E] border border-white/8 p-4 space-y-2.5">
            <div className="text-xs font-bold text-white">حاسبة القيمة السوقية التقديرية</div>
            <div className="flex items-center justify-between text-xs text-emerald-100/70">
              <span>الراتب الأسبوعي</span>
              <span className="font-mono-tabular font-bold text-white">
                {formatMoneyAr(player.salaryWeekly)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-emerald-100/70">
              <span>مدة العقد المتبقية ({simContractYears} سنوات)</span>
              <input
                type="range"
                min={1}
                max={5}
                value={simContractYears}
                onChange={(e) => setSimContractYears(Number(e.target.value))}
                aria-label="محاكاة مدة العقد بالسنوات"
                className="w-24 accent-emerald-400 cursor-pointer"
              />
            </div>
            <div className="pt-1 border-t border-white/8 flex items-center justify-between">
              <span className="text-xs text-emerald-100/65">التقييم السوقي</span>
              <span className="font-mono-tabular font-extrabold text-base text-amber-300">
                {formatMoneyAr(estimatedValue)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
