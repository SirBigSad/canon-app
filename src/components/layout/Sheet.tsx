import { X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { onBack } from '../../lib/back';
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, scroll = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    box.current?.focus();
    const off = onBack(() => close.current());
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close.current(); };
    addEventListener('keydown', key);
    return () => { off(); removeEventListener('keydown', key); document.body.style.overflow = scroll; before?.focus?.({ preventScroll: true }); };
  }, []);
  return (<>
    <div className="shade" onClick={onClose} />
    <div className="sheet" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={box} style={{ outline: 'none' }}>
      <div className="bar"><p className="lbl">{title}</p><button className="icon" aria-label="Close" onClick={onClose}><X size={20} /></button></div>
      {children}
    </div>
  </>);
}
