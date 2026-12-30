import 'fake-indexeddb/auto';
import { beforeEach, expect, test, vi } from 'vitest';
import { describeBackup, makeBackup, readBackup } from '../src/engines/backup';
import { indexedDbRepository } from '../src/db/repository';
import { json } from './load';

const progress = { planStartDate: '2027-01-01', completedChapterKeys: ['GEN:1', 'GEN:2'], completedOn: { 1: '2027-01-01' }, lens: 'FAITH', csbMode: 'LOCAL_MODULE', compare: 'NONE', fontSizePx: 19, dailyNewCardCap: 10, place: { bookId: 'GEN', chapter: 2 }, addedLater: 'kept' };
const entry = { id: 'a', createdAt: '2027-01-01T09:00:00', updatedAt: '2027-01-01T09:00:00', type: 'PRAYER', title: 'Genesis 1', markdownBody: 'Thank you “for” this.\n[[John 1:1]]', linkedRefs: ['Genesis 1'], themes: ['creation'], tags: [], isEncrypted: false, dayNumber: 1 };
const question = { id: 'q', createdAt: '2027-01-01T09:00:00Z', updatedAt: '2027-01-01T09:00:00Z', passageRef: 'Genesis 1', questionText: 'Why?', status: 'OPEN', themes: [], pastoralNote: '', scholarlyNote: '', linkedJournalIds: [] };
const card = { id: 'c', category: 'LEXICON', frontPrompt: 'f', backAnswer: 'b', linkedRef: 'Genesis 1:1', repetitions: 2, intervalDays: 6, easeFactor: 2.5, dueDate: '2027-01-08', suspended: false };
const data = { progress, entries: [entry], questions: [question], cards: [card], drills: { 'mem-week-01': { stage: 2, mastered: false } } };
const at = '2027-01-02T10:00:00.000Z';

test('a backup comes back exactly as it went in', () => {
  const b = readBackup(makeBackup(data, at));
  expect(b.data).toEqual(data); expect(b.savedAt).toBe(at);
  expect(describeBackup(b.data)).toBe('2 chapters read, 1 note, 1 question, 1 flashcard');
});
test('the person’s CSB file never goes into a backup', () => {
  expect(makeBackup({ ...data, module: { GEN: { h: {}, c: [['copyrighted words']] } } } as typeof data, at)).not.toContain('copyrighted words');
});
test('files that can’t be trusted are refused', () => {
  const good = JSON.parse(makeBackup(data, at));
  expect(() => readBackup('not json')).toThrow(/isn’t a Canon backup/);
  expect(() => readBackup(makeBackup(data, at).slice(0, -20))).toThrow(/cut short/);
  expect(() => readBackup('null')).toThrow(/isn’t a Canon backup/);
  expect(() => readBackup('{"app":"other"}')).toThrow(/isn’t a Canon backup/);
  expect(() => readBackup(JSON.stringify({ ...good, version: 2 }))).toThrow(/newer version/);
  expect(() => readBackup(JSON.stringify({ ...good, data: { ...good.data, entries: undefined } }))).toThrow(/nothing was changed/);
  expect(() => readBackup(JSON.stringify({ ...good, data: { ...good.data, cards: [{ ...card, dueDate: 'soon' }] } }))).toThrow(/nothing was changed/);
});
test('several things are written together', async () => {
  const r = indexedDbRepository();
  await r.setAll({ x: 1, y: [2] });
  expect([await r.get('x'), await r.get('y')]).toEqual([1, [2]]);
  // something that can't be stored stops the whole step
  await expect(r.setAll({ x: 9, y: () => 0 })).rejects.toBeTruthy();
  expect(await r.get('x')).toBe(1);
});
beforeEach(() => vi.stubGlobal('fetch', async (u: string) => ({ ok: true, json: async () => json(String(u).replace(/^.*data\//, '')) })));
test('restoring replaces everything, and undo brings it back', async () => {
  vi.stubGlobal('window', { scrollTo() {} });
  const { useCanon } = await import('../src/store/useCanonStore');
  const s = useCanon.getState;
  await s().boot(); expect(s().failed).toBeNull();
  s().begin('2027-02-01'); s().park('Job 1', 'Mine', []);
  await vi.waitFor(async () => expect(await indexedDbRepository().get('questions')).toHaveLength(1));
  const before = JSON.parse(s().backupText()).data;
  await s().restore(readBackup(makeBackup(data, at)));
  expect(s().entries).toEqual([entry]); expect(s().questions[0].questionText).toBe('Why?'); expect(s().progress.planStartDate).toBe('2027-01-01');
  expect(await s().canUndoRestore()).toBe(true);
  await s().undoRestore();
  expect(JSON.parse(s().backupText()).data).toEqual(before); expect(await s().canUndoRestore()).toBe(false);
});
