import type { CSBSourceMode, TranslationCode } from '../types/canon';
import { BOOK } from '../data/books';
import { bookIdFrom } from './verseLinker';

/** One chapter: a verse per entry. "¶" at the front starts a paragraph, "\n" is a poetry line break. */
export type Chapter = string[];
export interface BookText { h: Record<string, string>; c: Chapter[] }
export type UserModule = Record<string, BookText>;

export interface Reading {
  verses: Chapter;
  /** What the words on screen really are. The badge must never claim more than this. */
  shown: TranslationCode;
  /** True when the person is reading their printed CSB beside the phone. */
  companion: boolean;
  note?: string;
}
export interface Sources {
  /** The free texts that come with the app. */
  bundled: (t: 'WEB' | 'KJV' | 'ASV', bookId: string) => Promise<BookText>;
  /** A CSB file the person owns and imported. It stays on their phone. */
  module?: UserModule | null;
  /** The online CSB, once the person has their own key. Not connected yet. */
  api?: (bookId: string, chapter: number) => Promise<Chapter>;
}

/** Gets a chapter of the main translation, always falling back to the WEB rather than showing nothing. */
export async function readPrimary(mode: CSBSourceMode, bookId: string, chapter: number, s: Sources): Promise<Reading> {
  const web = async (extra: Partial<Reading> = {}): Promise<Reading> =>
    ({ verses: (await s.bundled('WEB', bookId)).c[chapter - 1], shown: 'WEB', companion: false, ...extra });
  if (mode === 'PHYSICAL_COMPANION') return web({ companion: true });
  if (mode === 'LOCAL_MODULE') {
    const verses = s.module?.[bookId]?.c[chapter - 1];
    if (verses?.some(Boolean)) return { verses, shown: 'CSB', companion: false };
    return web({ note: 'This chapter isn’t in your CSB file, so this is the WEB.' });
  }
  if (mode === 'USER_API') {
    if (!s.api) return web({ note: 'Online CSB isn’t set up, so this is the WEB.' });
    try {
      return { verses: await s.api(bookId, chapter), shown: 'CSB', companion: false };
    } catch {
      return web({ note: 'The online CSB couldn’t be reached, so this is the WEB.' });
    }
  }
  return web();
}

const put = (m: UserModule, id: string, ch: number, v: number, text: string) => {
  const max = BOOK.get(id)?.words.length ?? 0;
  if (!(ch >= 1 && ch <= max && v >= 1 && v <= 200)) return;
  const b = (m[id] ??= { h: {}, c: [] });
  while (b.c.length < ch) b.c.push([]);
  const c = b.c[ch - 1];
  while (c.length < v) c.push('');
  c[v - 1] = c[v - 1] ? `${c[v - 1]} ${text}` : text;
};

/** Reads USFM, the usual file format for Bible texts. Footnotes and cross-references are dropped. */
export function parseUsfm(src: string): UserModule {
  const m: UserModule = {};
  let id = '', ch = 0, v = 0, para = false, line = false;
  const clean = src.replace(/\\(f|fe|x)\s[\s\S]*?\\\1\*/g, '').replace(/\|[^\\]*(?=\\\+?w\*)/g, '').replace(/\r/g, '');
  const add = (t: string) => {
    const text = t.replace(/\\\+?[a-z]+\d*(?:\*|\s)?/g, '').replace(/\s+/g, ' ').trim();
    if (!text || !v || !id) return;
    const old = m[id]?.c[ch - 1]?.[v - 1];
    if (old) m[id].c[ch - 1][v - 1] = old + (line || para ? '\n' : ' ') + text;
    else put(m, id, ch, v, (para ? '¶' : '') + text);
    para = line = false;
  };
  for (const raw of clean.split('\n')) {
    const l = raw.trim();
    let k: RegExpMatchArray | null;
    if ((k = l.match(/^\\id\s+(\w{3})/))) { id = BOOK.has(k[1].toUpperCase()) ? k[1].toUpperCase() : ''; ch = v = 0; continue; }
    if ((k = l.match(/^\\c\s+(\d+)/))) { ch = +k[1]; v = 0; continue; }
    if (/^\\(s\d*|r|d|ms\d*|mr|h\d*|toc\d*|mt\d*|ide|rem|sp|cl|cp|cd|sr|qa)\b/.test(l)) continue;
    if (/^\\(p|m|pi\d*|pmo|pc|nb|b)\b/.test(l)) para = true;
    else if (/^\\(q\d*|qr|qc|li\d*)\b/.test(l)) line = true;
    const parts = l.split(/\\v\s+(\d+)(?:[-,]\d+)?[a-z]?\s*/);
    add(parts[0].replace(/^\\(p|m|pi\d*|pmo|pc|nb|b|q\d*|qr|qc|li\d*)\b/, ''));
    for (let i = 1; i < parts.length; i += 2) { v = +parts[i]; add(parts[i + 1]); }
  }
  return m;
}

/** Reads the common JSON shapes: this app's own, {books:[{chapters:[{verses}]}]}, or a flat list of verses. */
export function parseJsonModule(src: string): UserModule {
  const d = JSON.parse(src);
  const m: UserModule = {};
  const S = (x: unknown) => (typeof x === 'string' ? x.trim() : '');
  const idOf = (x: unknown) => bookIdFrom(String(x ?? '')) ?? '';
  const list = Array.isArray(d) ? d : d?.verses;
  if (Array.isArray(list)) {
    for (const x of list) { const id = idOf(x?.book ?? x?.bookId ?? x?.book_name); if (id && S(x.text)) put(m, id, +x.chapter, +x.verse, S(x.text)); }
  } else if (Array.isArray(d?.books)) {
    for (const b of d.books) {
      const id = idOf(b?.id ?? b?.name) || idOf(b?.name);
      if (!id) continue;
      (b.chapters ?? []).forEach((c: any, i: number) => (Array.isArray(c) ? c : c?.verses ?? []).forEach((v: any, j: number) => {
        const t = S(typeof v === 'string' ? v : v?.text);
        if (t) put(m, id, +(c?.chapter ?? i + 1), +(v?.verse ?? j + 1), t);
      }));
    }
  } else if (d && typeof d === 'object') {
    for (const [k, b] of Object.entries<any>(d)) {
      const id = idOf(k);
      if (!id || !b) continue;
      const chapters: [number, any][] = Array.isArray(b.c) ? b.c.map((c: any, i: number) => [i + 1, c]) : Object.entries(b).map(([n, c]) => [+n, c]);
      for (const [n, c] of chapters) {
        const verses: [number, any][] = Array.isArray(c) ? c.map((t, i) => [i + 1, t]) : Object.entries(c ?? {}).map(([a, t]) => [+a, t]);
        for (const [v, t] of verses) if (S(t)) put(m, id, n, v, S(t));
      }
    }
  }
  return m;
}

export function importModule(name: string, src: string): { module: UserModule; books: number; chapters: number } {
  const module = /^\s*[[{]/.test(src) ? parseJsonModule(src) : parseUsfm(src);
  const books = Object.keys(module).length;
  if (!books) throw new Error(`No Bible text was found in ${name}. It needs to be a JSON or USFM file.`);
  return { module, books, chapters: Object.values(module).reduce((n, b) => n + b.c.filter((c) => c.some(Boolean)).length, 0) };
}
