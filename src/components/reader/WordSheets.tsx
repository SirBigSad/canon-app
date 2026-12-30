import { useEffect, useState } from 'react';
import type { DailyPlanEntry } from '../../types/canon';
import { chapterName } from '../../data/books';
import { parseRef } from '../../engines/verseLinker';
import { bundledText, crossRefs, lexicon, originalWords, type LexRow, type OriginalWord } from '../../lib/content';
import { grammar } from '../../lib/morph';
import { niceRef } from '../../lib/words';
import { useCanon, type Place } from '../../store/useCanonStore';
import { openRef } from '../../pages/TodayPage';
import { Sheet } from '../layout/Sheet';

const verseName = (p: Place, v: number) => niceRef(`${p.bookId} ${p.chapter}:${v}`);
const isGreek = (w: OriginalWord) => /[\u0370-\u03ff\u1f00-\u1fff]/.test(w[0]);
export function VerseSheet({ place, verse, onClose, onWord, onPark }: { place: Place; verse: number; onClose: () => void; onWord: (w: OriginalWord) => void; onPark: () => void }) {
  const [words, setWords] = useState<OriginalWord[] | null>(null), [refs, setRefs] = useState<string[]>([]), [bad, setBad] = useState(false);
  useEffect(() => {
    let on = true;
    originalWords(place.bookId).then((o) => on && setWords(o[place.chapter - 1]?.[verse - 1] ?? []), () => on && setBad(true));
    crossRefs(place.bookId).then((x) => on && setRefs(x[`${place.chapter}:${verse}`] ?? []), () => {});
    return () => { on = false; };
  }, [place, verse]);
  return (<Sheet title={verseName(place, verse)} onClose={onClose}>
    {bad && <p>The words for this verse didn’t load. Close this and try again.</p>}
    {words && (words.length ? <div className={`words${isGreek(words[0]) ? '' : ' rtl'}`}>{words.map((w, i) => <button key={i} onClick={() => onWord(w)}><b className={isGreek(w) ? 'gr' : 'he'}>{w[0]}</b><span>{w[2].replace('<obj.>', '(marks the object)')}</span></button>)}</div>
      : <p className="dim">{place.bookId === '2CO' ? 'Greek editions count this as part of verse 13, so its words aren’t listed here.' : 'This verse isn’t in the oldest Greek manuscripts, so it has no words here.'}</p>)}
    {refs.length > 0 && <><h3 style={{ margin: '24px 0 4px' }}>Related passages</h3>{refs.map((r) => <Peek key={r} r={r} onClose={onClose} />)}</>}
    <button className="btn" style={{ marginTop: 20 }} onClick={onPark}>Park a question about this verse</button>
  </Sheet>);
}
/** Shows the other passage right here first, so you don't lose your place. */
function Peek({ r, onClose }: { r: string; onClose: () => void }) {
  const [text, setText] = useState<string | null>(null);
  const show = async () => {
    if (text != null) { setText(null); return; }
    const p = parseRef(r)!, c = (await bundledText('WEB', p.bookId)).c[p.chapter - 1], a = p.verseStart ?? 1;
    const b = Math.min(p.chapterEnd ? c.length : p.verseEnd ?? a, a + 5);
    setText(c.slice(a - 1, b).join(' ').replace(/[¶\n]/g, ' ').replace(/\s+/g, ' ').trim());
  };
  return (<div style={{ borderBottom: '1px solid var(--line)' }}><button className="link" style={{ width: '100%' }} aria-expanded={text != null} onClick={show}>{niceRef(r)}</button>
    {text != null && <><p style={{ fontFamily: 'var(--serif)', margin: 0 }}>{text}</p><button className="link" onClick={() => { onClose(); openRef(r); }}>Go there</button></>}</div>);
}
export function WordSheet({ place, verse, word, id, pack, onClose }: { place: Place; verse: number; word: OriginalWord | null; id: string; pack: DailyPlanEntry | null; onClose: () => void }) {
  const { cards, addCard } = useCanon();
  const [row, setRow] = useState<LexRow | null>(null), [w, setW] = useState(word), [ready, setReady] = useState(false);
  useEffect(() => {
    let on = true;
    // a word tapped in the English text is matched to its place in the original
    if (!word) originalWords(place.bookId).then((o) => on && setW(o[place.chapter - 1]?.[verse - 1]?.find((x) => x[3] === id) ?? null), () => {});
    (id ? lexicon(id[0]).then((l) => on && setRow(l[id] ?? null)) : Promise.resolve()).catch(() => {}).finally(() => on && setReady(true));
    return () => { on = false; };
  }, [id]);
  const note = pack?.academicNotes.flatMap((a) => a.keyTerms).find((k) => k.id === id);
  const greek = id ? id[0] === 'G' : !!w && isGreek(w), cls = greek ? 'gr' : 'he', cardId = `lex-${id}`;
  const lemma = note?.lemma ?? row?.[0] ?? w?.[0] ?? '', say = note?.transliteration ?? row?.[1] ?? w?.[1] ?? '', gloss = note?.shortGloss ?? w?.[2] ?? '';
  return (<Sheet title={verseName(place, verse)} onClose={onClose}>{ready && <div className="stack">
    <h2><span className={cls} style={{ fontSize: 32 }}>{lemma}</span> <span style={{ fontStyle: 'italic' }}>{say}</span></h2>
    <p className="dim">{[id && <span className="mono" key="i">{id}</span>, (note?.pronunciation ?? row?.[2]) && ` · say “${note?.pronunciation ?? row?.[2]}”`]}</p>
    {w && <p>Here: <span className={cls} style={{ fontSize: 20 }}>{w[0]}</span> “{w[2].replace('<obj.>', 'marks the object')}”<br /><span className="small dim">{grammar(w[4], w[3])}</span></p>}
    {note ? <div className="prose"><p><b>{note.shortGloss}</b></p><p>{note.semanticRange}</p><p>{note.usageNote}</p></div>
      : row ? <div className="prose"><p>{row[3] || row[5]}</p>{row[4] && <p className="small dim">KJV words for it: {row[4].replace(/\[idiom\] ?/g, '').replace(/X |\+ /g, '')}</p>}</div>
        : <p className="dim">There’s no dictionary entry for this small word.</p>}
    {row && row[6] > 0 && <p className="small dim">Used {row[6].toLocaleString('en-US')} {row[6] === 1 ? 'time' : 'times'} in the {greek ? 'New' : 'Old'} Testament.</p>}
    {row && <button className="btn" disabled={cards.some((c) => c.id === cardId)} onClick={() => addCard({ id: cardId, category: 'LEXICON', frontPrompt: `What does ${lemma} (${say}) mean?`, backAnswer: gloss ? `${gloss}. ${note ? note.semanticRange : row[3]}` : row[3], linkedRef: verseName(place, verse) })}>{cards.some((c) => c.id === cardId) ? 'In your flashcards' : 'Add to flashcards'}</button>}
    <p className="small dim">{chapterName(place.bookId, place.chapter)}, {greek ? 'Greek' : 'Hebrew or Aramaic'} text from STEP Bible.</p>
  </div>}</Sheet>);
}
