import { describe, expect, it } from 'vitest';
import { enlaceWhatsApp, formatearCelular, normalizarCelular, validarDni, validarRuc } from './validators';

/** Genera un RUC válido a partir de 10 dígitos (mismo algoritmo, para no depender de RUC reales). */
const conVerificador = (base: string) => {
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce((a, p, i) => a + p * Number(base[i]), 0);
  return base + String((11 - (suma % 11)) % 10);
};

describe('validadores peruanos', () => {
  it('DNI de 8 dígitos', () => {
    expect(validarDni('45678912')).toBe(true);
    expect(validarDni('4567891')).toBe(false);
    expect(validarDni('4567891a')).toBe(false);
  });
  it('RUC con dígito verificador', () => {
    expect(validarRuc(conVerificador('2051234567'))).toBe(true);
    expect(validarRuc('20512345678')).toBe(false); // verificador incorrecto
    expect(validarRuc(conVerificador('3051234567'))).toBe(false); // prefijo no válido
    expect(validarRuc('2051234567')).toBe(false);
  });
  it('celular y WhatsApp', () => {
    expect(normalizarCelular('987 654 321')).toBe('51987654321');
    expect(normalizarCelular('+51 987-654-321')).toBe('51987654321');
    expect(normalizarCelular('887654321')).toBeNull();
    expect(normalizarCelular(undefined)).toBeNull();
    expect(formatearCelular('51987654321')).toBe('987 654 321');
    expect(enlaceWhatsApp('987654321', 'Hola ñandú')).toBe('https://wa.me/51987654321?text=Hola%20%C3%B1and%C3%BA');
    expect(enlaceWhatsApp('', 'Hola')).toBe('https://wa.me/?text=Hola');
  });
});
