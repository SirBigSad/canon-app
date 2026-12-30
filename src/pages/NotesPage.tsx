import { useState } from 'react';
import type { HardQuestionEntry, QuestionStatus } from '../types/canon';
import { chapterName } from '../data/books';
import { NoteText } from '../components/notes/NoteText';
import { Sheet } from '../components/layout/Sheet';
import { niceDate } from '../lib/words';
import { useCanon, whereNow } from '../store/useCanonStore';
const STATUS: Record<QuestionStatus, string> = { OPEN: 'Open', EXPLORING: 'Looking into it', RESOLVED_ENOUGH: 'Settled enough', HOLDING_IN_TENSION: 'Living with it' };
export function NotesPage() {
  const { entries, questions, plan, progress, today, saveEntry, removeEntry } = useCanon();
  const [view, setView] = useState<'notes' | 'questions'>('notes'), [edit, setEdit] = useState<{ id?: string; text: string } | null>(null), [q, setQ] = useState<string | null>(null);
  const day = whereNow(plan!, progress, today).day, question = questions.find((x) => x.id === q);
  return (
    <main className="page">
      <header className="head"><div><h1 style={{ font: '400 34px var(--title)', margin: 0 }}>Notes</h1><p>Kept only on this phone</p></div></header>
      <div className="seg" style={{ marginBottom: 20 }}><button aria-pressed={view === 'notes'} onClick={() => setView('notes')}>Journal</button><button aria-pressed={view === 'questions'} onClick={() => setView('questions')}>Hard questions</button></div>
      {view === 'notes' ? <>
        <button className="btn gold" style={{ marginBottom: 20 }} onClick={() => setEdit({ text: '' })}>Write a note</button>
        {entries.map((e) => <section className="card pad stack" key={e.id}>
          <p className="lbl">{e.type === 'TEACH_BACK' ? 'Teach it back' : 'Note'}<small>{e.title} · {niceDate(e.createdAt.slice(0, 10))}</small></p>
          <NoteText text={e.markdownBody} />
          <button className="link" onClick={() => setEdit({ id: e.id, text: e.markdownBody })}>Edit</button></section>)}
        {!entries.length && <p className="dim">What you write here, and when you teach a reading back, comes round again when its theme returns. To link a passage, write it like [[John 1:14]].</p>}
      </> : <>
        {questions.map((x) => <button key={x.id} className="card pad" style={{ display: 'block', width: '100%', borderColor: x.status === 'HOLDING_IN_TENSION' ? 'var(--accent-amber-muted)' : undefined }} onClick={() => setQ(x.id)}><span className="small dim">{x.passageRef} · {STATUS[x.status]}</span><br /><span style={{ font: '400 17px/1.5 var(--serif)' }}>{x.questionText}</span></button>)}
        {!questions.length && <p className="dim">When a passage troubles or confuses you, tap the question mark in the reader. It waits here until you want it.</p>}
      </>}
      {edit && <Sheet title={edit.id ? 'Edit' : 'New note'} onClose={() => setEdit(null)}><div className="stack">
        <textarea aria-label="Note" style={{ minHeight: 180 }} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} placeholder="Link a passage like [[John 1:14]]" />
        <button className="btn gold" disabled={!edit.text.trim()} onClick={() => { saveEntry({ type: 'REFLECTION', body: edit.text.trim(), day, ref: day?.title ?? chapterName(progress.place.bookId, progress.place.chapter), id: edit.id }); setEdit(null); }}>Save</button>
        {edit.id && <Delete what="note" onYes={() => { removeEntry(edit.id!); setEdit(null); }} />}</div></Sheet>}
      {question && <Question key={question.id} q={question} onClose={() => setQ(null)} />}
    </main>
  );
}
function Delete({ what, onYes }: { what: string; onYes: () => void }) {
  const [sure, setSure] = useState(false);
  return <button className="btn" onClick={() => (sure ? onYes() : setSure(true))}>{sure ? `Tap again to delete this ${what} for good` : 'Delete'}</button>;
}
function Question({ q, onClose }: { q: HardQuestionEntry; onClose: () => void }) {
  const { updateQuestion, removeQuestion } = useCanon();
  return (<Sheet title={q.passageRef} onClose={onClose}><div className="stack">
    <p className="big">{q.questionText}</p>
    <div className="chips">{(Object.keys(STATUS) as QuestionStatus[]).map((s) => <button key={s} className={`chip${q.status === s ? ' on' : ''}`} aria-pressed={q.status === s} onClick={() => updateQuestion(q.id, { status: s })}>{STATUS[s]}</button>)}</div>
    <label style={{ display: 'block' }}><span className="lbl" style={{ color: 'var(--accent-sage)' }}>For the heart</span><textarea value={q.pastoralNote} onChange={(e) => updateQuestion(q.id, { pastoralNote: e.target.value })} placeholder="What helps you sit with it" /></label>
    <label style={{ display: 'block' }}><span className="lbl" style={{ color: 'var(--accent-slate-blue)' }}>For the mind</span><textarea value={q.scholarlyNote} onChange={(e) => updateQuestion(q.id, { scholarlyNote: e.target.value })} placeholder="History, language, what others have found" /></label>
    <Delete what="question" onYes={() => { removeQuestion(q.id); onClose(); }} />
  </div></Sheet>);
}
