import type { Estado } from '@/data/modelo';

/** Valida el archivo de una copia de seguridad antes de reemplazar los datos. Nunca confía en el contenido. */
export function validarRespaldo(crudo: unknown): { ok: true; estado: Estado } | { ok: false; error: string } {
  if (!crudo || typeof crudo !== 'object') return { ok: false, error: 'El archivo no tiene el formato de una copia de Buen Pie.' };
  const e = crudo as Record<string, unknown>;
  if (e.v !== 1) return { ok: false, error: 'La versión de la copia no es compatible con esta aplicación.' };
  const emp = e.empresa as Record<string, unknown> | null;
  if (!emp || typeof emp !== 'object' || typeof emp.nombre !== 'string' || typeof emp.ruc !== 'string') return { ok: false, error: 'La copia no trae los datos de la empresa.' };
  for (const k of ['trabajadores', 'documentos', 'avisos', 'bitacora']) {
    if (!Array.isArray(e[k])) return { ok: false, error: `Falta la sección «${k}» en la copia.` };
  }
  const malos = (e.trabajadores as unknown[]).some((t) => !t || typeof t !== 'object' || typeof (t as Record<string, unknown>).id !== 'string');
  if (malos) return { ok: false, error: 'Hay trabajadores sin identificador: la copia parece dañada.' };
  return { ok: true, estado: crudo as Estado };
}

export const nombreRespaldo = (hoy: string) => `buenpie-respaldo-${hoy}.json`;
