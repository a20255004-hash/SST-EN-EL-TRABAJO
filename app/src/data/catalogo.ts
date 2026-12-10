import type { Regimen, TipoDoc } from './modelo';

/** Catálogo de documentos del legajo (alineado con `document_types` del esquema SQL). */
export const TIPOS_DOC: TipoDoc[] = [
  { id: 'dni', nombre: 'DNI / documento de identidad', categoria: 'identidad', vence: true, obligatorio: true },
  { id: 'contrato', nombre: 'Contrato de trabajo', categoria: 'contrato', vence: false, obligatorio: true, soloRrhh: true },
  { id: 'antecedentes', nombre: 'Antecedentes policiales / penales', categoria: 'identidad', vence: true, obligatorio: false },
  { id: 'emo_ingreso', nombre: 'EMO de ingreso (aptitud)', categoria: 'salud', vence: true, obligatorio: true, salud: true, nota: 'Registra solo la aptitud; nunca diagnósticos.' },
  { id: 'emo_periodico', nombre: 'EMO periódico (aptitud)', categoria: 'salud', vence: true, obligatorio: false, salud: true, nota: 'Registra solo la aptitud; nunca diagnósticos.' },
  { id: 'induccion', nombre: 'Constancia de inducción SST', categoria: 'capacitacion', vence: false, obligatorio: true },
  { id: 'capacitacion', nombre: 'Constancia de capacitación', categoria: 'capacitacion', vence: true, obligatorio: false },
  { id: 'epp_entrega', nombre: 'Registro de entrega de EPP', categoria: 'sst', vence: false, obligatorio: false },
  { id: 'sctr', nombre: 'SCTR / póliza de riesgo', categoria: 'sst', vence: true, obligatorio: true },
  { id: 'seguro_vida', nombre: 'Seguro de vida ley', categoria: 'sst', vence: true, obligatorio: true },
  { id: 'licencia', nombre: 'Licencia de conducir / certificación de equipos', categoria: 'sst', vence: true, obligatorio: false },
  { id: 'certificado', nombre: 'Certificado técnico (altura, espacios confinados…)', categoria: 'sst', vence: true, obligatorio: false },
  { id: 'cv', nombre: 'Hoja de vida', categoria: 'otros', vence: false, obligatorio: false },
  { id: 'otro', nombre: 'Otro documento', categoria: 'otros', vence: false, obligatorio: false },
];

export const tipoDoc = (id: string): TipoDoc => TIPOS_DOC.find((t) => t.id === id) ?? TIPOS_DOC[TIPOS_DOC.length - 1];

/** UIT 2026 (S/ 5,500). Los topes de la mype se miden SOLO por ventas anuales, no por número de trabajadores (Ley 30056). */
export const UIT = 5500;
export const TOPE_MICRO = 150 * UIT; // S/ 825,000
export const TOPE_PEQUENA = 1700 * UIT; // S/ 9,350,000

export const REGIMENES: { id: Regimen; nombre: string; detalle: string }[] = [
  { id: 'micro', nombre: 'Microempresa (REMYPE)', detalle: 'Ventas anuales de hasta 150 UIT (S/ 825,000). Debes estar inscrito en el REMYPE.' },
  { id: 'pequena', nombre: 'Pequeña empresa (REMYPE)', detalle: 'Ventas anuales de más de 150 y hasta 1,700 UIT (S/ 9,350,000). Debes estar inscrito en el REMYPE.' },
  { id: 'general', nombre: 'Régimen general', detalle: 'Si no estás inscrito en el REMYPE, o tus ventas superan los topes, te rige el régimen general.' },
];

export const RUBROS = [
  'Metalmecánica', 'Construcción', 'Manufactura', 'Alimentos y panadería', 'Comercio y almacén', 'Transporte y logística',
  'Minería (proveedores)', 'Servicios generales', 'Salud', 'Educación', 'Agroindustria', 'Otro',
];

export const AREAS = ['Producción', 'Mantenimiento', 'Almacén', 'Administración', 'Ventas', 'Seguridad y salud', 'Logística'];

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];

export const CATEGORIAS_PLAN: Record<string, string> = {
  capacitacion: 'Capacitación', inspeccion: 'Inspección', simulacro: 'Simulacro', salud: 'Salud ocupacional', documentos: 'Documentos', otro: 'Otro',
};

/** EPP frecuentes con una reposición referencial (en meses); ajústala según el uso real. */
export const EPP_CATALOGO: { nombre: string; meses: number }[] = [
  { nombre: 'Casco de seguridad', meses: 24 },
  { nombre: 'Lentes de seguridad', meses: 6 },
  { nombre: 'Guantes de cuero', meses: 3 },
  { nombre: 'Guantes anticorte', meses: 4 },
  { nombre: 'Botines con punta de acero', meses: 12 },
  { nombre: 'Tapones auditivos', meses: 1 },
  { nombre: 'Orejeras', meses: 12 },
  { nombre: 'Respirador con filtros', meses: 3 },
  { nombre: 'Careta de soldador', meses: 12 },
  { nombre: 'Arnés de seguridad', meses: 36 },
  { nombre: 'Chaleco reflectivo', meses: 12 },
  { nombre: 'Otro', meses: 6 },
];

export const TEMAS_CAPACITACION = [
  'Inducción en seguridad y salud', 'Uso y mantenimiento de extintores', 'Primeros auxilios', 'Uso correcto de EPP',
  'Prevención de riesgos ergonómicos', 'Trabajo en altura', 'Orden y limpieza', 'Respuesta ante emergencias y sismos',
];
