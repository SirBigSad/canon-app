import fs from 'node:fs';
import { expect, test } from 'vitest';
import { BOOKS, keyOf } from '../src/data/books';
import { parseRef } from '../src/engines/verseLinker';
import { dayPack, planFile } from '../src/engines/schemas';
import { json } from './load';

const packs = fs.readdirSync('public/data/curriculum').filter((f) => f.startsWith('day_'));
const plan = planFile.parse(json('plans/hybrid_chronological_365.json'));
const plain = (s: string) => s.replace(/¶/g, '').replace(/\s+/g, ' ').trim();

test('only the free translations are bundled', () => {
  expect(fs.readdirSync('public/data/translations').sort()).toEqual(['asv', 'kjv', 'web']);
  const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of walk('public/data')) {
    expect(f).not.toMatch(/csb|holman|esv|niv|nrsv|nasb/i);
    expect(fs.readFileSync(f, 'utf8'), f).not.toMatch(/"(CSB|USER_MODULE)"\s*:|Holman Bible Publishers/);
  }
});
test('all three translations have every chapter', () => {
  for (const t of ['web', 'kjv', 'asv']) for (const b of BOOKS) {
    const c = json(`translations/${t}/${b.id}.json`).c;
    expect(c.length, `${t} ${b.id}`).toBe(b.words.length);
    for (const ch of c) expect(ch.filter(Boolean).length, `${t} ${b.id}`).toBeGreaterThan(1);
  }
});
test('nearly every verse has its original words, and the gaps are the known ones', () => {
  const gaps: string[] = [];
  for (const b of BOOKS) {
    const o = json(`original/${b.id}.json`);
    json(`translations/web/${b.id}.json`).c.forEach((ch: string[], c: number) => ch.forEach((t, v) => { if (t && !o[c]?.[v]?.length) gaps.push(`${b.id} ${c + 1}:${v + 1}`); }));
  }
  // verses missing from the oldest Greek manuscripts, and 2 Corinthians 13:14, which Greek editions number 13:13
  expect(gaps.sort()).toEqual(['2CO 13:14', 'ACT 28:29', 'ACT 8:37', 'JHN 5:4', 'LUK 23:17', 'MAT 17:21', 'MAT 18:11', 'MAT 23:14', 'MRK 11:26', 'MRK 15:28', 'MRK 7:16', 'MRK 9:44', 'MRK 9:46', 'ROM 16:24'].sort());
});
test('related passages all point at real chapters', () => {
  for (const b of BOOKS) for (const list of Object.values<string[]>(json(`crossrefs/${b.id}.json`))) for (const r of list) expect(parseRef(r), r).not.toBeNull();
});
test('the list of days with study notes is up to date (npm run plan)', () => {
  expect(json('curriculum/index.json')).toEqual(packs.map((f) => +f.match(/\d+/)![0]).sort((a, b) => a - b));
});
test('long quotes in the study notes are the WEB, word for word', () => {
  const norm = (s: string) => s.toLowerCase().replace(/[¶’‘]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const bible = BOOKS.map((b) => norm(json(`translations/web/${b.id}.json`).c.flat().join(' '))).join(' | ');
  // not quoted from the WEB: older translations being discussed, and names from the ancient world
  const known = ['Though he slay me, yet will I trust in him.', 'on the last day I shall rise from the earth', 'I will praise the lord of wisdom', 'house of the foundation of heaven and earth'];
  const wrong: string[] = [];
  for (const f of packs) {
    if (f === 'day_001.json' || f === 'day_268.json') continue; // from the design doc
    const { segments, ...notes } = json(`curriculum/${f}`);
    const words = JSON.stringify([notes, segments.map((s: any) => s.crossReferences)]);
    for (const [, q] of words.matchAll(/“([^”]+)”/g)) if (q.split(' ').length >= 6 && !known.includes(q) && !bible.includes(norm(q))) wrong.push(`${f}: ${q}`);
  }
  expect(wrong).toEqual([]);
});
test('every outside source says whether it was checked', () => {
  for (const f of packs) {
    if (f === 'day_001.json' || f === 'day_268.json') continue;
    for (const a of json(`curriculum/${f}`).academicNotes) {
      const said = a.sourceCitations.join(' ');
      for (const p of a.primarySources) expect(said, f).toContain(p.title);
      for (const m of a.manuscriptNotes) expect(said, f).toContain(m.verseRef);
    }
  }
});
test('the first thirty days all have study notes', () => {
  const have = new Set(json('curriculum/index.json'));
  expect(plan.days.slice(0, 30).filter((d) => !d.isGraceDay && !have.has(d.dayNumber)).map((d) => d.dayNumber)).toEqual([]);
});
for (const f of packs) test(`${f} is complete and belongs to its day`, () => {
  const d = dayPack.parse(json(`curriculum/${f}`)), p = plan.days[d.dayNumber - 1];
  expect(f).toBe(`day_${String(d.dayNumber).padStart(3, '0')}.json`);
  expect(d.primaryRefs.map(keyOf)).toEqual(p.primaryRefs.map(keyOf));
  expect(d.anchorRefs.map(keyOf)).toEqual(p.anchorRefs.map(keyOf));
  const cards = new Set(json('curriculum/cards.json').map((c: any) => c.id));
  for (const id of d.recallQuizIds) expect(cards.has(id), id).toBe(true);
  for (const s of d.segments) {
    const web = json(`translations/web/${s.ref.bookId}.json`).c[s.ref.chapter - 1] as string[];
    if (s.translationText.WEB) expect(plain(web.join(' '))).toContain(plain(s.translationText.WEB));
    for (const t of s.taggedTerms) {
      expect(web[t.verseNumber - 1], t.surfaceWord).toContain(t.surfaceWord);
      const o = json(`original/${s.ref.bookId}.json`)[s.ref.chapter - 1][t.verseNumber - 1] as string[][];
      expect(o.map((w) => w[3]), t.surfaceWord).toContain(t.lexiconId);
    }
    for (const x of s.crossReferences) expect(parseRef(x.targetRef), x.targetRef).not.toBeNull();
  }
  const m = parseRef(d.faithReflection.keyMemoryVerse.ref)!;
  expect(plain(json(`translations/web/${m.bookId}.json`).c[m.chapter - 1][m.verseStart! - 1])).toBe(d.faithReflection.keyMemoryVerse.text);
});
