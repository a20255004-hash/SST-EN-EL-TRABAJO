import type { EntregaEpp } from '@/data/modelo';

/** Fecha de reposición = fecha de entrega + meses de vida útil del EPP. */
export function eppRepone(e: EntregaEpp): string {
  const [y, m, d] = e.fecha.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1 + e.reposicionMeses, d));
  return t.toISOString().slice(0, 10);
}
