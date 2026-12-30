import { parseRef } from '../engines/verseLinker';
import { chapterName } from '../data/books';
export const niceDate = (iso: string, year = false) => new Date(`${iso}T12:00:00`).toLocaleDateString('en-US', { weekday: year ? undefined : 'short', month: 'short', day: 'numeric', year: year ? 'numeric' : undefined });
/** "PRO 8:22-30" becomes "Proverbs 8:22–30". */
export function niceRef(s: string): string {
  const r = parseRef(s);
  if (!r) return s;
  const name = chapterName(r.bookId, r.chapter), one = !/\d$/.test(name);
  if (!r.verseStart) return name;
  const end = r.chapterEnd ? `–${r.chapterEnd}:${r.verseEnd}` : r.verseEnd ? `–${r.verseEnd}` : '';
  return `${one ? `${name} 1` : name}:${r.verseStart}${end}`;
}
export const RELATION = { QUOTATION: 'Quotes', ALLUSION: 'Alludes to', ECHO: 'Echoes', TYPOLOGY: 'Pattern', THEMATIC_PARALLEL: 'Same theme' } as const;
