import { BOOKS, book } from '../data/books';

export interface ParsedRef { bookId: string; chapter: number; verseStart?: number; verseEnd?: number; chapterEnd?: number }

const EXTRA: Record<string, string> = {
  gn: 'GEN', ex: 'EXO', exod: 'EXO', lv: 'LEV', nm: 'NUM', dt: 'DEU', deut: 'DEU', josh: 'JOS', judg: 'JDG', jgs: 'JDG', psalm: 'PSA', ps: 'PSA', pss: 'PSA',
  prov: 'PRO', eccl: 'ECC', qoh: 'ECC', song: 'SNG', songofsolomon: 'SNG', canticles: 'SNG', ezek: 'EZK', jl: 'JOL', obad: 'OBA', nah: 'NAM', zeph: 'ZEP', zech: 'ZEC',
  mt: 'MAT', matt: 'MAT', mk: 'MRK', mark: 'MRK', lk: 'LUK', jn: 'JHN', john: 'JHN', rm: 'ROM', phil: 'PHP', phlm: 'PHM', philem: 'PHM', jas: 'JAS', jms: 'JAS', apoc: 'REV',
  '1sam': '1SA', '2sam': '2SA', '1kgs': '1KI', '2kgs': '2KI', '1chr': '1CH', '2chr': '2CH', '1cor': '1CO', '2cor': '2CO', '1thess': '1TH', '2thess': '2TH', '1tim': '1TI', '2tim': '2TI', '1pet': '1PE', '2pet': '2PE', '1john': '1JN', '2john': '2JN', '3john': '3JN',
};
const squash = (s: string) => s.toLowerCase().replace(/[\s.]/g, '');
const NAMES = new Map<string, string>();
for (const b of BOOKS) { NAMES.set(squash(b.name), b.id); NAMES.set(b.id.toLowerCase(), b.id); }
for (const [k, v] of Object.entries(EXTRA)) NAMES.set(k, v);

export function bookIdFrom(name: string): string | null {
  const k = squash(name);
  const hit = NAMES.get(k);
  if (hit) return hit;
  if (k.length < 3) return null;
  const starts = BOOKS.filter((b) => squash(b.name).startsWith(k));
  return starts.length === 1 ? starts[0].id : null;
}

/** Reads "Gen 1:1", "John 1:14-18", "Psalm 23" or "Exodus 33:18-34:6". Anything that isn't a real chapter gives null. */
export function parseRef(text: string): ParsedRef | null {
  const m = text.trim().replace(/[–—]/g, '-').match(/^((?:[1-3]\s*)?[A-Za-z][A-Za-z .]*?)\.?\s*(\d+)(?::(\d+)(?:\s*-\s*(?:(\d+):)?(\d+))?|\s*-\s*(\d+))?$/);
  if (!m) return null;
  const bookId = bookIdFrom(m[1]);
  if (!bookId) return null;
  const chapters = book(bookId).words.length;
  let chapter = +m[2], verse = m[3] ? +m[3] : undefined;
  if (chapters === 1 && !m[3] && chapter > 1) { verse = chapter; chapter = 1; } // "Jude 9" means verse 9
  if (chapter < 1 || chapter > chapters || verse === 0) return null;
  const r: ParsedRef = { bookId, chapter };
  if (verse) r.verseStart = verse;
  if (m[5]) r.verseEnd = +m[5];
  if (m[4]) r.chapterEnd = +m[4];
  if (m[6]) r.chapterEnd = +m[6];
  if (r.chapterEnd && (r.chapterEnd < chapter || r.chapterEnd > chapters)) return null;
  if (!r.chapterEnd && r.verseEnd && verse && r.verseEnd < verse) return null;
  return r;
}

export type NotePart = { kind: 'text'; text: string } | { kind: 'ref'; text: string; ref: ParsedRef };
/** Splits a note into plain text and [[verse links]]. A link that names no real passage stays as typed. */
export function splitLinks(md: string): NotePart[] {
  const out: NotePart[] = [];
  let at = 0;
  const text = (s: string) => {
    if (!s) return;
    const l = out[out.length - 1];
    if (l?.kind === 'text') l.text += s; else out.push({ kind: 'text', text: s });
  };
  for (const m of md.matchAll(/\[\[([^\[\]]+)\]\]/g)) {
    text(md.slice(at, m.index));
    const ref = parseRef(m[1]);
    if (ref) out.push({ kind: 'ref', text: m[1].trim(), ref }); else text(m[0]);
    at = m.index + m[0].length;
  }
  text(md.slice(at));
  return out;
}
