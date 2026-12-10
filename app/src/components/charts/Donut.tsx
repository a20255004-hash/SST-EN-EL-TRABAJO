import { useAnimado } from './useAnimado';

export type Parte = { id: string; etiqueta: string; valor: number; color: string };

/** Dona con leyenda (la información nunca depende solo del color: cada parte lleva su nombre y su número). */
export function Donut({ partes, centro, etiquetaCentro, titulo, vertical = false }: { partes: Parte[]; centro?: string; etiquetaCentro?: string; titulo: string; vertical?: boolean }) {
  const total = partes.reduce((a, p) => a + p.valor, 0);
  const prog = useAnimado(1);
  const R = 54, C = 2 * Math.PI * R;
  let acum = 0;
  const resumen = partes.map((p) => `${p.etiqueta}: ${p.valor}`).join('; ');
  return (
    <figure className={`m-0 grid items-center gap-4 ${vertical ? '' : 'sm:grid-cols-[auto_1fr]'}`} role="img" aria-label={`${titulo}. ${resumen}`}>
      <svg viewBox="0 0 140 140" className="mx-auto w-40 shrink-0" aria-hidden>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--ss-surface-2)" strokeWidth="20" />
        {total > 0 && partes.filter((p) => p.valor > 0).map((p) => {
          const frac = p.valor / total;
          const largo = Math.max(0, frac * C - 3) * prog;
          const el = (
            <circle key={p.id} cx="70" cy="70" r={R} fill="none" stroke={p.color} strokeWidth="20" strokeLinecap="butt"
              strokeDasharray={`${largo} ${C}`} strokeDashoffset={-acum * C} transform="rotate(-90 70 70)"
              style={{ transition: 'stroke-dasharray var(--ss-dur-count) var(--ss-ease-out)' }} />
          );
          acum += frac;
          return el;
        })}
        <text x="70" y="70" textAnchor="middle" className="tnum" fill="currentColor" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="30">{centro ?? total}</text>
        {etiquetaCentro && <text x="70" y="88" textAnchor="middle" fill="var(--ss-muted)" fontFamily="var(--ss-font-body)" fontWeight="600" fontSize="10.5">{etiquetaCentro}</text>}
      </svg>
      <ul className="m-0 grid list-none gap-2 p-0" aria-hidden>
        {partes.map((p) => (
          <li key={p.id} className="flex items-center gap-2.5 text-sm">
            <span className="size-3 shrink-0 rounded-[4px]" style={{ background: p.color }} />
            <span className="flex-1">{p.etiqueta}</span>
            <span className="tnum font-display font-extrabold">{p.valor}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
