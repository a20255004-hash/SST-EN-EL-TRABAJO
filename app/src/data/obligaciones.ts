import { todayISO } from '@/lib/format';
import { estadoComite, totalTrabajadores, UMBRAL_COMITE } from './comite';
import type { Estado } from './modelo';

/**
 * Mapa de obligaciones: qué documentos, registros y organización pide el marco de SST y qué parte de eso
 * ya está cubierta con la información cargada aquí. Es deliberadamente honesto: lo que la plataforma
 * todavía no genera aparece como «Falta», y «Parcial» explica qué parte sí. NO es una auditoría legal.
 *
 * Base: Ley 29783 y su Reglamento (DS 005-2012-TR): art. 32 (documentos), art. 33 (registros), art. 29–30 (organización).
 */
export type Cobertura = 'si' | 'parcial' | 'no' | 'na';
export type Obligacion = {
  id: string;
  grupo: 'Organización' | 'Documentos del sistema (art. 32)' | 'Registros obligatorios (art. 33)';
  titulo: string;
  base: string;
  cobertura: Cobertura;
  /** Qué hay y qué falta, en una o dos frases. */
  nota: string;
  enlace?: string;
};

export const COBERTURA: Record<Cobertura, { label: string; cls: string }> = {
  si: { label: 'Cubierto', cls: 'bg-ok-soft text-ok' },
  parcial: { label: 'Parcial', cls: 'bg-warn-soft text-warn' },
  no: { label: 'Falta', cls: 'bg-bad-soft text-bad' },
  na: { label: 'No aplica', cls: 'bg-surface-2 text-muted' },
};

export function mapaDeObligaciones(e: Estado, hoy: string = todayISO()): Obligacion[] {
  const n = totalTrabajadores(e);
  const c = estadoComite(e, hoy);
  const anio = hoy.slice(0, 4);
  const hace12 = `${Number(anio) - 1}${hoy.slice(4)}`;
  const hayEmo = e.documentos.some((d) => d.tipo === 'emo_ingreso' || d.tipo === 'emo_periodico');
  const simulacro = e.plan.some((a) => a.categoria === 'simulacro' && a.hechaEn);
  const out: Obligacion[] = [];
  const add = (o: Obligacion) => out.push(o);

  // Organización
  add({
    id: 'organo', grupo: 'Organización', titulo: c.organo === 'comite' ? 'Comité de SST (paritario, 4 a 12 miembros)' : 'Supervisor de SST (elegido por los trabajadores)',
    base: c.organo === 'comite' ? 'Ley 29783, art. 29; Reglamento art. 43' : 'Ley 29783, art. 30',
    cobertura: c.organo === 'comite' ? (c.problemas.length === 0 && c.vigentes.length ? 'si' : c.vigentes.length ? 'parcial' : 'no') : (c.problemas.length === 0 ? 'si' : 'no'),
    nota: c.problemas[0] ?? (c.organo === 'comite' ? `${c.vigentes.length} miembros vigentes.` : 'Supervisor registrado.'),
    enlace: '/sst/comite',
  });
  if (c.organo === 'comite') {
    add({
      id: 'actas', grupo: 'Organización', titulo: 'Reuniones mensuales del comité con acta', base: 'Reglamento art. 68 y 69',
      cobertura: c.mesesConReunion >= 3 ? 'si' : c.mesesConReunion > 0 || c.reunionesAnio > 0 ? 'parcial' : 'no',
      nota: `Reuniones ordinarias en ${c.mesesConReunion} de los últimos 3 meses. Las actas se firman aquí en pantalla: confirma con tu especialista SST si debes llevar además el libro de actas físico.`,
      enlace: '/sst/comite',
    });
  }

  // Art. 32 — documentos del sistema de gestión
  add({ id: 'politica', grupo: 'Documentos del sistema (art. 32)', titulo: 'Política y objetivos de SST', base: 'Reglamento art. 32', cobertura: 'no', nota: 'Todavía no se genera aquí. Debe redactarla tu empresa con apoyo de un especialista y exhibirse en un lugar visible.' });
  add({
    id: 'risst', grupo: 'Documentos del sistema (art. 32)', titulo: 'Reglamento Interno de SST (RISST)', base: 'Reglamento art. 32 y 74',
    cobertura: n >= UMBRAL_COMITE ? 'no' : 'na',
    nota: n >= UMBRAL_COMITE ? 'Es obligatorio desde 20 trabajadores. Todavía no se genera aquí: debe elaborarlo tu empresa con un especialista.' : 'Es obligatorio desde 20 trabajadores; con menos de 20 no se exige.',
  });
  add({
    id: 'iperc', grupo: 'Documentos del sistema (art. 32)', titulo: 'Matriz IPERC (peligros, riesgos y controles)', base: 'Reglamento art. 32',
    cobertura: e.iperc.length === 0 ? 'no' : 'si',
    nota: e.iperc.length === 0 ? 'Aún no hay matriz cargada.' : `${e.iperc.length} peligros evaluados. Debe estar a la vista en el centro de trabajo y revisarse al menos una vez al año o cuando cambie la actividad.`,
    enlace: '/sst/iperc',
  });
  add({ id: 'mapa', grupo: 'Documentos del sistema (art. 32)', titulo: 'Mapa de riesgos', base: 'Reglamento art. 32', cobertura: 'no', nota: 'Todavía no se genera aquí (es el plano del centro de trabajo con los riesgos marcados). Se elabora con tu especialista.' });
  add({
    id: 'planif', grupo: 'Documentos del sistema (art. 32)', titulo: 'Planificación de la actividad preventiva', base: 'Reglamento art. 32',
    cobertura: e.iperc.some((p) => p.controles && p.responsable) ? 'parcial' : 'no',
    nota: 'Los controles y responsables de tu matriz IPERC cubren una parte. Falta el documento formal de planificación.', enlace: '/sst/iperc',
  });
  add({
    id: 'programa', grupo: 'Documentos del sistema (art. 32)', titulo: 'Programa anual de SST', base: 'Reglamento art. 32',
    cobertura: e.plan.length === 0 ? 'no' : 'si', nota: e.plan.length === 0 ? 'Aún no hay programa anual.' : `${e.plan.filter((a) => a.hechaEn).length} de ${e.plan.length} actividades hechas.`, enlace: '/sst/plan',
  });

  // Art. 33 — registros obligatorios
  add({
    id: 'r-accidentes', grupo: 'Registros obligatorios (art. 33)', titulo: 'Accidentes, incidentes peligrosos y otros incidentes', base: 'Reglamento art. 33',
    cobertura: e.eventos.some((x) => x.tipo !== 'inspeccion') ? 'parcial' : 'no',
    nota: 'Aquí registras accidentes e incidentes con sus acciones. Las enfermedades ocupacionales y la investigación detallada aún no están. Se conservan 10 años (enfermedades ocupacionales, 20).', enlace: '/sst/eventos',
  });
  add({
    id: 'r-emo', grupo: 'Registros obligatorios (art. 33)', titulo: 'Exámenes médicos ocupacionales', base: 'Reglamento art. 33; DS 016-2016-TR',
    cobertura: hayEmo ? 'parcial' : 'no',
    nota: 'Guardamos solo la aptitud y las fechas (cada 2 años como mínimo); nunca el diagnóstico. El registro completo lo mantiene el centro médico.', enlace: '/personas',
  });
  add({ id: 'r-monitoreo', grupo: 'Registros obligatorios (art. 33)', titulo: 'Monitoreo de agentes (ruido, polvo, gases…)', base: 'Reglamento art. 33', cobertura: 'no', nota: 'Todavía no se registra aquí. Aplica si tu actividad expone a agentes físicos, químicos o biológicos.' });
  add({
    id: 'r-inspecciones', grupo: 'Registros obligatorios (art. 33)', titulo: 'Inspecciones internas de SST', base: 'Reglamento art. 33',
    cobertura: e.eventos.some((x) => x.tipo === 'inspeccion' && x.fecha >= hace12) ? 'si' : 'no',
    nota: 'Se cuenta una inspección registrada en los últimos 12 meses.', enlace: '/sst/eventos',
  });
  add({
    id: 'r-estadisticas', grupo: 'Registros obligatorios (art. 33)', titulo: 'Estadísticas de seguridad y salud', base: 'Reglamento art. 33',
    cobertura: e.eventos.length ? 'parcial' : 'no', nota: 'El expediente resume tus eventos registrados; los índices formales (frecuencia, severidad) aún no se calculan.', enlace: '/cumplimiento/expediente',
  });
  add({
    id: 'r-equipos', grupo: 'Registros obligatorios (art. 33)', titulo: 'Equipos de seguridad o emergencia (EPP, extintores…)', base: 'Reglamento art. 33 f)',
    cobertura: e.epp.length ? 'parcial' : 'no',
    nota: 'La entrega de EPP queda firmada. Falta registrar extintores, botiquines y otros equipos de emergencia. Conserva el registro 5 años.', enlace: '/sst/epp',
  });
  add({
    id: 'r-capacitaciones', grupo: 'Registros obligatorios (art. 33)', titulo: 'Inducción, capacitación, entrenamiento y simulacros', base: 'Reglamento art. 33',
    cobertura: e.capacitaciones.length && simulacro ? 'si' : e.capacitaciones.length || simulacro ? 'parcial' : 'no',
    nota: `${e.capacitaciones.length} capacitaciones con firma${simulacro ? ' y un simulacro marcado en el programa' : '; no hay simulacro marcado como hecho'}. Deben darse en horario de trabajo y sin costo para el trabajador.`, enlace: '/sst/capacitaciones',
  });
  add({ id: 'r-auditorias', grupo: 'Registros obligatorios (art. 33)', titulo: 'Auditorías del sistema de gestión', base: 'Reglamento art. 33', cobertura: 'no', nota: 'Todavía no se registra aquí.' });
  return out;
}

export function resumenMapa(o: Obligacion[]) {
  const aplican = o.filter((x) => x.cobertura !== 'na');
  return {
    total: aplican.length,
    si: aplican.filter((x) => x.cobertura === 'si').length,
    parcial: aplican.filter((x) => x.cobertura === 'parcial').length,
    no: aplican.filter((x) => x.cobertura === 'no').length,
  };
}
