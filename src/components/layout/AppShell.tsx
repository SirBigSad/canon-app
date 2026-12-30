import { App as Phone } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { BookOpen, Calendar, FileText, GraduationCap } from 'lucide-react';
import { useEffect } from 'react';
import { goBack } from '../../lib/back';
import { useCanon, type Tab } from '../../store/useCanonStore';
import { NotesPage } from '../../pages/NotesPage';
import { ReadPage } from '../../pages/ReadPage';
import { StudyPage } from '../../pages/StudyPage';
import { TodayPage } from '../../pages/TodayPage';
import { Welcome } from '../../pages/Welcome';

const TABS: [Tab, string, typeof Calendar][] = [['today', 'Today', Calendar], ['read', 'Read', BookOpen], ['study', 'Study', GraduationCap], ['notes', 'Notes', FileText]];
export function AppShell() {
  const { ready, failed, saveFailed, tab, progress, boot, tick, go, openChapter } = useCanon();
  useEffect(() => {
    boot();
    // a new day can begin while the app sits open
    const wake = () => { if (!document.hidden) tick(); };
    document.addEventListener('visibilitychange', wake);
    const t = setInterval(wake, 60000);
    const back = Capacitor.isNativePlatform() ? Phone.addListener('backButton', () => {
      if (goBack()) return;
      if (useCanon.getState().tab !== 'today') useCanon.getState().go('today'); else Phone.exitApp();
    }) : null;
    return () => { document.removeEventListener('visibilitychange', wake); clearInterval(t); back?.then((b) => b.remove()); };
  }, [boot, tick]);
  if (failed) return <div className="page stack"><h2>Canon couldn’t open</h2><p className="dim">{failed}</p><button className="btn gold" onClick={boot}>Try again</button></div>;
  if (!ready) return null;
  if (!progress.planStartDate) return <Welcome />;
  return (
    <div className="shell">
      {saveFailed && <div className="warn" role="alert">Your last change didn’t save. Check that your phone has free space.</div>}
      {tab === 'today' && <TodayPage />}{tab === 'read' && <ReadPage />}{tab === 'study' && <StudyPage />}{tab === 'notes' && <NotesPage />}
      {tab !== 'read' && (
        <nav className="nav" aria-label="Main">
          {TABS.map(([id, name, Icon]) => (
            <button key={id} aria-current={tab === id ? 'page' : undefined} onClick={() => (id === 'read' ? openChapter(progress.place) : go(id))}><Icon size={23} strokeWidth={1.6} />{name}</button>
          ))}
        </nav>
      )}
    </div>
  );
}
