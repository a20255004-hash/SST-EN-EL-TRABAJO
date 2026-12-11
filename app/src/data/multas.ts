import { UIT } from './catalogo';

/**
 * Escala de multas por infracciones en seguridad y salud en el trabajo.
 * Fuente: D.S. 019-2006-TR, art. 48.1, en el texto del D.S. 008-2020-TR (El Peruano, 10/02/2020).
 * Las cifras de micro y pequeña empresa ya incluyen la rebaja del 50 % (art. 48.1-A) y solo aplican
 * si la empresa acredita su inscripción en el REMYPE antes de la resolución de segunda instancia.
 * El MTPE revisa las tablas cada dos años: revisar este archivo cuando cambie la norma o la UIT.
 */
export type TamanoMulta = 'micro' | 'pequena' | 'general';
export type Gravedad = 'leve' | 'grave' | 'muy-grave';

type Tabla = { hasta: number[]; etiquetas: string[]; uit: Record<Gravedad, number[]> };

const TABLAS: Record<TamanoMulta, Tabla> = {
  micro: {
    hasta: [1, 2, 3, 4, 5, 6, 7, 8, 9, Infinity],
    etiquetas: ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10 o más'],
    uit: {
      leve: [0.045, 0.05, 0.07, 0.08, 0.09, 0.11, 0.14, 0.16, 0.18, 0.23],
      grave: [0.11, 0.14, 0.16, 0.18, 0.2, 0.25, 0.29, 0.34, 0.38, 0.45],
      'muy-grave': [0.23, 0.25, 0.29, 0.32, 0.36, 0.41, 0.47, 0.54, 0.61, 0.68],
    },
  },
  pequena: {
    hasta: [5, 10, 20, 30, 40, 50, 60, 70, 99, Infinity],
    etiquetas: ['1 a 5', '6 a 10', '11 a 20', '21 a 30', '31 a 40', '41 a 50', '51 a 60', '61 a 70', '71 a 99', '100 o más'],
    uit: {
      leve: [0.09, 0.14, 0.18, 0.23, 0.32, 0.45, 0.61, 0.83, 1.01, 2.25],
      grave: [0.45, 0.59, 0.77, 0.97, 1.26, 1.62, 2.09, 2.43, 2.81, 4.5],
      'muy-grave': [0.77, 0.99, 1.28, 1.64, 2.14, 2.75, 3.56, 4.32, 4.95, 7.65],
    },
  },
  general: {
    hasta: [10, 25, 50, 100, 200, 300, 400, 500, 999, Infinity],
    etiquetas: ['1 a 10', '11 a 25', '26 a 50', '51 a 100', '101 a 200', '201 a 300', '301 a 400', '401 a 500', '501 a 999', '1,000 o más'],
    uit: {
      leve: [0.26, 0.89, 1.26, 2.33, 3.1, 3.73, 5.3, 7.61, 10.87, 15.52],
      grave: [1.57, 3.92, 5.22, 6.53, 7.83, 10.45, 13.06, 18.28, 20.89, 26.12],
      'muy-grave': [2.63, 5.25, 7.88, 11.56, 14.18, 18.39, 23.64, 31.52, 42.03, 52.53],
    },
  },
};

export const GRAVEDADES: { id: Gravedad; nombre: string; ejemplo: string }[] = [
  { id: 'leve', nombre: 'Leve', ejemplo: 'Incumplimientos formales que no ponen en riesgo inmediato a las personas.' },
  { id: 'grave', nombre: 'Grave', ejemplo: 'Por ejemplo, no contar con Comité o Supervisor de SST cuando corresponde.' },
  { id: 'muy-grave', nombre: 'Muy grave', ejemplo: 'Por ejemplo, no tener un sistema de gestión y reglamento de SST, o un accidente por incumplir normas de seguridad.' },
];

export const TAMANOS: { id: TamanoMulta; nombre: string }[] = [
  { id: 'micro', nombre: 'Microempresa (REMYPE)' },
  { id: 'pequena', nombre: 'Pequeña empresa (REMYPE)' },
  { id: 'general', nombre: 'Régimen general (no MYPE)' },
];

export type Multa = { tamano: TamanoMulta; gravedad: Gravedad; afectados: number; tramo: number; etiquetaTramo: string; uit: number; soles: number };

/** Índice del tramo de la tabla al que corresponde esa cantidad de trabajadores afectados. */
export function tramoDe(tamano: TamanoMulta, afectados: number): number {
  const n = Math.max(1, Math.floor(afectados));
  const i = TABLAS[tamano].hasta.findIndex((h) => n <= h);
  return i === -1 ? TABLAS[tamano].hasta.length - 1 : i;
}

/** Multa de la tabla del art. 48.1 para ese tamaño, gravedad y número de trabajadores afectados. */
export function calcularMulta(tamano: TamanoMulta, gravedad: Gravedad, afectados: number): Multa {
  const tramo = tramoDe(tamano, afectados);
  const uit = TABLAS[tamano].uit[gravedad][tramo];
  return { tamano, gravedad, afectados: Math.max(1, Math.floor(afectados)), tramo, etiquetaTramo: TABLAS[tamano].etiquetas[tramo], uit, soles: Math.round(uit * UIT * 100) / 100 };
}

/** Tabla completa de un tamaño (para mostrarla y resaltar la celda que corresponde). */
export const tablaDe = (tamano: TamanoMulta) => TABLAS[tamano];

/** Cuántas veces entra la multa en una suscripción: ayuda a dimensionar, no a asustar. */
export const mesesDePlan = (soles: number, precioMensual: number) => (precioMensual > 0 ? soles / precioMensual : 0);
