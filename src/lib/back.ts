/** The phone's back button: the newest open sheet closes first, then a tab goes back to Today, then the app closes. */
const stack: (() => void)[] = [];
export function onBack(f: () => void) { stack.push(f); return () => { const i = stack.lastIndexOf(f); if (i >= 0) stack.splice(i, 1); }; }
export function goBack(): boolean { const f = stack[stack.length - 1]; if (!f) return false; f(); return true; }
