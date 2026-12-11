import { createContext, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import { todayISO } from '@/lib/format';
import type { Aviso, ColKey, ColeccionSst, Documento, Empresa, Estado, Trabajador, Umbral } from './modelo';
import { estadoDemo, estadoVacio } from './semilla';

/**
 * Capa de datos. Hoy guarda en el navegador (localStorage); al conectar Supabase, las acciones
 * pasan a llamar a la API y el resto de la app no cambia. Los registros no se borran: se marcan.
 */
const CLAVE = 'buenpie.datos.v1';

type Accion =
  | { t: 'cargar'; estado: Estado }
  | { t: 'empresa'; empresa: Empresa; vaciar: boolean }
  | { t: 'trabajador+'; trabajador: Trabajador }
  | { t: 'trabajador~'; trabajador: Trabajador }
  | { t: 'trabajador-'; id: string }
  | { t: 'doc+'; doc: Documento }
  | { t: 'doc~'; doc: Documento }
  | { t: 'doc-'; id: string }
  | { t: 'aviso'; aviso: Aviso }
  | { t: 'put'; col: ColKey; item: { id: string }; etiqueta: string }
  | { t: 'del'; col: ColKey; id: string; etiqueta: string }
  | { t: 'demo' }
  | { t: 'salir' }
  | { t: 'restaurar'; estado: Estado };

const evento = (accion: string, detalle: string) => ({ id: uid(), cuando: new Date().toISOString(), accion, detalle });
export const uid = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`);
const nombre = (t?: Trabajador) => (t ? `${t.nombres} ${t.apellidos}` : 'trabajador');

function reducir(e: Estado, a: Accion): Estado {
  const log = (acc: string, det: string) => [evento(acc, det), ...e.bitacora].slice(0, 200);
  switch (a.t) {
    case 'cargar': return a.estado;
    case 'demo': return estadoDemo();
    case 'salir': return estadoVacio(null);
    case 'restaurar': return { ...a.estado, bitacora: [evento('Copia de seguridad restaurada', 'Se cargaron los datos de un archivo guardado'), ...a.estado.bitacora].slice(0, 200) };
    case 'empresa': {
      if (a.vaciar) return { ...estadoVacio({ ...a.empresa, creadaEn: a.empresa.creadaEn ?? todayISO() }) };
      return { ...e, empresa: a.empresa, bitacora: log('Datos de la empresa actualizados', a.empresa.nombre) };
    }
    case 'trabajador+': return { ...e, trabajadores: [a.trabajador, ...e.trabajadores], bitacora: log('Trabajador agregado', nombre(a.trabajador)) };
    case 'trabajador~': return { ...e, trabajadores: e.trabajadores.map((t) => (t.id === a.trabajador.id ? a.trabajador : t)), bitacora: log('Trabajador actualizado', nombre(a.trabajador)) };
    case 'trabajador-': {
      const t = e.trabajadores.find((x) => x.id === a.id);
      return { ...e, trabajadores: e.trabajadores.map((x) => (x.id === a.id ? { ...x, eliminadoEn: todayISO() } : x)), bitacora: log('Trabajador dado de baja', `${nombre(t)} (se conserva el historial)`) };
    }
    case 'doc+': return { ...e, documentos: [...e.documentos, a.doc], bitacora: log('Documento agregado', `${a.doc.tipo} · ${nombre(e.trabajadores.find((t) => t.id === a.doc.trabajadorId))}`) };
    case 'doc~': return { ...e, documentos: e.documentos.map((d) => (d.id === a.doc.id ? a.doc : d)), bitacora: log('Documento actualizado', `${a.doc.tipo} · ${nombre(e.trabajadores.find((t) => t.id === a.doc.trabajadorId))}`) };
    case 'doc-': {
      const d = e.documentos.find((x) => x.id === a.id);
      return { ...e, documentos: e.documentos.filter((x) => x.id !== a.id), bitacora: log('Documento eliminado', `${d?.tipo ?? ''} · ${nombre(e.trabajadores.find((t) => t.id === d?.trabajadorId))}`) };
    }
    case 'put': {
      const lista = e[a.col] as { id: string }[];
      const existe = lista.some((x) => x.id === a.item.id);
      const nueva = existe ? lista.map((x) => (x.id === a.item.id ? a.item : x)) : [...lista, a.item];
      return { ...e, [a.col]: nueva, bitacora: log(existe ? `${a.etiqueta} actualizado` : `${a.etiqueta} registrado`, a.etiqueta) };
    }
    case 'del': return { ...e, [a.col]: (e[a.col] as { id: string }[]).filter((x) => x.id !== a.id), bitacora: log(`${a.etiqueta} eliminado`, a.etiqueta) };
    case 'aviso': {
      const d = e.documentos.find((x) => x.id === a.aviso.documentoId);
      return { ...e, avisos: [...e.avisos, a.aviso], bitacora: log('Aviso por WhatsApp preparado', `${d?.tipo ?? ''} · ${nombre(e.trabajadores.find((t) => t.id === d?.trabajadorId))}`) };
    }
  }
}

const vacias = (): ColeccionSst => ({ iperc: [], plan: [], capacitaciones: [], epp: [], eventos: [], miembros: [], reuniones: [], rrhh: [] });

function leer(): Estado {
  try {
    const crudo = localStorage.getItem(CLAVE);
    if (crudo) {
      const e = JSON.parse(crudo) as Estado;
      if (e?.v === 1 && Array.isArray(e.trabajadores)) return { ...vacias(), ...e };
    }
  } catch { /* datos dañados: se empieza de cero */ }
  // La plataforma arranca vacía: los datos de ejemplo solo se cargan si la persona los pide.
  return estadoVacio(null);
}

type Api = {
  estado: Estado;
  guardarEmpresa: (empresa: Empresa, opts?: { vaciar?: boolean }) => void;
  agregarTrabajador: (t: Omit<Trabajador, 'id'>) => string;
  editarTrabajador: (t: Trabajador) => void;
  darDeBaja: (id: string) => void;
  agregarDoc: (d: Omit<Documento, 'id'>) => void;
  editarDoc: (d: Documento) => void;
  quitarDoc: (id: string) => void;
  registrarAviso: (documentoId: string, umbral: Umbral) => void;
  /** Carga la empresa de ejemplo (solo para explorar). */
  cargarEjemplo: () => void;
  /** Reemplaza todos los datos por los de una copia de seguridad (ya validada). */
  restaurar: (estado: Estado) => void;
  /** Sale del ejemplo y deja la plataforma vacía. */
  salirDelEjemplo: () => void;
  /** Crea o actualiza un registro del módulo SST (por `id`). */
  guardar: <K extends ColKey>(col: K, item: ColeccionSst[K][number], etiqueta: string) => void;
  quitar: (col: ColKey, id: string, etiqueta: string) => void;
};
const Ctx = createContext<Api | null>(null);

export function DatosProvider({ children }: { children: ReactNode }) {
  const [estado, dispatch] = useReducer(reducir, undefined, leer);
  useEffect(() => {
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch { /* sin espacio: se sigue en memoria */ }
  }, [estado]);
  const api = useMemo<Api>(() => ({
    estado,
    guardarEmpresa: (empresa, opts) => dispatch({ t: 'empresa', empresa, vaciar: !!opts?.vaciar }),
    agregarTrabajador: (t) => { const id = uid(); dispatch({ t: 'trabajador+', trabajador: { ...t, id } }); return id; },
    editarTrabajador: (trabajador) => dispatch({ t: 'trabajador~', trabajador }),
    darDeBaja: (id) => dispatch({ t: 'trabajador-', id }),
    agregarDoc: (d) => dispatch({ t: 'doc+', doc: { ...d, id: uid() } }),
    editarDoc: (doc) => dispatch({ t: 'doc~', doc }),
    quitarDoc: (id) => dispatch({ t: 'doc-', id }),
    registrarAviso: (documentoId, umbral) => dispatch({ t: 'aviso', aviso: { id: uid(), documentoId, umbral, enviadoEn: todayISO() } }),
    cargarEjemplo: () => dispatch({ t: 'demo' }),
    salirDelEjemplo: () => dispatch({ t: 'salir' }),
    restaurar: (e) => dispatch({ t: 'restaurar', estado: { ...vacias(), ...e } as Estado }),
    guardar: (col, item, etiqueta) => dispatch({ t: 'put', col, item, etiqueta }),
    quitar: (col, id, etiqueta) => dispatch({ t: 'del', col, id, etiqueta }),
  }), [estado]);
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useDatos(): Api {
  const v = useContext(Ctx);
  if (!v) throw new Error('useDatos debe usarse dentro de <DatosProvider>');
  return v;
}
