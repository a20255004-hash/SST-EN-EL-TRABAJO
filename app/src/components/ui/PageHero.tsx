import type { ReactNode } from 'react';
import { Spot, type TemaArte } from '../art/Spot';

/** Cabecera ilustrada de cada módulo: título, explicación breve, una ilustración y la acción principal. */
export function PageHero({ eyebrow, title, children, tema, action, className = '' }: { eyebrow?: string; title: string; children?: ReactNode; tema: TemaArte; action?: ReactNode; className?: string }) {
  return (
    <header className={`enter relative isolate overflow-hidden rounded-xl border border-line bg-surface/70 p-5 shadow-md backdrop-blur-sm sm:p-7 ${className}`}
      style={{ backgroundImage: 'radial-gradient(60% 120% at 100% 0%, var(--ss-sun-soft) 0%, transparent 70%), radial-gradient(40% 80% at 0% 100%, var(--ss-accent-soft) 0%, transparent 72%)' }}>
      <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto]">
        <div className="grid min-w-0 gap-2">
          {eyebrow && <p className="text-sm font-bold uppercase tracking-widest text-brand">{eyebrow}</p>}
          <h1 className="text-s4">{title}</h1>
          {children && <div className="max-w-prose text-muted">{children}</div>}
          {action && <div className="no-print mt-2 flex flex-wrap gap-3">{action}</div>}
        </div>
        <Spot tema={tema} className="no-print hidden w-44 sm:block lg:w-52" />
      </div>
    </header>
  );
}
