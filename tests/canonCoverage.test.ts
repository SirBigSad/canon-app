import { expect, test } from 'vitest';
import { BOOKS, keyOf } from '../src/data/books';
import { buildPlan, coverageProblems } from '../src/engines/planBuilder';
import { planFile } from '../src/engines/schemas';
import { json } from './load';

const plan = planFile.parse(json('plans/hybrid_chronological_365.json'));
const reading = plan.days.filter((d) => !d.isGraceDay && !d.isCapstoneDay);

test('the canon is 66 books, 929 + 260 = 1,189 chapters', () => {
  const n = (t: string) => BOOKS.filter((b) => b.testament === t).reduce((a, b) => a + b.words.length, 0);
  expect([BOOKS.length, n('OT'), n('NT')]).toEqual([66, 929, 260]);
});
test('every chapter is read exactly once, whole', () => {
  expect(coverageProblems(plan)).toEqual([]);
  expect(new Set(reading.flatMap((d) => [...d.primaryRefs, ...d.anchorRefs]).map(keyOf)).size).toBe(1189);
});
test('the coverage check notices a missing, doubled and unreal chapter', () => {
  const p = structuredClone(plan);
  const gone = p.days[0].primaryRefs.shift()!;
  expect(coverageProblems(p)).toEqual([`${keyOf(gone)} is never read`]);
  p.days[1].primaryRefs.unshift(gone, gone);
  expect(coverageProblems(p).join()).toContain('is on days 2 and 2');
  p.days[1].primaryRefs[0] = { ...gone, chapter: 51 };
  expect(coverageProblems(p).join()).toContain('GEN:51 is not a real chapter');
});
test('312 reading days, 52 Grace Days on every seventh day, and a capstone', () => {
  expect(reading.length).toBe(312);
  expect(plan.days.map((d) => d.dayNumber)).toEqual(Array.from({ length: 365 }, (_, i) => i + 1));
  for (const d of plan.days) expect(d.isGraceDay).toBe(d.dayNumber % 7 === 0 && d.dayNumber < 365);
  expect(plan.days[364].primaryRefs.map(keyOf)).toEqual(['GEN:1', 'JHN:1', 'REV:21', 'REV:22']);
});
test('no reading day is lopsided', () => {
  for (const d of reading) { expect(d.estimatedMinutes, `day ${d.dayNumber}`).toBeGreaterThanOrEqual(13); expect(d.estimatedMinutes, `day ${d.dayNumber}`).toBeLessThanOrEqual(22); }
});
test('books keep their order: a later chapter never comes before an earlier one, outside Jeremiah', () => {
  const at = new Map(reading.flatMap((d) => [...d.primaryRefs, ...d.anchorRefs].map((r) => [keyOf(r), d.dayNumber] as const)));
  for (const b of BOOKS) if (!['JER', 'PSA'].includes(b.id)) for (let c = 2; c <= b.words.length; c++) expect(at.get(`${b.id}:${c}`)!, `${b.id} ${c}`).toBeGreaterThanOrEqual(at.get(`${b.id}:${c - 1}`)!);
});
test('each week’s memory verse is in that week’s reading and is word for word the WEB', () => {
  for (let w = 1; w <= 52; w++) {
    const days = plan.days.filter((d) => d.weekNumber === w), m = days[0].memorizationTarget!;
    const [, name, c, v] = m.verseRef.match(/^(.*) (\d+):(\d+)$/)!;
    const id = name === 'Psalm' ? 'PSA' : BOOKS.find((b) => b.name === name)!.id;
    expect(days.flatMap((d) => [...d.primaryRefs, ...d.anchorRefs]).map(keyOf)).toContain(`${id}:${c}`);
    expect(m.activeText).toBe(json(`translations/web/${id}.json`).c[+c - 1][+v - 1].replace('¶', '').replace(/\s+/g, ' ').trim());
  }
});
test('the plan file is what the builder makes', () => {
  expect(buildPlan((id, c, v) => json(`translations/web/${id}.json`).c[c - 1][v - 1])).toEqual(json('plans/hybrid_chronological_365.json'));
});
