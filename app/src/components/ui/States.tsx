import type { ReactNode } from 'react';
import { Spot, type TemaArte } from '../art/Spot';
import { Isotipo } from '../layout/Isotipo';
import { IconAlert } from './icons';

export function EmptyState({ title, children, action, tema }: { title: string; children?: ReactNode; action?: ReactNode; tema?: TemaArte }) {
  return (
    <div className="grid justify-items-center gap-3 rounded-xl border-2 border-dashed border-line-strong bg-surface/60 px-6 py-10 text-center">
      {tema ? <Spot tema={tema} className="w-44" /> : <Isotipo size={56} />}
      <h3 className="text-s2">{title}</h3>
      {children && <p className="max-w-prose text-muted">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ title = 'No pudimos cargar esto', children, action }: { title?: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div role="alert" className="flex flex-wrap items-start gap-4 rounded-xl border border-line bg-bad-soft p-5 text-bad">
      <IconAlert width={28} height={28} />
      <div className="grid min-w-[14rem] flex-1 gap-1">
        <h3 className="text-s1">{title}</h3>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`skeleton h-4 ${className}`} />;
}

export function LoadingList({ rows = 3 }: { rows?: number }) {
  return (
    <div role="status" aria-label="Cargando" className="grid gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="grid gap-2 rounded-lg bg-surface p-4"><Skeleton className="w-2/5" /><Skeleton className="w-4/5" /></div>
      ))}
      <span className="sr-only">Cargando…</span>
    </div>
  );
}
