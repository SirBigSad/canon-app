import { expect, test } from 'vitest';
import type { SM2Quality } from '../src/types/canon';
import { dueCards, newCard, review } from '../src/engines/sm2';
import { addDays, daysBetween } from '../src/engines/dates';

const card = (id = 'a', day = '2027-01-01') => newCard({ id, category: 'LEXICON', frontPrompt: 'q', backAnswer: 'a', linkedRef: 'Genesis 1' }, day);
test('intervals go 1, 6, then times the ease', () => {
  let c = review(card(), 4, '2027-01-01');
  expect([c.intervalDays, c.dueDate]).toEqual([1, '2027-01-02']);
  c = review(c, 4, c.dueDate);
  expect([c.intervalDays, c.dueDate]).toEqual([6, '2027-01-08']);
  c = review(c, 4, c.dueDate);
  expect(c.intervalDays).toBe(15);
});
test('a miss starts the card again', () => {
  for (const q of [0, 1, 2] as SM2Quality[]) expect(review({ ...card(), repetitions: 5, intervalDays: 90 }, q, '2027-03-01')).toMatchObject({ repetitions: 0, intervalDays: 1, dueDate: '2027-03-02' });
});
test('ease never falls below 1.3, and due dates always move forward', () => {
  let c = card(), day = '2027-01-01';
  for (let i = 0; i < 400; i++) {
    c = review(c, ((i * 7) % 6) as SM2Quality, day);
    expect(c.easeFactor).toBeGreaterThanOrEqual(1.3);
    expect(c.dueDate).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(c.dueDate > day).toBe(true);
    day = c.dueDate;
  }
  for (let i = 0; i < 20; i++) c = review(c, 0, day);
  expect(c.easeFactor).toBe(1.3);
});
test('leap years and month ends', () => {
  expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  expect(addDays('2027-12-31', 1)).toBe('2028-01-01');
  expect(daysBetween('2028-02-01', '2028-03-01')).toBe(29);
  expect(() => addDays('nope', 1)).toThrow();
});
test('the daily cap holds back new cards only, and mature cards wait for a Grace Day', () => {
  const fresh = Array.from({ length: 15 }, (_, i) => card(`n${String(i).padStart(2, '0')}`));
  const old = { ...card('old'), lastReviewedAt: '2026-12-01', repetitions: 3, intervalDays: 20 }, mature = { ...old, id: 'mature', intervalDays: 200 };
  const all = [...fresh, mature, old];
  expect(dueCards(all, '2027-01-01', { newCap: 10 }).map((c) => c.id)).toEqual(['old', ...fresh.slice(0, 10).map((c) => c.id)]);
  expect(dueCards(all, '2027-01-01', { newCap: 10, newSeenToday: 10, graceDay: true }).map((c) => c.id)).toEqual(['mature', 'old']);
});
