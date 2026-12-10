// Datos ficticios para «explorar con ejemplos» (no son personas ni empresas reales; los celulares son de ejemplo).
// La plataforma NO arranca con esto: solo se carga si la persona lo pide.
import { addDays, todayISO } from '@/lib/format';
import { obligacionesDe } from '@/lib/rrhh';
import type { ActividadPlan, Capacitacion, CumplimientoRrhh, Documento, Estado, EntregaEpp, EventoSst, MiembroComite, Peligro, Reunion, Trabajador } from './modelo';

type Plan = Record<string, number | null>; // tipo → días hasta vencer (null = sin vencimiento)

const GENTE: Array<[string, string, string, string, string, number, string | undefined, Plan]> = [
  // nombres, apellidos, dni, cargo, área, antigüedad (días), celular, documentos
  ['Luis', 'Quispe Huamán', '45120387', 'Soldador', 'Producción', 1500, '987654321', { dni: 900, contrato: null, emo_ingreso: -4, induccion: null, sctr: 120, seguro_vida: 200, certificado: 60 }],
  ['Rosa', 'Mamani Ccori', '42786154', 'Operaria de corte', 'Producción', 980, '987001122', { dni: 1400, contrato: null, emo_ingreso: 300, induccion: null, sctr: 150, seguro_vida: 210, capacitacion: 9 }],
  ['Jorge', 'Paredes Salas', '40911273', 'Supervisor de planta', 'Producción', 2800, '986554433', { dni: 700, contrato: null, emo_ingreso: 240, induccion: null, sctr: 24, seguro_vida: 190, emo_periodico: 200 }],
  ['Marta', 'Cárdenas Vega', '46233018', 'Asistente administrativa', 'Administración', 620, '985112233', { dni: 1200, contrato: null, emo_ingreso: 150, induccion: null, seguro_vida: 140 }],
  ['Carlos', 'Huanca Ríos', '44870122', 'Mecánico de mantenimiento', 'Mantenimiento', 1900, '984223344', { dni: 500, contrato: null, emo_ingreso: 28, induccion: null, sctr: 14, seguro_vida: 170, licencia: 45 }],
  ['Elena', 'Torres Aguilar', '47120955', 'Almacenera', 'Almacén', 410, undefined, { dni: 800, contrato: null, emo_ingreso: 180, induccion: null, sctr: 100, seguro_vida: 120 }],
  ['Pedro', 'Ccama Flores', '43305871', 'Operador de montacargas', 'Almacén', 1250, '983445566', { dni: 300, contrato: null, emo_ingreso: 60, induccion: null, sctr: 6, seguro_vida: 100, licencia: -12 }],
  ['Sofía', 'Vargas Núñez', '48011234', 'Prevencionista de riesgos', 'Seguridad y salud', 760, '982556677', { dni: 1600, contrato: null, emo_ingreso: 220, induccion: null, sctr: 260, seguro_vida: 250, certificado: 180 }],
  ['Miguel', 'Apaza Condori', '41677890', 'Soldador', 'Producción', 3300, '981667788', { dni: 120, contrato: null, emo_ingreso: 18, induccion: null, sctr: 200, seguro_vida: 15 }],
  ['Lucía', 'Salazar Rojas', '46598120', 'Ventas', 'Ventas', 330, '980778899', { dni: 1000, contrato: null, induccion: null }],
  ['Andrés', 'Mendoza Lara', '45982311', 'Ayudante de producción', 'Producción', 90, undefined, { dni: 1100, contrato: null }],
  ['Teresa', 'Gutiérrez Pino', '40125678', 'Contadora', 'Administración', 2100, '989889900', { dni: 650, contrato: null, emo_ingreso: 310, induccion: null, seguro_vida: 330 }],
];

export function estadoDemo(): Estado {
  const hoy = todayISO();
  const trabajadores: Trabajador[] = [];
  const documentos: Documento[] = [];
  GENTE.forEach(([nombres, apellidos, dni, cargo, area, antig, celular, plan], i) => {
    const id = `t${i + 1}`;
    trabajadores.push({ id, dni, nombres, apellidos, cargo, area, ingreso: addDays(hoy, -antig), celular });
    Object.entries(plan).forEach(([tipo, dias], j) => {
      const vence = dias === null ? undefined : addDays(hoy, dias);
      documentos.push({
        id: `d${i + 1}-${j + 1}`, trabajadorId: id, tipo, vence,
        emision: vence ? [addDays(vence, -365), hoy].sort()[0] : addDays(hoy, -antig),
        archivo: `${tipo}-${dni}.pdf`,
      });
    });
  });
  const anio = Number(hoy.slice(0, 4));
  const f = (mes: number, dia: number) => `${anio}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
  const iperc: Peligro[] = [
    { id: 'p1', area: 'Producción', actividad: 'Soldadura de estructuras', peligro: 'Chispas y radiación de arco', riesgo: 'Quemaduras y daño ocular', probabilidad: 3, severidad: 3, controles: 'Careta con filtro, guantes y mandil de cuero; biombos de soldadura; extintor a 3 m.', responsable: 'Jorge Paredes', estado: 'en-curso' },
    { id: 'p2', area: 'Producción', actividad: 'Corte con amoladora', peligro: 'Disco en movimiento y proyección de partículas', riesgo: 'Cortes, golpes en la vista', probabilidad: 3, severidad: 4, controles: 'Protector de disco instalado, lentes y careta facial, revisión del disco antes de usar.', responsable: 'Sofía Vargas', estado: 'pendiente' },
    { id: 'p3', area: 'Almacén', actividad: 'Traslado con montacargas', peligro: 'Atropello y vuelco', riesgo: 'Lesiones graves o muerte', probabilidad: 2, severidad: 4, controles: 'Operador con licencia vigente, vías señalizadas, límite de velocidad, claxon y alarma de retroceso.', responsable: 'Sofía Vargas', estado: 'controlado' },
    { id: 'p4', area: 'Almacén', actividad: 'Levantamiento manual de planchas', peligro: 'Carga de más de 25 kg', riesgo: 'Lumbalgia y lesiones musculares', probabilidad: 3, severidad: 2, controles: 'Uso de carretilla y ayuda de un segundo trabajador; capacitación en ergonomía.', responsable: 'Jorge Paredes', estado: 'en-curso' },
    { id: 'p5', area: 'Mantenimiento', actividad: 'Reparación de máquinas', peligro: 'Energía eléctrica residual', riesgo: 'Electrocución', probabilidad: 2, severidad: 4, controles: 'Bloqueo y etiquetado antes de intervenir; herramientas aisladas; personal capacitado.', responsable: 'Carlos Huanca', estado: 'pendiente' },
    { id: 'p6', area: 'Administración', actividad: 'Trabajo con computadora', peligro: 'Postura sostenida', riesgo: 'Fatiga visual y molestias de cuello', probabilidad: 2, severidad: 1, controles: 'Pausas activas cada 2 horas; sillas regulables.', responsable: 'Marta Cárdenas', estado: 'controlado' },
  ];
  const plan: ActividadPlan[] = [
    { id: 'a1', titulo: 'Capacitación: inducción y uso de EPP', categoria: 'capacitacion', mes: 1, responsable: 'Sofía Vargas', hechaEn: f(1, 22) },
    { id: 'a2', titulo: 'Inspección general de instalaciones', categoria: 'inspeccion', mes: 2, responsable: 'Sofía Vargas', hechaEn: f(2, 18) },
    { id: 'a3', titulo: 'Capacitación: uso de extintores', categoria: 'capacitacion', mes: 4, responsable: 'Sofía Vargas', hechaEn: f(4, 12) },
    { id: 'a4', titulo: 'Examen médico ocupacional periódico', categoria: 'salud', mes: 5, responsable: 'Administración' },
    { id: 'a5', titulo: 'Simulacro de sismo', categoria: 'simulacro', mes: 6, responsable: 'Jorge Paredes', hechaEn: f(6, 27) },
    { id: 'a6', titulo: 'Capacitación: primeros auxilios', categoria: 'capacitacion', mes: 9, responsable: 'Sofía Vargas' },
    { id: 'a7', titulo: 'Revisión de la matriz IPERC', categoria: 'documentos', mes: 11, responsable: 'Sofía Vargas' },
    { id: 'a8', titulo: 'Inspección de extintores y botiquines', categoria: 'inspeccion', mes: 12, responsable: 'Carlos Huanca' },
  ];
  // Firma de ejemplo (garabato SVG) para que la demo muestre constancias ya firmadas.
  const garabato = (n: number) => `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><path d="M8 40 C 20 ${10 + n} 28 52 40 30 S 62 ${14 + n} 70 38 S 96 44 104 24 S 130 ${40 - n} 152 26" fill="none" stroke="#10231F" stroke-width="3" stroke-linecap="round"/></svg>`)}`;
  const asis = (ids: string[], firmados: number, fecha: string) => ids.map((id, i) => (i < firmados ? { trabajadorId: id, firma: garabato(i * 3), firmadoEn: fecha } : { trabajadorId: id }));
  const capacitaciones: Capacitacion[] = [
    { id: 'c1', tema: 'Inducción en seguridad y salud', fecha: f(1, 22), horas: 2, capacitador: 'Sofía Vargas', asistentes: asis(['t1', 't2', 't3', 't4', 't5'], 5, f(1, 22)) },
    { id: 'c2', tema: 'Uso y mantenimiento de extintores', fecha: f(4, 12), horas: 1.5, capacitador: 'Sofía Vargas', asistentes: asis(['t1', 't3', 't5', 't7', 't9'], 3, f(4, 12)) },
  ];
  const epp: EntregaEpp[] = [
    { id: 'e1', trabajadorId: 't1', epp: 'Careta de soldador', cantidad: 1, fecha: addDays(hoy, -330), reposicionMeses: 12, firma: garabato(2), firmadoEn: addDays(hoy, -330) },
    { id: 'e2', trabajadorId: 't1', epp: 'Guantes de cuero', cantidad: 2, fecha: addDays(hoy, -100), reposicionMeses: 3, firma: garabato(5), firmadoEn: addDays(hoy, -100) },
    { id: 'e3', trabajadorId: 't2', epp: 'Lentes de seguridad', cantidad: 1, fecha: addDays(hoy, -150), reposicionMeses: 6 },
    { id: 'e4', trabajadorId: 't7', epp: 'Botines con punta de acero', cantidad: 1, fecha: addDays(hoy, -200), reposicionMeses: 12 },
    { id: 'e5', trabajadorId: 't9', epp: 'Guantes anticorte', cantidad: 2, fecha: addDays(hoy, -20), reposicionMeses: 4 },
  ];
  const eventos: EventoSst[] = [
    { id: 'v1', tipo: 'incidente', fecha: addDays(hoy, -40), trabajadorId: 't7', descripcion: 'Se cayó una plancha del estante sin herir a nadie (casi accidente).', acciones: 'Reubicar planchas pesadas en el nivel inferior y colocar topes.', plazo: addDays(hoy, -10), cerradoEn: addDays(hoy, -12) },
    { id: 'v2', tipo: 'inspeccion', fecha: addDays(hoy, -15), descripcion: 'Inspección interna de extintores y salidas de emergencia.', acciones: 'Reponer 2 extintores vencidos y despejar el pasadizo del almacén.', plazo: addDays(hoy, 5) },
  ];
  // Comité paritario (3 por el empleador, 3 por los trabajadores): mandato de 2 años.
  const desde = `${anio - 1}-03-01`, hasta = `${anio + 1}-02-28`;
  const miembros: MiembroComite[] = [
    { id: 'm1', nombre: 'Teresa Gutiérrez Pino', trabajadorId: 't12', representa: 'empleador', rol: 'presidente', titular: true, desde, hasta },
    { id: 'm2', nombre: 'Jorge Paredes Salas', trabajadorId: 't3', representa: 'empleador', rol: 'miembro', titular: true, desde, hasta },
    { id: 'm3', nombre: 'Raúl Medina Ochoa (gerencia)', representa: 'empleador', rol: 'miembro', titular: true, desde, hasta },
    { id: 'm4', nombre: 'Sofía Vargas Núñez', trabajadorId: 't8', representa: 'trabajadores', rol: 'secretario', titular: true, desde, hasta },
    { id: 'm5', nombre: 'Carlos Huanca Ríos', trabajadorId: 't5', representa: 'trabajadores', rol: 'miembro', titular: true, desde, hasta },
    { id: 'm6', nombre: 'Rosa Mamani Ccori', trabajadorId: 't2', representa: 'trabajadores', rol: 'miembro', titular: true, desde, hasta },
  ];
  const ids = miembros.map((m) => m.id);
  const sesion = (id: string, dias: number, agenda: string, acuerdos: string, firmados: number): Reunion => {
    const fecha = addDays(hoy, -dias);
    return { id, tipo: 'ordinaria', fecha, lugar: 'Sala de reuniones', agenda, acuerdos, asistentes: asis(ids, firmados, fecha).map((a) => ({ miembroId: a.trabajadorId, firma: a.firma, firmadoEn: a.firmadoEn })) };
  };
  const reuniones: Reunion[] = [
    sesion('r1', 24, 'Seguimiento de acciones de la inspección de extintores; uso de EPP en soldadura.', 'Reponer 2 extintores vencidos antes de fin de mes. Reforzar el uso de careta en soldadura.', 6),
    sesion('r2', 54, 'Revisión de la matriz IPERC del almacén; programa de capacitaciones.', 'Reubicar planchas pesadas en el nivel inferior. Programar capacitación de primeros auxilios.', 6),
    sesion('r3', 85, 'Plan anual de SST y cronograma de simulacros.', 'Aprobar el cronograma. Simulacro de sismo en el primer semestre.', 4),
  ];
  // Obligaciones laborales ya vencidas: se marcan como cumplidas para que el ejemplo no se vea todo en rojo.
  const rrhh: CumplimientoRrhh[] = obligacionesDe('pequena', anio)
    .filter((o) => o.fecha < hoy)
    .map((o) => ({ id: `h-${o.clave}`, clave: o.clave, cumplidoEn: addDays(o.fecha, -2) }));
  return {
    iperc, plan, capacitaciones, epp, eventos, miembros, reuniones, rrhh,
    v: 1,
    modo: 'demo',
    empresa: { nombre: 'Taller Metálico Andes S.A.C.', ruc: '20512345671', rubro: 'Metalmecánica', regimen: 'pequena', trabajadores: 34, contacto: '' },
    trabajadores,
    documentos,
    avisos: [{ id: 'a1', documentoId: 'd7-7', umbral: 0, enviadoEn: addDays(hoy, -2) }],
    bitacora: [{ id: 'b1', cuando: new Date().toISOString(), accion: 'Datos de ejemplo cargados', detalle: 'Es una empresa inventada para explorar. Nada sale de tu navegador.' }],
  };
}

/** Estado inicial: sin empresa (`null`) la app muestra la portada; con empresa, queda todo vacío para cargar datos reales. */
export function estadoVacio(empresa: Estado['empresa']): Estado {
  return {
    v: 1, modo: 'propio', empresa, trabajadores: [], documentos: [], avisos: [], iperc: [], plan: [], capacitaciones: [], epp: [], eventos: [],
    miembros: [], reuniones: [], rrhh: [],
    bitacora: empresa ? [{ id: 'b0', cuando: new Date().toISOString(), accion: 'Empresa creada', detalle: empresa.nombre }] : [],
  };
}
