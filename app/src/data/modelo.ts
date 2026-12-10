/**
 * Modelo de datos de la app. Espeja el esquema SQL de supabase/migrations (workers, worker_documents, document_types…)
 * con nombres en español para la interfaz. Cuando exista el proyecto Supabase, solo cambia la capa de persistencia.
 */
export type Regimen = 'micro' | 'pequena' | 'general';

export type Empresa = {
  nombre: string;
  ruc: string;
  rubro: string;
  regimen: Regimen;
  trabajadores: number;
  contacto?: string;
};

export type Trabajador = {
  id: string;
  dni: string;
  nombres: string;
  apellidos: string;
  cargo: string;
  area: string;
  ingreso: string; // aaaa-mm-dd
  celular?: string;
  eliminadoEn?: string; // borrado lógico: nunca se borra físicamente
};

export type CategoriaDoc = 'identidad' | 'contrato' | 'salud' | 'capacitacion' | 'sst' | 'otros';

export type TipoDoc = {
  id: string;
  nombre: string;
  categoria: CategoriaDoc;
  /** Siempre lleva fecha de vencimiento. */
  vence: boolean;
  /** Forma parte del legajo mínimo de cada trabajador. */
  obligatorio: boolean;
  /** Dato de salud: solo admin y supervisor SST. En el EMO se guarda únicamente la aptitud. */
  salud?: boolean;
  /** Solo administración (RR. HH.). */
  soloRrhh?: boolean;
  nota?: string;
};

export type Documento = {
  id: string;
  trabajadorId: string;
  tipo: string; // TipoDoc.id
  emision?: string;
  vence?: string;
  archivo?: string; // nombre del archivo (en la demo no se sube nada)
  nota?: string;
};

/** Umbral de aviso: 30, 15 o 7 días antes; 0 = ya venció. */
export type Umbral = 30 | 15 | 7 | 0;

export type Aviso = { id: string; documentoId: string; umbral: Umbral; enviadoEn: string };

export type Evento = { id: string; cuando: string; accion: string; detalle: string };

export type Estado = {
  v: 1;
  modo: 'demo' | 'propio';
  empresa: Empresa | null;
  trabajadores: Trabajador[];
  documentos: Documento[];
  avisos: Aviso[];
  bitacora: Evento[];
};
