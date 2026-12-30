import { expect, test } from 'vitest';
import { maskVerse, maskedIndexes, recallScore, type Stage } from '../src/engines/memorization';
const v = 'The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.';
const content = 14; // Word became flesh lived among saw glory such glory one only Son Father full grace truth, less any small words
test('stage 0 is the verse and stage 4 is blank', () => { expect(maskVerse('a', v, 0)).toBe(v); expect(maskVerse('a', v, 4)).toBe(''); });
test('stages 1 and 2 hide about 25% and 55% of the content words', () => {
  const one = maskedIndexes('a', v, 1).size, two = maskedIndexes('a', v, 2).size;
  expect(one).toBeGreaterThanOrEqual(Math.round(content * 0.2)); expect(one).toBeLessThanOrEqual(5);
  expect(two / one).toBeCloseTo(0.55 / 0.25, 0);
  for (const i of maskedIndexes('a', v, 1)) expect(maskedIndexes('a', v, 2).has(i)).toBe(true);
});
test('punctuation, spacing and length survive every mask', () => {
  for (const s of [1, 2, 3] as Stage[]) {
    const m = maskVerse('a', v, s);
    expect(m.length).toBe(v.length);
    expect(m.replace(/[A-Za-z_]/g, '')).toBe(v.replace(/[A-Za-z]/g, ''));
  }
});
test('stage 3 keeps first letters', () => { expect(maskVerse('a', 'Jesus wept, “don’t” — God.', 3)).toBe('J____ w___, “d__’_” — G__.'); });
test('the same card always hides the same words, and other cards differ', () => {
  expect(maskVerse('a', v, 2)).toBe(maskVerse('a', v, 2));
  expect(new Set(['a', 'b', 'c', 'd'].map((id) => maskVerse(id, v, 2))).size).toBeGreaterThan(1);
});
test('recall is scored on words, not commas', () => {
  expect(recallScore(v, v.toLowerCase().replace(/[.,]/g, ''))).toBe(1);
  expect(recallScore('In the beginning', 'In beginning')).toBeCloseTo(2 / 3);
  expect(recallScore(v, '')).toBe(0);
});
