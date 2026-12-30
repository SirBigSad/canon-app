import { useCanon } from '../../store/useCanonStore';
export function LensToggle() {
  const lens = useCanon((s) => s.progress.lens), set = useCanon((s) => s.set);
  return (
    <div className="seg" role="group" aria-label="Lens">
      <button aria-pressed={lens === 'FAITH'} onClick={() => set({ lens: 'FAITH' })}>Faith</button>
      <button aria-pressed={lens === 'ACADEMIC'} onClick={() => set({ lens: 'ACADEMIC' })}>Academic</button>
    </div>
  );
}
