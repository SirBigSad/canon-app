import { useEffect, useRef, useState } from 'react';
import { describeBackup, readBackup, type Backup } from '../../engines/backup';
import { shareFile } from '../../lib/shareFile';
import { niceDate } from '../../lib/words';
import { useCanon } from '../../store/useCanonStore';

export function BackupPanel() {
  const { progress, today, backupText, restore, undoRestore, canUndoRestore, set } = useCanon();
  const file = useRef<HTMLInputElement>(null), [msg, setMsg] = useState(''), [found, setFound] = useState<Backup | null>(null), [undo, setUndo] = useState(false), [busy, setBusy] = useState(false);
  useEffect(() => { canUndoRestore().then(setUndo, () => {}); }, [canUndoRestore]);
  const run = async (f: () => Promise<string>) => { setBusy(true); try { setMsg(await f()); } catch (e) { setMsg(e instanceof Error ? e.message : String(e)); } setBusy(false); };
  const save = () => run(async () => {
    if (!(await shareFile(`Canon-backup-${today}.json`, backupText()))) return 'No backup was saved.';
    set({ lastBackup: today });
    return 'Backup made. Keep it somewhere off this phone, like Drive or an email to yourself.';
  });
  const pick = (f?: File) => f && run(async () => { setFound(null); setFound(readBackup(await f.text())); return ''; });
  return (<div className="stack">
    <p className="small dim" style={{ margin: 0 }}>{progress.lastBackup ? `Last backup: ${niceDate(progress.lastBackup)}.` : 'Your reading and notes live only on this phone. A backup is one file you can keep anywhere.'}</p>
    <button className="btn" disabled={busy} onClick={save}>Save a backup</button>
    <button className="link" disabled={busy} onClick={() => file.current?.click()}>Restore from a backup</button>
    <input ref={file} type="file" aria-label="Backup file" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    {found && <div className="note"><p>Backup from {niceDate(found.savedAt.slice(0, 10))}: {describeBackup(found.data)}.</p><p className="small dim">This replaces what’s in the app now. You can undo it.</p>
      <button className="btn" disabled={busy} onClick={() => run(async () => { await restore(found); setFound(null); setUndo(true); return 'Restored.'; })}>Replace with this backup</button>
      <button className="link" onClick={() => setFound(null)}>Cancel</button></div>}
    {undo && !found && <button className="link" disabled={busy} onClick={() => run(async () => { await undoRestore(); setUndo(false); return 'Back to how it was.'; })}>Undo the last restore</button>}
    {msg && <p className="small" role="status">{msg}</p>}
    <p className="small dim">Your CSB file isn’t included. Add it again on a new phone.</p>
  </div>);
}
