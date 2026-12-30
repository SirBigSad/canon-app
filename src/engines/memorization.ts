export type Stage = 0 | 1 | 2 | 3 | 4;
export const STAGE_NAMES = ['Full verse', 'A few gaps', 'Half hidden', 'First letters', 'From memory'] as const;

const WORD = /[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu;
const SMALL = new Set('a an and as at but by for from has have he her him his i if in into is it its me my not of on or our she so that the their them they this to us was we were who will with you your be been are am nor yet than then'.split(' '));

/** A steady number from text (FNV-1a), so the same card always hides the same words. */
export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  return Math.imul(h, 2246822507) >>> 0;
}
const blank = (w: string) => w.replace(/[\p{L}\p{N}]/gu, '_');

/** Which words are hidden, by their place in the verse. Words hidden at 25% stay hidden at 55%. */
export function maskedIndexes(id: string, text: string, stage: Stage): Set<number> {
  const share = stage === 1 ? 0.25 : stage === 2 ? 0.55 : 0;
  const words = text.match(WORD) ?? [];
  let pool = words.map((w, i) => ({ w, i })).filter((x) => !SMALL.has(x.w.toLowerCase()));
  if (!pool.length) pool = words.map((w, i) => ({ w, i }));
  if (!share || !pool.length) return new Set();
  const ranked = pool.map((x) => ({ i: x.i, k: hash(`${id}:${x.i}`) })).sort((a, b) => a.k - b.k || a.i - b.i);
  return new Set(ranked.slice(0, Math.max(1, Math.round(pool.length * share))).map((x) => x.i));
}

export function maskVerse(id: string, text: string, stage: Stage): string {
  if (stage === 0) return text;
  if (stage === 4) return '';
  let n = -1;
  if (stage === 3) return text.replace(WORD, (w) => { const [first, ...rest] = [...w]; return first + blank(rest.join('')); });
  const hide = maskedIndexes(id, text, stage);
  return text.replace(WORD, (w) => (hide.has(++n) ? blank(w) : w));
}

/** Compares a typed verse with the real one, ignoring capitals and punctuation. Returns 0 to 1. */
export function recallScore(target: string, typed: string): number {
  const norm = (s: string) => (s.toLowerCase().replace(/’/g, "'").match(WORD) ?? []);
  const a = norm(target), b = norm(typed);
  if (!a.length) return 0;
  // longest run of words in the right order
  let row = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const next = [0];
    for (let j = 1; j <= b.length; j++) next[j] = x === b[j - 1] ? row[j - 1] + 1 : Math.max(row[j], next[j - 1]);
    row = next;
  }
  return row[b.length] / Math.max(a.length, b.length);
}
