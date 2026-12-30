import { ArrowRight, CircleCheck, Circle, Clock, Heart, ScrollText, Search, Settings } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { ChapterRef, DailyPlanEntry } from '../types/canon';
import { rangeLabel, refOf } from '../data/books';
import { findEchoes } from '../engines/echoMatcher';
import type { PlanDay } from '../engines/schemas';
import { parseRef } from '../engines/verseLinker';
import { LensToggle } from '../components/layout/LensToggle';
import { AcademicCard, FaithCard } from '../components/study/LensCards';
import { SettingsSheet } from '../components/layout/SettingsSheet';
import { loadPack } from '../lib/content';
import { NoteText } from '../components/notes/NoteText';
import { niceDate } from '../lib/words';
import { dayRefs, firstUnread, tickKey, useCanon, whereNow } from '../store/useCanonStore';

/** The day's chapters as short rows: a run in one book is one row. */
export function runs(d: PlanDay): ChapterRef[][] {
  const out: ChapterRef[][] = [];
  for (const list of [d.primaryRefs, d.anchorRefs]) list.forEach((r, i) => {
    const last = out[out.length - 1];
    if (i && last?.[last.length - 1].bookId === r.bookId) last.push(r); else out.push([r]);
  });
  return out;
}
function Ring({ done }: { done: number }) {
  const pct = (done / 1189) * 100, c = 2 * Math.PI * 25;
  return (
    <svg width="60" height="60" viewBox="0 0 60 60" role="img" aria-label={`${done} of 1,189 chapters read`}>
      <circle cx="30" cy="30" r="25" fill="none" stroke="var(--accent-gold)" strokeOpacity=".24" strokeWidth="5" />
      {done > 0 && <circle cx="30" cy="30" r="25" fill="none" stroke="var(--accent-gold)" strokeWidth="5" strokeLinecap="round" strokeDasharray={`${Math.max(1, (pct / 100) * c)} ${c}`} transform="rotate(-90 30 30)" />}
      <text x="30" y="35" textAnchor="middle" fill="var(--accent-gold)" fontSize="14.5" fontWeight="550">{pct > 0 && pct < 1 ? '<1' : Math.floor(pct)}%</text>
    </svg>
  );
}
export function TodayPage() {
  const { plan, progress, today, entries, toggleChapters, openChapter, go } = useCanon();
  const [settings, setSettings] = useState(false), [ahead, setAhead] = useState(false), [pack, setPack] = useState<DailyPlanEntry | null>(null);
  const now = useMemo(() => whereNow(plan!, progress, today), [plan, progress, today]);
  const day = ahead && now.next ? now.next : now.day;
  useEffect(() => { let on = true; setPack(null); if (day) loadPack(day.dayNumber).then((p) => on && setPack(p), () => {}); return () => { on = false; }; }, [day?.dayNumber]);
  useEffect(() => setAhead(false), [today, now.day?.dayNumber]);
  const has = (r: ChapterRef) => progress.completedChapterKeys.includes(tickKey(day, r));
  const finished = !!day && progress.completedOn[day.dayNumber] != null;
  const context = day ?? plan!.days[Math.min(now.calendar, 365) - 1];
  const echoes = useMemo(() => findEchoes(entries, { dayNumber: context.dayNumber, date: today, themes: context.themes }, 1), [entries, context, today]);
  const academic = progress.lens === 'ACADEMIC';
  return (
    <main className="page">
      <header className="head">
        <div><h1 className="brand">CANON</h1><p>{day ? `Day ${day.dayNumber} of 365` : now.slot.kind === 'GRACE' ? 'Grace Day' : 'A day of rest'} · {niceDate(today)}</p></div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Ring done={progress.completedChapterKeys.filter((k) => !k.startsWith('365/')).length} /><button className="icon" aria-label="Settings" onClick={() => setSettings(true)}><Settings size={21} strokeWidth={1.6} /></button></div>
      </header>

      {day ? (
        <section className="card mounted"><i /><i /><i /><i />
          <div className="pad stack" style={{ borderBottom: '1px solid var(--line)' }}>
            <p className="lbl">{day === now.day ? 'Today’s reading' : 'Reading ahead'}<small>about {day.estimatedMinutes} min</small></p>
            {now.slot.kind === 'ABSORBED' && day === now.day && <p className="small dim">A Grace Day, used for a reading you hadn’t got to yet.</p>}
            <LensToggle />
          </div>
          {runs(day).map((refs, i) => {
            const all = refs.every(has), n = refs.filter(has).length, name = rangeLabel(refs), second = day.anchorRefs.includes(refs[0]);
            return (
              <div className="row" key={name}>
                <button className="tick" role="checkbox" aria-checked={all} aria-label={`${name} read`} onClick={() => toggleChapters(refs, day, !all)}>{all ? <CircleCheck size={27} strokeWidth={1.5} /> : <Circle size={27} strokeWidth={1.5} />}</button>
                <button className="go" onClick={() => openChapter(refs.find((r) => !has(r)) ?? refs[0])}>
                  <b>{name}</b><span>{second ? 'Second reading' : i === 0 || day.isCapstoneDay ? day.subtitle.split(' · ')[0] : 'The same story, continued'}{refs.length > 1 && ` · ${n && !all ? `${n} of ` : ''}${refs.length} chapters`}</span>
                </button>
              </div>
            );
          })}
          <div className="pad" style={{ borderTop: '1px solid var(--line)' }}>
            {finished ? <p style={{ margin: 0, textAlign: 'center' }}>{day.isCapstoneDay ? 'You’ve read the whole Bible.' : 'Today’s reading is done.'}</p>
              : <button className="btn gold" onClick={() => openChapter(firstUnread(day, progress))}>{dayRefs(day).some(has) ? 'Keep reading' : `Begin Day ${day.dayNumber}`}<ArrowRight size={19} /></button>}
          </div>
        </section>
      ) : (
        <section className="card mounted pad stack"><i /><i /><i /><i />
          <h2>{now.slot.kind === 'GRACE' ? 'Grace Day' : 'Nothing to read today'}</h2>
          <p className="dim">{now.slot.kind === 'GRACE' ? 'No new reading. It’s a good day to go over the week’s cards and memory verse.' : 'You’re ahead of the plan. Rest, or read on.'}</p>
          <button className="btn gold" onClick={() => go('study')}>Review this week</button>
        </section>
      )}
      {day && finished && <TeachBack key={day.dayNumber} day={day} pack={pack} />}
      {(finished || !day) && now.next && !ahead && <button className="link" style={{ marginTop: -8, marginBottom: 12 }} onClick={() => setAhead(true)}>Read ahead: {now.next.title}</button>}

      {day && (
        <section className="card pad">
          <p className="lbl" style={{ marginBottom: 6 }}>Before you read</p>
          <ul className="facts">
            <li><Clock size={19} strokeWidth={1.6} /><span>{pack?.primer.timelineAnchor ?? day.primer.timelineAnchor}</span></li>
            <li><Search size={19} strokeWidth={1.6} /><span>{pack?.primer.literaryLens ?? day.primer.literaryLens}</span></li>
            {academic && pack?.academicNotes[0].keyTerms[0]
              ? <li><ScrollText size={19} strokeWidth={1.6} /><span>Key word: <span className={pack.academicNotes[0].keyTerms[0].language === 'GREEK' ? 'gr' : 'he'}>{pack.academicNotes[0].keyTerms[0].lemma}</span> ({pack.academicNotes[0].keyTerms[0].transliteration}): {pack.academicNotes[0].keyTerms[0].shortGloss}</span></li>
              : <li><Heart size={19} strokeWidth={1.6} /><span>{pack?.primer.heartPostureQuestion ?? day.primer.heartPostureQuestion}</span></li>}
          </ul>
        </section>
      )}
      {echoes.map((e) => (
        <section className="card pad stack" key={e.sourceEntryId}>
          <p className="lbl" style={{ color: 'var(--accent-sage)' }}>From your notes<small>{niceDate(e.sourceDate)}</small></p>
          <NoteText text={e.snippet} />
          <p className="small dim">You wrote this on {e.sourceRef}, which shares a theme with today: {e.matchedTheme.replace('_', ' ')}.</p>
        </section>
      ))}
      {pack && (academic ? <AcademicCard pack={pack} /> : <FaithCard pack={pack} />)}
      {day && !pack && <p className="small dim">There are no study notes for this day yet. The reading, word lookup and related passages all work.</p>}
      {now.calendar > 1 && <p className="small dim" style={{ marginTop: 16 }}>At one reading a day you’ll finish on {niceDate(now.endDate, true)}.</p>}
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </main>
  );
}
function TeachBack({ day, pack }: { day: PlanDay; pack: DailyPlanEntry | null }) {
  const { entries, saveEntry } = useCanon();
  const old = entries.find((e) => e.type === 'TEACH_BACK' && e.dayNumber === day.dayNumber);
  const [text, setText] = useState(old?.markdownBody ?? ''), [edit, setEdit] = useState(!old);
  return (
    <section className="card pad stack">
      <p className="lbl">Teach it back<small>1 minute</small></p>
      {edit ? <>
        <label className="stack" style={{ display: 'block' }}><span style={{ display: 'block' }}>{pack?.teachBackPrompt ?? day.teachBackPrompt}</span><textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="In your own words" /></label>
        <button className="btn" disabled={!text.trim()} onClick={() => { saveEntry({ type: 'TEACH_BACK', body: text.trim(), day, ref: day.title, id: old?.id }); setEdit(false); }}>Save</button>
      </> : <><NoteText text={old?.markdownBody ?? text} /><button className="link" onClick={() => setEdit(true)}>Edit</button></>}
    </section>
  );
}
/** Opens a passage written as words, such as "John 1:1-5". */
export function openRef(text: string) {
  const r = parseRef(text);
  if (r) { refOf(r.bookId, r.chapter); useCanon.getState().openChapter({ bookId: r.bookId, chapter: r.chapter, verse: r.verseStart }); }
}
