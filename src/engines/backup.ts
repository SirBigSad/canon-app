import { z } from 'zod';

/** The parts of the save that go into a backup. The person's own CSB file is left out: it's under copyright, and they already have it. */
export const BACKUP_KEYS = ['progress', 'entries', 'questions', 'cards', 'drills'] as const;
const iso = z.string().regex(/^\d{4}-\d\d-\d\d/), text = z.string();
// looseObject keeps any field a newer version of the app has added
const progress = z.looseObject({
  planStartDate: z.string().regex(/^\d{4}-\d\d-\d\d$/).nullable(), completedChapterKeys: z.array(text), completedOn: z.record(z.string().regex(/^\d+$/), iso),
  lens: z.enum(['FAITH', 'ACADEMIC']).optional(), csbMode: z.enum(['PHYSICAL_COMPANION', 'USER_API', 'LOCAL_MODULE', 'FALLBACK_PD']).optional(), compare: z.enum(['NONE', 'ASV', 'KJV']).optional(),
  fontSizePx: z.number().min(10).max(40).optional(), dailyNewCardCap: z.number().min(0).optional(),
  place: z.looseObject({ bookId: text, chapter: z.number().int().min(1) }).optional(),
});
const entry = z.looseObject({ id: text, createdAt: iso, updatedAt: iso, type: z.enum(['REFLECTION', 'PRAYER', 'STUDY_NOTE', 'TEACH_BACK']), title: text, markdownBody: text, linkedRefs: z.array(text), themes: z.array(text), tags: z.array(text) });
const question = z.looseObject({ id: text, createdAt: iso, updatedAt: iso, passageRef: text, questionText: text, status: z.enum(['OPEN', 'EXPLORING', 'RESOLVED_ENOUGH', 'HOLDING_IN_TENSION']), themes: z.array(text), pastoralNote: text, scholarlyNote: text });
const card = z.looseObject({ id: text, category: text, frontPrompt: text, backAnswer: text, linkedRef: text, repetitions: z.number(), intervalDays: z.number(), easeFactor: z.number().min(1.3), dueDate: iso, suspended: z.boolean() });
const drill = z.looseObject({ stage: z.number().int().min(0).max(4), mastered: z.boolean() });
const file = z.object({
  app: z.literal('canon'), version: z.number().int(), savedAt: iso,
  data: z.object({ progress, entries: z.array(entry), questions: z.array(question), cards: z.array(card), drills: z.record(text, drill) }),
});
export type BackupData = z.infer<typeof file>['data'];
export type Backup = z.infer<typeof file>;

export const makeBackup = (data: Record<(typeof BACKUP_KEYS)[number], unknown>, savedAt: string): string =>
  JSON.stringify({ app: 'canon', version: 1, savedAt, data: Object.fromEntries(BACKUP_KEYS.map((k) => [k, data[k]])) });

/** Reads a backup, or says in plain words why it can't be used. Nothing is changed here. */
export function readBackup(raw: string): Backup {
  let j: unknown;
  try { j = JSON.parse(raw); } catch { throw new Error('That isn’t a Canon backup, or it was cut short.'); }
  const o = j as { app?: unknown; version?: unknown } | null;
  if (o?.app !== 'canon') throw new Error('That isn’t a Canon backup.');
  if (typeof o.version === 'number' && o.version > 1) throw new Error('That backup is from a newer version of Canon. Update the app first.');
  const r = file.safeParse(j);
  if (!r.success) throw new Error('That backup is damaged, so nothing was changed.');
  return r.data;
}
const n = (x: number, one: string, many = `${one}s`) => `${x} ${x === 1 ? one : many}`;
export const describeBackup = (d: BackupData): string =>
  [n(d.progress.completedChapterKeys.length, 'chapter') + ' read', n(d.entries.length, 'note'), n(d.questions.length, 'question'), n(d.cards.length, 'flashcard')].join(', ');
