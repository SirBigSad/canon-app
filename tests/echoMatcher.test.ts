import { expect, test } from 'vitest';
import type { ThemeTag } from '../src/types/canon';
import { findEchoes, type DatedEntry } from '../src/engines/echoMatcher';
const e = (id: string, date: string, themes: ThemeTag[], dayNumber = 1, more: Partial<DatedEntry> = {}): DatedEntry =>
  ({ id, createdAt: `${date}T08:00:00Z`, updatedAt: '', type: 'TEACH_BACK', title: '', markdownBody: `note ${id}`, linkedRefs: ['Genesis 1'], themes, tags: [], isEncrypted: false, dayNumber, ...more });
const today = { dayNumber: 40, date: '2027-02-09', themes: ['covenant', 'temple'] as ThemeTag[] };
test('most shared themes first, then newest', () => {
  const list = [e('old', '2027-01-01', ['covenant']), e('new', '2027-02-01', ['temple']), e('both', '2027-01-01', ['temple', 'covenant']), e('none', '2027-02-02', ['exile'])];
  expect(findEchoes(list, today).map((x) => x.sourceEntryId)).toEqual(['both', 'new', 'old']);
  expect(findEchoes([...list].reverse(), today)).toEqual(findEchoes(list, today));
});
test('never today’s note, or one from the same plan day this year', () => {
  expect(findEchoes([e('a', '2027-02-09', ['temple'], 39), e('b', '2027-02-08', ['temple'], 40), e('c', '2027-03-01', ['temple'], 41)], today)).toEqual([]);
});
test('last year’s note from the same plan day does come back', () => { expect(findEchoes([e('a', '2026-02-09', ['temple'], 40)], today)).toHaveLength(1); });
test('locked notes stay hidden', () => { expect(findEchoes([e('a', '2027-01-01', ['temple'], 1, { isEncrypted: true })], today)).toEqual([]); });
