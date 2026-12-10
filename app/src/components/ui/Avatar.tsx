import type { Trabajador } from '@/data/modelo';
import { iniciales } from '@/data/selectores';

const tonos = ['bg-brand-soft text-brand', 'bg-accent-soft text-accent', 'bg-sun-soft text-warn', 'bg-info-soft text-info', 'bg-ok-soft text-ok'];

/** Iniciales sobre un tono estable por persona (decorativo; el nombre siempre está al lado). */
export function Avatar({ t, size = 44 }: { t: Trabajador; size?: number }) {
  const tono = tonos[[...t.id].reduce((a, c) => a + c.charCodeAt(0), 0) % tonos.length];
  return (
    <span aria-hidden className={`grid shrink-0 place-items-center rounded-pill font-display font-extrabold ${tono}`} style={{ width: size, height: size, fontSize: size * 0.36 }}>
      {iniciales(t)}
    </span>
  );
}
