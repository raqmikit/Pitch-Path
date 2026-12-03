import type { InboxMessage } from '../types/career';
export function filterInbox<T extends Pick<InboxMessage, 'category' | 'read' | 'subjectAr' | 'senderAr' | 'bodyAr'>>(messages: readonly T[], category: 'all' | InboxMessage['category'], query: string, unreadOnly: boolean): T[] {
  const q = query.trim().toLocaleLowerCase();
  return messages.filter(m => (category === 'all' || m.category === category) && (!unreadOnly || !m.read) && (!q || [m.subjectAr, m.senderAr, m.bodyAr].some(value => value.toLocaleLowerCase().includes(q))));
}
