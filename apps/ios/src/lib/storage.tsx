import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { blankDraft, validateNote, type Draft, type Note, type Page } from './core';

type Data = { notes: Note[]; draft: Draft; page: Page | null; endpoint: string };
const fresh = (): Data => ({ notes: [], draft: blankDraft(), page: null, endpoint: '' });
const key = 'inkphrase.native.v1';
type Store = { data: Data; ready: boolean; error: string; update: (fn: (value: Data) => Data) => Promise<void>; reload: () => void };
const Context = createContext<Store | null>(null);
export function StorageProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data>(fresh);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const current = useRef(data);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const load = useCallback(() => {
    AsyncStorage.getItem(key).then(raw => {
      let loaded = fresh();
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed.notes)) throw new Error('笔记存储格式无效。');
        loaded = { ...loaded, ...parsed, notes: parsed.notes.map(validateNote) };
      }
      current.current = loaded; setData(loaded); setReady(true);
    }).catch(e => setError(`读取本机数据失败：${String(e.message ?? e)}`));
  }, []);
  useEffect(load, [load]);
  const reload = useCallback(() => { setReady(false); setError(''); load(); }, [load]);
  const update = useCallback((fn: (value: Data) => Data) => {
    const next = queue.current.then(async () => {
      const value = fn(current.current);
      await AsyncStorage.setItem(key, JSON.stringify(value));
      current.current = value; setData(value);
    });
    queue.current = next.catch(() => {});
    return next;
  }, []);
  return <Context.Provider value={{ data, ready, error, update, reload }}>{children}</Context.Provider>;
}
export function useStore() { const store = useContext(Context); if (!store) throw new Error('StorageProvider missing'); return store; }
