import type { ChapterRef, Testament } from '../types/canon';
import raw from './manifest.json';

export interface Book { id: string; name: string; testament: Testament; words: number[] }
/** The 66 books in order, with the number of words in each chapter (WEB). Made by scripts/build-data.mjs. */
export const BOOKS = raw as Book[];
export const BOOK = new Map(BOOKS.map((b) => [b.id, b]));
export const book = (id: string): Book => {
  const b = BOOK.get(id);
  if (!b) throw new Error(`Unknown book: ${id}`);
  return b;
};
export const keyOf = (r: { bookId: string; chapter: number }) => `${r.bookId}:${r.chapter}`;
/** Psalms is the book, but one of them is a Psalm. */
export const chapterName = (id: string, ch: number) =>
  id === 'PSA' ? `Psalm ${ch}` : book(id).words.length === 1 ? book(id).name : `${book(id).name} ${ch}`;
export function refOf(id: string, chapter: number): ChapterRef {
  const b = book(id);
  const words = b.words[chapter - 1];
  if (!words) throw new Error(`No such chapter: ${id} ${chapter}`);
  return { bookId: id, bookName: b.name, chapter, testament: b.testament, estimatedWords: words };
}
/** "Genesis 1–3", "1 Samuel 31 · 1 Chronicles 10" */
export function rangeLabel(refs: { bookId: string; chapter: number }[]): string {
  const out: { id: string; a: number; b: number }[] = [];
  for (const r of refs) {
    const l = out[out.length - 1];
    if (l && l.id === r.bookId && r.chapter === l.b + 1) l.b = r.chapter;
    else out.push({ id: r.bookId, a: r.chapter, b: r.chapter });
  }
  return out.map((x, i) => {
    const whole = x.a === 1 && x.b === book(x.id).words.length;
    if (i && out[i - 1].id === x.id) return `, ${x.a === x.b ? x.a : `${x.a}–${x.b}`}`; // same book, further on
    const t = x.a === x.b ? chapterName(x.id, x.a) : whole ? book(x.id).name : `${book(x.id).name} ${x.a}–${x.b}`;
    return (i ? ' · ' : '') + t;
  }).join('');
}
