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
  /** aaaa-mm-dd: cuándo se creó la empresa en la plataforma (inicio de la prueba). */
  creadaEn?: string;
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

export type Estado = ColeccionSst & {
  v: 1;
  modo: 'demo' | 'propio';
  empresa: Empresa | null;
  trabajadores: Trabajador[];
  documentos: Documento[];
  avisos: Aviso[];
  bitacora: Evento[];
};

// ───────────── Etapa 4: módulo SST ─────────────
export type EstadoControl = 'pendiente' | 'en-curso' | 'controlado';

/** Fila de la matriz IPERC (identificación de peligros, evaluación de riesgos y controles). */
export type Peligro = {
  id: string;
  area: string;
  actividad: string;
  peligro: string;
  riesgo: string;
  probabilidad: 1 | 2 | 3 | 4;
  severidad: 1 | 2 | 3 | 4;
  controles: string;
  responsable: string;
  estado: EstadoControl;
};

export type CategoriaPlan = 'capacitacion' | 'inspeccion' | 'simulacro' | 'salud' | 'documentos' | 'otro';
export type ActividadPlan = { id: string; titulo: string; categoria: CategoriaPlan; mes: number; responsable: string; hechaEn?: string };

export type Asistente = { trabajadorId: string; firma?: string; firmadoEn?: string };
export type Capacitacion = { id: string; tema: string; fecha: string; horas: number; capacitador: string; asistentes: Asistente[] };

export type EntregaEpp = { id: string; trabajadorId: string; epp: string; cantidad: number; fecha: string; reposicionMeses: number; firma?: string; firmadoEn?: string };

/**
 * Tipos de evento. Se distinguen los casos que se notifican al MTPE en 24 horas (accidente mortal e incidente peligroso)
 * de los que no (accidente no mortal: lo notifica el centro médico; incidente simple: solo se registra e investiga).
 */
export type TipoEvento = 'accidente' | 'accidente-mortal' | 'incidente' | 'incidente-peligroso' | 'inspeccion';
export type EventoSst = { id: string; tipo: TipoEvento; fecha: string; trabajadorId?: string; descripcion: string; acciones: string; plazo?: string; cerradoEn?: string };

// ───────────── Etapa 5: comité / supervisor, actas y RR. HH. ─────────────
export type RolComite = 'presidente' | 'secretario' | 'miembro' | 'supervisor';
/** Miembro del Comité de SST (20+ trabajadores) o Supervisor de SST (menos de 20). */
export type MiembroComite = {
  id: string;
  nombre: string;
  trabajadorId?: string;
  representa: 'empleador' | 'trabajadores';
  rol: RolComite;
  titular: boolean;
  desde: string; // aaaa-mm-dd (inicio del mandato)
  hasta: string; // aaaa-mm-dd (fin del mandato: 1 a 2 años)
};
export type AsistenteReunion = { miembroId: string; firma?: string; firmadoEn?: string };
export type Reunion = {
  id: string;
  tipo: 'ordinaria' | 'extraordinaria';
  fecha: string;
  lugar?: string;
  agenda: string;
  acuerdos: string;
  asistentes: AsistenteReunion[];
};
/** Obligación de RR. HH. cumplida (clave p. ej. `cts-2026-05`). */
export type CumplimientoRrhh = { id: string; clave: string; cumplidoEn: string; nota?: string };

export type ColeccionSst = {
  iperc: Peligro[]; plan: ActividadPlan[]; capacitaciones: Capacitacion[]; epp: EntregaEpp[]; eventos: EventoSst[];
  miembros: MiembroComite[]; reuniones: Reunion[]; rrhh: CumplimientoRrhh[];
};
export type ColKey = keyof ColeccionSst;
