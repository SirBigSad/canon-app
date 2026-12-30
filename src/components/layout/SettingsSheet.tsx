import { useRef, useState } from 'react';
import { importModule } from '../../engines/csbAdapter';
import { useCanon } from '../../store/useCanonStore';
import { BackupPanel } from './BackupPanel';
import { Sheet } from './Sheet';
export function TextSource() {
  const { progress, set, module, setModule } = useCanon();
  const file = useRef<HTMLInputElement>(null), [msg, setMsg] = useState('');
  const pick = async (f?: File) => {
    if (!f) return;
    try {
      const r = importModule(f.name, await f.text());
      await setModule(r.module); set({ csbMode: 'LOCAL_MODULE' });
      setMsg(`Added ${r.books} ${r.books === 1 ? 'book' : 'books'}, ${r.chapters} ${r.chapters === 1 ? 'chapter' : 'chapters'}. It stays on this phone.`);
    } catch (e) { setMsg(e instanceof Error && e.name !== 'SyntaxError' ? e.message : 'That file couldn’t be read. It needs to be a JSON or USFM Bible file.'); }
  };
  const choices = [
    ['FALLBACK_PD', 'On screen', 'The World English Bible (WEB), a free modern translation.'],
    ['PHYSICAL_COMPANION', 'My paper CSB', 'Hides the words and follows along beside your printed Bible.'],
    ...(module ? [['LOCAL_MODULE', 'My CSB file', 'The file you added.']] : []),
  ] as const;
  return (<div className="stack">
    {choices.map(([k, name, about]) => <button key={k} className={`chip${progress.csbMode === k ? ' on' : ''}`} style={{ display: 'block', width: '100%', padding: 14 }} aria-pressed={progress.csbMode === k} onClick={() => set({ csbMode: k as typeof progress.csbMode })}><b style={{ fontSize: 15 }}>{name}</b><br /><span className="dim">{about}</span></button>)}
    <button className="link" onClick={() => file.current?.click()}>{module ? 'Replace my CSB file' : 'Add a CSB file I own'}</button>
    <input ref={file} type="file" aria-label="CSB file" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    {msg && <p className="small" role="status">{msg}</p>}
    <p className="small dim">The CSB is under copyright, so it can’t come with the app.</p>
  </div>);
}
export function SettingsSheet({ onClose }: { onClose: () => void }) {
  const { progress, set, today } = useCanon();
  return (
    <Sheet title="Settings" onClose={onClose}>
      <h3 style={{ margin: '8px 0 12px' }}>Bible text</h3><TextSource />
      <h3 style={{ margin: '24px 0 12px' }}>Text size</h3>
      <input type="range" aria-label="Text size" min={16} max={26} value={progress.fontSizePx} onChange={(e) => set({ fontSizePx: +e.target.value })} style={{ padding: 0, accentColor: 'var(--accent-gold)', height: 40 }} />
      <p style={{ font: `400 ${progress.fontSizePx}px/1.72 var(--serif)`, margin: 0 }}>In the beginning, God created the heavens and the earth.</p>
      <h3 style={{ margin: '24px 0 12px' }}>Day 1</h3>
      <input type="date" aria-label="Start date" max={today} value={progress.planStartDate ?? today} onChange={(e) => { if (e.target.value && e.target.value <= today) set({ planStartDate: e.target.value }); }} />
      <p className="small dim">Changing this moves the whole plan. Chapters you’ve read stay ticked.</p>
      <h3 style={{ margin: '24px 0 12px' }}>Backup</h3><BackupPanel />
      <h3 style={{ margin: '24px 0 12px' }}>Credits</h3>
      <p className="small dim">World English Bible, King James Version and American Standard Version: public domain. Hebrew and Greek words from STEP Bible (www.STEPBible.org), CC BY 4.0, shortened here. Dictionary: Strong’s, from Open Scriptures, CC BY-SA. Related passages: OpenBible.info, CC BY.</p>
    </Sheet>
  );
}
