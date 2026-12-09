import { describe, expect, it } from 'vitest';
import { addDays, daysUntil, describeDays, formatDate, formatSoles, semaforo } from './format';

describe('formato peruano', () => {
  it('moneda S/ 5,500.00', () => {
    expect(formatSoles(5500)).toBe('S/ 5,500.00');
    expect(formatSoles(1234567.8)).toBe('S/ 1,234,567.80');
  });
  it('fecha dd/mm/aaaa', () => {
    expect(formatDate('2026-12-09')).toBe('09/12/2026');
  });
  it('días y semáforo', () => {
    expect(daysUntil('2026-12-21', '2026-12-09')).toBe(12);
    expect(daysUntil('2026-11-28', '2026-12-09')).toBe(-11);
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
    expect(semaforo(-1)).toBe('vencido');
    expect(semaforo(0)).toBe('por-vencer');
    expect(semaforo(30)).toBe('por-vencer');
    expect(semaforo(31)).toBe('al-dia');
  });
  it('textos de plazo', () => {
    expect(describeDays(12)).toBe('Vence en 12 días');
    expect(describeDays(-1)).toBe('Venció hace 1 día');
    expect(describeDays(1)).toBe('Vence mañana');
  });
});
