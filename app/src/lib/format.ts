import { brand } from '@/brand.config';

const nbsp = / /g;

/** `S/ 5,500.00` (formato estándar peruano). */
export function formatSoles(amount: number): string {
  return new Intl.NumberFormat(brand.locale, { style: 'currency', currency: brand.currency })
    .format(amount)
    .replace(nbsp, ' ');
}

/** Fecha ISO `aaaa-mm-dd` → `dd/mm/aaaa`. No usa zonas horarias (evita desfases de un día). */
export function formatDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return iso;
  return `${m[3]}/${m[2]}/${m[1]}`;
}

/** Fecha ISO de hoy en la zona horaria de Lima. */
export function todayISO(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(now);
}

const DAY = 86_400_000;
const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Días desde `from` hasta `iso` (negativo = ya venció). */
export function daysUntil(iso: string, from: string = todayISO()): number {
  return Math.round((utc(iso) - utc(from)) / DAY);
}

export function addDays(iso: string, days: number): string {
  const t = new Date(utc(iso) + days * DAY);
  return t.toISOString().slice(0, 10);
}

export type Semaforo = 'al-dia' | 'por-vencer' | 'vencido';

/** Semáforo de vencimientos: vencido (<0), por vencer (0–30 días), al día (>30). */
export function semaforo(daysLeft: number): Semaforo {
  if (daysLeft < 0) return 'vencido';
  if (daysLeft <= 30) return 'por-vencer';
  return 'al-dia';
}

export function describeDays(daysLeft: number): string {
  if (daysLeft < 0) return `Venció hace ${-daysLeft} ${-daysLeft === 1 ? 'día' : 'días'}`;
  if (daysLeft === 0) return 'Vence hoy';
  if (daysLeft === 1) return 'Vence mañana';
  return `Vence en ${daysLeft} días`;
}
