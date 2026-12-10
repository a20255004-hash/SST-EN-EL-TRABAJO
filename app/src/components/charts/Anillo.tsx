import { useAnimado } from './useAnimado';

/** Anillo de progreso pequeño con valor en el centro. */
export function Anillo({ valor, max = 100, tam = 64, etiqueta, centro, color = 'var(--ss-brand)' }: { valor: number; max?: number; tam?: number; etiqueta: string; centro?: string; color?: string }) {
  const frac = Math.max(0, Math.min(1, max ? valor / max : 0));
  const p = useAnimado(frac);
  const R = 24, C = 2 * Math.PI * R;
  return (
    <svg width={tam} height={tam} viewBox="0 0 60 60" role="img" aria-label={`${etiqueta}: ${valor} de ${max}`}>
      <circle cx="30" cy="30" r={R} fill="none" stroke="var(--ss-surface-2)" strokeWidth="7" />
      <circle cx="30" cy="30" r={R} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" strokeDasharray={`${C * p} ${C}`} transform="rotate(-90 30 30)" style={{ transition: 'stroke-dasharray var(--ss-dur-count) var(--ss-ease-out)' }} />
      <text x="30" y="34.5" textAnchor="middle" className="tnum" fill="currentColor" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="14">{centro ?? valor}</text>
    </svg>
  );
}
