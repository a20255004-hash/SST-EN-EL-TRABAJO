import type { Estado } from '@/data/modelo';

export type CategoriaActividad = 'personas' | 'avisos' | 'sst' | 'comite' | 'rrhh' | 'sistema';

export const CATEGORIAS_ACTIVIDAD: Record<CategoriaActividad, string> = {
  personas: 'Personas y documentos',
  avisos: 'Avisos',
  sst: 'Seguridad y salud',
  comite: 'Comité y actas',
  rrhh: 'RR. HH.',
  sistema: 'Cuenta y datos',
};

/** Deduce el tipo de movimiento a partir del texto con que se registró (la bitácora guarda solo acción y detalle). */
export function categoriaDe(accion: string): CategoriaActividad {
  if (/^(Trabajador|Documento)/.test(accion)) return 'personas';
  if (/^Aviso/.test(accion)) return 'avisos';
  if (/^(Miembro del comité|Reunión del comité|Acta|Firma en (acta|reunión))/.test(accion)) return 'comite';
  if (/^(Peligro|Plan:|Capacitación|Firma en capac|EPP|Evento)/.test(accion)) return 'sst';
  if (/(CTS|Gratificación)/.test(accion)) return 'rrhh';
  return 'sistema';
}

export type Movimiento = Estado['bitacora'][number] & { categoria: CategoriaActividad; dia: string; hora: string };

const pad = (n: number) => String(n).padStart(2, '0');

/** Fecha local (aaaa-mm-dd) y hora (hh:mm) de un instante ISO. */
export function diaYHora(iso: string): { dia: string; hora: string } {
  const d = new Date(iso);
  return { dia: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, hora: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

export function movimientos(e: Estado): Movimiento[] {
  return e.bitacora.map((b) => ({ ...b, categoria: categoriaDe(b.accion), ...diaYHora(b.cuando) }));
}

const norm = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function filtrarMovimientos(lista: Movimiento[], texto: string, categoria: CategoriaActividad | 'todas'): Movimiento[] {
  const q = norm(texto.trim());
  return lista.filter((m) => (categoria === 'todas' || m.categoria === categoria) && (!q || norm(`${m.accion} ${m.detalle}`).includes(q)));
}

/** Agrupa por día conservando el orden (lo más reciente primero). */
export function porDia(lista: Movimiento[]): { dia: string; items: Movimiento[] }[] {
  const out: { dia: string; items: Movimiento[] }[] = [];
  for (const m of lista) {
    const g = out[out.length - 1];
    if (g && g.dia === m.dia) g.items.push(m);
    else out.push({ dia: m.dia, items: [m] });
  }
  return out;
}
