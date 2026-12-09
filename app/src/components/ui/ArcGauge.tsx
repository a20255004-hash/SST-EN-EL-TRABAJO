import { useEffect, useState } from 'react';

/** Índice de orden (0–100) como medidor en arco: el punto sube por el arco. */
export function ArcGauge({ value, label = 'Índice de orden' }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const r = requestAnimationFrame(() => setShown(v));
    return () => cancelAnimationFrame(r);
  }, [v]);
  // Arco de semicírculo ampliado: ancho 220, radio 90, centro (110,110).
  const R = 90, cx = 110, cy = 110;
  const len = Math.PI * R;
  const d = `M ${cx - R} ${cy} A ${R} ${R} 0 0 1 ${cx + R} ${cy}`;
  return (
    <figure className="m-0 grid justify-items-center" role="img" aria-label={`${label}: ${v} de 100`}>
      <svg viewBox="0 0 220 130" className="w-full max-w-72" aria-hidden>
        <path d={d} fill="none" stroke="currentColor" strokeOpacity=".28" strokeWidth="16" strokeLinecap="round" />
        <path d={d} fill="none" stroke="currentColor" strokeWidth="16" strokeLinecap="round"
          strokeDasharray={len} strokeDashoffset={len * (1 - shown / 100)}
          style={{ transition: 'stroke-dashoffset var(--ss-dur-count) var(--ss-ease-out)' }} />
        <g style={{ transform: `rotate(${shown * 1.8}deg)`, transformOrigin: `${cx}px ${cy}px`, transition: 'transform var(--ss-dur-count) var(--ss-ease-out)' }}>
          <circle cx={cx - R} cy={cy} r="9" fill="var(--ss-accent)" stroke="var(--ss-surface)" strokeWidth="3" />
        </g>
        <text x="110" y="104" textAnchor="middle" className="tnum" fill="currentColor" fontFamily="var(--ss-font-display)" fontSize="48" fontWeight="700">{v}</text>
      </svg>
      <figcaption className="-mt-2 text-sm font-semibold opacity-90">{label}</figcaption>
    </figure>
  );
}
