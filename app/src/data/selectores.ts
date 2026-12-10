import { daysUntil, semaforo, type Semaforo } from '@/lib/format';
import { tipoDoc, TIPOS_DOC } from './catalogo';
import type { Documento, Estado, TipoDoc, Trabajador, Umbral } from './modelo';

export const UMBRALES: Umbral[] = [30, 15, 7];

/** Umbral de aviso que corresponde hoy a un documento (null = todavía falta más de 30 días). */
export function umbralDe(dias: number): Umbral | null {
  if (dias < 0) return 0;
  if (dias <= 7) return 7;
  if (dias <= 15) return 15;
  if (dias <= 30) return 30;
  return null;
}

export const activos = (e: Estado): Trabajador[] => e.trabajadores.filter((t) => !t.eliminadoEn);
export const nombreCompleto = (t: Trabajador) => `${t.nombres} ${t.apellidos}`;
export const iniciales = (t: Trabajador) => `${t.nombres[0] ?? ''}${t.apellidos[0] ?? ''}`.toUpperCase();

export type Vencimiento = { doc: Documento; trabajador: Trabajador; tipo: TipoDoc; dias: number; estado: Semaforo; umbral: Umbral | null };

/** Todos los documentos con fecha de vencimiento de trabajadores activos, del más urgente al más lejano. */
export function vencimientos(e: Estado, hoy?: string): Vencimiento[] {
  const porId = new Map(activos(e).map((t) => [t.id, t]));
  const out: Vencimiento[] = [];
  for (const doc of e.documentos) {
    const trabajador = porId.get(doc.trabajadorId);
    if (!trabajador || !doc.vence) continue;
    const dias = daysUntil(doc.vence, hoy);
    out.push({ doc, trabajador, tipo: tipoDoc(doc.tipo), dias, estado: semaforo(dias), umbral: umbralDe(dias) });
  }
  return out.sort((a, b) => a.dias - b.dias);
}

export type FilaLegajo = { tipo: TipoDoc; docs: Documento[]; falta: boolean };

/** Legajo de un trabajador: cada tipo de documento con lo que hay cargado. */
export function legajoDe(e: Estado, trabajadorId: string): FilaLegajo[] {
  const docs = e.documentos.filter((d) => d.trabajadorId === trabajadorId);
  return TIPOS_DOC.map((tipo) => {
    const propios = docs.filter((d) => d.tipo === tipo.id);
    return { tipo, docs: propios, falta: tipo.obligatorio && propios.length === 0 };
  });
}

/** % del legajo mínimo (documentos obligatorios) que ya está cargado. */
export function completitud(e: Estado, trabajadorId: string): { hechos: number; total: number; pct: number } {
  const filas = legajoDe(e, trabajadorId).filter((f) => f.tipo.obligatorio);
  const hechos = filas.filter((f) => !f.falta).length;
  return { hechos, total: filas.length, pct: filas.length ? Math.round((hechos / filas.length) * 100) : 100 };
}

const peso: Record<Semaforo, number> = { 'al-dia': 0, 'por-vencer': 1, vencido: 2 };

/** Peor estado entre los documentos con vencimiento de un trabajador. */
export function peorEstado(e: Estado, trabajadorId: string, hoy?: string): Semaforo {
  let peor: Semaforo = 'al-dia';
  for (const v of vencimientos(e, hoy)) if (v.trabajador.id === trabajadorId && peso[v.estado] > peso[peor]) peor = v.estado;
  return peor;
}

export function resumen(e: Estado, hoy?: string) {
  const v = vencimientos(e, hoy);
  return {
    vencidos: v.filter((x) => x.estado === 'vencido').length,
    porVencer: v.filter((x) => x.estado === 'por-vencer').length,
    alDia: v.filter((x) => x.estado === 'al-dia').length,
    total: v.length,
    sinAvisar: v.filter((x) => x.umbral !== null && !yaAvisado(e, x)).length,
  };
}

/** ¿Ya se avisó por este umbral? Un nuevo umbral (más cercano) vuelve a pedir aviso. */
export function yaAvisado(e: Estado, v: Vencimiento): boolean {
  return v.umbral !== null && e.avisos.some((a) => a.documentoId === v.doc.id && a.umbral === v.umbral);
}

export function ultimoAviso(e: Estado, docId: string): string | undefined {
  return e.avisos.filter((a) => a.documentoId === docId).map((a) => a.enviadoEn).sort().pop();
}

/** Mensaje de WhatsApp: cordial, concreto, con la fecha. */
export function mensajeAviso(v: Vencimiento, empresa: string): string {
  const nombre = v.trabajador.nombres.split(' ')[0];
  const cuando = v.dias < 0 ? `venció el ${fechaCorta(v.doc.vence!)}` : v.dias === 0 ? 'vence hoy' : `vence el ${fechaCorta(v.doc.vence!)} (en ${v.dias} ${v.dias === 1 ? 'día' : 'días'})`;
  return `Hola ${nombre}, te escribimos de ${empresa}. Tu documento «${v.tipo.nombre}» ${cuando}. ¿Coordinamos para renovarlo? Gracias.`;
}

const fechaCorta = (iso: string) => iso.split('-').reverse().join('/');
