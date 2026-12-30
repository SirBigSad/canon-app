# CANON — Technical & Curriculum Design Document (v1.1.0)

> **Version:** `v1.1.0` — Adds **CSB (Christian Standard Bible)** as primary configured translation (via copyright-safe CSB Adapter + Physical Companion Mode) and integrates all **6 Deep-Learning Upgrades** (Intertextuality & Chiasm Maps, Primary-Source Parallel Shelf, Interpretive Traditions Switcher, Synchrony Timeline & People/Place Graph, Honest Doubt / Hard Questions Inbox, and 60-Second "Teach It Back" + Fading-Word Memorization + Cross-Year Echoes).  
> **Document Purpose:** Claude-Code-ready architecture, curriculum pedagogy, visual design system, TypeScript/JSON data contract, and verification blueprint for **CANON** — a zero-ads, zero-subscription, offline-first personal Bible-in-a-Year & Dual-Lens (`FAITH` + `ACADEMIC`) study application.  
> **Primary Target:** Samsung Galaxy S26 Ultra (Android APK, portrait-first, one-handed thumb-zone UX, OLED-optimized).  
> **Optional Companion:** Windows desktop `.exe` (Tauri v2) synced via local encrypted JSON snapshots or private GitHub repository sync.  
> **Core Constraint:** 100% personal-use, zero telemetry, zero monetization, zero bundled copyrighted translations.

---

## 1. Product Vision & Core Promise

Most Bible reading apps force a false choice: devotional apps flatten history, original languages, and genre nuance, while scholarly platforms bury spiritual formation under dense reference clutter—and rigid 365-day checklists punish missed days with red "overdue" streaks that trigger guilt-quitting around Leviticus.

**CANON** solves both problems in one quiet, candlelit reading room:
1. **Finish the entire 66-book Bible (1,189 chapters) in 365 days** using a word-count-balanced **Hybrid Chronological + Daily Psalm/NT Pairing** with **52 built-in Grace/Review Days**.
2. **Hold Faith and Scholarship in productive harmony** via an instant `FAITH | ACADEMIC` dual-lens toggle—reading devotionally with Lectio Divina, prayer, and redemptive-historical arcs, or switching to Ancient Near Eastern (ANE) context, literary chiasms, primary-source parallels, Hebrew/Aramaic/Koine Greek morphology, and manuscript variants (MT, LXX, Dead Sea Scrolls) without leaving the passage.
3. **Read in CSB, verify in the originals:** Configured with **CSB (Christian Standard Bible)** as your primary reading translation—leveraging CSB's *Optimal Equivalence* philosophy alongside a secondary literal/interlinear comparison column (ASV/KJV + Hebrew/Greek Strong's) for deep study.
4. **Retain what you read** through a 4-stage micro-pedagogy (Primer -> Read -> Dual-Lens Synthesis -> 60-Second "Teach It Back" + SM-2 Spaced Repetition & Fading-Word Memorization).

---

## 2. Optimal 365-Day Reading Architecture & Retention Pedagogy

### 2.1 Recommended Default Plan: Hybrid Chronological + Grace Rhythm

A pure canonical march creates a steep retention cliff in Leviticus–Numbers, while a pure 365-day sprint leaves zero margin for sick days, travel, or deep dives. CANON's default plan (**Hybrid Chronological + Grace**) balances cognitive load by **word count** rather than raw chapter count:

| Metric | Value | Design Rationale |
| :--- | :--- | :--- |
| Total Canon Coverage | 66 books / 1,189 chapters (929 OT, 260 NT) | Zero gaps, zero unscheduled chapters; verified by automated CI test. |
| Calendar Structure | 52 weeks × 6 reading days + 52 Grace Days + 1 Capstone Day (Day 365) | 312 active reading days eliminate streak guilt from day one. |
| Average Daily Load | ~3.8 chapters/day (~2,510 words/day, weighted by length) | Short Psalms paired with dense narrative; long Genealogies/Law trimmed by word budget. |
| Daily Time Budget | **15–22 min/day** total | 1 min Primer + 12–16 min Reading + 3–4 min Dual-Lens Cards + 1 min Teach-It-Back / Recall. |
| Daily Threading | 1 Primary Chronological OT/NT Arc + 1 Anchor (Psalm, Proverb, or NT pericope) | Keeps poetry/wisdom or Christological threads active even during dense OT sections. |

**Grace Day Mechanics (Every 7th Day: Days 7, 14, ... 364):**
- On-schedule readers use Grace Days for **consolidation**: reviewing the week's SM-2 cards, practicing the weekly CSB fading-word memory verse, inspecting one curated Primary-Source Parallel or Synchrony Timeline deep dive, or revisiting the week's Honest Doubt Inbox.
- Readers who miss 1–2 days simply **absorb them into the next Grace Day**—no crimson "2 Days Behind" shame badge, no forced double-length catch-up marathons.
- **Day 365 (Capstone Synthesis):** Re-reads Genesis 1:1–5 paired with John 1:1–14 and Revelation 21–22 to close the 66-book arc, plus an exportable annual study & Cross-Year Echoes summary.

### 2.2 Alternate Reading Plan Modes

Users can switch plans cleanly (all plans implement the same `ReadingPlan` interface and guarantee 1,189/1,189 chapter coverage):

| Plan Mode | Structure | Daily Commitment | Best For |
| :--- | :--- | :--- | :--- |
| **Hybrid Chronological (Default)** | Historical sequence + daily Psalm/NT anchor + 52 Grace Days | ~18–22 min/day | First-time or full-context finishers seeking narrative coherence. |
| **Canonical Cover-to-Cover** | Genesis 1 → Revelation 22 in traditional Protestant order + 25 monthly buffers | ~16–20 min/day | Observing canonical shaping and literary book order. |
| **M'Cheyne (1-Year Adapted)** | 4 parallel streams (OT Hist, OT Wisdom/Prophets, Gospels/Acts, Epistles) | ~20–25 min/day | Deep cross-testament echoing every single morning/evening. |
| **Literary / Thematic** | Grouped by genre: Narrative, Law, Poetry/Wisdom, Prophets, Gospels, Epistles, Apocalyptic | ~15–20 min/day | Readers focusing on literary structure and genre-specific hermeneutics. |

### 2.3 Four-Stage Retention Pedagogy

Every active day follows a fixed cognitive loop designed to move passages from passive exposure to durable memory:

1. **Pre-Read Primer (60 seconds):** Three scannable chips before text opens: *Where we are on the timeline*, *One literary lens to notice* (e.g., chiasm, repetition, inclusio), and *One heart posture question*.
2. **Undistracted Dual-Lens Reading (12–16 minutes):** Full-bleed candlelit serif text in **CSB** (via your CSB Adapter or Physical CSB Companion Mode) with bundled WEB/KJV/ASV fallback. Subtle inline markers reveal Intertextuality echoes, Chiasm diagrams, and Strong's lemmas only in `ACADEMIC` mode.
3. **Dual-Lens Synthesis Cards (3–4 minutes):**
   - **Faith Card:** Key theological thread, Christological/redemptive-historical connection, a 3-step *Lectio Divina* prompt (`Lectio` / `Meditatio` / `Oratio`), guided prayer starter, and **Cross-Year Echoes** surfacing prior notes/prayers tagged with matching themes (e.g., *covenant*, *exile*, *grace*, *lament*).
   - **Academic Card:** Historical/ANE/Second Temple background, structural outline (chiasm/genre), 1–3 featured original-language word studies, manuscript note (MT/LXX/DSS or NT papyri), **Primary-Source Parallel Shelf** excerpt, and **Interpretive Traditions Switcher**.
4. **60-Second "Teach It Back" + Active Recall -> SM-2 Queue:**
   - **Teach It Back:** One compact sentence prompt (*"Explain today's passage to a curious friend in 1–2 sentences"*), saved locally and timestamped for future Cross-Year Echo resurfacing.
   - **Fading-Word Memorization (1 Key CSB Verse / Week):** Progressive blank-out drill across 4 stages (Full -> 25% Masked -> 55% Masked -> First-Letter Skeleton -> Blind Recall).
   - **SM-2 Flashcards:** 2–3 low-friction recall cards rated (`Again`, `Hard`, `Good`, `Easy`) feeding the offline SM-2 queue.

---

## 3. Core Features & Interaction Engines

### 3.1 Interactive Dual-Lens Reader
- **Top Bar (minimal, auto-hides on scroll):** Passage title (`Genesis 1`), reading progress hairline, active translation badge (`CSB` / `WEB` fallback), and the **`FAITH | ACADEMIC` segmented pill**.
- **Seamless Lens Transitions:**
  - `FAITH` mode: Pure serif scripture, soft amber verse numbers, subtle margin indicator for journal notes, Cross-Year Echo badges, and gentle devotional callouts.
  - `ACADEMIC` mode: Exposes genre/structure section dividers (e.g., `Day 1–3: Forming` vs `Day 4–6: Filling`), inline Hebrew poetry / chiasm diagram toggle, subtle dotted underlines on keyed Hebrew/Aramaic/Greek lemmas, superscript manuscript variant markers (`†`), and OT->NT intertextuality echo chips.
- **Tap-to-Inspect Lexicon Drawer (Bottom Sheet):** Tapping any underlined word opens a thumb-reachable sheet displaying the original script (RTL Hebrew/Aramaic or polytonic Greek), transliteration, Strong's number (`H1254` / `G3056`), morphological parse tag, concise gloss, semantic domain, usage frequency in the canon, and a one-tap `+ Add to SM-2 Deck` button.

### 3.2 Translation Strategy: Primary CSB + Optimal Equivalence Study Pairing

**Why CSB + Literal/Interlinear Works So Well:**  
The **Christian Standard Bible (CSB)** uses **Optimal Equivalence**—translating as literally as possible where natural English allows, and shifting to dynamic phrasing only where literal word-for-word rendering would obscure the original meaning. Pairing **CSB** as your primary reading column with a secondary **literal/interlinear column** (`ASV` / `KJV` + Strong's Hebrew/Greek lemmas & morphology) gives you the best of both worlds: smooth, faithful readability in `FAITH` mode, and immediate structural/lexical transparency in `ACADEMIC` mode.

| Tier | Translation | Bundled? | Role in CANON |
| :--- | :--- | :--- | :--- |
| **Primary (Configured)** | **CSB** (Christian Standard Bible) | **No** (copyright-protected) | Default UI label, reader header, memory verse target, and Physical Companion anchor. Loaded via the first-class **CSB Adapter**. |
| **Baseline Public Domain** | **WEB** (World English Bible) | Yes (100% offline) | Clean modern fallback when no CSB adapter module/API is attached yet. |
| **Literal / Historical PD** | **ASV** & **KJV** | Yes (100% offline) | Secondary literal comparison column (`ASV`) and Strong's concordance anchor (`KJV`). |
| **Other User Modules** | ESV, NRSVue, NIV, NASB | No | Optional user-supplied API or legally owned local JSON/USFM/OSIS module import. |

**First-Class CSB Adapter Modes (`src/engines/csbAdapter.ts`):**
1. **API Provider Mode:** User enters their own authorized API key (e.g., API.Bible with an authorized CSB Bible ID) stored securely in device keychain/encrypted local settings. Responses are cached only per provider terms.
2. **Local Authorized Module Mode:** Import a legally owned personal JSON/USFM/OSIS module file from device storage for 100% offline CSB reading.
3. **Physical CSB Companion Mode (Zero Friction, Zero Key Needed):** Toggle `Reading Physical CSB` in the Reader header. CANON dims the inline placeholder text and transforms the reader into a clean **Verse-Range Companion Sheet**—showing section headings, chapter markers, Strong's word cards, chiasm diagrams, Cross-Year Echoes, and Audio/Notes triggers synchronized right alongside your print CSB Bible.
4. **Manual Paste / Quote Sync:** Quick paste box for capturing the exact CSB verse wording for your weekly **Fading-Word Memorization** card or journal quote.

### 3.3 Interactive Timeline, Synchrony & Historical Map Engine
- Every `DailyPlanEntry` links to `TimelineEvent`, `MapLocation`, and `SynchronyEntity` records.
- **Era Timeline Scrubber:** Horizontal rail spanning *Primeval/ANE*, *Patriarchs*, *Exodus & Judges*, *United & Divided Monarchy*, *Exile & Return*, *Second Temple / Intertestamental*, and *Greco-Roman & Apostolic*.
- **Offline Vector Map:** Lightweight bundled TopoJSON/SVG Mediterranean & Levant base map with ancient coastline approximations, trade routes (*Via Maris*, *King's Highway*), and clickable pins linked back to chapters read.

### 3.4 Six Deep-Learning Upgrades (v1.1.0)

#### Upgrade 1 — Intertextuality & Chiasm Maps
- **OT -> NT Echo & Quotation Graph:** Inline margin chips distinguish `QUOTATION` (direct citation), `ALLUSION` (deliberate verbal echo), `ECHO` (subtle motif), and `TYPOLOGY` (pattern/fulfillment), with one-tap split preview so you can jump to Genesis 1 while reading John 1 without losing your place.
- **Inline Hebrew Poetry & Chiasm Renderer:** Clean CSS/SVG bracketed indentation diagrams showing concentric symmetry (`A / B / C / B' / A'`), pivot centers highlighted in burnished antique gold (`#D4A553`), and parallel Hebrew couplets (synonymous, antithetic, synthetic).

#### Upgrade 2 — Primary-Source Parallel Shelf
- Inside the `ACADEMIC` drawer, a calm horizontal shelf presents short, fair-use/public-domain **primary-source excerpts** from the ancient world right beside the biblical passage:
  - *ANE:* **Enûma Eliš**, **Atrahasis**, **Code of Hammurabi**, **Egyptian Instruction of Amenemope**, **Cyrus Cylinder**, **Mesha Stele**.
  - *Second Temple & DSS:* **1 Enoch**, **Sirach (Ben Sira)**, **Dead Sea Scrolls** (`4QGen-b`, `1QIsa-a`, Community Rule), **Philo of Alexandria**, **Flavius Josephus**.
- Each card states: *Source & Date*, *Relevant Biblical Passage*, *Short Excerpt*, *Shared Motif*, and *Key Theological Contrast* (so similarities and sharp biblical divergences are both crystal clear).

#### Upgrade 3 — Interpretive Traditions Switcher
- For genuinely debated or layered passages, segmented comparison tabs let you inspect perspectives **without flattening nuance**:
  - **Catholic** (magisterial / patristic / sacramental emphasis)
  - **Eastern Orthodox** (patristic / liturgical / theosis emphasis)
  - **Reformed / Evangelical** (covenantal / redemptive-historical emphasis)
  - **Historical-Grammatical / Critical** (ANE/Second Temple literary-historical focus)
- Every tab requires `primaryEvidence` (specific textual, grammatical, or historical grounds) rather than vague caricatures.

#### Upgrade 4 — Synchrony Timeline & People/Place Graph
- **King / Prophet Overlap Synchrony View:** Dual-track horizontal Gantt-style lanes showing Northern Kingdom (Israel) kings, Southern Kingdom (Judah) kings, simultaneous writing prophets (e.g., Hosea/Amos vs Isaiah/Micah), and surrounding empires (Assyria, Babylon, Persia, Greece, Rome).
- **Tappable Character Family Trees & City Profiles:** Clean node-link cards for patriarchal, royal, Herodian, and apostolic lineages (with role badges and first/last mention refs), paired with ancient city profiles (elevation, region, trade role, key events).

#### Upgrade 5 — Honest Doubt / Hard Questions Inbox
- A dedicated low-judgment parking lot accessible via a subtle `?` icon inside the Reader or from the `Notes` tab.
- When you hit a confusing, disturbing, or seemingly contradictory passage (e.g., Canaanite conquest texts, imprecatory Psalms, Synoptic timeline differences, Genesis 1 & science), tap **`Park Question`**.
- Each inbox item stores: the passage ref, your raw honest question, status (`OPEN` | `EXPLORING` | `RESOLVED_ENOUGH` | `HOLDING_IN_TENSION`), and linked **Pastoral Note** + **Scholarly Note** slots so questions are respected rather than rushed or glossed over.

#### Upgrade 6 — 60-Second "Teach It Back" + Fading-Word Memorization + Cross-Year Echoes
- **60-Second "Teach It Back":** End-of-day single-card prompt capturing your own 1–2 sentence explanation of the passage's core idea—the highest-yield active recall habit for long-term retention.
- **Fading-Word Memorization Drill (CSB Target):** One key verse per week rendered across 5 progressive stages (`0: Full`, `1: 25% Masked`, `2: 55% Masked`, `3: First-Letter Skeleton`, `4: Blind Type/Speak`), targeting your configured CSB text (with manual paste sync or WEB fallback if CSB isn't loaded yet).
- **Cross-Year Echoes:** Deterministic local theme-matching engine (`covenant`, `exile`, `grace`, `lament`, `temple`, `wisdom`, `kingdom`, `new_creation`, `justice`, `rest`) that quietly surfaces relevant prior journal reflections, answered prayers, and "Teach It Back" entries whenever that theme returns weeks or months later.

### 3.5 Spaced-Repetition (SM-2) Key Concepts Deck
- Tracks six card categories: `LEXICON`, `TIMELINE`, `COVENANT`, `LITERARY`, `BOOK_THEME`, and `PRIMARY_SOURCE`.
- Implements exact SuperMemo-2 (SM-2) math with ease factor floor `1.3` and configurable daily new-card cap (default `10/day`).
- Cards with `intervalDays >= 180` transition to `Mature` and appear quietly on Grace Days.

### 3.6 Personal Reflection Journal, Prayer Log & Audio-Read Sync
- **Local-First Markdown Notes:** Supports `[[John 1:14]]` two-way links, theme tags (`#grace`, `#lament`), prayer lifecycle (`ACTIVE`, `ANSWERED`, `ONGOING`), and optional **AES-GCM (`PBKDF2`) encryption** for private prayer logs.
- **Audio-Read / Commute Sync Mode:** Capacitor TTS (`@capacitor-community/text-to-speech`) on Android and Web SpeechSynthesis on Windows `.exe` (`0.9x–1.15x` speed), plus local `.mp3`/`.m4b` chapter audio linking with `{ passageRef, timestampSec }` bookmarking.

---

## 4. Visual Design System — Candlelit Editorial

Designed for late-night and early-morning reading on the **Samsung Galaxy S26 Ultra OLED panel** without eye strain, neon colors, or visual clutter.

### 4.1 Color Tokens

| Token | Hex / Value | Usage & Contrast Note |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0E0F12` | Deep warm obsidian-charcoal primary canvas (gentle OLED black without harsh halation). |
| `--bg-surface` | `#16181D` | Elevated cards, bottom sheets, segmented pill track, Parallel Shelf cards. |
| `--bg-surface-hover` | `#1E2128` | Active pressed state, lexicon row highlight, tradition tab hover. |
| `--glow-candle` | `radial-gradient(ellipse at 50% 0%, rgba(212, 165, 83, 0.08) 0%, transparent 65%)` | Subtle ambient warmth behind reading headers; never flashy or animated. |
| `--text-primary` | `#F6F1E7` | Warm ivory scripture & headline text (~16.4:1 contrast vs `#0E0F12`). |
| `--text-secondary` | `#94A3B8` | Slate secondary metadata, dates, morphology glosses (~7.3:1 contrast vs `#0E0F12`). |
| `--text-muted` | `#7D8898` | Inactive nav icons, footer labels, masked memorization blanks. |
| `--accent-gold` | `#D4A553` | Burnished antique gold: active lens pill, CSB badge, chiasm pivot center, verse numbers, Grace markers. |
| `--accent-gold-soft` | `rgba(212, 165, 83, 0.14)` | Subtle selected badge fill or underlined lexicon hover background. |
| `--accent-sage` | `#7E9A84` | Muted sage indicator for `FAITH` lens markers, answered prayers, Cross-Year Echoes. |
| `--accent-slate-blue` | `#7E95B1` | Muted academic blue-slate indicator for `ACADEMIC` lens tags, primary-source excerpts, manuscript notes. |
| `--accent-amber-muted` | `#B88652` | Quiet warm amber indicator for **Honest Doubt / Hard Questions** holding-in-tension items (never harsh red). |
| `--border-hairline` | `1px solid rgba(246, 241, 231, 0.09)` | Crisp, restrained structural separation; zero heavy drop shadows. |

### 4.2 Typography Pairing

| Role | Font Family | Size / Line-Height / Tracking | Notes |
| :--- | :--- | :--- | :--- |
| **Scripture Body** | `Literata` or `Newsreader` | `19px` (adjustable `16–26px`) / `1.72` / `0em` | Literary editorial serif; generous line height for long-form comfort. |
| **Section / Book Titles** | `Newsreader` | `28px–34px` / `1.2` / `-0.015em` | Warm classical authority; subtle italic for subtitles/psalm superscriptions. |
| **UI & Commentary Prose** | `Inter` | `14px–16px` / `1.55` / `-0.005em` | Clean legibility for drawers, Faith/Academic cards, Tradition Switcher. |
| **Strong's / Refs / Morph** | `JetBrains Mono` | `11.5px–13px` / `1.4` / `+0.02em` | Crisp tabular alignment for `H1254`, `G3056`, `CSB`, `V-Qal-Perf-3ms`. |
| **Hebrew / Aramaic (RTL)** | `Noto Serif Hebrew` | `22px` / `1.8` | Explicit `dir="rtl"` and vowel pointing (niqqud) toggle. |
| **Koine Greek** | `Noto Serif` (polytonic) | `20px` / `1.65` | Preserves breathing marks and accents cleanly. |

### 4.3 Portrait-First Navigation & Layout (Galaxy S26 Ultra)

- **Slim Bottom Navigation Bar** (`height: 64px` + safe-area inset, blurred translucent `#0E0F12/88` with top `1px` hairline):
  1. **Today:** Active daily primer, chapter checklist, CSB reading trigger, Cross-Year Echo chip, dual-lens summary cards, 60-sec "Teach It Back", Grace Day status.
  2. **Read:** Full-screen Dual-Lens scripture reader, `FAITH | ACADEMIC` segmented toggle, Translation Compare (`CSB` + literal `ASV`/`KJV` + Physical Companion toggle), inline Chiasm & Intertextuality view, Lexicon bottom sheet, Primary-Source Parallel Shelf, `?` Park Question button, Audio bar.
  3. **Study:** SM-2 review deck, Fading-Word Memorization drill (CSB), Interactive Era & **Synchrony Timeline** (kings/prophets), **People/Place Graph**, Offline Levant/Mediterranean Map, Book Overviews.
  4. **Notes:** Personal Journal, Prayer Log, **Honest Doubt / Hard Questions Inbox**, **Cross-Year Echoes** timeline, saved highlights, tags, export/backup triggers.
- **Desktop / DeX Scaling (`>= 1024px`):** Bottom nav collapses into a slim `220px` left rail with true side-by-side CSB + Literal/Interlinear comparison and persistent Academic/Tradition drawer.

---

## 5. Complete TypeScript & JSON Data Schema (v1.1.0)

### 5.1 Core TypeScript Interfaces (`src/types/canon.ts`)

```typescript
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
```

### 5.2 Sample JSON Record 1 — Old Testament (Day 1: Genesis 1)

```json
{
  "dayNumber": 1,
  "weekNumber": 1,
  "isGraceDay": false,
  "isCapstoneDay": false,
  "title": "In the Beginning: Order from Chaos",
  "subtitle": "Creation Prologue & Covenant Cosmology",
  "estimatedMinutes": 18,
  "themes": ["creation", "temple", "rest", "new_creation"],
  "primaryRefs": [
    {
      "bookId": "GEN",
      "bookName": "Genesis",
      "chapter": 1,
      "verseStart": 1,
      "verseEnd": 31,
      "testament": "OT",
      "estimatedWords": 797
    }
  ],
  "anchorRefs": [
    {
      "bookId": "PSA",
      "bookName": "Psalm",
      "chapter": 19,
      "verseStart": 1,
      "verseEnd": 6,
      "testament": "OT",
      "estimatedWords": 115
    }
  ],
  "primer": {
    "timelineAnchor": "Primeval Prologue — written and heard against the backdrop of Ancient Near Eastern (ANE) creation epics.",
    "literaryLens": "Watch the two-triad symmetry: Days 1–3 form empty realms; Days 4–6 fill those exact realms with rulers and life.",
    "heartPostureQuestion": "Before God asks humanity to do anything, what does He speak over His world?"
  },
  "segments": [
    {
      "id": "gen-1-1-5",
      "ref": {
        "bookId": "GEN",
        "bookName": "Genesis",
        "chapter": 1,
        "verseStart": 1,
        "verseEnd": 5,
        "testament": "OT",
        "estimatedWords": 95
      },
      "heading": "Prologue & Day 1: Light Separated from Darkness",
      "genre": "COSMOGONY_NARRATIVE",
      "structuralLabel": "Triad A — Day 1 (Realm: Light / Time)",
      "translationText": {
        "WEB": "In the beginning, God created the heavens and the earth. The earth was formless and empty. Darkness was on the surface of the deep and God’s Spirit was hovering over the surface of the waters. God said, \"Let there be light,\" and there was light."
      },
      "taggedTerms": [
        { "surfaceWord": "created", "lexiconId": "H1254", "verseNumber": 1 },
        { "surfaceWord": "formless", "lexiconId": "H8414", "verseNumber": 2 },
        { "surfaceWord": "Spirit", "lexiconId": "H7307", "verseNumber": 2 }
      ],
      "crossReferences": [
        {
          "targetRef": "John 1:1-5",
          "direction": "OT_TO_NT",
          "relationship": "ECHO",
          "note": "John opens with the identical Greek phrase 'En archē' (from LXX Gen 1:1) to frame Jesus as the Word of new creation."
        },
        {
          "targetRef": "Psalm 33:6",
          "direction": "INTRATESTAMENTAL",
          "relationship": "THEMATIC_PARALLEL",
          "note": "Heavens formed by the word (dābār) and breath/spirit (rûaḥ) of the LORD."
        }
      ],
      "chiasmDiagram": {
        "id": "chiasm-gen-1-triads",
        "title": "Two-Triad Forming & Filling Symmetry",
        "patternType": "TWO_TRIAD_SYMMETRY",
        "nodes": [
          { "label": "Day 1", "verseRange": "vv. 3-5", "summary": "Light & Time (Forming)", "depth": 0 },
          { "label": "Day 2", "verseRange": "vv. 6-8", "summary": "Sky & Waters (Forming)", "depth": 1 },
          { "label": "Day 3", "verseRange": "vv. 9-13", "summary": "Dry Land & Plants (Forming)", "depth": 2 },
          { "label": "Day 4", "verseRange": "vv. 14-19", "summary": "Sun, Moon, Stars (Filling Day 1)", "depth": 0 },
          { "label": "Day 5", "verseRange": "vv. 20-23", "summary": "Birds & Sea Life (Filling Day 2)", "depth": 1 },
          { "label": "Day 6", "verseRange": "vv. 24-31", "summary": "Animals & Humanity (Filling Day 3)", "depth": 2 },
          { "label": "Day 7", "verseRange": "2:1-3", "summary": "Sabbath Enthronement & Rest", "depth": 3, "isPivot": true }
        ]
      }
    }
  ],
  "faithReflection": {
    "id": "faith-day-001",
    "passageRef": "Genesis 1:1-31",
    "theologicalArc": "Genesis 1 replaces cosmic anxiety with goodness. Unlike rival ancient myths where the world emerges from divine violence, the biblical God speaks order into being out of peaceful abundance and declares it 'very good' (tôb me'ōd).",
    "christologicalConnection": "The voice that says 'Let there be light' foreshadows the incarnate Word (John 1:4–9) and Paul's promise that God shines the light of the knowledge of His glory in the face of Christ (2 Corinthians 4:6).",
    "lectioDivina": {
      "lectioPrompt": "Notice how often the phrase 'And God said... and it was so... and God saw that it was good' repeats.",
      "meditatioPrompt": "Where in your week feels 'formless and empty' right now, awaiting God's ordering voice rather than frantic control?",
      "oratioPrompt": "Pray a brief prayer releasing one area of disorder to the Creator who brings light out of darkness."
    },
    "guidedPrayer": "Creator of heaven and earth, thank You that my life does not begin in chaos or striving, but in Your spoken goodness. Hover over my unsettled places today and bring Your quiet light. Amen.",
    "keyMemoryVerse": {
      "ref": "Genesis 1:1",
      "text": "In the beginning, God created the heavens and the earth.",
      "translation": "WEB",
      "preferredTarget": "CSB"
    }
  },
  "academicNotes": [
    {
      "id": "acad-gen-1",
      "passageRef": "Genesis 1:1-31",
      "eraContext": "Composed and read within the Ancient Near Eastern world, Genesis 1 directly demythologizes Mesopotamian texts such as Enûma Eliš. Instead of warring gods fashioning earth from a slain sea dragon (Tiamat), the Hebrew text presents a single sovereign deity bringing order effortlessly—even demoting the sun and moon to unnamed 'greater and lesser lights' (lamps) rather than astral deities.",
      "literaryStructure": "Highly stylized elevated prose built around a 6+1 liturgical framework: Days 1–3 resolve 'formless' (tōhû) by establishing realms (light/dark, sky/sea, land); Days 4–6 resolve 'empty' (bōhû) by assigning inhabitants (luminaries, birds/fish, land creatures/humanity), culminating in the royal rest of Day 7 (Gen 2:1–3).",
      "keyTerms": [
        {
          "id": "H1254",
          "strongsNumber": "H1254",
          "language": "HEBREW",
          "lemma": "בָּרָא",
          "transliteration": "bārāʾ",
          "pronunciation": "baw-raw'",
          "morphologyExample": "V-Qal-Perf-3ms",
          "partOfSpeech": "Verb",
          "shortGloss": "create, shape, initiate",
          "semanticRange": "Reserved exclusively in the Hebrew Bible (Qal/Niphal stems) for divine activity—emphasizing unique sovereign origination and functional ordering.",
          "occurrenceCount": 54,
          "usageNote": "Does not explicitly mention materials here; pairs naturally with the functional framing of cosmos as sacred temple."
        },
        {
          "id": "H8414",
          "strongsNumber": "H8414",
          "language": "HEBREW",
          "lemma": "תֹּהוּ",
          "transliteration": "tōhû",
          "pronunciation": "to'-hoo",
          "morphologyExample": "N-ms",
          "partOfSpeech": "Noun",
          "shortGloss": "formless, wilderness, unproductive waste",
          "semanticRange": "Conveys uninhabited, unorganized space (often translated 'wasteland' in Deut 32:10; Isa 45:18) rather than pure nothingness.",
          "occurrenceCount": 20,
          "usageNote": "Paired with bōhû (H922, 'empty') in rhyming hendiadys (tōhû wābōhû) to express 'wild and waste' before ordering."
        },
        {
          "id": "H7307",
          "strongsNumber": "H7307",
          "language": "HEBREW",
          "lemma": "רוּחַ",
          "transliteration": "rûaḥ",
          "pronunciation": "roo'-akh",
          "morphologyExample": "N-fsc",
          "partOfSpeech": "Noun",
          "shortGloss": "Spirit, wind, breath",
          "semanticRange": "Context governs whether read personally ('Spirit of God') or elementally ('mighty wind'); later biblical theology deeply integrates both.",
          "occurrenceCount": 378,
          "usageNote": "The participle 'hovering' (mĕraḥepet) echoes an eagle fluttering over its young in Deut 32:11."
        }
      ],
      "manuscriptNotes": [
        {
          "verseRef": "Genesis 1:1",
          "witnesses": ["MT", "LXX", "DSS"],
          "variantSummary": "Masoretic pointing of bĕrēʾšît allows both an independent clause ('In the beginning, God created...') and a temporal dependent clause ('When God began to create...'). Dead Sea Scroll fragment 4QGen-b confirms the consonantal text is stable across millennia.",
          "significance": "MODERATE"
        }
      ],
      "primarySources": [
        {
          "id": "ps-enuma-elish-iv",
          "title": "Enûma Eliš (Tablet IV)",
          "corpus": "ANE",
          "dateLabel": "c. 1100 BCE",
          "biblicalRef": "Genesis 1:2, 6-10",
          "excerptSummary": "Marduk splits the slain goddess Tiamat ('the deep') in two like a dried fish, forming the sky from one half and earth from the other.",
          "sharedMotif": "Tiamat is linguistically cognate with Hebrew těhôm ('the deep') in Gen 1:2.",
          "theologicalContrast": "Genesis replaces violent theomachy and human slave labor with effortless sovereign speech and humanity bearing the divine image."
        }
      ],
      "interpretiveTraditions": [
        {
          "tradition": "CATHOLIC",
          "label": "Catholic",
          "summary": "Affirms creation ex nihilo and divine goodness while welcoming literary/historical-critical genre reading; Genesis teaches theological truth about Creator and creature, not a science textbook.",
          "primaryEvidence": "Catechism of the Catholic Church §§279–349; Augustine's De Genesi ad Litteram (non-literal simultaneous creation)."
        },
        {
          "tradition": "EASTERN_ORTHODOX",
          "label": "Eastern Orthodox",
          "summary": "Frames Genesis 1 liturgically as the cosmos becoming a sacramental icon of God's glory, culminating in the mystical rest of the seventh day.",
          "primaryEvidence": "Basil's Hexaemeron; Maximus the Confessor on cosmic liturgy and logoid harmony."
        },
        {
          "tradition": "REFORMED_EVANGELICAL",
          "label": "Reformed / Evangelical",
          "summary": "Encompasses Traditional 24-hour, Day-Age, and Literary Framework readings, united on divine sovereignty, historic fall, and covenant headship.",
          "primaryEvidence": "Triad symmetry (Days 1–3 vs 4–6) alongside lexical study of yôm and 'evening and morning' refrains."
        },
        {
          "tradition": "HISTORICAL_CRITICAL",
          "label": "Historical-Critical",
          "summary": "Analyzes Gen 1:1–2:3 as a carefully structured Priestly liturgical prologue responding to Babylonian exile myths and centering Sabbath rhythm.",
          "primaryEvidence": "Stylistic shifts between Gen 1 (ʾĕlōhîm, cosmic order) and Gen 2:4b (YHWH ʾĕlōhîm, intimate garden narrative); ANE temple-inauguration parallels."
        }
      ],
      "sourceCitations": [
        "Biblia Hebraica Stuttgartensia (MT)",
        "4QGen-b (Dead Sea Scrolls)",
        "Enûma Eliš (ANET / public-domain translation)",
        "Brown-Driver-Briggs Hebrew Lexicon (H1254, H8414, H7307)"
      ]
    }
  ],
  "teachBackPrompt": "In 1–2 sentences, how does Genesis 1's view of God and humanity differ from ancient myths like Enûma Eliš?",
  "memorizationTarget": {
    "id": "mem-week-01",
    "weekNumber": 1,
    "verseRef": "Genesis 1:1",
    "preferredTranslation": "CSB",
    "activeText": "In the beginning, God created the heavens and the earth.",
    "currentStage": 0,
    "mastered": false
  },
  "timelineEventIds": ["evt-primeval-prologue"],
  "mapLocationIds": ["loc-levant-ane", "loc-mesopotamia-babylon"],
  "recallQuizIds": ["card-h1254-bara", "card-gen1-triad"]
}
```

### 5.3 Sample JSON Record 2 — New Testament (Day 268: John 1:1–18)

```json
{
  "dayNumber": 268,
  "weekNumber": 39,
  "isGraceDay": false,
  "isCapstoneDay": false,
  "title": "The Word Made Flesh",
  "subtitle": "New Creation Prologue in John's Gospel",
  "estimatedMinutes": 16,
  "themes": ["incarnation", "new_creation", "grace", "temple", "wisdom"],
  "primaryRefs": [
    {
      "bookId": "JHN",
      "bookName": "John",
      "chapter": 1,
      "verseStart": 1,
      "verseEnd": 18,
      "testament": "NT",
      "estimatedWords": 318
    }
  ],
  "anchorRefs": [
    {
      "bookId": "PRO",
      "bookName": "Proverbs",
      "chapter": 8,
      "verseStart": 22,
      "verseEnd": 31,
      "testament": "OT",
      "estimatedWords": 170
    }
  ],
  "primer": {
    "timelineAnchor": "Late 1st-century Greco-Roman world (c. 90–95 CE, likely Ephesus), bridging Second Temple Jewish wisdom and Greek philosophical vocabulary.",
    "literaryLens": "Look for the concentric chiasm centering on vv. 12–13: those who receive the Word are reborn as children of God.",
    "heartPostureQuestion": "How does it reshape your faith that God did not merely send a message, but moved into the neighborhood?"
  },
  "segments": [
    {
      "id": "jhn-1-1-14",
      "ref": {
        "bookId": "JHN",
        "bookName": "John",
        "chapter": 1,
        "verseStart": 1,
        "verseEnd": 18,
        "testament": "NT",
        "estimatedWords": 318
      },
      "heading": "Prologue Hymn: The Eternal Logos & Incarnation",
      "genre": "PROLOGUE_HYMN",
      "structuralLabel": "Chiasm Center (vv. 12-13) -> Climax (vv. 14-18)",
      "translationText": {
        "WEB": "In the beginning was the Word, and the Word was with God, and the Word was God. ... The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth."
      },
      "taggedTerms": [
        { "surfaceWord": "Word", "lexiconId": "G3056", "verseNumber": 1 },
        { "surfaceWord": "lived", "lexiconId": "G4637", "verseNumber": 14 }
      ],
      "crossReferences": [
        {
          "targetRef": "Genesis 1:1",
          "direction": "NT_TO_OT",
          "relationship": "ECHO",
          "note": "Identical opening words 'En archē' establish Jesus' incarnation as the decisive new creation."
        },
        {
          "targetRef": "Exodus 33:18-34:6",
          "direction": "NT_TO_OT",
          "relationship": "TYPOLOGY",
          "note": "'Full of grace and truth' echoes Hebrew ḥesed we'ĕmet ('steadfast love and faithfulness') spoken to Moses at Sinai."
        },
        {
          "targetRef": "Proverbs 8:22-30",
          "direction": "NT_TO_OT",
          "relationship": "THEMATIC_PARALLEL",
          "note": "Lady Wisdom's pre-existent agency in creation informs John's portrait of the Logos."
        }
      ],
      "chiasmDiagram": {
        "id": "chiasm-john-1-prologue",
        "title": "Concentric Chiasm of the Johannine Prologue",
        "patternType": "CHIASM",
        "nodes": [
          { "label": "A", "verseRange": "vv. 1-2", "summary": "Pre-existent Word with God", "depth": 0 },
          { "label": "B", "verseRange": "vv. 3-5", "summary": "Creation & Light in Darkness", "depth": 1 },
          { "label": "C", "verseRange": "vv. 6-8", "summary": "Witness of John the Baptist", "depth": 2 },
          { "label": "D", "verseRange": "vv. 9-11", "summary": "Light Coming to His Own", "depth": 3 },
          { "label": "E", "verseRange": "vv. 12-13", "summary": "Rebirth as Children of God", "depth": 4, "isPivot": true },
          { "label": "D'", "verseRange": "v. 14", "summary": "The Word Tabernacled in Flesh", "depth": 3 },
          { "label": "C'", "verseRange": "v. 15", "summary": "Witness of John the Baptist", "depth": 2 },
          { "label": "B'", "verseRange": "vv. 16-17", "summary": "Grace & Truth Outpouring", "depth": 1 },
          { "label": "A'", "verseRange": "v. 18", "summary": "Only God Makes the Father Known", "depth": 0 }
        ]
      }
    }
  ],
  "faithReflection": {
    "id": "faith-day-268",
    "passageRef": "John 1:1-18",
    "theologicalArc": "John collapses the distance between transcendence and intimacy. The eternal Creator who spoke galaxies into being chooses vulnerability—flesh (sarx)—to make the invisible God known (exēgēsato, v. 18, literally 'exegeted' Him to us).",
    "christologicalConnection": "Every major theme of John's Gospel enters here in miniature: light overcoming darkness, witness, grace upon grace, and Christ as the true living Tabernacle replacing stone and veil.",
    "lectioDivina": {
      "lectioPrompt": "Slow down at verse 14: 'The Word became flesh and tabernacled among us.' Let the contrast between eternal Word and fragile flesh sink in.",
      "meditatioPrompt": "If Jesus is the 'fullness of grace and truth'—not half grace, half truth—which of the two do you find harder to receive today?",
      "oratioPrompt": "Thank God that He is not distant from human frailty, and ask for eyes to recognize His glory in ordinary, humble spaces."
    },
    "guidedPrayer": "Living Word, You did not stay remote in unreachable light, but pitched Your tent among dust and sorrow. Help me receive both Your unyielding truth and Your inexhaustible grace today. Amen.",
    "keyMemoryVerse": {
      "ref": "John 1:14",
      "text": "The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.",
      "translation": "WEB",
      "preferredTarget": "CSB"
    }
  },
  "academicNotes": [
    {
      "id": "acad-jhn-1",
      "passageRef": "John 1:1-18",
      "eraContext": "Written in the late 1st century CE within a cosmopolitan Greco-Roman context (Ephesus), John's Logos bridges Second Temple Jewish Wisdom traditions (Proverbs 8, Sirach 24, Targumic Memra) and Hellenistic Jewish philosophy, notably Philo of Alexandria (c. 20 BCE–50 CE). John radically diverges from Philo and Stoicism by claiming the Logos actually became human flesh (sarx).",
      "literaryStructure": "A poised poetic-prose chiasm pivoting on vv. 12–13 (becoming children of God by receiving the Word) and climaxing in vv. 14–18 (incarnation, glory, grace and truth, revealing the Father).",
      "keyTerms": [
        {
          "id": "G3056",
          "strongsNumber": "G3056",
          "language": "GREEK",
          "lemma": "λόγος",
          "transliteration": "logos",
          "pronunciation": "log'-os",
          "morphologyExample": "N-NSM",
          "partOfSpeech": "Noun",
          "shortGloss": "Word, rational principle, self-expression",
          "semanticRange": "Encompasses Hebrew dābār (active creative decree), Second Temple Memra/Wisdom, and Greek cosmic reason—synthesized personally in Jesus.",
          "occurrenceCount": 330,
          "usageNote": "In v. 1c, 'theos ēn ho logos' uses an anarthrous pre-verbal predicate nominative (Colwell/Harner nuance): qualitative identification without equating Jesus with the entire person of the Father."
        },
        {
          "id": "G4637",
          "strongsNumber": "G4637",
          "language": "GREEK",
          "lemma": "σκηνόω",
          "transliteration": "skēnoō",
          "pronunciation": "skay-no'-o",
          "morphologyExample": "V-AAI-3S",
          "partOfSpeech": "Verb",
          "shortGloss": "dwell in a tent, tabernacle",
          "semanticRange": "Directly echoes the Greek LXX word skēnē ('tabernacle/tent of meeting'), tying Jesus' body to the Sinai sanctuary where God's Shekinah glory dwelled.",
          "occurrenceCount": 5,
          "usageNote": "Deliberately prepares the reader for John 2:19–21 where Jesus identifies Himself as the true temple."
        }
      ],
      "manuscriptNotes": [
        {
          "verseRef": "John 1:18",
          "witnesses": ["P66", "P75", "SIN", "VAT"],
          "variantSummary": "Early Alexandrian papyri (P66, P75, c. 175–225 CE) and major uncials (Sinaiticus, Vaticanus) read 'monogenēs theos' ('the unique/only God'), whereas later Byzantine manuscripts read 'monogenēs huios' ('the only Son'). Critical editions (NA28/SBLGNT) favor 'monogenēs theos' as the older and harder reading.",
          "significance": "HIGH"
        }
      ],
      "primarySources": [
        {
          "id": "ps-philo-logos",
          "title": "Philo of Alexandria — On Dreams & Confusion of Tongues",
          "corpus": "HELLENISTIC",
          "dateLabel": "c. 20 BCE–50 CE",
          "biblicalRef": "John 1:1, 14",
          "excerptSummary": "Philo calls the Logos God's 'firstborn son' and rational intermediary bridging the transcendent Creator and material universe.",
          "sharedMotif": "Uses Logos as a mediating divine figure active in creation and illumination.",
          "theologicalContrast": "For Philo, material flesh is inferior and the Logos stays incorporeal; John scandalously claims the Logos became flesh (sarx)."
        },
        {
          "id": "ps-sirach-24",
          "title": "Sirach (Ben Sira) 24:8-12",
          "corpus": "SECOND_TEMPLE",
          "dateLabel": "c. 180 BCE",
          "biblicalRef": "John 1:14",
          "excerptSummary": "Personified Wisdom is commanded by God: 'Make your dwelling (kataskēnōson) in Jacob,' taking up residence in Jerusalem's temple.",
          "sharedMotif": "Uses the identical Greek root (skēnō) linking Wisdom's dwelling to Israel's sanctuary.",
          "theologicalContrast": "Sirach identifies Wisdom with Torah; John announces that Wisdom/Logos now dwells personally in Jesus."
        }
      ],
      "interpretiveTraditions": [
        {
          "tradition": "CATHOLIC",
          "label": "Catholic",
          "summary": "Reads the Prologue as foundational for Nicene Christology, Trinitarian consubstantiality, and the sacramental principle that God communicates grace through visible flesh and matter.",
          "primaryEvidence": "P66/P75 'monogenēs theos' (v. 18) and 'became flesh' (v. 14)."
        },
        {
          "tradition": "EASTERN_ORTHODOX",
          "label": "Eastern Orthodox",
          "summary": "Proclaims John 1:1–17 as the triumphant Paschal Gospel reading—emphasizing deification (theosis): the Word becomes flesh so children of God share divine life (v. 12).",
          "primaryEvidence": "Liturgical placement at Easter Matins; vv. 12–13 pivot paired with 'fullness of grace' (v. 16)."
        },
        {
          "tradition": "REFORMED_EVANGELICAL",
          "label": "Reformed / Evangelical",
          "summary": "Highlights the contrast between Law given through Moses and grace/truth fulfilled through Jesus Christ, emphasizing divine initiative in regeneration (v. 13).",
          "primaryEvidence": "'Not born of natural descent... but of God' (v. 13) and Exodus 34:6 ḥesed we'ĕmet allusion (v. 14)."
        },
        {
          "tradition": "HISTORICAL_CRITICAL",
          "label": "Historical-Critical",
          "summary": "Debates whether the Prologue adapts a pre-existing Jewish-Christian hymn reworked around John the Baptist prose insertions (vv. 6–8, 15), bridging diaspora Wisdom and Greco-Roman philosophy.",
          "primaryEvidence": "Rhythmic meter changes around vv. 6–8 and 15; lexical parallels with Sirach 24, Targum Neofiti (Memra), and Philo."
        }
      ],
      "sourceCitations": [
        "SBL Greek New Testament (John 1:1-18)",
        "Papyrus 66 & Papyrus 75 apparatus",
        "Sirach 24 (LXX) & Philo of Alexandria",
        "BDAG Greek-English Lexicon (G3056, G4637)"
      ]
    }
  ],
  "teachBackPrompt": "In 1–2 sentences, why was John's claim that 'the Word became flesh' (sarx) shocking to both Greek philosophers and Second Temple Jewish readers?",
  "memorizationTarget": {
    "id": "mem-week-39",
    "weekNumber": 39,
    "verseRef": "John 1:14",
    "preferredTranslation": "CSB",
    "activeText": "The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.",
    "currentStage": 0,
    "mastered": false
  },
  "timelineEventIds": ["evt-gospel-ephesus"],
  "mapLocationIds": ["loc-ephesus", "loc-jerusalem-temple"],
  "recallQuizIds": ["card-g3056-logos", "card-jhn1-tabernacle"]
}
```

---

## 6. Offline-First Tech Stack & Sync Architecture

| Layer | Choice | Rationale |
| :--- | :--- | :--- |
| **UI & State** | React 18 + TypeScript + Vite + Tailwind CSS + Zustand | Fast iteration, strict compile-time typing, ultra-lean bundle, crisp CSS custom properties for Candlelit Editorial. |
| **Android Target** | Capacitor 6 (Android APK) | Native status/nav bar styling for Galaxy S26 Ultra OLED, local SQLite plugin, native TTS, file picker for CSB/audio/module imports. |
| **Windows Target (Optional)** | Tauri v2 (`.exe`) | Shares 100% of React/TS frontend; tiny binary (~10 MB) with native filesystem and SQLite access. |
| **Local Database** | SQLite (`@capacitor-community/sqlite` / `tauri-plugin-sql`), `sql.js`/IndexedDB fallback in web dev | Instant zero-network queries, transactional progress updates, full-text search (FTS5) across scripture, notes, and Hard Questions. |
| **Validation** | Zod | Runtime verification of imported reading plans, CSB/user-supplied translation modules, and sync snapshots. |
| **Cross-Device Sync** | Portable JSON snapshot export/import + optional **Private GitHub Repo Sync** (fine-grained PAT) | Zero servers, zero subscriptions, zero third-party cloud lock-in; human-readable diffable history. |
| **Testing** | Vitest + React Testing Library | Sub-second TDD verification of 1,189-chapter invariants, SM-2 math, Grace-day rescheduler, fading-word masker, and theme echo matcher. |

### 6.1 Project Folder Structure

```text
canon-app/
├── CLAUDE.md                        # Lean project rules, commands, invariants
├── package.json
├── vite.config.ts
├── capacitor.config.ts
├── src-tauri/                       # Optional Windows .exe wrapper (Tauri v2)
├── scripts/
│   └── verify-canon-coverage.ts     # CI check: 66 books / 1,189 chapters === 100%
├── public/
│   └── data/
│       ├── plans/
│       │   └── hybrid_chronological_365.json
│       ├── curriculum/              # Modular day packs (days_001_030.json, ...)
│       ├── translations/            # Public-domain only (web.json, kjv.json, asv.json)
│       └── geo/
│           ├── timeline_events.json
│           ├── synchrony_entities.json
│           └── levant_map_base.svg
├── src/
│   ├── main.tsx
│   ├── index.css                    # Candlelit Editorial CSS tokens & fonts
│   ├── types/
│   │   └── canon.ts                 # Complete TS interfaces (v1.1.0, Section 5.1)
│   ├── db/
│   │   ├── schema.sql               # SQLite tables + FTS5 index
│   │   ├── repository.ts            # Unified storage adapter (Capacitor/Tauri/Web)
│   │   └── crypto.ts                # Optional AES-GCM note/prayer encryption
│   ├── engines/
│   │   ├── sm2.ts                   # Pure SuperMemo-2 scheduler
│   │   ├── graceScheduler.ts        # Zero-guilt Grace Day rescheduler
│   │   ├── csbAdapter.ts            # CSB API / local module / Physical Companion seam
│   │   ├── memorization.ts          # Progressive 5-stage fading-word masker (CSB target)
│   │   ├── echoMatcher.ts           # Deterministic Cross-Year Theme Echo resurfacing
│   │   └── verseLinker.ts           # [[Gen 1:1]] Markdown two-way link parser
│   ├── store/
│   │   └── useCanonStore.ts         # Zustand store synced to local DB
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppShell.tsx         # Bottom nav (mobile) / Left rail (desktop)
│   │   │   └── LensToggle.tsx       # FAITH | ACADEMIC segmented pill
│   │   ├── reader/
│   │   │   ├── ScriptureReader.tsx  # Dual-lens CSB/PD reading view + Companion mode
│   │   │   ├── ChiasmBlock.tsx      # Inline symmetry & Hebrew poetry renderer
│   │   │   ├── PrimarySourceShelf.tsx
│   │   │   ├── TraditionSwitcher.tsx
│   │   │   ├── LexiconDrawer.tsx    # Bottom-sheet Hebrew/Greek Strong's inspector
│   │   │   ├── TranslationCompare.tsx
│   │   │   └── AudioBar.tsx         # TTS + local MP3 bookmark controls
│   │   ├── study/
│   │   │   ├── SM2ReviewView.tsx
│   │   │   ├── MemorizationDrillView.tsx
│   │   │   ├── SynchronyTimeline.tsx # King/prophet overlap + era scrubber
│   │   │   ├── PeopleGraphView.tsx  # Character family trees & city profiles
│   │   │   └── MapView.tsx
│   │   └── notes/
│   │       ├── JournalEditor.tsx    # Includes Teach-It-Back & Cross-Year Echo drawer
│   │       ├── HardQuestionsInbox.tsx
│   │       └── PrayerLog.tsx
│   └── pages/
│       ├── TodayPage.tsx
│       ├── ReadPage.tsx
│       ├── StudyPage.tsx
│       └── NotesPage.tsx
└── tests/
    ├── canonCoverage.test.ts        # Invariant: all 1,189 chapters, zero gaps
    ├── sm2.test.ts                  # SM-2 math, ease floor, due-date bounds
    ├── graceScheduler.test.ts       # Monotonicity, idempotency, guilt-free rollover
    ├── memorization.test.ts         # Fading-word deterministic masks & punctuation
    └── echoMatcher.test.ts          # Cross-Year Echo theme matching & ordering
```

---

## 7. Verification & Test Invariants

Claude Code **must** implement and pass these automated tests before declaring any milestone complete:

1. **Canon Coverage Invariant (`tests/canonCoverage.test.ts`):**
   - Union of all `primaryRefs` across active reading days (Days 1–364 excluding Grace Days) equals **exact Protestant 66-book canon: 1,189 chapters** (929 OT + 260 NT).
   - Zero missing chapters, zero accidental duplicate chapter assignments within `primaryRefs`.
   - Every `bookId` maps to a valid USFM 3-letter code within canonical bounds (`1 <= chapter <= maxChapters[bookId]`).
2. **SM-2 Algorithm Invariants (`tests/sm2.test.ts`):**
   - Quality `< 3` resets `repetitions = 0` and `intervalDays = 1`.
   - Quality `>= 3` progresses intervals: rep 0 -> `1`, rep 1 -> `6`, rep `>= 2` -> `Math.round(intervalDays * easeFactor)`.
   - `easeFactor` never drops below `1.3`.
   - `dueDate` is strictly monotonic and valid ISO `YYYY-MM-DD` across month/leap-year boundaries.
3. **Grace-Day Rescheduler Invariants (`tests/graceScheduler.test.ts`):**
   - Missing `N` days (`1 <= N <= 6`) shifts remaining schedule smoothly by consuming upcoming Grace Days first without ever producing negative counters or "overdue debt" alerts.
   - Rescheduler is **idempotent**: calling `rebalancePlan()` twice with identical completion state produces the exact same output schedule.
4. **Fading-Word Memorization Invariants (`tests/memorization.test.ts`):**
   - Stage `0` returns exact input text untouched; Stage `1` masks ~25% of content words; Stage `2` masks ~55%; Stage `3` retains exact first letter + underscores preserving punctuation; Stage `4` returns blank/hint-only state.
   - Deterministic output for identical `{ id, stage }` inputs so UI never flickers on re-render.
5. **Cross-Year Echo Matcher Invariants (`tests/echoMatcher.test.ts`):**
   - Excludes entries created on the same `dayNumber` so echoes always surface genuinely *prior* reflections.
   - Ranks matched themes deterministically by recency and overlap count.
6. **CSB Copyright Safety & Zod Validation:**
   - Automated scan ensures no copyrighted CSB verse corpus is committed inside `public/data/translations/` (only `WEB`, `KJV`, `ASV` public-domain baselines).
   - Every JSON day pack parses cleanly against Zod schemas mirroring `src/types/canon.ts`.

---

## 8. Copy-Pasteable Claude Code Kickoff Prompt (v1.1.0)

Paste the prompt below into Claude Code inside an empty `canon-app/` directory (ideally in **Plan Mode** first):

```text
We are building CANON (v1.1.0) — a zero-ads, zero-subscription, offline-first personal Bible-in-a-Year & dual-lens (FAITH + ACADEMIC) study app. Primary target: Samsung Galaxy S26 Ultra (Android APK via Capacitor, portrait-first). Optional companion: Windows .exe via Tauri v2.

Read the accompanying Canon_Design_Doc.md (v1.1.0) thoroughly and enter Plan Mode before writing code.

Core Architecture, Translation & Aesthetic Rules:
1. Stack: React + TypeScript + Vite + Tailwind CSS + Zustand + Zod + Vitest + Capacitor 6 (SQLite/IndexedDB repository layer with clean adapter seam for Tauri v2 later).
2. Primary Translation — CSB (Christian Standard Bible):
   - Configure CSB as the default primary translation label, UI header badge, memory verse target, and Physical Companion anchor.
   - NEVER bundle copyrighted CSB verse text in the repo. Bundle only public-domain baselines (WEB, KJV, ASV) and build src/engines/csbAdapter.ts supporting: (a) user-supplied API key (e.g., API.Bible), (b) local authorized JSON/USFM module import, (c) Physical CSB Companion Mode (zero-friction companion sheet without needing an API key), and (d) manual paste sync for memory verses.
   - Pair CSB's Optimal Equivalence reading view with a secondary literal/interlinear comparison column (ASV/KJV + Hebrew/Greek Strong's).
3. Aesthetic — Candlelit Editorial:
   - Canvas base: #0E0F12 with subtle warm radial candlelight glow at top
   - Scripture typography: #F6F1E7 in Literata / Newsreader (19px, 1.72 line height)
   - UI sans: Inter; Strong's/refs/morph: JetBrains Mono; RTL Hebrew: Noto Serif Hebrew
   - Burnished antique gold accent: #D4A553; sage: #7E9A84; academic slate-blue: #7E95B1; muted doubt amber: #B88652; 1px hairline borders; ZERO neon/AI glow clutter
   - Slim bottom nav (Today, Read, Study, Notes) optimized for one-handed thumb use.
4. Start by creating a concise CLAUDE.md documenting stack, commands, copyright rules, and test invariants.

Phase 1 (Foundation, Engines & Tests — build and verify first):
- Scaffold Vite + React + TS + Tailwind + Vitest + Capacitor config.
- Implement src/types/canon.ts matching v1.1.0 interfaces exactly.
- Implement pure engines with unit tests:
  - src/engines/sm2.ts + tests/sm2.test.ts (ease floor 1.3, interval math, leap-year safety)
  - src/engines/graceScheduler.ts + tests/graceScheduler.test.ts (idempotent, guilt-free rollover)
  - src/engines/csbAdapter.ts (Physical Companion, API key seam, local module import, PD fallback)
  - src/engines/memorization.ts + tests/memorization.test.ts (deterministic 5-stage fading-word masker)
  - src/engines/echoMatcher.ts + tests/echoMatcher.test.ts (Cross-Year Theme Echoes)
  - src/engines/verseLinker.ts ([[Gen 1:1]], [[John 1:14-18]])
  - tests/canonCoverage.test.ts verifying the 66-book / 1,189-chapter canonical manifest invariant.
- Seed public/data/curriculum/ with the two complete v1.1.0 sample day records (Day 1: Genesis 1 with H1254 bārāʾ, Enûma Eliš parallel, Tradition Switcher, Chiasm; Day 268: John 1:1–18 with G3056 logos, Philo/Sirach parallels, concentric chiasm) and validate with Zod.

Phase 2 (Interactive Dual-Lens UI & All 6 Deep-Learning Upgrades):
- Build AppShell (bottom nav mobile, left rail >=1024px) and LensToggle (FAITH | ACADEMIC).
- Build TodayPage (primer chips, chapter checklist, CSB status badge, Cross-Year Echo card, dual-lens summaries, 60-sec "Teach It Back" card, Grace Day status).
- Build ReadPage (dual-lens ScriptureReader, Physical CSB Companion toggle, TranslationCompare CSB vs ASV/KJV, ChiasmBlock inline diagrams, Intertextuality echo chips, LexiconDrawer bottom sheet, PrimarySourceShelf, TraditionSwitcher tabs, '?' Park Question button, AudioBar).
- Build StudyPage (SM2ReviewView, MemorizationDrillView targeting CSB text, SynchronyTimeline for king/prophet overlaps, PeopleGraphView family trees & city profiles, offline SVG MapView).
- Build NotesPage (Markdown JournalEditor with [[ref]] linking, HardQuestionsInbox with pastoral + scholarly slots, Cross-Year Echoes browser, PrayerLog with Active/Answered status, optional AES-GCM lock).
- Build JSON snapshot export/import in Settings.

Run `npm test` and `npm run build` after each phase. Fix any failing test or TypeScript error before moving to the next phase. Present your phased plan and confirm before generating code.
```
