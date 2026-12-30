import { splitLinks } from '../../engines/verseLinker';
import { useCanon } from '../../store/useCanonStore';
/** A note, with [[John 1:14]] shown as a link to the passage. */
export function NoteText({ text }: { text: string }) {
  const openChapter = useCanon((s) => s.openChapter);
  return <p style={{ fontFamily: 'var(--serif)', whiteSpace: 'pre-wrap' }}>{splitLinks(text).map((p, i) => p.kind === 'text' ? p.text : <button key={i} className="term" onClick={() => openChapter({ bookId: p.ref.bookId, chapter: p.ref.chapter, verse: p.ref.verseStart })}>{p.text}</button>)}</p>;
}
