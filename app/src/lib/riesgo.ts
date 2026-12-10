/** Matriz de riesgo 4×4 (referencial). Nivel = probabilidad × severidad. */
export type Nivel = 'trivial' | 'tolerable' | 'moderado' | 'importante' | 'intolerable';

export function valorRiesgo(probabilidad: number, severidad: number): number {
  return probabilidad * severidad;
}

export function nivelRiesgo(valor: number): Nivel {
  if (valor <= 2) return 'trivial';
  if (valor <= 4) return 'tolerable';
  if (valor <= 8) return 'moderado';
  if (valor <= 12) return 'importante';
  return 'intolerable';
}

export const NIVELES: Record<Nivel, { label: string; accion: string; cls: string }> = {
  trivial: { label: 'Trivial', accion: 'No requiere acción específica.', cls: 'bg-ok-soft text-ok' },
  tolerable: { label: 'Tolerable', accion: 'Mantener los controles y revisar cada año.', cls: 'bg-ok-soft text-ok' },
  moderado: { label: 'Moderado', accion: 'Reducir el riesgo con controles en un plazo definido.', cls: 'bg-warn-soft text-warn' },
  importante: { label: 'Importante', accion: 'No empezar la tarea sin controles; actuar pronto.', cls: 'bg-bad-soft text-bad' },
  intolerable: { label: 'Intolerable', accion: 'Detener la actividad hasta reducir el riesgo.', cls: 'bg-bad-soft text-bad' },
};

export const PROBABILIDAD = ['', 'Baja', 'Media', 'Alta', 'Muy alta'];
export const SEVERIDAD = ['', 'Leve', 'Moderada', 'Grave', 'Muy grave'];
