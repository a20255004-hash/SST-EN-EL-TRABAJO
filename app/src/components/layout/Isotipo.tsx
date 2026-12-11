/**
 * Isotipo de Buen Pie: casco de seguridad con una huella estampada en la cresta («buen pie»).
 * Desde 56 px lleva la huella completa; por debajo, la versión compacta (la huella se empastaría).
 * Sin fondo ni marco: el casco se apoya directo sobre la página, con un contorno fino en modo claro.
 * Los colores salen de clases `.iso-*` (index.css) y se adaptan a claro/oscuro.
 */
const DOME = 'M8 40C8 23.5 18.5 12 32 12s24 11.5 24 28z';
const FOOT =
  'M32 25c-7.5 0-12 5.5-12 12.5 0 6 3 9 3 13 0 3.5 2.2 6.5 7 6.5s7-3 7-6.5c0-4 3-7 3-13C44 30.5 39.5 25 32 25z';
const TOES: ReadonlyArray<readonly [number, number, number]> = [
  [40.5, 15.5, 5.6],
  [30, 13, 4.2],
  [21.5, 17, 3.6],
  [15.5, 24.5, 3.1],
];

export function Isotipo({ size = 32, compact, className = '' }: { size?: number; compact?: boolean; className?: string }) {
  const sinHuella = compact ?? size < 56;
  return (
    <svg width={size} height={Math.round((size * 43) / 58)} viewBox="3 9.5 58 43" aria-hidden focusable="false" className={className}>
      <g transform="translate(0 3)">
        <path d={DOME} className="iso-dome iso-line" />
        <rect x="23.5" y="8.5" width="17" height="31.5" rx="7" className="iso-ridge" />
        {!sinHuella && (
          <g className="iso-dome" transform="translate(20.95 12.52) rotate(-6 29.8 32) scale(0.39)">
            <path d={FOOT} />
            {TOES.map(([cx, cy, r]) => (
              <circle key={cx} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        )}
        <rect x="5" y="39" width="54" height="9" rx="4.5" className="iso-brim iso-line" />
      </g>
    </svg>
  );
}
