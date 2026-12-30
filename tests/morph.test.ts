import { expect, test } from 'vitest';
import { BOOKS } from '../src/data/books';
import { grammar } from '../src/lib/morph';
import { json } from './load';
test('common codes read as words', () => {
  expect(grammar('HVqp3ms', 'H1254')).toBe('Verb · Qal · perfect · 3rd person · masculine · singular');
  expect(grammar('HC/Vqw3ms', 'H559')).toContain('imperfect, “and then”');
  expect(grammar('V-AAI-3S', 'G4637')).toBe('Verb · aorist · active · indicative · 3rd person · singular');
  expect(grammar('N-NSM', 'G3056')).toBe('Noun · nominative (subject) · singular · masculine');
});
test('nearly every code in the Bible can be read, and none says “undefined”', () => {
  let all = 0; const raw = new Map<string, number>();
  for (const b of BOOKS) for (const c of json(`original/${b.id}.json`)) for (const v of c) for (const w of v) {
    const g = grammar(w[4], w[3] || (b.testament === 'NT' ? 'G' : 'H')); all++;
    if (g.includes('undefined')) throw new Error(w[4]);
    if (g === w[4]) raw.set(g, (raw.get(g) ?? 0) + 1);
  }
  const n = [...raw.values()].reduce((a, b) => a + b, 0);
  expect(n / all, JSON.stringify([...raw].slice(0, 20))).toBeLessThan(0.002);
});
