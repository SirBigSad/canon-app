/**
 * Where everything the person makes is kept: on the phone, in IndexedDB.
 * The rest of the app only knows this small interface, so SQLite or a desktop version can take its place.
 */
export interface Repository {
  get<T>(key: string): Promise<T | undefined>;
  set(key: string, value: unknown): Promise<void>;
  remove(key: string): Promise<void>;
  /** Writes several things in one step: all of them, or none. */
  setAll(values: Record<string, unknown>): Promise<void>;
}

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open('canon', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export function indexedDbRepository(): Repository {
  let db: Promise<IDBDatabase> | null = null;
  const run = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const d = await (db ??= open());
    return new Promise((ok, no) => {
      const t = d.transaction('kv', mode);
      let r: IDBRequest<T>;
      // if any part can't be stored, none of it is
      try { r = f(t.objectStore('kv')); } catch (e) { t.abort(); no(e); return; }
      // a write only counts once the whole transaction is safely on disk
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => no(t.error ?? r.error);
    });
  };
  return {
    get: (k) => run('readonly', (s) => s.get(k)) as Promise<any>,
    set: async (k, v) => { await run('readwrite', (s) => s.put(v, k)); },
    setAll: async (all) => { await run('readwrite', (s) => { let r!: IDBRequest; for (const [k, v] of Object.entries(all)) r = s.put(v, k); return r; }); },
    remove: async (k) => { await run('readwrite', (s) => s.delete(k)); },
  };
}
export const repo = indexedDbRepository();
