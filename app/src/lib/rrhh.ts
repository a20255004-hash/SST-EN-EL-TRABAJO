import type { Regimen } from '@/data/modelo';

/**
 * Calendario de obligaciones laborales de pago (CTS y gratificaciones). NO calcula montos ni planilla:
 * solo recuerda las fechas y a quién le corresponde cada una, según el régimen.
 *
 * Fuentes (verificadas con normas oficiales; ver docs/REVISION-CONTENIDO.md):
 *  - CTS: se deposita hasta el 15 de mayo (periodo nov–abr) y hasta el 15 de noviembre (periodo may–oct).
 *  - Gratificaciones: 15 de julio y 15 de diciembre. Régimen general: 1 remuneración; pequeña empresa (REMYPE): media; microempresa (REMYPE): no corresponde.
 *  - Microempresa (REMYPE): tampoco tiene CTS.
 *  - Si la empresa no está inscrita en el REMYPE, se rige por el régimen general.
 *  - La fecha NO se corre automáticamente: si cae en día no laborable, se avisa y se confirma con el contador.
 */
export type TipoObligacion = 'cts' | 'gratificacion';

export type ObligacionRrhh = {
  clave: string; // p. ej. cts-2026-05
  tipo: TipoObligacion;
  titulo: string;
  fecha: string; // aaaa-mm-dd (fecha límite)
  periodo: string;
  aplica: boolean;
  /** Qué corresponde según el régimen (texto corto y prudente). */
  detalle: string;
  /** Aviso si la fecha límite cae en sábado o domingo. */
  diaNoLaborable?: string;
};

const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const diaDeSemana = (iso: string): string => {
  const [y, m, d] = iso.split('-').map(Number);
  return DIAS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
};

function avisoDia(iso: string): string | undefined {
  const dia = diaDeSemana(iso);
  if (dia === 'domingo' || dia === 'sábado') {
    return `Cae en ${dia}. No movemos la fecha: confirma con tu contador si se paga el día hábil anterior o el siguiente.`;
  }
  return undefined;
}

const MOTIVO_MICRO = 'No corresponde a la microempresa inscrita en el REMYPE (salvo trabajadores contratados antes de su inscripción). Si no estás inscrito, rige el régimen general.';

export function obligacionesDe(regimen: Regimen, anio: number): ObligacionRrhh[] {
  const f = (mes: number, dia: number) => `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  const cts = (mes: 5 | 11): ObligacionRrhh => {
    const fecha = f(mes, 15);
    return {
      clave: `cts-${anio}-${String(mes).padStart(2, '0')}`, tipo: 'cts', titulo: 'Depósito de CTS', fecha,
      periodo: mes === 5 ? `noviembre ${anio - 1} a abril ${anio}` : `mayo a octubre ${anio}`,
      aplica: regimen !== 'micro',
      detalle: regimen === 'micro' ? MOTIVO_MICRO
        : regimen === 'pequena' ? 'Se deposita en la cuenta CTS de cada trabajador. En la pequeña empresa corresponde la mitad que en el régimen general (15 remuneraciones diarias por año).'
        : 'Se deposita en la cuenta CTS de cada trabajador (una remuneración por año de servicios, por semestres).',
      diaNoLaborable: avisoDia(fecha),
    };
  };
  const grati = (mes: 7 | 12): ObligacionRrhh => {
    const fecha = f(mes, 15);
    return {
      clave: `grati-${anio}-${String(mes).padStart(2, '0')}`, tipo: 'gratificacion',
      titulo: mes === 7 ? 'Gratificación de Fiestas Patrias' : 'Gratificación de Navidad', fecha,
      periodo: mes === 7 ? `enero a junio ${anio}` : `julio a diciembre ${anio}`,
      aplica: regimen !== 'micro',
      detalle: regimen === 'micro' ? MOTIVO_MICRO
        : regimen === 'pequena' ? 'Corresponde media remuneración. Además va la bonificación extraordinaria del 9 % (6.75 % si el trabajador está en EPS).'
        : 'Corresponde una remuneración completa. Además va la bonificación extraordinaria del 9 % (6.75 % si el trabajador está en EPS).',
      diaNoLaborable: avisoDia(fecha),
    };
  };
  return [cts(5), grati(7), cts(11), grati(12)];
}

/** Recordatorios que no tienen una fecha fija del calendario. */
export const RECORDATORIOS_RRHH: { titulo: string; texto: string }[] = [
  { titulo: 'Liquidación al cese', texto: 'Los beneficios sociales se pagan dentro de las 48 horas de terminado el vínculo laboral.' },
  { titulo: 'Vacaciones', texto: 'Son 30 días por año en el régimen general y 15 días en la micro y pequeña empresa (REMYPE). Programa y registra el descanso de cada persona.' },
  { titulo: 'Inscripción en el REMYPE', texto: 'Los beneficios especiales de la micro y pequeña empresa solo aplican si estás inscrito. Si no lo estás, corresponde el régimen general.' },
];
