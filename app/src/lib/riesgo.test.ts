import { describe, expect, it } from 'vitest';
import { nivelRiesgo, valorRiesgo } from './riesgo';

describe('matriz de riesgo 4×4', () => {
  it('valor y niveles en los bordes', () => {
    expect(valorRiesgo(3, 4)).toBe(12);
    expect(nivelRiesgo(1)).toBe('trivial');
    expect(nivelRiesgo(2)).toBe('trivial');
    expect(nivelRiesgo(3)).toBe('tolerable');
    expect(nivelRiesgo(4)).toBe('tolerable');
    expect(nivelRiesgo(6)).toBe('moderado');
    expect(nivelRiesgo(8)).toBe('moderado');
    expect(nivelRiesgo(9)).toBe('importante');
    expect(nivelRiesgo(12)).toBe('importante');
    expect(nivelRiesgo(16)).toBe('intolerable');
  });
});
