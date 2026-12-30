import { useCanon } from '../store/useCanonStore';
export function Welcome() {
  const begin = useCanon((s) => s.begin);
  return (
    <main className="page stack" style={{ paddingTop: 'calc(var(--top) + 16vh)' }}>
      <h1 className="brand">CANON</h1>
      <p className="big">The whole Bible in a year, about 17 minutes a day.</p>
      <p className="dim">You’ll read the story in historical order, with a Psalm, a Proverb or a New Testament chapter beside it. Every seventh day is a Grace Day, for resting or catching up.</p>
      <button className="btn gold" style={{ marginTop: 32 }} onClick={() => begin()}>Start today</button>
    </main>
  );
}
