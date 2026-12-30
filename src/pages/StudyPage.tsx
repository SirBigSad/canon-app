import { useState } from 'react';
import { maskVerse, recallScore, STAGE_NAMES, type Stage } from '../engines/memorization';
import { dueCards, RATING, review } from '../engines/sm2';
import { useCanon, whereNow } from '../store/useCanonStore';
export function StudyPage() {
  const { plan, progress, today, cards, rate } = useCanon();
  const now = whereNow(plan!, progress, today), [shown, setShown] = useState(false);
  const seen = cards.filter((c) => c.lastReviewedAt === today && c.intervalDays === 1).length;
  const due = dueCards(cards, today, { newCap: progress.dailyNewCardCap, newSeenToday: seen, graceDay: now.slot.kind === 'GRACE' || now.slot.kind === 'ABSORBED' }), card = due[0];
  const target = (now.day ?? plan!.days[Math.min(now.calendar, 365) - 1]).memorizationTarget;
  return (
    <main className="page">
      <header className="head"><div><h1 style={{ font: '400 34px var(--title)', margin: 0 }}>Study</h1><p>Flashcards and this week’s verse</p></div></header>
      <section className="card pad stack">
        <p className="lbl">Flashcards{due.length > 0 && <small>{due.length} to review</small>}</p>
        {card ? <div key={card.id} className="stack">
          <p className="big">{card.frontPrompt}</p>
          {shown ? <><p className="note" style={{ fontFamily: 'var(--serif)', fontSize: 17 }}>{card.backAnswer}</p><p className="small dim">{card.linkedRef}</p>
            <div className="four">{(Object.keys(RATING) as (keyof typeof RATING)[]).map((k) => { const n = review(card, RATING[k], today).intervalDays; return <button key={k} className="btn" style={{ flexDirection: 'column', gap: 0, padding: 6, fontSize: 14 }} onClick={() => { rate(card.id, RATING[k]); setShown(false); }}>{k}<span className="dim" style={{ fontSize: 12, fontWeight: 400 }}>{n} {n === 1 ? 'day' : 'days'}</span></button>; })}</div></>
            : <button className="btn gold" onClick={() => setShown(true)}>Show answer</button>}
        </div> : <p className="dim">{cards.length ? 'Nothing to review today.' : 'No cards yet. In the reader, tap a verse number, then a word, to add one.'}</p>}
      </section>
      {target && <Drill key={target.id} id={target.id} refName={target.verseRef} web={target.activeText} />}
    </main>
  );
}
function Drill({ id, refName, web }: { id: string; refName: string; web: string }) {
  const { drills, setDrill, today } = useCanon();
  const d = drills[id] ?? { stage: 0 as Stage, mastered: false }, text = d.ownText || web;
  const [typed, setTyped] = useState(''), [checked, setChecked] = useState(false), [paste, setPaste] = useState<string | null>(null);
  const to = (stage: Stage) => { setDrill(id, { stage, practiced: today }); setTyped(''); setChecked(false); };
  const score = Math.round(recallScore(text, typed) * 100);
  return (
    <section className="card pad stack">
      <p className="lbl">Memory verse<small>{refName}{d.ownText ? ' · your CSB wording' : ' · WEB'}</small></p>
      <div className="chips">{STAGE_NAMES.map((n, i) => <button key={n} className={`chip${d.stage === i ? ' on' : ''}`} aria-pressed={d.stage === i} onClick={() => to(i as Stage)}>{n}</button>)}</div>
      {d.stage < 4 ? <><p className="big">{maskVerse(id, text, d.stage)}</p><button className="btn gold" onClick={() => to((d.stage + 1) as Stage)}>Next step</button></> : <>
        <textarea aria-label="Type the verse" value={typed} onChange={(e) => { setTyped(e.target.value); setChecked(false); }} placeholder="Type it, or say it out loud" />
        {checked && <><p>{score === 100 ? 'Word for word.' : `${score}% of the words.`}</p><p style={{ fontFamily: 'var(--serif)' }}>{text}</p></>}
        <button className="btn gold" onClick={() => { setChecked(true); setDrill(id, { practiced: today, mastered: d.mastered || score === 100 }); }}>{typed.trim() ? 'Check' : 'Show the verse'}</button></>}
      {d.mastered && <p className="small" style={{ color: 'var(--accent-sage)' }}>You know this one by heart.</p>}
      {paste == null ? <button className="link" onClick={() => setPaste(d.ownText ?? '')}>{d.ownText ? 'Change the wording' : 'Use the CSB wording'}</button> : <>
        <textarea aria-label="CSB wording" value={paste} onChange={(e) => setPaste(e.target.value)} placeholder={`Type or paste ${refName} from your CSB`} />
        <button className="btn" onClick={() => { setDrill(id, { ownText: paste.trim() || undefined }); setPaste(null); }}>{paste.trim() ? 'Save' : 'Use the WEB'}</button></>}
    </section>
  );
}
