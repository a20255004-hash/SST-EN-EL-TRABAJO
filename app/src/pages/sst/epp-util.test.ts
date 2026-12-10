import { describe, expect, it } from 'vitest';
import { eppRepone } from './epp-util';

describe('eppRepone', () => {
  const base = { id: 'x', trabajadorId: 't', epp: 'Guantes', cantidad: 1, fecha: '2026-01-31', reposicionMeses: 3 };
  it('suma los meses de vida útil a la fecha de entrega', () => {
    expect(eppRepone({ ...base, fecha: '2026-03-15' })).toBe('2026-06-15');
  });
  it('cruza el cambio de año', () => {
    expect(eppRepone({ ...base, fecha: '2026-11-10', reposicionMeses: 4 })).toBe('2027-03-10');
  });
});
