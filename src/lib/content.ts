import type { DailyPlanEntry } from '../types/canon';
import type { BookText } from '../engines/csbAdapter';
import { dayPack, planFile, type PlanFile } from '../engines/schemas';

/** [script, how to say it, gloss, Strong's number, grammar code] */
export type OriginalWord = [string, string, string, string, string];
/** [lemma, transliteration, pronunciation, definition, KJV renderings, origin, times used] */
export type LexRow = [string, string, string, string, string, string, number];
export interface CardSeed { id: string; category: 'LEXICON' | 'TIMELINE' | 'COVENANT' | 'LITERARY' | 'BOOK_THEME' | 'PRIMARY_SOURCE'; frontPrompt: string; backAnswer: string; linkedRef: string }

const cache = new Map<string, Promise<any>>();
/** Files that ship inside the app. A failed load is forgotten, so it can be tried again. */
function load<T>(file: string): Promise<T> {
  let p = cache.get(file);
  if (!p) {
    p = fetch(`./data/${file}`).then((r) => { if (!r.ok) throw new Error(`Missing file: ${file}`); return r.json(); });
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return p;
}
export const bundledText = (t: 'WEB' | 'KJV' | 'ASV', id: string) => load<BookText>(`translations/${t.toLowerCase()}/${id}.json`);
export const originalWords = (id: string) => load<OriginalWord[][][]>(`original/${id}.json`);
export const lexicon = (letter: string) => load<Record<string, LexRow>>(`lexicon/${letter}.json`);
export const crossRefs = (id: string) => load<Record<string, string[]>>(`crossrefs/${id}.json`);
export const cardSeeds = () => load<CardSeed[]>('curriculum/cards.json');
export const loadPlan = async (): Promise<PlanFile> => planFile.parse(await load('plans/hybrid_chronological_365.json'));

/** The study notes for a day, or null if they aren't written yet. index.json lists the days that have them. */
export async function loadPack(day: number): Promise<DailyPlanEntry | null> {
  if (!(await load<number[]>('curriculum/index.json')).includes(day)) return null;
  return dayPack.parse(await load(`curriculum/day_${String(day).padStart(3, '0')}.json`));
}
