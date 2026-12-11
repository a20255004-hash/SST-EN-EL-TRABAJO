import type { Estado } from '@/data/modelo';
import { PLANTILLAS } from '@/data/plantillas';
import { activos, nombreCompleto } from '@/data/selectores';

export type Resultado = { id: string; grupo: 'Ir a' | 'Personas' | 'Plantillas'; titulo: string; detalle?: string; to: string };

const PAGINAS: { titulo: string; to: string; claves: string }[] = [
  { titulo: 'Inicio', to: '/', claves: 'panel resumen indice' },
  { titulo: 'Personas y legajos', to: '/personas', claves: 'trabajadores equipo dni empleados' },
  { titulo: 'Vencimientos', to: '/vencimientos', claves: 'semaforo documentos whatsapp avisos emo sctr' },
  { titulo: 'Seguridad y salud (SST)', to: '/sst', claves: 'ley 29783 modulo' },
  { titulo: 'Matriz IPERC', to: '/sst/iperc', claves: 'peligros riesgos controles' },
  { titulo: 'Plan anual de SST', to: '/sst/plan', claves: 'cronograma actividades' },
  { titulo: 'Capacitaciones', to: '/sst/capacitaciones', claves: 'charlas induccion firmas' },
  { titulo: 'Entrega de EPP', to: '/sst/epp', claves: 'equipos proteccion cascos guantes' },
  { titulo: 'Accidentes e inspecciones', to: '/sst/eventos', claves: 'incidentes eventos acciones correctivas' },
  { titulo: 'Comité o Supervisor de SST', to: '/sst/comite', claves: 'actas reuniones quorum miembros' },
  { titulo: 'Índice de orden y obligaciones', to: '/cumplimiento', claves: 'cumplimiento mapa obligaciones puntaje' },
  { titulo: 'Expediente de inspección', to: '/cumplimiento/expediente', claves: 'sunafil pdf zip fiscalizacion' },
  { titulo: 'CTS y gratificaciones (RR. HH.)', to: '/rrhh', claves: 'beneficios vacaciones calendario' },
  { titulo: 'Plantillas', to: '/plantillas', claves: 'formatos documentos politica actas registros' },
  { titulo: 'Actividad (bitácora)', to: '/actividad', claves: 'historial auditoria cambios' },
  { titulo: 'Mi empresa y plan', to: '/cuenta', claves: 'cuenta respaldo copia borrar datos prueba' },
  { titulo: 'Precios y calculadora de multas', to: '/precios', claves: 'planes costo multas sunafil' },
];

export const normalizar = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const coincide = (haystack: string, tokens: string[]) => tokens.every((t) => haystack.includes(t));

/** Búsqueda de la paleta de comandos: páginas, personas del equipo y plantillas. Ignora tildes y mayúsculas. */
export function buscar(consulta: string, e: Estado, max = 14): Resultado[] {
  const tokens = normalizar(consulta).split(/\s+/).filter(Boolean);
  const paginas: Resultado[] = PAGINAS.filter((p) => coincide(normalizar(`${p.titulo} ${p.claves}`), tokens)).map((p) => ({ id: `p:${p.to}`, grupo: 'Ir a', titulo: p.titulo, to: p.to }));
  if (!tokens.length) return paginas.slice(0, max);
  const personas: Resultado[] = activos(e)
    .filter((t) => coincide(normalizar(`${nombreCompleto(t)} ${t.dni} ${t.cargo} ${t.area}`), tokens))
    .slice(0, 5)
    .map((t) => ({ id: `t:${t.id}`, grupo: 'Personas', titulo: nombreCompleto(t), detalle: `${t.cargo} · DNI ${t.dni}`, to: `/personas/${t.id}` }));
  const plantillas: Resultado[] = PLANTILLAS
    .filter((p) => coincide(normalizar(`${p.titulo} ${p.resumen} ${p.base}`), tokens))
    .slice(0, 5)
    .map((p) => ({ id: `l:${p.id}`, grupo: 'Plantillas', titulo: p.titulo, detalle: p.base, to: `/plantillas/${p.id}` }));
  return [...paginas, ...personas, ...plantillas].slice(0, max);
}
