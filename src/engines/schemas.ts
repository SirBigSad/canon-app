import { z } from 'zod';
import type { DailyPlanEntry, ReadingPlan } from '../types/canon';
import { BOOK } from '../data/books';

const theme = z.enum(['covenant', 'creation', 'exile', 'grace', 'lament', 'temple', 'wisdom', 'kingdom', 'new_creation', 'justice', 'rest', 'incarnation']);
const str = z.string().min(1);
const code = z.enum(['CSB', 'WEB', 'KJV', 'ASV', 'USER_MODULE']);
export const chapterRef = z.object({
  bookId: z.string().refine((b) => BOOK.has(b), 'not a real book'), bookName: str, chapter: z.number().int().min(1),
  verseStart: z.number().int().min(1).optional(), verseEnd: z.number().int().min(1).optional(),
  testament: z.enum(['OT', 'NT']), estimatedWords: z.number().int().min(1),
}).refine((r) => r.chapter <= (BOOK.get(r.bookId)?.words.length ?? 0), 'no such chapter');
const lexicon = z.object({
  id: z.string().regex(/^[HG]\d+$/), strongsNumber: str, language: z.enum(['HEBREW', 'ARAMAIC', 'GREEK']), lemma: str, transliteration: str, pronunciation: str,
  morphologyExample: str, partOfSpeech: str, shortGloss: str, semanticRange: str, occurrenceCount: z.number().int().min(1), usageNote: str,
});
const chiasm = z.object({
  id: str, title: str, patternType: z.enum(['CHIASM', 'TWO_TRIAD_SYMMETRY', 'PARALLELISM', 'INCLUSIO']),
  nodes: z.array(z.object({ label: str, verseRange: str, summary: str, depth: z.number().int().min(0), isPivot: z.boolean().optional() })).min(2),
});
const drill = z.object({
  id: str, weekNumber: z.number().int(), verseRef: str, preferredTranslation: z.literal('CSB'), activeText: str,
  currentStage: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]), lastPracticedAt: z.string().optional(), mastered: z.boolean(),
});
/** Bundled words may only come from the free translations. The CSB is under copyright. */
const freeText = z.partialRecord(code, z.string()).refine((t) => !('CSB' in t) && !('USER_MODULE' in t), 'copyrighted text must not be bundled');
const segment = z.object({
  id: str, ref: chapterRef, heading: str,
  genre: z.enum(['NARRATIVE', 'COSMOGONY_NARRATIVE', 'LAW', 'POETRY', 'WISDOM', 'PROPHECY', 'GOSPEL', 'PROLOGUE_HYMN', 'ACTS_HISTORY', 'EPISTLE', 'APOCALYPTIC']),
  structuralLabel: z.string().optional(), translationText: freeText,
  taggedTerms: z.array(z.object({ surfaceWord: str, lexiconId: str, verseNumber: z.number().int().min(1) })),
  crossReferences: z.array(z.object({
    targetRef: str, direction: z.enum(['OT_TO_NT', 'NT_TO_OT', 'INTRATESTAMENTAL']),
    relationship: z.enum(['QUOTATION', 'ALLUSION', 'ECHO', 'TYPOLOGY', 'THEMATIC_PARALLEL']), note: str,
  })),
  chiasmDiagram: chiasm.optional(),
});
const academic = z.object({
  id: str, passageRef: str, eraContext: str, literaryStructure: str, keyTerms: z.array(lexicon),
  manuscriptNotes: z.array(z.object({
    verseRef: str, witnesses: z.array(z.enum(['MT', 'LXX', 'DSS', 'SAM', 'P66', 'P75', 'SIN', 'VAT', 'TR'])), variantSummary: str, significance: z.enum(['LOW', 'MODERATE', 'HIGH']),
  })),
  primarySources: z.array(z.object({
    id: str, title: str, corpus: z.enum(['ANE', 'SECOND_TEMPLE', 'DSS', 'HELLENISTIC', 'RABBINIC']), dateLabel: str, biblicalRef: str,
    excerptSummary: str, sharedMotif: str, theologicalContrast: str,
  })),
  interpretiveTraditions: z.array(z.object({
    tradition: z.enum(['CATHOLIC', 'EASTERN_ORTHODOX', 'REFORMED_EVANGELICAL', 'HISTORICAL_CRITICAL']), label: str, summary: str, primaryEvidence: str, keyVoices: z.string().optional(),
  })),
  sourceCitations: z.array(str).min(1),
});
const faith = z.object({
  id: str, passageRef: str, theologicalArc: str, christologicalConnection: str,
  lectioDivina: z.object({ lectioPrompt: str, meditatioPrompt: str, oratioPrompt: str }), guidedPrayer: str,
  keyMemoryVerse: z.object({ ref: str, text: str, translation: code.exclude(['CSB', 'USER_MODULE']), preferredTarget: z.literal('CSB') }),
});
const base = {
  dayNumber: z.number().int().min(1).max(365), weekNumber: z.number().int().min(1).max(53), isGraceDay: z.boolean(), isCapstoneDay: z.boolean(),
  title: str, subtitle: str, estimatedMinutes: z.number().min(1), themes: z.array(theme), primaryRefs: z.array(chapterRef), anchorRefs: z.array(chapterRef),
  primer: z.object({ timelineAnchor: str, literaryLens: str, heartPostureQuestion: str }), teachBackPrompt: str,
  memorizationTarget: drill.optional(), timelineEventIds: z.array(str), mapLocationIds: z.array(str), synchronyEntityIds: z.array(str).optional(), recallQuizIds: z.array(str),
};
/** A day with its full written study notes. */
export const dayPack = z.object({ ...base, segments: z.array(segment).min(1), faithReflection: faith, academicNotes: z.array(academic).min(1) }) satisfies z.ZodType<DailyPlanEntry>;

/** A day as the plan file holds it: the reading itself. The study notes live in public/data/curriculum. */
export const planDay = z.object(base);
export type PlanDay = z.infer<typeof planDay>;
export const planFile = z.object({
  id: str, mode: z.enum(['HYBRID_CHRONOLOGICAL', 'CANONICAL', 'MCHEYNE', 'LITERARY_THEMATIC']), title: str, description: str,
  totalDays: z.literal(365), activeReadingDays: z.number(), graceDays: z.number(), totalChaptersCovered: z.literal(1189), days: z.array(planDay).length(365),
});
export type PlanFile = z.infer<typeof planFile>;
/** Joins a plan day to its study notes, giving the design doc's full day. */
export type FullPlan = ReadingPlan;
