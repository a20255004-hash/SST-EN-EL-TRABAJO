import type { ReactNode } from 'react';

/** Piezas reutilizables de las ilustraciones (todo en SVG, con colores de marca por variables CSS: claro y oscuro). */
export const C = {
  brand: 'var(--ss-brand)', strong: 'var(--ss-brand-strong)', soft: 'var(--ss-brand-soft)', sun: 'var(--ss-sun)', sunSoft: 'var(--ss-sun-soft)',
  accent: 'var(--ss-accent)', accentSoft: 'var(--ss-accent-soft)', surface: 'var(--ss-surface)', surface2: 'var(--ss-surface-2)', line: 'var(--ss-line)',
  ink: 'var(--ss-ink)', ok: 'var(--ss-ok)', okSoft: 'var(--ss-ok-soft)', warn: 'var(--ss-warn)', warnSoft: 'var(--ss-warn-soft)', bad: 'var(--ss-bad)', badSoft: 'var(--ss-bad-soft)',
  // Colores fijos (personas y objetos que no cambian con el tema)
  casco: '#F5B82E', cascoBorde: '#E2A21B', cascoBrillo: '#FFE08A', chaleco: '#F0701E', reflect: '#F4F1E6',
};
export const PIELES = ['#E7B08A', '#C98B62', '#9B6340', '#F0C7A5'];

/** Busto de trabajador con casco y chaleco. Se dibuja centrado en (0,0) con la cabeza arriba; `s` es la escala. */
export function Obrero({ x, y, s = 1, piel = PIELES[0], chaleco = C.chaleco, casco = C.casco, giro = 0 }: { x: number; y: number; s?: number; piel?: string; chaleco?: string; casco?: string; giro?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
      <path d="M-40 70 Q-40 28 0 28 Q40 28 40 70 L40 84 L-40 84Z" fill={chaleco} />
      <path d="M-15 30 L-15 84 M15 30 L15 84" stroke={C.reflect} strokeWidth="6" opacity=".95" />
      <path d="M-9 28 L0 44 L9 28Z" fill={piel} />
      <rect x="-6" y="18" width="12" height="14" fill={piel} />
      <circle cx="0" cy="4" r="19" fill={piel} />
      <circle cx="-6.5" cy="6" r="1.7" fill="#2B1B17" /><circle cx="6.5" cy="6" r="1.7" fill="#2B1B17" />
      <path d="M-5 13 Q0 17 5 13" stroke="#2B1B17" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M-22 0 Q-22 -26 0 -26 Q22 -26 22 0Z" fill={casco} />
      <rect x="-4.5" y="-26" width="9" height="20" rx="4.5" fill={C.cascoBrillo} />
      <rect x="-27" y="-2" width="54" height="7" rx="3.5" fill={C.cascoBorde} />
    </g>
  );
}

/** Casco suelto (objeto). */
export function Casco({ x, y, s = 1, giro = 0 }: { x: number; y: number; s?: number; giro?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
      <path d="M-34 8 Q-34 -34 0 -34 Q34 -34 34 8Z" fill={C.casco} />
      <rect x="-7" y="-34" width="14" height="32" rx="7" fill={C.cascoBrillo} />
      <rect x="-42" y="6" width="84" height="12" rx="6" fill={C.cascoBorde} />
      <path d="M-26 -8 Q-24 -24 -10 -28" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".55" />
    </g>
  );
}

export function Check({ x, y, s = 1, color = '#fff', w = 6 }: { x: number; y: number; s?: number; color?: string; w?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M-10 0 L-3 7 L11 -8" stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
}

export function Escudo({ x, y, s = 1, relleno = C.brand, borde = C.strong }: { x: number; y: number; s?: number; relleno?: string; borde?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -52 L44 -36 V4 Q44 36 0 56 Q-44 36 -44 4 V-36Z" fill={relleno} stroke={borde} strokeWidth="4" strokeLinejoin="round" />
      <path d="M0 -52 L44 -36 V4 Q44 36 0 56Z" fill="#fff" opacity=".1" />
      <Check x={0} y={2} s={1.7} w={7} />
    </g>
  );
}

export function Destello({ x, y, s = 1, color = C.sun }: { x: number; y: number; s?: number; color?: string }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 -9 Q1.5 -1.5 9 0 Q1.5 1.5 0 9 Q-1.5 1.5 -9 0 Q-1.5 -1.5 0 -9Z" fill={color} />;
}

/** Tarjeta flotante con sombra suave (en SVG, con filtro de desenfoque). */
export function Tarjeta({ x, y, w, h, r = 14, children, id }: { x: number; y: number; w: number; h: number; r?: number; children?: ReactNode; id: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><filter id={`sombra-${id}`} x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="8" floodColor="#1A1B18" floodOpacity=".16" /></filter></defs>
      <rect width={w} height={h} rx={r} fill={C.surface} stroke={C.line} filter={`url(#sombra-${id})`} />
      {children}
    </g>
  );
}

/** Semáforo de tres luces. */
export function Luces({ x, y, r = 5, gap = 14 }: { x: number; y: number; r?: number; gap?: number }) {
  return <g><circle cx={x} cy={y} r={r} fill={C.ok} /><circle cx={x + gap} cy={y} r={r} fill={C.sun} /><circle cx={x + gap * 2} cy={y} r={r} fill={C.bad} /></g>;
}
