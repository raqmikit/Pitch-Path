import { filterInbox } from '../../game/inboxFilters';
import React, { useMemo, useState } from 'react';
import { InboxMessage, ManagerCareerState } from '../../types/career';
import { getWorldClubById } from '../../data/worldDatabase';
import { generateInboxForRound } from '../../game/managerEngine';
import { Mail, CheckCircle2, AlertTriangle, ClipboardCheck, Newspaper, Lock } from 'lucide-react';

interface InboxTabProps {
  career: ManagerCareerState;
  onResolveMessage: (messageId: string, accept: boolean) => void;
}

type CategoryFilter = 'all' | InboxMessage['category'];

const CATEGORY_FILTERS: Array<{ id: CategoryFilter; labelAr: string }> = [
  { id: 'all', labelAr: 'الكل' },
  { id: 'urgent', labelAr: 'مستعجلة' },
  { id: 'decision', labelAr: 'تتطلب قراراً' },
  { id: 'info', labelAr: 'إعلامية' },
  { id: 'private', labelAr: 'خاصة' },
];

const CATEGORY_META: Record<
  InboxMessage['category'],
  { labelAr: string; accentClass: string; borderClass: string }
> = {
  urgent: {
    labelAr: 'مستعجلة',
    accentClass: 'text-[#EF4444]',
    borderClass: 'border-r-[#EF4444]',
  },
  decision: {
    labelAr: 'تتطلب قراراً',
    accentClass: 'text-[#F59E0B]',
    borderClass: 'border-r-[#F59E0B]',
  },
  info: {
    labelAr: 'إعلامية',
    accentClass: 'text-[#38BDF8]',
    borderClass: 'border-r-[#38BDF8]',
  },
  private: {
    labelAr: 'خاصة',
    accentClass: 'text-[#10B981]',
    borderClass: 'border-r-[#10B981]',
  },
};

const ACTION_LABELS: Record<NonNullable<InboxMessage['actionType']>, { acceptAr: string; declineAr: string }> = {
  medical_rest: { acceptAr: 'اعتماد الاستشفاء الطبي (+14% لياقة)', declineAr: 'إبقاء البرنامج العادي' },
  board_meeting: { acceptAr: 'تأكيد التمسك بالمشروع (+3% ثقة)', declineAr: 'تأجيل الرد للإدارة' },
  scout_shortlist: { acceptAr: 'اعتماد تقارير الكشافة (+1 تفاوض)', declineAr: 'إغلاق التقرير' },
  press_accept: { acceptAr: 'قبول الحوار التلفزيوني (+4% إعلام)', declineAr: 'الاعتذار عن الظهور' },
};

function CategoryIcon({ category }: { category: InboxMessage['category'] }) {
  if (category === 'urgent') return <AlertTriangle className="w-4 h-4 text-[#EF4444] shrink-0" />;
  if (category === 'decision') return <ClipboardCheck className="w-4 h-4 text-[#F59E0B] shrink-0" />;
  if (category === 'info') return <Newspaper className="w-4 h-4 text-[#38BDF8] shrink-0" />;
  return <Lock className="w-4 h-4 text-[#10B981] shrink-0" />;
}

export const InboxTab: React.FC<InboxTabProps> = ({ career, onResolveMessage }) => {
  const club = getWorldClubById(career.clubId);
  const messages = useMemo(() => {
    if (career.board.inbox && career.board.inbox.length > 0) {
      return career.board.inbox;
    }
    return generateInboxForRound(career.currentRound, club.name, career.squad, club.name);
  }, [career.board.inbox, career.currentRound, club.name, career.squad]);

  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(() => messages[0]?.id ?? '');

  const filtered = useMemo(() => {
    return filterInbox(messages, filter, query, unreadOnly);
  }, [messages, filter, query, unreadOnly]);

  const activeMessage = useMemo(() => {
    return filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;
  }, [filtered, selectedId]);

  const unreadCount = messages.filter((m) => !m.read).length;

  return (
    <div className="space-y-5">
      {/* Header & Category Filter Strip */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                البريد والرسائل الرسمية
              </h2>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                الجولة {career.currentRound} · {unreadCount} رسائل غير مقروءة من أصل {messages.length}
              </p>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="تصنيف البريد"
            className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)]"
          >
            {CATEGORY_FILTERS.map((cat) => {
              const active = filter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(cat.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#10B981] text-[#05120B]'
                      : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
                  }`}
                >
                  {cat.labelAr}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="flex-1 min-w-0 text-xs text-[var(--fcl-muted)]">
            البحث في الرسائل
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="الموضوع أو المرسل أو المحتوى" className="block w-full mt-1 p-3 rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] text-[var(--fcl-text)]" />
          </label>
          <label className="flex items-center gap-2 min-h-11 text-sm"><input type="checkbox" checked={unreadOnly} onChange={(e) => setUnreadOnly(e.target.checked)} /> غير المقروءة فقط</label>
          <span role="status" className="text-xs text-[var(--fcl-muted)]">{filtered.length} نتيجة</span>
        </div>
      </section>

      {/* Split View: Messages List + Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Message List */}
        <section
          aria-label="قائمة الرسائل"
          className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] overflow-hidden divide-y divide-[var(--fcl-border)]"
        >
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-sm text-[var(--fcl-muted)]">
              لا توجد رسائل مطابقة للبحث والتصفية الحالية.
            </div>
          ) : (
            filtered.map((msg) => {
              const meta = CATEGORY_META[msg.category];
              const isSelected = activeMessage?.id === msg.id;
              return (
                <button
                  key={msg.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedId(msg.id)}
                  className={`w-full text-right p-4 transition-colors border-r-3 cursor-pointer ${meta.borderClass} ${
                    isSelected
                      ? 'bg-[var(--fcl-elevated)]/65'
                      : 'hover:bg-[var(--fcl-surface)]/80'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CategoryIcon category={msg.category} />
                      <span className="text-xs font-bold text-[var(--fcl-text)] truncate">
                        {msg.senderAr}
                      </span>
                      {!msg.read && (
                        <span
                          aria-label="غير مقروءة"
                          className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
                        />
                      )}
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[var(--fcl-muted)] shrink-0">
                      {msg.time}
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[var(--fcl-text)] line-clamp-1">
                    {msg.subjectAr}
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px]">
                    <span className={meta.accentClass}>
                      {meta.labelAr} · {msg.roleAr}
                    </span>
                    {msg.resolved && (
                      <span className="text-[#10B981] font-semibold">تم الحسم</span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </section>

        {/* Active Message Reader & Decision Panel */}
        <section
          aria-label="محتوى الرسالة"
          className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-6 flex flex-col justify-between min-h-[340px]"
        >
          {activeMessage ? (
            <>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--fcl-border)]">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold">
                      <CategoryIcon category={activeMessage.category} />
                      <span className={CATEGORY_META[activeMessage.category].accentClass}>
                        {CATEGORY_META[activeMessage.category].labelAr}
                      </span>
                      <span className="text-[var(--fcl-muted)]">· {activeMessage.roleAr}</span>
                    </div>
                    <h3 className="mt-2 font-display font-bold text-xl text-[var(--fcl-text)]">
                      {activeMessage.subjectAr}
                    </h3>
                    <div className="mt-1 text-xs text-[var(--fcl-muted)]">
                      المرسل: <strong className="text-[var(--fcl-text)]">{activeMessage.senderAr}</strong> ·
                      الساعة <span className="font-mono-tabular">{activeMessage.time}</span>
                      {activeMessage.expiresHours && !activeMessage.resolved && (
                        <> · مهلة الرد {activeMessage.expiresHours} ساعة</>
                      )}
                    </div>
                  </div>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[var(--fcl-text)]/90">
                  {activeMessage.bodyAr}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[var(--fcl-border)]">
                {activeMessage.resolved ? (
                  <div className="flex items-center gap-2 text-xs font-bold text-[#10B981]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>تمت معالجة هذه الرسالة وأرشفتها في سجل الجولة {career.currentRound}.</span>
                  </div>
                ) : activeMessage.actionType ? (
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onResolveMessage(activeMessage.id, true)}
                      className="h-10 px-5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {ACTION_LABELS[activeMessage.actionType].acceptAr}
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveMessage(activeMessage.id, false)}
                      className="h-10 px-4 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[var(--fcl-text)] font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {ACTION_LABELS[activeMessage.actionType].declineAr}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onResolveMessage(activeMessage.id, true)}
                    className="h-10 px-5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[var(--fcl-text)] font-bold text-xs transition-colors whitespace-nowrap cursor-pointer"
                  >
                    تحديد كمقروءة وأرشفة
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="m-auto text-sm text-[var(--fcl-muted)]">
              لا توجد رسالة مطابقة للتصفية الحالية.
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
