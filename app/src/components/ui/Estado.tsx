import { IconAlert, IconCheck, IconClock } from './icons';
import type { Semaforo } from '@/lib/format';

const map = {
  'al-dia': { label: 'Al día', cls: 'bg-ok-soft text-ok', Icon: IconCheck },
  'por-vencer': { label: 'Por vencer', cls: 'bg-warn-soft text-warn', Icon: IconClock },
  vencido: { label: 'Vencido', cls: 'bg-bad-soft text-bad', Icon: IconAlert },
} as const;

/** Semáforo: nunca solo color; siempre ícono + texto. */
export function Estado({ estado, className = '' }: { estado: Semaforo; className?: string }) {
  const { label, cls, Icon } = map[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-sm font-semibold ${cls} ${className}`}>
      <Icon width={16} height={16} />
      {label}
    </span>
  );
}
