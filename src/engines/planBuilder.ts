import type { ChapterRef, ThemeTag } from '../types/canon';
import { ARC, LENSES, MEMORY, QUESTIONS, type Section } from '../data/arc';
import { BOOKS, book, keyOf, rangeLabel, refOf } from '../data/books';
import type { PlanDay, PlanFile } from './schemas';

export const DAYS = 365;
export const isGrace = (d: number) => d <= 364 && d % 7 === 0;
/** Easy reading speed, plus a few minutes for the cards before and after. */
const WPM = 200, EXTRAS = 5;

type Main = { ref: ChapterRef; section: Section };
/** Psalms with a clear place in the story are read beside it. */
const PINS: [string, string][] = [
  ['PSA:19', 'GEN:1'], ['PSA:8', 'GEN:2'], ['PSA:105', 'EXO:12'], ['PSA:90', 'DEU:33'], ['PSA:114', 'JOS:3'], ['PSA:59', '1SA:19'], ['PSA:34', '1SA:21'], ['PSA:52', '1SA:22'], ['PSA:57', '1SA:24'],
  ['PSA:96', '1CH:16'], ['PSA:89', '2SA:7'], ['PSA:51', '2SA:12'], ['PSA:3', '2SA:15'], ['PSA:18', '2SA:22'], ['PSA:72', '1KI:4'], ['PSA:132', '1KI:8'], ['PSA:46', '2KI:19'], ['PSA:74', '2KI:25'], ['PSA:137', 'EZK:33'], ['PSA:126', 'EZR:1'], ['PSA:119', 'NEH:8'],
];
const JOHN_1_DAY = 268; // where the design doc's second sample day sits

function mainList(): Main[] {
  const out: Main[] = [];
  for (const section of ARC) for (const part of section.refs.split(', ')) {
    const [id, span] = part.split(' ');
    const [a, b = a] = span.split('-').map(Number);
    for (let c = a; c <= b; c++) out.push({ ref: refOf(id, c), section });
  }
  return out;
}
const run = (id: string) => book(id).words.map((_, i) => refOf(id, i + 1));

/** Splits the main list into `n` unbroken runs so that run + second reading lands as near the daily target as it can. */
function split(main: Main[], anchorWords: number[], n: number): number[] {
  const sum = [0];
  for (const m of main) sum.push(sum[sum.length - 1] + m.ref.estimatedWords);
  const total = sum[main.length] + anchorWords.reduce((a, b) => a + b, 0);
  const target = total / n, M = main.length, WIDE = 14;
  let best = new Float64Array(M + 1).fill(Infinity);
  best[0] = 0;
  const from: Int32Array[] = [];
  for (let d = 0; d < n; d++) {
    const next = new Float64Array(M + 1).fill(Infinity), back = new Int32Array(M + 1);
    for (let i = d; i < M; i++) if (best[i] < Infinity) for (let j = i + 1; j <= Math.min(M, i + WIDE); j++) {
      const over = (sum[j] - sum[i] + anchorWords[d] - target) / target;
      // starting a day with a new book is worth a little unevenness
      const seam = j < M && main[j].ref.bookId !== main[j - 1].ref.bookId ? -0.01 : 0;
      const cost = best[i] + over * over * (over > 0 ? 1.4 : 1) + seam;
      if (cost < next[j]) { next[j] = cost; back[j] = i; }
    }
    best = next; from.push(back);
  }
  const ends: number[] = [];
  for (let d = n - 1, j = M; d >= 0; d--) { ends[d] = j; j = from[d][j]; }
  return ends;
}

/** Spreads a list evenly over the free slots between two days. */
function spread(slots: (ChapterRef | null)[], list: ChapterRef[], a: number, b: number) {
  const free: number[] = [];
  for (let i = Math.max(0, a); i < Math.min(b, slots.length); i++) if (!slots[i]) free.push(i);
  if (free.length < list.length) throw new Error(`No room for ${list[0]?.bookId} between ${a} and ${b}`);
  list.forEach((r, k) => { slots[free[Math.floor(((k + 0.5) * free.length) / list.length)]] = r; });
}

function placeAnchors(main: Main[], ends: number[]): ChapterRef[] {
  const n = ends.length, slots: (ChapterRef | null)[] = new Array(n).fill(null);
  const dayOf = (key: string) => { const i = main.findIndex((m) => keyOf(m.ref) === key); if (i < 0) throw new Error(`Not in the arc: ${key}`); return ends.findIndex((e) => e > i); };
  const j1 = Array.from({ length: DAYS }, (_, i) => i + 1).filter((d) => !isGrace(d)).indexOf(JOHN_1_DAY);
  slots[j1] = refOf('JHN', 1);
  const pinned = new Set<string>();
  for (const [ps, at] of PINS) {
    const d = dayOf(at), [id, c] = ps.split(':');
    for (const k of [d, d + 1, d - 1]) if (!slots[k]) { slots[k] = refOf(id, +c); pinned.add(ps); break; }
  }
  const tabernacle = dayOf('EXO:25'), moab = dayOf('DEU:1'), solomon = dayOf('1KI:3'), assyria = dayOf('ISA:1'), exile = dayOf('EZK:1');
  spread(slots, run('MRK'), 1, tabernacle);
  spread(slots, run('HEB'), tabernacle, moab);
  spread(slots, run('MAT'), moab, solomon);
  spread(slots, run('1PE'), dayOf('JER:1'), j1);
  spread(slots, run('PRO'), solomon, exile);
  spread(slots, run('JAS'), solomon, assyria);
  spread(slots, run('LUK'), assyria, j1);
  spread(slots, run('JHN').slice(1), j1 + 1, dayOf('ROM:1'));
  spread(slots, [...run('PHP'), ...run('EPH'), ...run('COL'), ...run('1JN')], dayOf('ACT:15'), n);
  spread(slots, run('PSA').filter((r) => !pinned.has(keyOf(r))), 0, n);
  return slots.map((s, i) => { if (!s) throw new Error(`No second reading on slot ${i}`); return s; });
}

export function buildPlan(verseText: (bookId: string, chapter: number, verse: number) => string): PlanFile {
  const main = mainList();
  const activeDays = Array.from({ length: DAYS - 1 }, (_, i) => i + 1).filter((d) => !isGrace(d));
  const n = activeDays.length;
  let ends = split(main, new Array(n).fill(450), n);
  let anchors = placeAnchors(main, ends);
  // The second readings change how much room is left, and the split changes where they belong, so go round a few times.
  for (let i = 0; i < 6; i++) { ends = split(main, anchors.map((a) => a.estimatedWords), n); if (i < 5) anchors = placeAnchors(main, ends); }

  const days: PlanDay[] = [];
  const lensAt = new Map<string, number>();
  const drill = (week: number, ref: string) => {
    const [id, cv] = ref.split(' '), [c, v] = cv.split(':').map(Number);
    const activeText = verseText(id, c, v).replace(/[¶]/g, '').replace(/\s+/g, ' ').trim();
    if (!activeText) throw new Error(`No text for ${ref}`);
    return { id: `mem-week-${String(week).padStart(2, '0')}`, weekNumber: week, verseRef: `${id === 'PSA' ? 'Psalm' : book(id).name} ${cv}`, preferredTranslation: 'CSB' as const, activeText, currentStage: 0 as const, mastered: false };
  };
  const bare = { timelineEventIds: [], mapLocationIds: [], recallQuizIds: [] };
  let slot = 0;
  for (let d = 1; d <= DAYS; d++) {
    const weekNumber = Math.ceil(d / 7);
    if (d === DAYS) {
      const refs = [refOf('GEN', 1), refOf('JHN', 1), refOf('REV', 21), refOf('REV', 22)];
      days.push({
        ...bare, dayNumber: d, weekNumber: 53, isGraceDay: false, isCapstoneDay: true, title: 'The Whole Story', subtitle: 'Genesis 1 · John 1 · Revelation 21–22',
        estimatedMinutes: Math.round(refs.reduce((a, r) => a + r.estimatedWords, 0) / WPM) + EXTRAS, themes: ['creation', 'incarnation', 'new_creation'], primaryRefs: refs, anchorRefs: [],
        primer: { timelineAnchor: 'You have read all 66 books. Today goes back to the start and then to the end.', literaryLens: 'Look for light, water, a tree and a garden in all three readings.', heartPostureQuestion: 'What do you see in Genesis 1 now that you didn’t a year ago?' },
        teachBackPrompt: 'In 1–2 sentences, what is the Bible’s one story?',
      });
      continue;
    }
    if (isGrace(d)) {
      const week = days.slice(-6), key = week.reduce((a, x) => (x.themes.length > a.length ? x.themes : a), [] as ThemeTag[]);
      days.push({
        ...bare, dayNumber: d, weekNumber, isGraceDay: true, isCapstoneDay: false, title: 'Grace Day', subtitle: 'Rest, review, or catch up', estimatedMinutes: 10, themes: key, primaryRefs: [], anchorRefs: [],
        primer: { timelineAnchor: 'No new reading today.', literaryLens: 'Go over this week’s cards and memory verse.', heartPostureQuestion: 'What from this week do you want to keep?' },
        teachBackPrompt: 'In 1–2 sentences, what held this week’s readings together?',
      });
      continue;
    }
    const mine = main.slice(slot ? ends[slot - 1] : 0, ends[slot]), primaryRefs = mine.map((m) => m.ref), anchor = anchors[slot];
    const words = primaryRefs.reduce((a, r) => a + r.estimatedWords, anchor.estimatedWords);
    const s = mine[0].section, turn = lensAt.get(s.lens) ?? 0;
    lensAt.set(s.lens, turn + 1);
    const themes = [...new Set(mine.flatMap((m) => m.section.themes))];
    if (['MAT', 'MRK', 'LUK', 'JHN'].includes(anchor.bookId)) themes.push('incarnation');
    const lenses = LENSES[s.lens];
    days.push({
      ...bare, dayNumber: d, weekNumber, isGraceDay: false, isCapstoneDay: false, title: rangeLabel(primaryRefs), subtitle: [...new Set(mine.map((m) => m.section.title))].join(' · '),
      estimatedMinutes: Math.round(words / WPM) + EXTRAS, themes, primaryRefs, anchorRefs: [anchor],
      primer: { timelineAnchor: s.when, literaryLens: lenses[turn % lenses.length], heartPostureQuestion: QUESTIONS[slot % QUESTIONS.length] },
      teachBackPrompt: 'How would you explain today’s passage to a curious friend, in 1–2 sentences?',
    });
    slot += 1;
  }

  // One memory verse a week, always from that week's own reading.
  const used = new Set<string>();
  for (let w = 1; w <= 52; w++) {
    const week = days.filter((d) => d.weekNumber === w);
    const read = new Set(week.flatMap((d) => [...d.primaryRefs, ...d.anchorRefs]).map(keyOf));
    const inWeek = MEMORY.filter((r) => !used.has(r) && read.has(r.split(':')[0].replace(' ', ':')));
    const pick = (w === 39 && inWeek.find((r) => r === 'JHN 1:14')) || inWeek[0];
    if (!pick) throw new Error(`No memory verse for week ${w}: ${[...read].join(' ')}`);
    used.add(pick);
    for (const d of week) d.memorizationTarget = drill(w, pick);
  }
  return {
    id: 'hybrid-chronological-365', mode: 'HYBRID_CHRONOLOGICAL', title: 'Hybrid Chronological',
    description: 'The Bible’s story in historical order, with a Psalm, a Proverb or a New Testament chapter beside it each day. Every seventh day is a Grace Day.',
    totalDays: 365, activeReadingDays: n, graceDays: 52, totalChaptersCovered: 1189, days,
  };
}

/** Everything wrong with a plan, in plain words. An empty list means every chapter is read exactly once. */
export function coverageProblems(plan: Pick<PlanFile, 'days'>): string[] {
  const seen = new Map<string, number>(), out: string[] = [];
  for (const d of plan.days) {
    const refs = [...d.primaryRefs, ...d.anchorRefs];
    if (d.isGraceDay && refs.length) out.push(`Day ${d.dayNumber} is a Grace Day but has a reading`);
    if (d.isGraceDay || d.isCapstoneDay) continue;
    if (!d.primaryRefs.length || d.anchorRefs.length !== 1) out.push(`Day ${d.dayNumber} needs a main reading and one second reading`);
    for (const r of refs) {
      const max = BOOKS.find((b) => b.id === r.bookId)?.words.length ?? 0;
      if (r.chapter < 1 || r.chapter > max) out.push(`Day ${d.dayNumber}: ${keyOf(r)} is not a real chapter`);
      if (r.verseStart || r.verseEnd) out.push(`Day ${d.dayNumber}: ${keyOf(r)} is only part of a chapter`);
      if (seen.has(keyOf(r))) out.push(`${keyOf(r)} is on days ${seen.get(keyOf(r))} and ${d.dayNumber}`);
      seen.set(keyOf(r), d.dayNumber);
    }
  }
  for (const b of BOOKS) b.words.forEach((_, i) => { if (!seen.has(`${b.id}:${i + 1}`)) out.push(`${b.id}:${i + 1} is never read`); });
  return out;
}
