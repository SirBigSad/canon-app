/**
 * Turns the short notes in scripts/notes/*.ts into the day files the app reads. Run: npm run notes
 * Verse text, original words and chapter lists come from the bundled data, never from the notes, so they can't drift.
 * Outside sources carry `ok` (what they were checked against). Anything without it is shown as not yet checked.
 */
import fs from 'node:fs';
import { refOf } from '../src/data/books';
import { parseRef } from '../src/engines/verseLinker';
import { dayPack } from '../src/engines/schemas';
import { grammar } from '../src/lib/morph';
import type { DayNotes } from './notes/types';

const D = 'public/data', json = (p: string) => JSON.parse(fs.readFileSync(`${D}/${p}`, 'utf8'));
const cache = new Map<string, any>(), get = (p: string) => cache.get(p) ?? (cache.set(p, json(p)), cache.get(p));
const plain = (s: string) => s.replace(/¶/g, '').replace(/\s+/g, ' ').trim();
const POS: Record<string, string> = { V: 'Verb', N: 'Noun', A: 'Adjective', D: 'Adverb', P: 'Pronoun', R: 'Preposition', T: 'Particle', C: 'Conjunction', I: 'Interjection' };
const plan = json('plans/hybrid_chronological_365.json').days;
const cards: any[] = json('curriculum/cards.json');
const days: DayNotes[] = [];
for (const f of fs.readdirSync('scripts/notes').filter((x) => x.startsWith('days')).sort()) days.push(...(await import(`./notes/${f}`)).default);

for (const n of days) {
  const p = plan[n.day - 1], id = String(n.day).padStart(3, '0');
  if (p.isGraceDay) throw new Error(`Day ${n.day} is a Grace Day`);
  const terms = new Map<string, any>();
  const segments = n.segments.map((s) => {
    const web = get(`translations/web/${s.book}.json`).c[s.chapter - 1] as string[], orig = get(`original/${s.book}.json`)[s.chapter - 1];
    const text = plain(web.slice(s.from - 1, s.to).join(' '));
    for (const [word, code, v, gloss, about] of s.words) {
      const w = orig[v - 1].find((x: string[]) => x[3] === code), L = get(`lexicon/${code[0]}.json`)[code];
      if (!w || !L) throw new Error(`Day ${n.day}: ${word} ${code} is not in ${s.book} ${s.chapter}:${v}`);
      const g = grammar(w[4], code);
      if (gloss) terms.set(code, {
        id: code, strongsNumber: code, language: code[0] === 'G' ? 'GREEK' : 'HEBREW', lemma: L[0], transliteration: L[1], pronunciation: L[2] || L[1], morphologyExample: g || w[4] || 'n/a',
        partOfSpeech: POS[(w[4] ?? '').replace(/^H/, '')[0]] ?? 'Word', shortGloss: gloss, semanticRange: L[3], occurrenceCount: L[6], usageNote: about ?? gloss,
      });
    }
    return {
      id: `${s.book.toLowerCase()}-${s.chapter}-${s.from}-${s.to}`, ref: { ...refOf(s.book, s.chapter), verseStart: s.from, verseEnd: s.to, estimatedWords: text.split(' ').length },
      heading: s.heading, genre: s.genre, translationText: { WEB: text }, taggedTerms: s.words.map(([surfaceWord, lexiconId, verseNumber]) => ({ surfaceWord, lexiconId, verseNumber })),
      crossReferences: s.links.map(([targetRef, relationship, note]) => {
        const nt = refOf(parseRef(targetRef)!.bookId, 1).testament === 'NT', here = refOf(s.book, 1).testament === 'NT';
        return { targetRef, direction: nt === here ? 'INTRATESTAMENTAL' : here ? 'NT_TO_OT' : 'OT_TO_NT', relationship, note };
      }),
      ...(s.pattern ? { chiasmDiagram: { id: `pattern-${id}`, title: s.pattern.title, patternType: s.pattern.type, nodes: s.pattern.nodes.map(([label, verseRange, summary, depth, isPivot]) => ({ label, verseRange, summary, depth, ...(isPivot ? { isPivot } : {}) })) } } : {}),
    };
  });
  const m = parseRef(p.memorizationTarget.verseRef)!, a = n.academic;
  const mine = n.cards.map(([category, frontPrompt, backAnswer, linkedRef], i) => ({ id: `card-d${id}-${i + 1}`, category, frontPrompt, backAnswer, linkedRef }));
  for (const c of mine) { const at = cards.findIndex((x) => x.id === c.id); if (at < 0) cards.push(c); else cards[at] = c; }
  const outside = [
    ...(a.manuscripts ?? []).map((x) => [`the manuscripts of ${x.ref}`, x.ok] as const), ...(a.sources ?? []).map((x) => [x.title, x.ok] as const),
    ...(a.traditions?.length ? [['how the traditions are summed up here', undefined] as const] : []),
  ];
  const left = outside.filter((x) => !x[1]).map((x) => x[0]);
  const pack = {
    ...p, title: n.title, subtitle: n.subtitle, primer: { timelineAnchor: n.primer[0], literaryLens: n.primer[1], heartPostureQuestion: n.primer[2] }, segments,
    faithReflection: {
      id: `faith-day-${id}`, passageRef: n.faith.ref, theologicalArc: n.faith.arc, christologicalConnection: n.faith.christ,
      lectioDivina: { lectioPrompt: n.faith.read, meditatioPrompt: n.faith.reflect, oratioPrompt: n.faith.pray }, guidedPrayer: n.faith.prayer,
      keyMemoryVerse: { ref: p.memorizationTarget.verseRef, text: plain(get(`translations/web/${m.bookId}.json`).c[m.chapter - 1][m.verseStart! - 1]), translation: 'WEB', preferredTarget: 'CSB' },
    },
    academicNotes: [{
      id: `acad-day-${id}`, passageRef: a.ref, eraContext: a.background, literaryStructure: a.structure, keyTerms: [...terms.values()],
      manuscriptNotes: (a.manuscripts ?? []).map((x) => ({ verseRef: x.ref, witnesses: x.in, variantSummary: x.note, significance: x.weight })),
      primarySources: (a.sources ?? []).map((x, i) => ({ id: `ps-${id}-${i + 1}`, title: x.title, corpus: x.corpus, dateLabel: x.date, biblicalRef: x.ref, excerptSummary: x.says, sharedMotif: x.shared, theologicalContrast: x.differs })),
      interpretiveTraditions: (a.traditions ?? []).map(([tradition, summary, primaryEvidence]) => ({ tradition, label: { CATHOLIC: 'Catholic', EASTERN_ORTHODOX: 'Eastern Orthodox', REFORMED_EVANGELICAL: 'Reformed / Evangelical', HISTORICAL_CRITICAL: 'Historical-Critical' }[tradition], summary, primaryEvidence })),
      sourceCitations: ['Original words: STEP Bible and Strong’s', ...outside.filter((x) => x[1]).map(([t, ok]) => `Checked: ${t} (${ok})`), ...(left.length ? [`Not yet checked against a source: ${left.join('; ')}`] : [])],
    }],
    teachBackPrompt: n.teachBack, recallQuizIds: mine.map((c) => c.id),
  };
  const r = dayPack.safeParse(pack);
  if (!r.success) throw new Error(`Day ${n.day}: ${r.error.message}`);
  fs.writeFileSync(`${D}/curriculum/day_${id}.json`, JSON.stringify(pack, null, 1));
}
fs.writeFileSync(`${D}/curriculum/cards.json`, JSON.stringify(cards, null, 1));
fs.writeFileSync(`${D}/curriculum/index.json`, JSON.stringify(fs.readdirSync(`${D}/curriculum`).filter((f) => f.startsWith('day_')).map((f) => +f.match(/\d+/)![0]).sort((a, b) => a - b)));
console.log(`Wrote ${days.length} days, ${cards.length} cards.`);
