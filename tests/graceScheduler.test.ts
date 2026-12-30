import { expect, test } from 'vitest';
import { rebalancePlan, type Slot } from '../src/engines/graceScheduler';
import { planFile } from '../src/engines/schemas';
import { json } from './load';

const { days } = planFile.parse(json('plans/hybrid_chronological_365.json'));
const reading = days.filter((d) => !d.isGraceDay && !d.isCapstoneDay).map((d) => d.dayNumber);
const upTo = (n: number) => reading.filter((d) => d < n);
const ok = (s: Slot[], today: number, done: number[]) => {
  expect(s.map((x) => x.calendarDay)).toEqual(s.map((_, i) => today + i));
  const left = s.filter((x) => x.kind !== 'CAPSTONE').flatMap((x) => (x.planDay ? [x.planDay] : []));
  expect(left).toEqual(reading.filter((d) => !done.includes(d))); // everything left, once, in order
  expect(s[s.length - 1]).toMatchObject({ kind: 'CAPSTONE', planDay: 365 });
};
test('on time, the schedule is the plan', () => {
  const s = rebalancePlan(days, [], 1);
  ok(s, 1, []);
  expect(s.length).toBe(365);
  for (const x of s) expect(x.planDay).toBe(days[x.calendarDay - 1].isGraceDay ? null : x.calendarDay);
});
test('missing 1 to 6 days uses up the next Grace Days and still ends on day 365', () => {
  for (const start of [1, 5, 30, 200]) for (let n = 1; n <= 6; n++) {
    const done = upTo(start), today = start + n, s = rebalancePlan(days, done, today);
    ok(s, today, done);
    const missed = reading.filter((d) => d >= start && d < today).length;
    expect(s.filter((x) => x.kind === 'ABSORBED').length).toBe(missed);
    expect(s[s.length - 1].calendarDay).toBe(365);
    const back = s.filter((x) => x.kind === 'ABSORBED').at(-1);
    if (back) for (const x of s.filter((x) => x.calendarDay > back.calendarDay && x.kind === 'READING')) expect(x.planDay).toBe(x.calendarDay);
  }
});
test('running it twice gives the same schedule', () => {
  const done = [1, 2, 5, 9];
  expect(rebalancePlan(days, done, 20)).toEqual(rebalancePlan(days, new Set(done), 20));
});
test('a long gap moves the end date and never doubles a day', () => {
  const s = rebalancePlan(days, [], 100);
  ok(s, 100, []);
  expect(s[s.length - 1].calendarDay).toBeGreaterThan(365);
});
test('finishing today’s reading leaves today finished, even when behind', () => {
  const done = [1, 2, 3], s = rebalancePlan(days, done, 6, 3);
  expect(s[0]).toEqual({ calendarDay: 6, kind: 'READING', planDay: 3 });
  expect(s[1]).toEqual({ calendarDay: 7, kind: 'ABSORBED', planDay: 4 });
});
test('reading ahead earns rest', () => {
  expect(rebalancePlan(days, [1, 2, 3], 2)[0]).toEqual({ calendarDay: 2, kind: 'REST', planDay: null });
});
