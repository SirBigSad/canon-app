import type { SM2Card, SM2Quality } from '../types/canon';
import { addDays } from './dates';

export const EASE_FLOOR = 1.3;
export const MATURE_DAYS = 180;
export const RATING = { Again: 1, Hard: 3, Good: 4, Easy: 5 } as const;

export function newCard(c: Pick<SM2Card, 'id' | 'category' | 'frontPrompt' | 'backAnswer' | 'linkedRef'> & { hint?: string }, today: string): SM2Card {
  return { ...c, repetitions: 0, intervalDays: 0, easeFactor: 2.5, dueDate: today, suspended: false };
}

/** SuperMemo-2. A pure function: the same card, rating and day always give the same answer. */
export function review(card: SM2Card, quality: SM2Quality, today: string): SM2Card {
  let { repetitions, intervalDays } = card;
  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    // the ease from before this review sets the interval, as in the design doc
    intervalDays = repetitions === 0 ? 1 : repetitions === 1 ? 6 : Math.max(1, Math.round(intervalDays * card.easeFactor));
    repetitions += 1;
  }
  const miss = 5 - quality;
  const easeFactor = Math.max(EASE_FLOOR, card.easeFactor + 0.1 - miss * (0.08 + miss * 0.02));
  return { ...card, repetitions, intervalDays, easeFactor, dueDate: addDays(today, intervalDays), lastReviewedAt: today };
}

export const isMature = (c: SM2Card) => c.intervalDays >= MATURE_DAYS;

/** Cards to show now: everything due, then new ones up to the daily cap. Mature cards wait for a Grace Day. */
export function dueCards(cards: SM2Card[], today: string, opts: { newCap: number; newSeenToday?: number; graceDay?: boolean }): SM2Card[] {
  const live = cards.filter((c) => !c.suspended && c.dueDate <= today && (opts.graceDay || !isMature(c)));
  const order = (a: SM2Card, b: SM2Card) => (a.dueDate < b.dueDate ? -1 : a.dueDate > b.dueDate ? 1 : a.id < b.id ? -1 : 1);
  const old = live.filter((c) => c.lastReviewedAt).sort(order);
  const fresh = live.filter((c) => !c.lastReviewedAt).sort(order);
  return [...old, ...fresh.slice(0, Math.max(0, opts.newCap - (opts.newSeenToday ?? 0)))];
}
