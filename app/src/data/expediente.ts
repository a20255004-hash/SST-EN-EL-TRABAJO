import { aCsv } from '@/lib/csv';
import { formatDate, semaforo, daysUntil, todayISO } from '@/lib/format';
import { nivelRiesgo, NIVELES, valorRiesgo } from '@/lib/riesgo';
import { obligacionesDe } from '@/lib/rrhh';
import { crearZip, dataUrlABytes, type ArchivoZip } from '@/lib/zip';
import { eppRepone } from '@/pages/sst/epp-util';
import { CATEGORIAS_PLAN, MESES, REGIMENES, tipoDoc } from './catalogo';
import { quorumDe } from './comite';
import { calcularIndice } from './indice';
import type { Estado } from './modelo';
import { COBERTURA, mapaDeObligaciones } from './obligaciones';
import { activos, nombreCompleto } from './selectores';

/**
 * «Expediente de inspección»: junta en un solo documento lo que suele pedirse en una visita (comité, actas, IPERC,
 * programa anual, capacitaciones, EPP, eventos, legajos). Es un resumen ordenado de lo cargado aquí; no sustituye
 * los originales ni certifica cumplimiento.
 */
export type Seccion = { id: string; titulo: string; nota?: string; columnas: string[]; filas: string[][] };
export type Expediente = { empresa: string; generado: string; secciones: Seccion[]; firmas: { ruta: string; url: string }[] };

const TIPO_EVENTO: Record<string, string> = {
  accidente: 'Accidente de trabajo', 'accidente-mortal': 'Accidente mortal', incidente: 'Incidente', 'incidente-peligroso': 'Incidente peligroso', inspeccion: 'Inspección',
};
const ESTADO_CONTROL: Record<string, string> = { pendiente: 'Pendiente', 'en-curso': 'En curso', controlado: 'Controlado' };
const ESTADO_DOC = { 'al-dia': 'Al día', 'por-vencer': 'Por vencer', vencido: 'Vencido' } as const;

export function armarExpediente(e: Estado, hoy: string = todayISO()): Expediente {
  const nom = (id?: string) => { const t = e.trabajadores.find((x) => x.id === id); return t ? nombreCompleto(t) : '—'; };
  const dni = (id?: string) => e.trabajadores.find((x) => x.id === id)?.dni ?? '—';
  const idx = calcularIndice(e, hoy);
  const firmas: Expediente['firmas'] = [];
  let nf = 0;
  /** Registra una firma como archivo del ZIP y devuelve su ruta (o «Sin firmar»). */
  const firma = (url: string | undefined, etiqueta: string): string => {
    if (!url) return 'Sin firmar';
    const f = dataUrlABytes(url);
    if (!f) return 'Firmado';
    const ruta = `firmas/${String(++nf).padStart(3, '0')}-${etiqueta.replace(/[^\p{L}\p{N}]+/gu, '-').slice(0, 40)}.${f.ext}`;
    firmas.push({ ruta, url });
    return `Firmado (${ruta})`;
  };
  const f = formatDate;
  const reg = REGIMENES.find((r) => r.id === e.empresa?.regimen)?.nombre ?? '—';
  const secciones: Seccion[] = [];

  secciones.push({
    id: 'empresa', titulo: 'Datos de la empresa', columnas: ['Dato', 'Valor'],
    filas: [
      ['Razón social', e.empresa?.nombre ?? '—'], ['RUC', e.empresa?.ruc ?? '—'], ['Rubro', e.empresa?.rubro ?? '—'], ['Régimen laboral', reg],
      ['Trabajadores declarados', String(e.empresa?.trabajadores ?? '—')], ['Trabajadores cargados en la plataforma', String(activos(e).length)],
      ['Índice de orden (guía interna)', `${idx.total} de 100 · ${idx.banda.nombre}`], ['Fecha de generación', f(hoy)],
    ],
    nota: 'El índice de orden es una guía interna para ordenar la información. No es una certificación ni una opinión legal.',
  });

  secciones.push({
    id: 'organizacion', titulo: 'Comité o Supervisor de SST', columnas: ['Nombre', 'Representa a', 'Cargo', 'Condición', 'Mandato desde', 'Mandato hasta'],
    filas: e.miembros.map((m) => [m.nombre, m.representa === 'empleador' ? 'El empleador' : 'Los trabajadores', { presidente: 'Presidente', secretario: 'Secretario', miembro: 'Miembro', supervisor: 'Supervisor de SST' }[m.rol], m.titular ? 'Titular' : 'Suplente', f(m.desde), f(m.hasta)]),
  });

  secciones.push({
    id: 'actas', titulo: 'Actas de reuniones del comité', columnas: ['Fecha', 'Tipo', 'Lugar', 'Agenda', 'Acuerdos', 'Asistentes', 'Quórum', 'Firmas'],
    filas: [...e.reuniones].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((r) => {
      const q = quorumDe(r, e.miembros);
      const firmadas = r.asistentes.filter((a) => a.firma).length;
      return [f(r.fecha), r.tipo === 'ordinaria' ? 'Ordinaria' : 'Extraordinaria', r.lugar ?? '—', r.agenda, r.acuerdos,
        r.asistentes.map((a) => e.miembros.find((m) => m.id === a.miembroId)?.nombre ?? 'Miembro').join('; '),
        q.hay ? `Sí (${q.presentes} de ${q.necesarios} necesarios)` : `No (${q.presentes} de ${q.necesarios} necesarios)`,
        `${firmadas} de ${r.asistentes.length} firmaron`];
    }),
  });
  // Las firmas de actas también viajan en el ZIP.
  e.reuniones.forEach((r) => r.asistentes.forEach((a) => { if (a.firma) firma(a.firma, `acta-${r.fecha}-${e.miembros.find((m) => m.id === a.miembroId)?.nombre ?? ''}`); }));

  secciones.push({
    id: 'iperc', titulo: 'Matriz IPERC', columnas: ['Área', 'Actividad', 'Peligro', 'Riesgo', 'Prob.', 'Sev.', 'Valor', 'Nivel', 'Controles', 'Responsable', 'Estado'],
    filas: e.iperc.map((p) => { const v = valorRiesgo(p.probabilidad, p.severidad); return [p.area, p.actividad, p.peligro, p.riesgo, String(p.probabilidad), String(p.severidad), String(v), NIVELES[nivelRiesgo(v)].label, p.controles, p.responsable, ESTADO_CONTROL[p.estado]]; }),
    nota: 'Matriz referencial 4×4 (probabilidad × severidad). Debe estar a la vista en el centro de trabajo.',
  });

  secciones.push({
    id: 'programa', titulo: 'Programa anual de SST', columnas: ['Mes', 'Actividad', 'Categoría', 'Responsable', 'Realizada el'],
    filas: [...e.plan].sort((a, b) => a.mes - b.mes).map((a) => [MESES[a.mes - 1], a.titulo, CATEGORIAS_PLAN[a.categoria], a.responsable, a.hechaEn ? f(a.hechaEn) : 'Pendiente']),
  });

  secciones.push({
    id: 'capacitaciones', titulo: 'Capacitaciones y constancias', columnas: ['Fecha', 'Tema', 'Horas', 'Capacitador', 'Asistente', 'DNI', 'Firma'],
    filas: [...e.capacitaciones].sort((a, b) => a.fecha.localeCompare(b.fecha)).flatMap((c) => c.asistentes.map((a) => [f(c.fecha), c.tema, String(c.horas), c.capacitador, nom(a.trabajadorId), dni(a.trabajadorId), firma(a.firma, `cap-${c.fecha}-${nom(a.trabajadorId)}`)])),
    nota: 'La ley pide al menos 4 capacitaciones al año, dentro del horario de trabajo y sin costo para el trabajador.',
  });

  secciones.push({
    id: 'epp', titulo: 'Entrega de equipos de protección personal (EPP)', columnas: ['Fecha de entrega', 'Trabajador', 'DNI', 'EPP', 'Cantidad', 'Reposición', 'Firma de recepción'],
    filas: [...e.epp].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((x) => [f(x.fecha), nom(x.trabajadorId), dni(x.trabajadorId), x.epp, String(x.cantidad), f(eppRepone(x)), firma(x.firma, `epp-${x.fecha}-${nom(x.trabajadorId)}`)]),
    nota: 'El EPP lo entrega la empresa sin costo. Conserva este registro 5 años.',
  });

  secciones.push({
    id: 'eventos', titulo: 'Accidentes, incidentes e inspecciones', columnas: ['Fecha', 'Tipo', 'Persona', 'Qué pasó / qué se encontró', 'Acciones correctivas', 'Plazo', 'Estado'],
    filas: [...e.eventos].sort((a, b) => a.fecha.localeCompare(b.fecha)).map((x) => [f(x.fecha), TIPO_EVENTO[x.tipo], x.trabajadorId ? nom(x.trabajadorId) : '—', x.descripcion, x.acciones, x.plazo ? f(x.plazo) : '—', x.cerradoEn ? `Cerrado el ${f(x.cerradoEn)}` : 'Abierto']),
    nota: 'Accidentes e incidentes peligrosos se conservan 10 años. Puede contener datos de salud: compártelo solo con quien corresponda.',
  });

  secciones.push({
    id: 'legajos', titulo: 'Documentos de los legajos', columnas: ['Trabajador', 'DNI', 'Documento', 'Emitido', 'Vence', 'Estado', 'Archivo'],
    filas: e.documentos.filter((d) => activos(e).some((t) => t.id === d.trabajadorId)).sort((a, b) => nom(a.trabajadorId).localeCompare(nom(b.trabajadorId))).map((d) => [
      nom(d.trabajadorId), dni(d.trabajadorId), tipoDoc(d.tipo).nombre, d.emision ? f(d.emision) : '—', d.vence ? f(d.vence) : 'No vence',
      d.vence ? ESTADO_DOC[semaforo(daysUntil(d.vence, hoy))] : '—', d.archivo ?? '—',
    ]),
    nota: 'De los exámenes médicos se guarda solo la aptitud y la fecha, nunca el diagnóstico.',
  });

  secciones.push({
    id: 'mapa', titulo: 'Mapa de obligaciones', columnas: ['Grupo', 'Obligación', 'Base', 'Situación', 'Detalle'],
    filas: mapaDeObligaciones(e, hoy).map((o) => [o.grupo, o.titulo, o.base, COBERTURA[o.cobertura].label, o.nota]),
    nota: 'Lectura honesta de lo cargado aquí. «Falta» significa que la plataforma aún no lo genera o no tiene el dato; no es una conclusión legal.',
  });

  const anio = Number(hoy.slice(0, 4));
  secciones.push({
    id: 'rrhh', titulo: 'Fechas de CTS y gratificaciones', columnas: ['Obligación', 'Periodo', 'Fecha límite', 'Corresponde', 'Cumplida el'],
    filas: obligacionesDe(e.empresa?.regimen ?? 'general', anio).map((o) => {
      const hecho = e.rrhh.find((r) => r.clave === o.clave);
      return [o.titulo, o.periodo, f(o.fecha), o.aplica ? 'Sí' : 'No', !o.aplica ? '—' : hecho ? f(hecho.cumplidoEn) : 'Pendiente'];
    }),
    nota: 'Solo calendario: no calcula montos ni planilla.',
  });

  return { empresa: e.empresa?.nombre ?? 'Mi empresa', generado: hoy, secciones, firmas };
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

/** Documento HTML autónomo (sin scripts ni recursos externos) para imprimir o guardar como PDF. */
export function expedienteHtml(x: Expediente): string {
  const cuerpo = x.secciones.map((s) => `
<section>
  <h2>${esc(s.titulo)}</h2>
  ${s.nota ? `<p class="nota">${esc(s.nota)}</p>` : ''}
  ${s.filas.length ? `<table><thead><tr>${s.columnas.map((c) => `<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${s.filas.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '<p class="vacio">Sin registros.</p>'}
</section>`).join('\n');
  return `<!doctype html>
<html lang="es-PE"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Expediente de inspección · ${esc(x.empresa)}</title>
<style>
  body{font:14px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1A1B18;margin:2rem auto;max-width:1100px;padding:0 1rem}
  h1{font-size:1.7rem;margin:.2rem 0}h2{font-size:1.1rem;margin:2rem 0 .3rem;border-bottom:2px solid #26281F;padding-bottom:.2rem}
  table{border-collapse:collapse;width:100%;font-size:12.5px}th,td{border:1px solid #d6d3ca;padding:.35rem .5rem;text-align:left;vertical-align:top}
  th{background:#ecebe5}.nota{color:#4B4C46;font-size:12.5px;margin:.2rem 0 .6rem}.vacio{color:#4B4C46;font-style:italic}
  .aviso{background:#FFEFC9;color:#7A4E00;padding:.6rem .9rem;border-radius:8px;margin:1rem 0}
  @media print{body{margin:0}section{break-inside:avoid-page}thead{display:table-header-group}}
</style></head><body>
<p>Buen Pie · Expediente de inspección</p>
<h1>${esc(x.empresa)}</h1>
<p>Generado el ${esc(formatDate(x.generado))}</p>
<p class="aviso">Resumen ordenado de la información cargada en la plataforma. Es referencial: debe ser revisado por un abogado o especialista en SST y no constituye certificación de cumplimiento. No sustituye los documentos originales.</p>
${cuerpo}
</body></html>`;
}

const LEEME = (empresa: string, generado: string, firmas: number) => `EXPEDIENTE DE INSPECCIÓN · ${empresa}
Generado con Buen Pie el ${formatDate(generado)}.

Contenido
- expediente.html: todo el expediente en un solo documento (ábrelo en el navegador, imprime o guarda como PDF).
- 01-… a 11-….csv: cada sección en una hoja de cálculo (se abre con Excel o Google Sheets).
- firmas/: imagen de cada firma registrada en pantalla (${firmas} archivos).

Importante
- Es un resumen ordenado de lo cargado en la plataforma. No sustituye los documentos originales.
- Es referencial: debe revisarlo un abogado o especialista en SST. No certifica cumplimiento.
- Puede incluir datos personales y de salud (solo aptitud): compártelo únicamente con quien corresponda.
`;

/** Arma todos los archivos del ZIP del expediente. */
export function archivosExpediente(e: Estado, hoy: string = todayISO()): ArchivoZip[] {
  const x = armarExpediente(e, hoy);
  const archivos: ArchivoZip[] = [
    { nombre: 'LEEME.txt', datos: LEEME(x.empresa, x.generado, x.firmas.length) },
    { nombre: 'expediente.html', datos: expedienteHtml(x) },
    ...x.secciones.map((s, i) => ({ nombre: `${String(i + 1).padStart(2, '0')}-${s.id}.csv`, datos: aCsv(s.columnas, s.filas) })),
  ];
  for (const fi of x.firmas) {
    const b = dataUrlABytes(fi.url);
    if (b) archivos.push({ nombre: fi.ruta, datos: b.datos });
  }
  return archivos;
}

export function zipExpediente(e: Estado, hoy: string = todayISO()): Uint8Array {
  return crearZip(archivosExpediente(e, hoy));
}

export const nombreZip = (e: Estado, hoy: string = todayISO()) =>
  `expediente-${(e.empresa?.nombre ?? 'empresa').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${hoy}.zip`;
