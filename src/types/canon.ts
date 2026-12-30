// The data contract, word for word from the design doc (v1.1.0, section 5.1).
export type Testament = 'OT' | 'NT';
export type ReadingLens = 'FAITH' | 'ACADEMIC';
export type PlanMode = 'HYBRID_CHRONOLOGICAL' | 'CANONICAL' | 'MCHEYNE' | 'LITERARY_THEMATIC';
export type OriginalLanguage = 'HEBREW' | 'ARAMAIC' | 'GREEK';
export type LiteraryGenre =
  | 'NARRATIVE'
  | 'COSMOGONY_NARRATIVE'
  | 'LAW'
  | 'POETRY'
  | 'WISDOM'
  | 'PROPHECY'
  | 'GOSPEL'
  | 'PROLOGUE_HYMN'
  | 'ACTS_HISTORY'
  | 'EPISTLE'
  | 'APOCALYPTIC';

export type SM2Quality = 0 | 1 | 2 | 3 | 4 | 5;
export type SM2Category =
  | 'LEXICON'
  | 'TIMELINE'
  | 'COVENANT'
  | 'LITERARY'
  | 'BOOK_THEME'
  | 'PRIMARY_SOURCE';

export type TranslationCode = 'CSB' | 'WEB' | 'KJV' | 'ASV' | 'USER_MODULE';
export type CSBSourceMode = 'PHYSICAL_COMPANION' | 'USER_API' | 'LOCAL_MODULE' | 'FALLBACK_PD';
export type InterpretiveTradition =
  | 'CATHOLIC'
  | 'EASTERN_ORTHODOX'
  | 'REFORMED_EVANGELICAL'
  | 'HISTORICAL_CRITICAL';

export type ThemeTag =
  | 'covenant'
  | 'creation'
  | 'exile'
  | 'grace'
  | 'lament'
  | 'temple'
  | 'wisdom'
  | 'kingdom'
  | 'new_creation'
  | 'justice'
  | 'rest'
  | 'incarnation';

export type QuestionStatus =
  | 'OPEN'
  | 'EXPLORING'
  | 'RESOLVED_ENOUGH'
  | 'HOLDING_IN_TENSION';

export interface ChapterRef {
  bookId: string;           // USFM 3-letter code e.g. "GEN", "JHN"
  bookName: string;
  chapter: number;          // 1-indexed
  verseStart?: number;
  verseEnd?: number;
  testament: Testament;
  estimatedWords: number;
}

export interface ReadingPlan {
  id: string;
  mode: PlanMode;
  title: string;
  description: string;
  totalDays: 365;
  activeReadingDays: number;
  graceDays: number;
  totalChaptersCovered: 1189;
  days: DailyPlanEntry[];
}

export interface DailyPlanEntry {
  dayNumber: number;        // 1..365
  weekNumber: number;       // 1..52 (Day 365 => 53 capstone)
  isGraceDay: boolean;
  isCapstoneDay: boolean;
  title: string;
  subtitle: string;
  estimatedMinutes: number;
  themes: ThemeTag[];       // Feeds Cross-Year Echoes matcher
  primaryRefs: ChapterRef[];
  anchorRefs: ChapterRef[];
  primer: {
    timelineAnchor: string;
    literaryLens: string;
    heartPostureQuestion: string;
  };
  segments: PassageSegment[];
  faithReflection: FaithReflection;
  academicNotes: AcademicNote[];
  teachBackPrompt: string;  // 60-second end-of-day recall question
  memorizationTarget?: MemorizationDrill; // Weekly key verse (CSB target)
  timelineEventIds: string[];
  mapLocationIds: string[];
  synchronyEntityIds?: string[];
  recallQuizIds: string[];
}

export interface TaggedTerm {
  surfaceWord: string;
  lexiconId: string;        // e.g. "H1254", "G3056"
  verseNumber: number;
}

export interface IntertextualityLink {
  targetRef: string;
  direction: 'OT_TO_NT' | 'NT_TO_OT' | 'INTRATESTAMENTAL';
  relationship: 'QUOTATION' | 'ALLUSION' | 'ECHO' | 'TYPOLOGY' | 'THEMATIC_PARALLEL';
  note: string;
}

export interface ChiasmNode {
  label: string;            // e.g. "A", "B", "C", "B'", "A'"
  verseRange: string;       // e.g. "vv. 1-2"
  summary: string;
  depth: number;            // 0 = outermost, increases toward pivot
  isPivot?: boolean;
}

export interface ChiasmDiagram {
  id: string;
  title: string;
  patternType: 'CHIASM' | 'TWO_TRIAD_SYMMETRY' | 'PARALLELISM' | 'INCLUSIO';
  nodes: ChiasmNode[];
}

export interface PassageSegment {
  id: string;
  ref: ChapterRef;
  heading: string;
  genre: LiteraryGenre;
  structuralLabel?: string;
  translationText: Partial<Record<TranslationCode, string>>; // Never bundle copyrighted CSB text
  taggedTerms: TaggedTerm[];
  crossReferences: IntertextualityLink[];
  chiasmDiagram?: ChiasmDiagram;
}

export interface LexiconEntry {
  id: string;               // Strong's code e.g. "H1254", "G3056"
  strongsNumber: string;
  language: OriginalLanguage;
  lemma: string;
  transliteration: string;
  pronunciation: string;
  morphologyExample: string;
  partOfSpeech: string;
  shortGloss: string;
  semanticRange: string;
  occurrenceCount: number;
  usageNote: string;
}

export interface ManuscriptNote {
  verseRef: string;
  witnesses: Array<'MT' | 'LXX' | 'DSS' | 'SAM' | 'P66' | 'P75' | 'SIN' | 'VAT' | 'TR'>;
  variantSummary: string;
  significance: 'LOW' | 'MODERATE' | 'HIGH';
}

export interface PrimarySourceExcerpt {
  id: string;
  title: string;            // e.g. "Enûma Eliš (Tablet IV)"
  corpus: 'ANE' | 'SECOND_TEMPLE' | 'DSS' | 'HELLENISTIC' | 'RABBINIC';
  dateLabel: string;        // e.g. "c. 1100 BCE"
  biblicalRef: string;
  excerptSummary: string;   // Public-domain / short fair-use excerpt or paraphrase
  sharedMotif: string;
  theologicalContrast: string;
}

export interface InterpretiveTraditionView {
  tradition: InterpretiveTradition;
  label: string;            // e.g. "Catholic", "Eastern Orthodox", "Reformed / Evangelical"
  summary: string;
  primaryEvidence: string;  // Specific textual, grammatical, or historical grounds
  keyVoices?: string;
}

export interface AcademicNote {
  id: string;
  passageRef: string;
  eraContext: string;
  literaryStructure: string;
  keyTerms: LexiconEntry[];
  manuscriptNotes: ManuscriptNote[];
  primarySources: PrimarySourceExcerpt[];
  interpretiveTraditions: InterpretiveTraditionView[];
  sourceCitations: string[];
}

export interface FaithReflection {
  id: string;
  passageRef: string;
  theologicalArc: string;
  christologicalConnection: string;
  lectioDivina: {
    lectioPrompt: string;
    meditatioPrompt: string;
    oratioPrompt: string;
  };
  guidedPrayer: string;
  keyMemoryVerse: {
    ref: string;
    text: string;           // Bundled PD placeholder unless user supplies/pastes CSB
    translation: TranslationCode;
    preferredTarget: 'CSB';
  };
}

export interface TimelineEvent {
  id: string;
  title: string;
  era: 'PRIMEVAL_ANE' | 'PATRIARCHS' | 'EXODUS_JUDGES' | 'MONARCHY' | 'EXILE_RETURN' | 'SECOND_TEMPLE' | 'GRECO_ROMAN';
  dateLabel: string;
  sortYear: number;
  summary: string;
  linkedBookIds: string[];
  linkedMapLocationIds: string[];
}

export interface SynchronyEntity {
  id: string;
  name: string;
  role: 'KING_ISRAEL' | 'KING_JUDAH' | 'PROPHET' | 'EMPIRE' | 'PATRIARCH' | 'APOSTLE' | 'RULER';
  startYear: number;        // Negative for BCE
  endYear: number;
  dateLabel: string;
  contemporaryIds: string[];// Overlapping figures
  parentIds?: string[];     // Family tree edges
  spouseIds?: string[];
  cityIds: string[];
  summary: string;
  keyRefs: string[];
}

export interface MapLocation {
  id: string;
  name: string;
  modernRegion: string;
  lat: number;
  lng: number;
  historicalNote: string;
  eraTags: string[];
}

export interface JournalEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  type: 'REFLECTION' | 'PRAYER' | 'STUDY_NOTE' | 'TEACH_BACK';
  title: string;
  markdownBody: string;     // Supports [[Gen 1:1]] two-way links
  linkedRefs: string[];
  themes: ThemeTag[];       // Feeds Cross-Year Echoes
  tags: string[];
  prayerStatus?: 'ACTIVE' | 'ANSWERED' | 'ONGOING';
  answeredAt?: string;
  isEncrypted: boolean;
}

export interface HardQuestionEntry {
  id: string;
  createdAt: string;
  updatedAt: string;
  passageRef: string;
  questionText: string;
  status: QuestionStatus;
  themes: ThemeTag[];
  pastoralNote: string;     // Heart/faith reflection angle
  scholarlyNote: string;    // Historical/textual/linguistic angle
  linkedJournalIds: string[];
}

export interface MemorizationDrill {
  id: string;
  weekNumber: number;
  verseRef: string;
  preferredTranslation: 'CSB';
  activeText: string;       // User CSB text if provided, else PD fallback
  currentStage: 0 | 1 | 2 | 3 | 4; // 0=Full, 1=25% masked, 2=55% masked, 3=1st-letter, 4=Blind
  lastPracticedAt?: string;
  mastered: boolean;
}

export interface CrossYearEcho {
  sourceEntryId: string;
  sourceDate: string;
  sourceType: JournalEntry['type'];
  matchedTheme: ThemeTag;
  snippet: string;
  sourceRef: string;
}

export interface SM2Card {
  id: string;
  category: SM2Category;
  frontPrompt: string;
  backAnswer: string;
  hint?: string;
  linkedRef: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;       // Minimum 1.3, default 2.5
  dueDate: string;          // YYYY-MM-DD
  lastReviewedAt?: string;
  suspended: boolean;
}

export interface UserProgress {
  activePlanId: string;
  planStartDate: string;
  currentDayNumber: number;
  completedDayNumbers: number[];
  completedChapterKeys: string[]; // Canonical deduplication keys e.g. "GEN:1"
  absorbedGraceDayNumbers: number[];
  preferredLens: ReadingLens;
  preferredTranslation: TranslationCode; // Default: 'CSB'
  csbSourceMode: CSBSourceMode;          // Default: 'PHYSICAL_COMPANION' until user adds key/module
  secondaryCompareTranslation: TranslationCode; // Default: 'ASV' (literal pairing with CSB)
  fontSizePx: number;
  dailyNewCardCap: number;
  audioPlaybackRate: number;
  audioBookmarks: Array<{
    passageRef: string;
    fileLabel: string;
    timestampSec: number;
    updatedAt: string;
  }>;
  lastSyncedAt?: string;
}
