import type { DailyPlanEntry } from '../types/canon';

export type SlotKind = 'READING' | 'GRACE' | 'ABSORBED' | 'REST' | 'CAPSTONE';
export interface Slot {
  /** Day since the start, 1-based. Can run past 365 if a lot was missed. */
  calendarDay: number;
  kind: SlotKind;
  /** The plan day whose reading belongs here, if any. */
  planDay: number | null;
}
type Day = Pick<DailyPlanEntry, 'dayNumber' | 'isGraceDay' | 'isCapstoneDay'>;

/**
 * Lays the readings still to do over the days still to come.
 * - Nothing is ever doubled up: one reading a day.
 * - A missed reading moves the rest along until the next Grace Day takes up the slack.
 * - If there aren't enough Grace Days left, the plan simply ends later. No debt is counted anywhere.
 * Pure: it reads the finished days and today, so running it again gives the same schedule.
 */
export function rebalancePlan(days: Day[], completed: Iterable<number>, today: number, finishedToday: number | null = null): Slot[] {
  const done = new Set(completed);
  const queue = days.filter((d) => !d.isGraceDay && !d.isCapstoneDay && !done.has(d.dayNumber)).map((d) => d.dayNumber);
  const byDay = new Map(days.map((d) => [d.dayNumber, d]));
  const capstone = days.find((d) => d.isCapstoneDay);
  const out: Slot[] = [];
  let i = 0;
  let day = Math.max(1, Math.floor(today));
  if (finishedToday != null) {
    const cap = finishedToday === capstone?.dayNumber;
    out.push({ calendarDay: day, kind: cap ? 'CAPSTONE' : byDay.get(day)?.isGraceDay ? 'ABSORBED' : 'READING', planDay: finishedToday });
    day += 1;
  }
  const last = capstone?.dayNumber ?? days.length;
  while (i < queue.length || day < last) {
    const grace = !!byDay.get(day)?.isGraceDay;
    // a reading never comes before its own day, so reading ahead earns rest
    if (i < queue.length && queue[i] <= day) {
      out.push({ calendarDay: day, kind: grace ? 'ABSORBED' : 'READING', planDay: queue[i++] });
    } else out.push({ calendarDay: day, kind: grace ? 'GRACE' : 'REST', planDay: null });
    day += 1;
  }
  if (capstone && !done.has(capstone.dayNumber)) out.push({ calendarDay: day, kind: 'CAPSTONE', planDay: capstone.dayNumber });
  return out;
}
