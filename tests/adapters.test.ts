import { expect, test } from 'vitest';
import { importModule, readPrimary, type Sources } from '../src/engines/csbAdapter';
import { parseRef, splitLinks } from '../src/engines/verseLinker';
import { json } from './load';

const s: Sources = { bundled: async (t, id) => json(`translations/${t.toLowerCase()}/${id}.json`) };
test('paper mode and every failure show the WEB and say so', async () => {
  expect(await readPrimary('PHYSICAL_COMPANION', 'JHN', 1, s)).toMatchObject({ shown: 'WEB', companion: true });
  expect((await readPrimary('USER_API', 'JHN', 1, s)).shown).toBe('WEB');
  expect((await readPrimary('USER_API', 'JHN', 1, { ...s, api: async () => { throw new Error('offline'); } })).note).toContain('couldn’t be reached');
  expect(await readPrimary('LOCAL_MODULE', 'JHN', 1, s)).toMatchObject({ shown: 'WEB' });
});
// The words in these files are made up: no copyrighted text belongs in the tests either.
test('a USFM file', async () => {
  const { module, books, chapters } = importModule('x.usfm', '\\id JHN Test\n\\h John\n\\c 1\n\\s1 A heading\n\\p\n\\v 1 First \\w word|strong="G3056"\\w* here\\f + \\ft a footnote\\f*, done.\n\\v 2 Second\n\\q1 with a line\n\\c 2\n\\p\n\\v 1 Next.');
  expect([books, chapters]).toEqual([1, 2]);
  expect(module.JHN.c).toEqual([['¶First word here, done.', 'Second\nwith a line'], ['¶Next.']]);
  expect(await readPrimary('LOCAL_MODULE', 'JHN', 2, { ...s, module })).toMatchObject({ shown: 'CSB', verses: ['¶Next.'] });
});
test('the usual JSON shapes', () => {
  const want = { JHN: { h: {}, c: [['One', 'Two']] } };
  for (const d of [
    { books: [{ name: 'John', chapters: [{ chapter: 1, verses: [{ verse: 1, text: 'One' }, { verse: 2, text: 'Two' }] }] }] },
    [{ book: 'John', chapter: 1, verse: 1, text: 'One' }, { book: 'JHN', chapter: 1, verse: 2, text: 'Two' }],
    { John: { 1: { 1: 'One', 2: 'Two' } } }, { JHN: { h: {}, c: [['One', 'Two']] } },
  ]) expect(importModule('x.json', JSON.stringify(d)).module).toEqual(want);
  expect(() => importModule('x.json', '{"hello":1}')).toThrow('No Bible text');
});
test('verse references', () => {
  expect(parseRef('Gen 1:1')).toEqual({ bookId: 'GEN', chapter: 1, verseStart: 1 });
  expect(parseRef('John 1:14–18')).toEqual({ bookId: 'JHN', chapter: 1, verseStart: 14, verseEnd: 18 });
  expect(parseRef('Exodus 33:18-34:6')).toEqual({ bookId: 'EXO', chapter: 33, verseStart: 18, chapterEnd: 34, verseEnd: 6 });
  expect(parseRef('1 Cor. 13')).toEqual({ bookId: '1CO', chapter: 13 });
  expect(parseRef('Jude 9')).toEqual({ bookId: 'JUD', chapter: 1, verseStart: 9 });
  for (const bad of ['Genesis 51', 'Foo 1:1', 'John', 'Ju 1', 'John 0', 'John 3:0', 'John 3:9-2']) expect(parseRef(bad), bad).toBeNull();
});
test('links in notes', () => {
  expect(splitLinks('See [[John 1:14]] and [[nothing]].')).toEqual([
    { kind: 'text', text: 'See ' }, { kind: 'ref', text: 'John 1:14', ref: { bookId: 'JHN', chapter: 1, verseStart: 14 } }, { kind: 'text', text: ' and [[nothing]].' },
  ]);
});
