import { todayISO } from '@/lib/format';
import { obligacionesDe } from '@/lib/rrhh';
import { nivelRiesgo, valorRiesgo } from '@/lib/riesgo';
import { eppRepone } from '@/pages/sst/epp-util';
import { daysUntil } from '@/lib/format';
import { estadoComite } from './comite';
import type { Estado } from './modelo';
import { activos, completitud, resumen } from './selectores';

/**
 * «Índice de orden» (0–100): una guía para ordenarte, NO una certificación ni una opinión legal.
 * Nunca dice «cumples»: solo qué tan ordenada está la información que cargaste aquí.
 */
export type Componente = {
  id: string; nombre: string; peso: number;
  /** 0 a 1 */
  puntaje: number;
  resumen: string;
  /** Qué falta, en lenguaje de acción (si ya está completo, no hay). */
  falta?: string;
  enlace: string;
};

export type Banda = { id: 'por-ordenar' | 'en-camino' | 'bien-encaminado' | 'muy-ordenado'; nombre: string; mensaje: string };

export function bandaDe(total: number): Banda {
  if (total >= 90) return { id: 'muy-ordenado', nombre: 'Muy ordenado', mensaje: 'Tu información está muy al día. Sigue revisándola con tu especialista.' };
  if (total >= 70) return { id: 'bien-encaminado', nombre: 'Bien encaminado', mensaje: 'Vas bien. Cierra los pendientes de abajo para ordenar el resto.' };
  if (total >= 40) return { id: 'en-camino', nombre: 'En camino', mensaje: 'Ya avanzaste. Empieza por lo que más pesa en el índice.' };
  return { id: 'por-ordenar', nombre: 'Por ordenar', mensaje: 'Hay mucho por ordenar, y está bien: se hace paso a paso.' };
}

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function calcularIndice(e: Estado, hoy: string = todayISO()) {
  const anio = hoy.slice(0, 4);
  const equipo = activos(e);
  const idsEquipo = new Set(equipo.map((t) => t.id));
  const comps: Componente[] = [];

  // 1. Legajos (20)
  {
    const av = equipo.map((t) => completitud(e, t.id));
    const completos = av.filter((c) => c.pct === 100).length;
    const faltantes = av.reduce((a, c) => a + (c.total - c.hechos), 0);
    const puntaje = av.length ? av.reduce((a, c) => a + c.pct, 0) / av.length / 100 : 0;
    comps.push({
      id: 'legajos', nombre: 'Legajos de tu equipo', peso: 20, puntaje,
      resumen: av.length ? `${completos} de ${av.length} legajos completos` : 'Aún no hay personas registradas',
      falta: !av.length ? 'Agrega a tu equipo y carga su legajo mínimo.' : faltantes ? `Faltan ${plural(faltantes, 'documento obligatorio', 'documentos obligatorios')} en los legajos.` : undefined,
      enlace: '/personas',
    });
  }
  // 2. Vencimientos (15)
  {
    const r = resumen(e, hoy);
    const puntaje = r.total ? (r.alDia + 0.5 * r.porVencer) / r.total : 0;
    comps.push({
      id: 'vencimientos', nombre: 'Documentos vigentes', peso: 15, puntaje,
      resumen: r.total ? `${r.vencidos} vencidos · ${r.porVencer} por vencer · ${r.alDia} al día` : 'Aún no hay documentos con vencimiento',
      falta: !r.total ? 'Carga documentos con fecha de vencimiento (EMO, SCTR, seguro de vida…).' : r.vencidos ? `Renueva ${plural(r.vencidos, 'documento vencido', 'documentos vencidos')}.` : r.porVencer ? `Renueva ${plural(r.porVencer, 'documento por vencer', 'documentos por vencer')}.` : undefined,
      enlace: '/vencimientos',
    });
  }
  // 3. Capacitaciones (15)
  {
    const caps = e.capacitaciones.filter((c) => c.fecha.startsWith(anio));
    const asist = caps.reduce((a, c) => a + c.asistentes.length, 0);
    const firmados = caps.reduce((a, c) => a + c.asistentes.filter((x) => x.firma).length, 0);
    const puntaje = caps.length ? 0.75 * Math.min(caps.length / 4, 1) + 0.25 * (asist ? firmados / asist : 0) : 0;
    comps.push({
      id: 'capacitaciones', nombre: 'Capacitaciones del año', peso: 15, puntaje,
      resumen: `${Math.min(caps.length, 99)} de 4 mínimas · ${firmados} de ${asist} firmas`,
      falta: caps.length < 4 ? `Faltan ${4 - caps.length} para el mínimo de 4 capacitaciones al año.` : firmados < asist ? `Faltan ${plural(asist - firmados, 'firma', 'firmas')} de asistentes.` : undefined,
      enlace: '/sst/capacitaciones',
    });
  }
  // 4. IPERC (10)
  {
    const p = e.iperc;
    const avance = p.length ? p.reduce((a, x) => a + (x.estado === 'controlado' ? 1 : x.estado === 'en-curso' ? 0.5 : 0), 0) / p.length : 0;
    const criticos = p.filter((x) => ['importante', 'intolerable'].includes(nivelRiesgo(valorRiesgo(x.probabilidad, x.severidad))) && x.estado !== 'controlado').length;
    comps.push({
      id: 'iperc', nombre: 'Matriz IPERC', peso: 10, puntaje: p.length ? 0.4 + 0.6 * avance : 0,
      resumen: p.length ? `${p.length} peligros · ${criticos} importantes sin controlar` : 'Aún no hay matriz',
      falta: !p.length ? 'Arma tu matriz IPERC (peligros, riesgos y controles).' : criticos ? `Controla ${plural(criticos, 'riesgo importante', 'riesgos importantes')} o intolerables.` : avance < 1 ? 'Termina de aplicar los controles pendientes.' : undefined,
      enlace: '/sst/iperc',
    });
  }
  // 5. Plan anual (10)
  {
    const mes = Number(hoy.slice(5, 7));
    const pl = e.plan;
    const debidas = pl.filter((a) => a.mes <= mes);
    const hechas = debidas.filter((a) => a.hechaEn).length;
    const ratio = debidas.length ? hechas / debidas.length : 1;
    const atras = debidas.length - hechas;
    comps.push({
      id: 'plan', nombre: 'Programa anual de SST', peso: 10, puntaje: pl.length ? 0.3 + 0.7 * ratio : 0,
      resumen: pl.length ? `${pl.filter((a) => a.hechaEn).length} de ${pl.length} actividades hechas` : 'Aún no hay programa anual',
      falta: !pl.length ? 'Crea tu programa anual con actividades por mes.' : atras ? `Tienes ${plural(atras, 'actividad atrasada', 'actividades atrasadas')}.` : undefined,
      enlace: '/sst/plan',
    });
  }
  // 6. EPP (10)
  {
    const ep = e.epp.filter((x) => idsEquipo.has(x.trabajadorId));
    const conEpp = new Set(ep.map((x) => x.trabajadorId)).size;
    const cob = equipo.length ? conEpp / equipo.length : 0;
    const firm = ep.length ? ep.filter((x) => x.firma).length / ep.length : 0;
    const reponer = ep.filter((x) => daysUntil(eppRepone(x), hoy) < 0).length;
    comps.push({
      id: 'epp', nombre: 'Entrega de EPP', peso: 10, puntaje: ep.length ? 0.5 * cob + 0.3 * firm + 0.2 * (1 - reponer / ep.length) : 0,
      resumen: ep.length ? `${conEpp} de ${equipo.length} trabajadores con EPP registrado` : 'Aún no hay entregas',
      falta: !ep.length ? 'Registra la entrega de EPP con la firma de quien recibe.' : cob < 1 ? `${plural(equipo.length - conEpp, 'trabajador sin', 'trabajadores sin')} EPP registrado.` : firm < 1 ? 'Hay entregas sin firma de quien recibe.' : reponer ? `Toca reponer ${plural(reponer, 'EPP', 'EPP')}.` : undefined,
      enlace: '/sst/epp',
    });
  }
  // 7. Comité o supervisor (10)
  {
    const c = estadoComite(e, hoy);
    comps.push({
      id: 'comite', nombre: c.organo === 'comite' ? 'Comité de SST' : 'Supervisor de SST', peso: 10, puntaje: c.puntaje,
      resumen: c.organo === 'comite'
        ? `${c.vigentes.length} miembros · reuniones en ${c.mesesConReunion} de los últimos 3 meses`
        : c.vigentes.length ? 'Supervisor registrado' : 'Aún sin supervisor',
      falta: c.problemas[0] ?? (c.organo === 'comite' && c.mesesConReunion < 3 ? 'Faltan reuniones mensuales del comité en los últimos meses.' : undefined),
      enlace: '/sst/comite',
    });
  }
  // 8. Eventos e inspecciones (5)
  {
    const ev = e.eventos;
    const hace12 = `${Number(anio) - 1}${hoy.slice(4)}`;
    const insp = ev.some((x) => x.tipo === 'inspeccion' && x.fecha >= hace12);
    const vencidos = ev.filter((x) => !x.cerradoEn && x.plazo && x.plazo < hoy).length;
    comps.push({
      id: 'eventos', nombre: 'Inspecciones y acciones', peso: 5, puntaje: ev.length ? 0.5 * (insp ? 1 : 0) + 0.5 * (vencidos ? 0 : 1) : 0,
      resumen: ev.length ? `${ev.length} registros · ${vencidos} con plazo vencido` : 'Aún no hay registros',
      falta: !insp ? 'Registra una inspección interna de los últimos 12 meses.' : vencidos ? `Cierra ${plural(vencidos, 'acción correctiva vencida', 'acciones correctivas vencidas')}.` : undefined,
      enlace: '/sst/eventos',
    });
  }
  // 9. RR. HH. (5)
  {
    const reg = e.empresa?.regimen ?? 'general';
    const vencidas = obligacionesDe(reg, Number(anio)).filter((o) => o.aplica && o.fecha < hoy);
    const hechas = vencidas.filter((o) => e.rrhh.some((r) => r.clave === o.clave)).length;
    comps.push({
      id: 'rrhh', nombre: 'Fechas de CTS y gratificaciones', peso: 5, puntaje: e.empresa ? (vencidas.length ? hechas / vencidas.length : 1) : 0,
      resumen: !e.empresa ? 'Sin empresa' : reg === 'micro' ? 'No te corresponden como microempresa REMYPE' : vencidas.length ? `${hechas} de ${vencidas.length} fechas cumplidas este año` : 'Aún no vence ninguna este año',
      falta: vencidas.length - hechas > 0 ? `Marca ${plural(vencidas.length - hechas, 'fecha pendiente', 'fechas pendientes')} de CTS o gratificación.` : undefined,
      enlace: '/rrhh',
    });
  }

  const hayDatos = equipo.length > 0 || e.iperc.length + e.plan.length + e.capacitaciones.length + e.epp.length + e.eventos.length + e.miembros.length > 0;
  const total = hayDatos ? Math.round(comps.reduce((a, c) => a + c.peso * c.puntaje, 0)) : 0;
  const pendientes = comps.filter((c) => c.falta).sort((a, b) => b.peso * (1 - b.puntaje) - a.peso * (1 - a.puntaje));
  return { total, banda: bandaDe(total), componentes: comps, pendientes, hayDatos };
}
