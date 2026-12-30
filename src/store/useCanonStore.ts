import { create } from 'zustand';
import type { ChapterRef, CSBSourceMode, DailyPlanEntry, HardQuestionEntry, ReadingLens, SM2Card, SM2Quality, ThemeTag } from '../types/canon';
import { keyOf, refOf } from '../data/books';
import { repo } from '../db/repository';
import { BACKUP_KEYS, makeBackup, type Backup } from '../engines/backup';
import type { UserModule } from '../engines/csbAdapter';
import { addDays, daysBetween, todayIso } from '../engines/dates';
import type { DatedEntry } from '../engines/echoMatcher';
import { rebalancePlan, type Slot } from '../engines/graceScheduler';
import type { Stage } from '../engines/memorization';
import type { PlanDay, PlanFile } from '../engines/schemas';
import { newCard, review } from '../engines/sm2';
import { cardSeeds, loadPack, loadPlan } from '../lib/content';

export type Tab = 'today' | 'read' | 'study' | 'notes';
export interface Place { bookId: string; chapter: number; verse?: number }
/** What is saved about the reading itself. Fields are only ever added, so old saves keep opening. */
export interface Progress {
  planStartDate: string | null;
  completedChapterKeys: string[];
  /** Plan day to the date it was finished. */
  completedOn: Record<number, string>;
  lens: ReadingLens;
  csbMode: CSBSourceMode;
  compare: 'NONE' | 'ASV' | 'KJV';
  fontSizePx: number;
  dailyNewCardCap: number;
  place: Place;
  /** The day a backup was last made. */
  lastBackup?: string;
}
export interface DrillState { stage: Stage; mastered: boolean; ownText?: string; practiced?: string }
const START: Progress = {
  planStartDate: null, completedChapterKeys: [], completedOn: {}, lens: 'FAITH', csbMode: 'FALLBACK_PD', compare: 'NONE', fontSizePx: 19, dailyNewCardCap: 10, place: { bookId: 'GEN', chapter: 1 },
};
interface State {
  ready: boolean; failed: string | null; saveFailed: boolean;
  today: string; plan: PlanFile | null; tab: Tab; pack: DailyPlanEntry | null; packDay: number;
  progress: Progress; entries: DatedEntry[]; questions: HardQuestionEntry[]; cards: SM2Card[]; drills: Record<string, DrillState>; module: UserModule | null;
  boot(): Promise<void>; tick(): void; go(tab: Tab): void; begin(date?: string): void;
  set(p: Partial<Progress>): void; openChapter(p: Place): void; toggleChapters(refs: ChapterRef[], day: PlanDay | null, on: boolean): void;
  saveEntry(e: { type: DatedEntry['type']; body: string; day: PlanDay | null; ref: string; id?: string }): void; removeEntry(id: string): void;
  park(ref: string, text: string, themes: ThemeTag[]): void; updateQuestion(id: string, p: Partial<HardQuestionEntry>): void; removeQuestion(id: string): void;
  addCard(c: Parameters<typeof newCard>[0]): void; rate(id: string, q: SM2Quality): void; setDrill(id: string, p: Partial<DrillState>): void; setModule(m: UserModule | null): Promise<void>;
  backupText(): string; restore(b: Backup): Promise<void>; undoRestore(): Promise<void>; canUndoRestore(): Promise<boolean>;
}
const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

/** The capstone day reads four chapters again, so it keeps its own ticks. */
export const tickKey = (day: PlanDay | null, r: { bookId: string; chapter: number }) => (day?.isCapstoneDay ? `365/${keyOf(r)}` : keyOf(r));
export const dayRefs = (d: PlanDay): ChapterRef[] => [...d.primaryRefs, ...d.anchorRefs];
export const calendarDay = (p: Progress, today: string) => (p.planStartDate ? Math.max(1, daysBetween(p.planStartDate, today) + 1) : 1);

export interface Now { slot: Slot; day: PlanDay | null; next: PlanDay | null; endDate: string; calendar: number }
/** Today's place in the plan, with missed days already smoothed out. */
export function whereNow(plan: PlanFile, p: Progress, today: string): Now {
  const calendar = calendarDay(p, today);
  const done = Object.keys(p.completedOn).map(Number);
  const finished = done.filter((d) => p.completedOn[d] === today).sort((a, b) => b - a)[0] ?? null;
  const slots = rebalancePlan(plan.days, done, calendar, finished);
  const slot = slots[0] ?? { calendarDay: calendar, kind: 'REST' as const, planDay: null };
  const next = slots.slice(slot.planDay && finished == null ? 0 : 1).find((s) => s.planDay)?.planDay ?? null;
  const last = slots[slots.length - 1]?.calendarDay ?? calendar;
  return { slot, day: slot.planDay ? plan.days[slot.planDay - 1] : null, next: next ? plan.days[next - 1] : null, endDate: addDays(p.planStartDate ?? today, last - 1), calendar };
}
let dayIndex: Map<string, PlanDay> | null = null;
export function dayOfChapter(plan: PlanFile, r: { bookId: string; chapter: number }): PlanDay | null {
  dayIndex ??= new Map(plan.days.filter((d) => !d.isCapstoneDay).flatMap((d) => dayRefs(d).map((x) => [keyOf(x), d] as const)));
  return dayIndex.get(keyOf(r)) ?? null;
}

export const useCanon = create<State>((set, get) => {
  const save = (key: string, value: unknown) =>
    repo.set(key, value).then(() => { if (get().saveFailed) set({ saveFailed: false }); }, () => set({ saveFailed: true }));
  const patch = (p: Partial<Progress>) => { const progress = { ...get().progress, ...p }; set({ progress }); save('progress', progress); };
  return {
    ready: false, failed: null, saveFailed: false, today: todayIso(), plan: null, tab: 'today', pack: null, packDay: 0,
    progress: START, entries: [], questions: [], cards: [], drills: {}, module: null,
    async boot() {
      try {
        const [plan, progress, entries, questions, cards, drills, module] = await Promise.all([
          loadPlan(), repo.get<Progress>('progress'), repo.get<DatedEntry[]>('entries'), repo.get<HardQuestionEntry[]>('questions'), repo.get<SM2Card[]>('cards'), repo.get<Record<string, DrillState>>('drills'), repo.get<UserModule>('module'),
        ]);
        set({ plan, progress: { ...START, ...progress }, entries: entries ?? [], questions: questions ?? [], cards: cards ?? [], drills: drills ?? {}, module: module ?? null, ready: true, failed: null });
      } catch (e) { set({ failed: e instanceof Error ? e.message : String(e) }); }
    },
    tick() { const today = todayIso(); if (today !== get().today) set({ today }); },
    go(tab) { set({ tab }); window.scrollTo(0, 0); },
    begin(date) { patch({ planStartDate: date ?? get().today }); },
    set: patch,
    openChapter(place) {
      patch({ place }); set({ tab: 'read' });
      const { plan, packDay } = get(), day = plan && dayOfChapter(plan, place)?.dayNumber;
      if (day && day !== packDay) { set({ pack: null, packDay: day }); loadPack(day).then((pack) => { if (get().packDay === day) set({ pack }); }, () => set({ packDay: 0 })); }
    },
    toggleChapters(refs, day, on) {
      const { progress, plan, today } = get();
      const keys = new Set(progress.completedChapterKeys);
      for (const r of refs) { const k = tickKey(day, r); if (on) keys.add(k); else keys.delete(k); }
      const completedOn = { ...progress.completedOn };
      const days = day?.isCapstoneDay ? [day] : [...new Set(refs.map((r) => dayOfChapter(plan!, r)))];
      for (const d of days) {
        if (!d) continue;
        const all = dayRefs(d).every((r) => keys.has(tickKey(d, r)));
        if (!all) delete completedOn[d.dayNumber];
        else if (!completedOn[d.dayNumber]) {
          completedOn[d.dayNumber] = today;
          loadPack(d.dayNumber).then(async (p) => {
            const want = new Set(p?.recallQuizIds ?? []);
            if (want.size) for (const c of await cardSeeds()) if (want.has(c.id)) get().addCard(c);
          }).catch(() => {});
        }
      }
      patch({ completedChapterKeys: [...keys], completedOn });
    },
    saveEntry({ type, body, day, ref, id }) {
      const now = new Date(), old = id ? get().entries.find((e) => e.id === id) : undefined;
      // the entry is dated by the phone's own calendar day, so late-night notes stay on the right day
      const at = `${todayIso(now)}T${now.toTimeString().slice(0, 8)}`;
      const e: DatedEntry = old ? { ...old, markdownBody: body, updatedAt: at } : {
        id: uid(), createdAt: at, updatedAt: at, type, title: ref, markdownBody: body, linkedRefs: [ref], themes: day?.themes ?? [], tags: [], isEncrypted: false, dayNumber: day?.dayNumber,
      };
      const entries = old ? get().entries.map((x) => (x.id === e.id ? e : x)) : [e, ...get().entries];
      set({ entries }); save('entries', entries);
    },
    removeEntry(id) { const entries = get().entries.filter((e) => e.id !== id); set({ entries }); save('entries', entries); },
    park(ref, text, themes) {
      const at = new Date().toISOString();
      const questions: HardQuestionEntry[] = [{ id: uid(), createdAt: at, updatedAt: at, passageRef: ref, questionText: text, status: 'OPEN', themes, pastoralNote: '', scholarlyNote: '', linkedJournalIds: [] }, ...get().questions];
      set({ questions }); save('questions', questions);
    },
    updateQuestion(id, p) { const questions = get().questions.map((q) => (q.id === id ? { ...q, ...p, updatedAt: new Date().toISOString() } : q)); set({ questions }); save('questions', questions); },
    removeQuestion(id) { const questions = get().questions.filter((q) => q.id !== id); set({ questions }); save('questions', questions); },
    addCard(c) { if (get().cards.some((x) => x.id === c.id)) return; const cards = [...get().cards, newCard(c, get().today)]; set({ cards }); save('cards', cards); },
    rate(id, q) { const cards = get().cards.map((c) => (c.id === id ? review(c, q, get().today) : c)); set({ cards }); save('cards', cards); },
    setDrill(id, p) { const drills = { ...get().drills, [id]: { ...(get().drills[id] ?? { stage: 0, mastered: false }), ...p } }; set({ drills }); save('drills', drills); },
    async setModule(module) { if (module) await repo.set('module', module); else await repo.remove('module'); set({ module }); },
    backupText: () => makeBackup(get(), new Date().toISOString()),
    async restore(b) {
      const { progress, entries, questions, cards, drills } = get();
      // what's here now is kept beside it, so a restore can be undone
      await repo.setAll({ ...b.data, beforeRestore: { progress, entries, questions, cards, drills } });
      set({ pack: null, packDay: 0 }); await get().boot();
    },
    async undoRestore() {
      const old = await repo.get<Record<string, unknown>>('beforeRestore');
      if (!old) return;
      await repo.setAll(Object.fromEntries(BACKUP_KEYS.map((k) => [k, old[k]]))); await repo.remove('beforeRestore');
      set({ pack: null, packDay: 0 }); await get().boot();
    },
    canUndoRestore: async () => !!(await repo.get('beforeRestore')),
  };
});
/** The first chapter of a day not yet ticked, or its first chapter. */
export function firstUnread(d: PlanDay, p: Progress): ChapterRef {
  const refs = dayRefs(d);
  return refs.find((r) => !p.completedChapterKeys.includes(tickKey(d, r))) ?? refs[0] ?? refOf('GEN', 1);
}
