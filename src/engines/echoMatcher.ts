import type { CrossYearEcho, JournalEntry, ThemeTag } from '../types/canon';
import { daysBetween } from './dates';

/** A journal entry that also remembers which plan day it was written on. */
export type DatedEntry = JournalEntry & { dayNumber?: number };

/** Earlier notes that share a theme with today: most shared themes first, then newest. */
export function findEchoes(entries: DatedEntry[], today: { dayNumber: number; date: string; themes: ThemeTag[] }, limit = 3): CrossYearEcho[] {
  const want = new Set(today.themes);
  return entries
    .filter((e) => {
      const date = e.createdAt.slice(0, 10);
      if (e.isEncrypted || date >= today.date) return false;
      // the same plan day only counts once a new year of reading has come round
      return e.dayNumber !== today.dayNumber || daysBetween(date, today.date) >= 180;
    })
    .map((e) => ({ e, shared: e.themes.filter((t, i) => want.has(t) && e.themes.indexOf(t) === i) }))
    .filter((x) => x.shared.length)
    .sort((a, b) => b.shared.length - a.shared.length || (a.e.createdAt > b.e.createdAt ? -1 : a.e.createdAt < b.e.createdAt ? 1 : a.e.id < b.e.id ? -1 : 1))
    .slice(0, limit)
    .map(({ e, shared }) => {
      const text = e.markdownBody.replace(/\s+/g, ' ').trim();
      return {
        sourceEntryId: e.id, sourceDate: e.createdAt.slice(0, 10), sourceType: e.type, matchedTheme: shared[0],
        snippet: text.length > 140 ? `${text.slice(0, 139).trimEnd()}…` : text, sourceRef: e.linkedRefs[0] ?? '',
      };
    });
}
