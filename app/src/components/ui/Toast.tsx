import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { IconAlert, IconCheck, IconInfo } from './icons';

type Kind = 'ok' | 'error' | 'info';
type Item = { id: number; kind: Kind; text: string };
const Ctx = createContext<(text: string, kind?: Kind) => void>(() => {});
export const useToast = () => useContext(Ctx);

const look = { ok: ['bg-ok-soft text-ok', IconCheck], error: ['bg-bad-soft text-bad', IconAlert], info: ['bg-info-soft text-info', IconInfo] } as const;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const push = useCallback((text: string, kind: Kind = 'ok') => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l, { id, kind, text }]);
    setTimeout(() => setItems((l) => l.filter((x) => x.id !== id)), 6000);
  }, []);
  const value = useMemo(() => push, [push]);
  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 top-4 z-50 grid justify-items-center gap-2 px-4">
        {items.map(({ id, kind, text }) => {
          const [cls, Icon] = look[kind];
          return (
            <p key={id} className={`enter pointer-events-auto flex max-w-md items-center gap-2 rounded-pill px-5 py-3 font-medium shadow-float ${cls}`}>
              <Icon />{text}
            </p>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
