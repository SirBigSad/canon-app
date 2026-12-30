import { ChevronDown, ChevronLeft, CircleHelp } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { TaggedTerm } from '../types/canon';
import { BOOKS, book, chapterName, keyOf, refOf } from '../data/books';
import { readPrimary, type BookText, type Reading } from '../engines/csbAdapter';
import { LensToggle } from '../components/layout/LensToggle';
import { Sheet } from '../components/layout/Sheet';
import { TextSource } from '../components/layout/SettingsSheet';
import { VerseSheet, WordSheet } from '../components/reader/WordSheets';
import { AcademicCard, FaithCard } from '../components/study/LensCards';
import { bundledText, type OriginalWord } from '../lib/content';
import { dayOfChapter, dayRefs, tickKey, useCanon, whereNow } from '../store/useCanonStore';

type Open = { kind: 'books' } | { kind: 'text' } | { kind: 'park'; verse?: number } | { kind: 'verse'; verse: number } | { kind: 'word'; word: OriginalWord | null; id: string; verse: number } | null;
export function ReadPage() {
  const { progress, plan, pack: loaded, packDay, module, today, set, go, openChapter, toggleChapters, park } = useCanon();
  const { place, lens, csbMode, compare, fontSizePx } = progress;
  const [reading, setReading] = useState<Reading | null>(null), [other, setOther] = useState<BookText | null>(null), [heads, setHeads] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<Open>(null), [away, setAway] = useState(false), [failed, setFailed] = useState(false), [peek, setPeek] = useState(false);
  const academic = lens === 'ACADEMIC', name = chapterName(place.bookId, place.chapter), ref = refOf(place.bookId, place.chapter);
  const now = useMemo(() => whereNow(plan!, progress, today), [plan, progress, today]);
  // on the last day of the plan these chapters are read a second time
  const own = dayOfChapter(plan!, ref), day = now.day?.isCapstoneDay && dayRefs(now.day).some((r) => keyOf(r) === keyOf(ref)) ? now.day : own;
  const done = progress.completedChapterKeys.includes(tickKey(day, ref));
  const segments = packDay === own?.dayNumber ? (loaded?.segments.filter((s) => s.ref.bookId === place.bookId && s.ref.chapter === place.chapter) ?? []) : [];
  const pack = segments.length ? loaded : null;

  // reopening the app straight into the reader still needs that day's notes
  useEffect(() => { if (packDay !== own?.dayNumber) openChapter(place); }, []);
  useEffect(() => {
    let on = true;
    setReading(null); setFailed(false); setPeek(false);
    readPrimary(csbMode, place.bookId, place.chapter, { bundled: bundledText, module }).then((r) => on && setReading(r), () => on && setFailed(true));
    bundledText('WEB', place.bookId).then((b) => on && setHeads(b.h), () => {});
    return () => { on = false; };
  }, [place.bookId, place.chapter, csbMode, module]);
  useEffect(() => { let on = true; setOther(null); if (compare !== 'NONE') bundledText(compare, place.bookId).then((b) => on && setOther(b), () => {}); return () => { on = false; }; }, [compare, place.bookId]);
  useEffect(() => {
    if (!reading) return;
    if (place.verse) document.getElementById(`v${place.verse}`)?.scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
  }, [reading, place]);
  useEffect(() => {
    let last = scrollY;
    const f = () => { if (Math.abs(scrollY - last) > 8) { setAway(scrollY > last && scrollY > 120); last = scrollY; } };
    addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  const terms = useMemo(() => segments.flatMap((s) => s.taggedTerms), [pack, place]);
  const next = day ? dayRefs(day).find((r) => keyOf(r) !== keyOf(ref) && !progress.completedChapterKeys.includes(tickKey(day, r))) : undefined;
  const finish = () => {
    if (done) { toggleChapters([ref], day, false); return; }
    toggleChapters([ref], day, true);
    if (next) openChapter({ bookId: next.bookId, chapter: next.chapter }); else go('today');
  };
  const paper = reading?.companion && !peek;
  return (<>
    <header className={`rtop${away && !open ? ' away' : ''}`}><div>
      <div style={{ display: 'flex' }}><button className="icon" aria-label="Back to Today" onClick={() => go('today')}><ChevronLeft size={24} color="var(--accent-gold)" /></button>
        <button className="where" onClick={() => setOpen({ kind: 'books' })}>{name}<ChevronDown size={16} color="var(--text-secondary)" /></button></div>
      <div style={{ display: 'flex', alignItems: 'center' }}><button className="badge" aria-label="Choose the Bible text" onClick={() => setOpen({ kind: 'text' })}>{reading?.companion ? 'CSB on paper' : reading?.shown === 'CSB' ? 'CSB' : 'CSB / WEB'}</button>
        <button className="icon" aria-label="Park a question" onClick={() => setOpen({ kind: 'park' })}><CircleHelp size={21} strokeWidth={1.6} /></button></div>
    </div></header>
    <main className="reader">
      <LensToggle />
      {academic && !paper && <div className="chips" style={{ marginTop: 14, alignItems: 'center' }}><span className="small dim">Compare</span>{(['NONE', 'ASV', 'KJV'] as const).map((c) => <button key={c} className={`chip${compare === c ? ' on' : ''}`} aria-pressed={compare === c} onClick={() => set({ compare: c })}>{c === 'NONE' ? 'Off' : c}</button>)}</div>}
      {reading?.note && <p className="small dim" style={{ marginTop: 16 }}>{reading.note}</p>}
      {failed && <div className="stack" style={{ marginTop: 24 }}><p>This chapter didn’t load.</p><button className="btn" onClick={() => openChapter({ ...place })}>Try again</button></div>}
      {reading && paper && <Companion reading={reading} heads={heads} chapter={place.chapter} segments={segments} academic={academic} onVerse={(verse) => setOpen({ kind: 'verse', verse })} onWord={(t) => setOpen({ kind: 'word', id: t.lexiconId, verse: t.verseNumber, word: null })} onPeek={() => setPeek(true)} />}
      {reading && !paper && (
        <article className="verses" style={{ fontSize: fontSizePx }}>
          {reading.verses.map((t, i) => t && (
            <div key={i}>
              {heads[`${place.chapter}:${i + 1}`] && <p className="psalm">{heads[`${place.chapter}:${i + 1}`]}</p>}
              <div id={`v${i + 1}`} className={`verse${t[0] === '¶' || i === 0 ? ' para' : ''}${place.verse === i + 1 ? ' hit' : ''}`}>
                <button className="vnum" aria-label={`Verse ${i + 1}: words and related passages`} onClick={() => setOpen({ kind: 'verse', verse: i + 1 })}>{i + 1}</button>
                <Words text={t.replace('¶', '')} terms={academic && reading.shown === 'WEB' ? terms.filter((x) => x.verseNumber === i + 1) : []} onTap={(x) => setOpen({ kind: 'word', id: x.lexiconId, verse: x.verseNumber, word: null })} />
                {academic && compare !== 'NONE' && other?.c[place.chapter - 1]?.[i] && <span className="other"><b>{compare}</b>{other.c[place.chapter - 1][i]}</span>}
              </div>
            </div>
          ))}
        </article>
      )}
      {reading && <p className="small dim" style={{ margin: '28px 0' }}>Tap a verse number for its {ref.testament === 'OT' ? 'Hebrew' : 'Greek'} words and related passages.</p>}
      {pack && (academic ? <AcademicCard pack={pack} /> : <FaithCard pack={pack} />)}
    </main>
    <div className="rbar"><div className="two">
      <button className="btn" onClick={() => set({ lens: academic ? 'FAITH' : 'ACADEMIC' })}>{academic ? 'Flip to Faith' : 'Flip to Academic'}</button>
      <button className={`btn${done ? '' : ' gold'}`} onClick={finish}>{done ? 'Mark unread' : 'Mark complete'}</button>
    </div></div>
    {open?.kind === 'books' && <Picker onClose={() => setOpen(null)} />}
    {open?.kind === 'text' && <Sheet title="Bible text" onClose={() => setOpen(null)}><TextSource /></Sheet>}
    {open?.kind === 'park' && <Park place={name + (open.verse ? `:${open.verse}` : '')} onClose={() => setOpen(null)} onSave={(q) => { park(name + (open.verse ? `:${open.verse}` : ''), q, day?.themes ?? []); setOpen(null); }} />}
    {open?.kind === 'verse' && <VerseSheet place={place} verse={open.verse} onClose={() => setOpen(null)} onWord={(word) => setOpen({ kind: 'word', word, id: word[3], verse: open.verse })} onPark={() => setOpen({ kind: 'park', verse: open.verse })} />}
    {open?.kind === 'word' && <WordSheet place={place} verse={open.verse} word={open.word} id={open.id} pack={pack} onClose={() => setOpen(null)} />}
  </>);
}
/** A verse, with the day's key words underlined. Poetry keeps its lines. */
function Words({ text, terms, onTap }: { text: string; terms: TaggedTerm[]; onTap: (t: TaggedTerm) => void }) {
  const lines = text.split('\n'), left = [...terms];
  const mark = (s: string) => {
    const out: React.ReactNode[] = [];
    let rest = s;
    for (;;) {
      const hit = left.map((t) => ({ t, at: rest.search(new RegExp(`(?<![\\p{L}])${t.surfaceWord}(?![\\p{L}])`, 'u')) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0];
      if (!hit) break;
      out.push(rest.slice(0, hit.at), <button key={hit.t.lexiconId} className="term" onClick={() => onTap(hit.t)}>{hit.t.surfaceWord}<sup>{hit.t.lexiconId}</sup></button>);
      rest = rest.slice(hit.at + hit.t.surfaceWord.length); left.splice(left.indexOf(hit.t), 1);
    }
    return [...out, rest];
  };
  return lines.length === 1 ? <>{mark(lines[0])}</> : <>{lines.map((l, i) => <span className="line" key={i}>{mark(l)}</span>)}</>;
}
function Companion({ reading, heads, chapter, segments, academic, onVerse, onWord, onPeek }: {
  reading: Reading; heads: Record<string, string>; chapter: number; segments: NonNullable<ReturnType<typeof useCanon.getState>['pack']>['segments']; academic: boolean;
  onVerse: (v: number) => void; onWord: (t: TaggedTerm) => void; onPeek: () => void;
}) {
  const parts: number[][] = [];
  reading.verses.forEach((t, i) => { if (!t) return; const last = parts[parts.length - 1]; if (!last || (t[0] === '¶' && last.length >= 3)) parts.push([i + 1]); else last.push(i + 1); });
  return (<div style={{ marginTop: 24 }}>
    <p className="dim">Read this chapter in your paper CSB. Tap a verse for its original words.</p>
    <div style={{ height: 16 }} />
    {heads[`${chapter}:1`] && <p className="psalm" style={{ margin: '12px 0' }}>{heads[`${chapter}:1`]}</p>}
    {parts.map((p) => {
      const seg = segments.find((s) => (s.ref.verseStart ?? 1) === p[0]), terms = academic ? segments.flatMap((s) => s.taggedTerms).filter((t) => p.includes(t.verseNumber)) : [];
      return (<section className="card pad" key={p[0]} style={{ marginBottom: 12 }}>
        <h3 style={{ marginBottom: 12 }}>{p.length > 1 ? `Verses ${p[0]}–${p[p.length - 1]}` : `Verse ${p[0]}`}</h3>
        {seg && <p className="small dim" style={{ margin: '-8px 0 12px' }}>{seg.heading}</p>}
        <div className="grid">{p.map((v) => <button key={v} aria-label={`Verse ${v}`} onClick={() => onVerse(v)}>{v}</button>)}</div>
        {terms.length > 0 && <div className="chips" style={{ marginTop: 12 }}>{terms.map((t) => <button className="chip" key={t.lexiconId} onClick={() => onWord(t)}>{t.surfaceWord} <span className="mono dim">{t.lexiconId}</span></button>)}</div>}
      </section>);
    })}
    <button className="link" onClick={onPeek}>Show the WEB words for this chapter</button>
  </div>);
}
function Picker({ onClose }: { onClose: () => void }) {
  const { openChapter, progress } = useCanon();
  const [id, setId] = useState<string | null>(null), top = useRef<HTMLDivElement>(null);
  const pick = (bookId: string, chapter: number) => { openChapter({ bookId, chapter }); onClose(); };
  useEffect(() => { top.current?.closest('.sheet')?.scrollTo(0, 0); }, [id]);
  return (<Sheet title={id ? book(id).name : 'Go to'} onClose={onClose}><div ref={top} />
    {id ? <><button className="link" onClick={() => setId(null)}>All books</button><div className="grid">{book(id).words.map((_, i) => <button key={i} className={progress.completedChapterKeys.includes(`${id}:${i + 1}`) ? 'done' : ''} onClick={() => pick(id, i + 1)}>{i + 1}</button>)}</div></>
      : (['OT', 'NT'] as const).map((t) => <div key={t}><h3 style={{ margin: '16px 0 6px' }}>{t === 'OT' ? 'Old Testament' : 'New Testament'}</h3><div className="books">{BOOKS.filter((b) => b.testament === t).map((b) => <button key={b.id} onClick={() => (b.words.length === 1 ? pick(b.id, 1) : setId(b.id))}>{b.name}</button>)}</div></div>)}
  </Sheet>);
}
function Park({ place, onClose, onSave }: { place: string; onClose: () => void; onSave: (q: string) => void }) {
  const [text, setText] = useState('');
  return (<Sheet title={`Park a question · ${place}`} onClose={onClose}><div className="stack">
    <p className="dim">Write it as honestly as you like. It waits in Notes, so you can keep reading.</p>
    <textarea aria-label="Your question" value={text} onChange={(e) => setText(e.target.value)} placeholder="What’s bothering you here?" />
    <button className="btn gold" disabled={!text.trim()} onClick={() => onSave(text.trim())}>Park question</button>
  </div></Sheet>);
}
