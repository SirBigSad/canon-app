import { useState } from 'react';
import type { ChiasmDiagram, DailyPlanEntry } from '../../types/canon';
import { openRef } from '../../pages/TodayPage';
import { niceRef, RELATION } from '../../lib/words';

export function FaithCard({ pack }: { pack: DailyPlanEntry }) {
  const f = pack.faithReflection;
  return (
    <section className="card pad prose">
      <p className="lbl" style={{ color: 'var(--accent-sage)' }}>{niceRef(f.passageRef)}<small>Faith</small></p>
      <p>{f.theologicalArc}</p><p>{f.christologicalConnection}</p>
      <div className="note"><h4>Read</h4><p>{f.lectioDivina.lectioPrompt}</p><h4>Reflect</h4><p>{f.lectioDivina.meditatioPrompt}</p><h4>Pray</h4><p>{f.lectioDivina.oratioPrompt}</p></div>
      <div className="note"><p style={{ fontFamily: 'var(--serif)', fontStyle: 'italic' }}>{f.guidedPrayer}</p></div>
    </section>
  );
}
export function ChiasmBlock({ d }: { d: ChiasmDiagram }) {
  return (
    <figure style={{ margin: '14px 0 0' }}><figcaption style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>{d.title}</figcaption>
      {d.nodes.map((n) => <div key={n.label} className={`chi${n.isPivot ? ' pivot' : ''}`} style={{ marginLeft: n.depth * 14 }}><b>{n.label}</b>{n.summary} <span>{n.verseRange}</span></div>)}
    </figure>
  );
}
export function AcademicCard({ pack }: { pack: DailyPlanEntry }) {
  const [who, setWho] = useState(0);
  return (<>
    {pack.academicNotes.map((a) => (
      <section className="card pad" key={a.id}>
        <p className="lbl" style={{ color: 'var(--accent-slate-blue)' }}>{niceRef(a.passageRef)}<small>Academic</small></p>
        <div className="note" style={{ border: 0, marginTop: 0 }}><h4>Background</h4><p>{a.eraContext}</p></div>
        <div className="note"><h4>Structure</h4><p>{a.literaryStructure}</p>{pack.segments.map((s) => s.chiasmDiagram && <ChiasmBlock key={s.id} d={s.chiasmDiagram} />)}</div>
        <div className="note"><h4>Links to other passages</h4>{pack.segments.flatMap((s) => s.crossReferences).map((x) => (
          <div key={x.targetRef}><button className="link" style={{ paddingBottom: 0 }} onClick={() => openRef(x.targetRef)}>{niceRef(x.targetRef)} <span className="dim">· {RELATION[x.relationship]}</span></button><p>{x.note}</p></div>
        ))}</div>
        {a.primarySources.length > 0 && <div className="note"><h4>From the ancient world</h4><div className="shelf">{a.primarySources.map((p) => (
          <div key={p.id}><h3>{p.title}</h3><p className="small dim">{p.dateLabel} · beside {niceRef(p.biblicalRef)}</p><p>{p.excerptSummary}</p><p><b>In common.</b> {p.sharedMotif}</p><p style={{ margin: 0 }}><b>The difference.</b> {p.theologicalContrast}</p></div>
        ))}</div></div>}
        {a.manuscriptNotes.map((m) => <div className="note" key={m.verseRef}><h4>Manuscripts: {niceRef(m.verseRef)}</h4><p className="mono dim">{m.witnesses.join(' · ')}</p><p>{m.variantSummary}</p></div>)}
        {a.interpretiveTraditions.length > 0 && <div className="note"><h4>How traditions read it</h4>
          <div className="chips" style={{ margin: '10px 0' }}>{a.interpretiveTraditions.map((t, i) => <button key={t.tradition} className={`chip${i === who ? ' on' : ''}`} aria-pressed={i === who} onClick={() => setWho(i)}>{t.label}</button>)}</div>
          <p>{a.interpretiveTraditions[who]?.summary}</p><p className="small dim">Evidence: {a.interpretiveTraditions[who]?.primaryEvidence}</p></div>}
        <div className="note small dim"><h4>Sources</h4>{a.sourceCitations.join(' · ')}</div>
      </section>
    ))}
  </>);
}
