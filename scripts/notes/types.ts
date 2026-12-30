import type { ChiasmDiagram, IntertextualityLink, InterpretiveTradition, LiteraryGenre, ManuscriptNote, PrimarySourceExcerpt, SM2Category } from '../../src/types/canon';
export interface DayNotes {
  day: number; title: string; subtitle: string;
  /** When it happens, what to watch for, a question for the heart. */
  primer: [string, string, string];
  segments: {
    book: string; chapter: number; from: number; to: number; heading: string; genre: LiteraryGenre;
    /** Word on screen, Strong's number, verse, short meaning, what it does here. No meaning: tagged but not a key word. */
    words: [string, string, number, string?, string?][];
    links: [string, IntertextualityLink['relationship'], string][];
    pattern?: { title: string; type: ChiasmDiagram['patternType']; nodes: [string, string, string, number, boolean?][] };
  }[];
  faith: { ref: string; arc: string; christ: string; read: string; reflect: string; pray: string; prayer: string };
  academic: {
    ref: string; background: string; structure: string;
    manuscripts?: { ref: string; in: ManuscriptNote['witnesses']; note: string; weight: ManuscriptNote['significance']; ok?: string }[];
    sources?: { title: string; corpus: PrimarySourceExcerpt['corpus']; date: string; ref: string; says: string; shared: string; differs: string; ok?: string }[];
    traditions?: [InterpretiveTradition, string, string][];
  };
  teachBack: string; cards: [SM2Category, string, string, string][];
}
