import { todayISO } from '@/lib/format';
import { activos } from './selectores';
import type { Estado, MiembroComite, Reunion } from './modelo';

/**
 * Organización de SST según el tamaño (Ley 29783, art. 29 y 30; Reglamento art. 43, 56, 62, 68, 69):
 *  - 20 o más trabajadores: Comité de SST paritario, de 4 a 12 miembros, mandato de 1 a 2 años.
 *  - Menos de 20: Supervisor de SST elegido por los trabajadores.
 *  - El comité se reúne una vez al mes (ordinaria) y el quórum es la mitad más uno de sus miembros.
 */
export type Organo = 'comite' | 'supervisor';
export const MIN_MIEMBROS = 4;
export const MAX_MIEMBROS = 12;
export const UMBRAL_COMITE = 20;

export const quorum = (miembros: number) => Math.floor(miembros / 2) + 1;

/** Trabajadores para decidir el órgano: lo mayor entre lo declarado y lo cargado. */
export const totalTrabajadores = (e: Estado) => Math.max(e.empresa?.trabajadores ?? 0, activos(e).length);
export const organoDe = (n: number): Organo => (n >= UMBRAL_COMITE ? 'comite' : 'supervisor');

export const vigente = (m: MiembroComite, hoy: string) => m.hasta >= hoy && m.desde <= hoy;

/** Claves `aaaa-mm` de los últimos `n` meses ya cerrados (sin contar el actual). */
export function mesesCerrados(hoy: string, n: number): string[] {
  const [y, m] = hoy.split('-').map(Number);
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const t = new Date(Date.UTC(y, m - 1 - i, 1));
    out.push(t.toISOString().slice(0, 7));
  }
  return out;
}

export type EstadoComite = {
  organo: Organo;
  trabajadores: number;
  miembros: MiembroComite[];
  vigentes: MiembroComite[];
  paritario: boolean;
  rangoOk: boolean;
  presidente: boolean;
  secretario: boolean;
  mandatoVigente: boolean;
  mesesConReunion: number; // de los últimos 3 meses cerrados
  reunionEsteMes: boolean;
  reunionesAnio: number;
  /** Puntaje de organización (0–1) para el índice. */
  puntaje: number;
  problemas: string[];
};

export function estadoComite(e: Estado, hoy: string = todayISO()): EstadoComite {
  const n = totalTrabajadores(e);
  const organo = organoDe(n);
  const vigentes = e.miembros.filter((m) => vigente(m, hoy));
  const titulares = vigentes.filter((m) => m.titular);
  const emp = titulares.filter((m) => m.representa === 'empleador').length;
  const trab = titulares.filter((m) => m.representa === 'trabajadores').length;
  const rangoOk = titulares.length >= MIN_MIEMBROS && titulares.length <= MAX_MIEMBROS;
  const paritario = titulares.length > 0 && emp === trab;
  const presidente = vigentes.some((m) => m.rol === 'presidente');
  const secretario = vigentes.some((m) => m.rol === 'secretario');
  const ordinarias = e.reuniones.filter((r) => r.tipo === 'ordinaria');
  const mesesConReunion = mesesCerrados(hoy, 3).filter((mes) => ordinarias.some((r) => r.fecha.startsWith(mes))).length;
  const reunionEsteMes = ordinarias.some((r) => r.fecha.startsWith(hoy.slice(0, 7)));
  const reunionesAnio = e.reuniones.filter((r) => r.fecha.startsWith(hoy.slice(0, 4))).length;

  const problemas: string[] = [];
  let puntaje: number;
  if (organo === 'supervisor') {
    const sup = vigentes.some((m) => m.rol === 'supervisor');
    if (!sup) problemas.push('Falta registrar al Supervisor de SST (elegido por los trabajadores).');
    puntaje = sup ? 1 : 0;
  } else {
    if (!rangoOk) problemas.push(titulares.length === 0 ? 'Aún no registras a los miembros del comité (de 4 a 12 titulares).' : `El comité debe tener de ${MIN_MIEMBROS} a ${MAX_MIEMBROS} miembros titulares (hoy hay ${titulares.length}).`);
    if (titulares.length > 0 && !paritario) problemas.push(`El comité es paritario: igual número por el empleador (${emp}) y por los trabajadores (${trab}).`);
    if (titulares.length > 0 && !presidente) problemas.push('Falta designar al presidente del comité.');
    if (titulares.length > 0 && !secretario) problemas.push('Falta elegir al secretario del comité.');
    if (e.miembros.length > 0 && vigentes.length === 0) problemas.push('El mandato de los miembros venció: toca renovar el comité (mandato de 1 a 2 años).');
    const estructura = (rangoOk ? 0.35 : 0) + (paritario ? 0.25 : 0) + (presidente && secretario ? 0.25 : 0) + (vigentes.length > 0 ? 0.15 : 0);
    puntaje = 0.5 * estructura + 0.5 * (mesesConReunion / 3);
  }
  return { organo, trabajadores: n, miembros: e.miembros, vigentes, paritario, rangoOk, presidente, secretario, mandatoVigente: vigentes.length > 0, mesesConReunion, reunionEsteMes, reunionesAnio, puntaje, problemas };
}

/** Quórum de una reunión: mitad más uno de los miembros titulares vigentes a la fecha. */
export function quorumDe(r: Reunion, miembros: MiembroComite[]) {
  const titulares = miembros.filter((m) => m.titular && vigente(m, r.fecha)).length || miembros.filter((m) => m.titular).length;
  const necesarios = quorum(titulares);
  return { presentes: r.asistentes.length, necesarios, hay: r.asistentes.length >= necesarios };
}
