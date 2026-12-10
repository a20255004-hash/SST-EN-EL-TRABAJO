import { useId } from 'react';
import { useAnimado } from './useAnimado';

/**
 * Índice de orden: anillo de 270° con marcas, degradado y número grande al centro.
 * `sobreOscuro` lo prepara para el fondo «amanecer» (trazo claro); por defecto usa los colores de marca.
 */
export function RadialScore({ value, etiqueta = 'Índice de orden', banda, sobreOscuro = false, className = '' }: { value: number; etiqueta?: string; banda?: string; sobreOscuro?: boolean; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  const mostrado = useAnimado(v);
  const id = useId().replace(/:/g, '');
  const R = 96, cx = 120, cy = 120;
  const arco = 270; // grados
  const largo = (2 * Math.PI * R * arco) / 360;
  const rot = 135; // el arco empieza abajo a la izquierda
  const marcas = Array.from({ length: 28 }, (_, i) => i);
  return (
    <figure className={`m-0 grid justify-items-center ${className}`} role="img" aria-label={`${etiqueta}: ${v} de 100${banda ? `, ${banda}` : ''}`}>
      <svg viewBox="0 0 240 240" className="w-full max-w-[17rem]" aria-hidden>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={sobreOscuro ? '#FFE08A' : 'var(--ss-accent)'} />
            <stop offset="1" stopColor={sobreOscuro ? '#FFFFFF' : 'var(--ss-sun)'} />
          </linearGradient>
          <filter id={`b-${id}`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        {marcas.map((i) => {
          const a = ((rot + (i / (marcas.length - 1)) * arco) * Math.PI) / 180;
          const r1 = R + 20, r2 = R + (i % 3 === 0 ? 29 : 25);
          return <line key={i} x1={cx + r1 * Math.cos(a)} y1={cy + r1 * Math.sin(a)} x2={cx + r2 * Math.cos(a)} y2={cy + r2 * Math.sin(a)} stroke={sobreOscuro ? '#fff' : 'var(--ss-line-strong)'} strokeOpacity={sobreOscuro ? 0.45 : 0.55} strokeWidth="2" strokeLinecap="round" />;
        })}
        <g transform={`rotate(${rot} ${cx} ${cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={sobreOscuro ? '#fff' : 'var(--ss-brand)'} strokeOpacity={sobreOscuro ? 0.18 : 0.14} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${largo} 999`} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={`url(#g-${id})`} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${largo * (mostrado / 100)} 999`} filter={`url(#b-${id})`} opacity=".55" style={{ transition: 'stroke-dasharray var(--ss-dur-count) var(--ss-ease-out)' }} />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={`url(#g-${id})`} strokeWidth="18" strokeLinecap="round" strokeDasharray={`${largo * (mostrado / 100)} 999`} style={{ transition: 'stroke-dasharray var(--ss-dur-count) var(--ss-ease-out)' }} />
        </g>
        <text x={cx} y={cy + 14} textAnchor="middle" className="tnum" fill="currentColor" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="68" letterSpacing="-2">{v}</text>
        <text x={cx} y={cy + 40} textAnchor="middle" fill="currentColor" fillOpacity=".78" fontFamily="var(--ss-font-body)" fontWeight="600" fontSize="12.5">de 100</text>
      </svg>
      <figcaption className="-mt-3 text-center text-sm font-bold uppercase tracking-widest opacity-90">{etiqueta}</figcaption>
    </figure>
  );
}
