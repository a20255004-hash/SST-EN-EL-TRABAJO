import { useAnimado } from './useAnimado';

export type Barra = { etiqueta: string; valor: number; tono?: 'brand' | 'ok' | 'warn' | 'bad' | 'sun'; actual?: boolean };
const COLOR = { brand: 'var(--ss-brand)', ok: 'var(--ss-ok)', warn: 'var(--ss-sun)', bad: 'var(--ss-bad)', sun: 'var(--ss-sun)' } as const;

/** Barras verticales con tabla para lector de pantalla. `unidad` va en la descripción (p. ej. «documentos»). */
export function Barras({ datos, titulo, unidad = '', alto = 150, max }: { datos: Barra[]; titulo: string; unidad?: string; alto?: number; max?: number }) {
  const tope = Math.max(max ?? 0, ...datos.map((d) => d.valor), 1);
  const p = useAnimado(1);
  const W = 36, gap = 10, pad = 6;
  const ancho = datos.length * (W + gap) - gap + pad * 2;
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${ancho} ${alto + 26}`} className="w-full" role="img" aria-label={`${titulo}. ${datos.map((d) => `${d.etiqueta}: ${d.valor} ${unidad}`).join('; ')}`}>
        {[0.5, 1].map((f) => <line key={f} x1="0" x2={ancho} y1={alto - alto * f + 0.5} y2={alto - alto * f + 0.5} stroke="var(--ss-line)" strokeDasharray="3 5" />)}
        <line x1="0" x2={ancho} y1={alto + 0.5} y2={alto + 0.5} stroke="var(--ss-line-strong)" strokeOpacity=".5" />
        {datos.map((d, i) => {
          const h = (d.valor / tope) * (alto - 18) * p;
          const x = pad + i * (W + gap);
          const color = COLOR[d.tono ?? 'brand'];
          return (
            <g key={d.etiqueta}>
              <rect x={x} y={alto - Math.max(h, d.valor > 0 ? 4 : 0)} width={W} height={Math.max(h, d.valor > 0 ? 4 : 0)} rx="9" fill={color} opacity={d.valor === 0 ? 0.25 : 1} style={{ transition: 'all var(--ss-dur-count) var(--ss-ease-out)' }} />
              {d.valor > 0 && <text x={x + W / 2} y={alto - h - 6} textAnchor="middle" className="tnum" fill="currentColor" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="12">{d.valor}</text>}
              <text x={x + W / 2} y={alto + 17} textAnchor="middle" fill={d.actual ? 'var(--ss-ink)' : 'var(--ss-muted)'} fontFamily="var(--ss-font-body)" fontWeight={d.actual ? 800 : 600} fontSize="11">{d.etiqueta}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="sr-only">{titulo}</figcaption>
    </figure>
  );
}
