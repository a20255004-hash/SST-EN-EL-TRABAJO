import type { ReactNode } from 'react';

export type Pregunta = { q: string; a: ReactNode };

/** Preguntas frecuentes con <details>: funcionan con teclado y lector de pantalla sin JavaScript extra. */
export function Faq({ items }: { items: Pregunta[] }) {
  return (
    <div className="grid border-b border-line">
      {items.map((it) => (
        <details key={it.q} className="group border-t border-line">
          <summary className="hit flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-4 font-display text-s1 font-bold [&::-webkit-details-marker]:hidden">
            <span>{it.q}</span>
            <span aria-hidden className="grid size-6 shrink-0 place-items-center text-brand transition-transform duration-[var(--ss-dur-base)] group-open:rotate-45">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
            </span>
          </summary>
          <div className="max-w-prose pb-5 text-muted [&_a]:font-semibold [&_a]:text-brand [&_a]:underline [&_p+p]:mt-2">{it.a}</div>
        </details>
      ))}
    </div>
  );
}
