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

export const REGIMENES: { id: Regimen; nombre: string; detalle: string }[] = [
  { id: 'micro', nombre: 'Microempresa (REMYPE)', detalle: 'Hasta 10 trabajadores y ventas anuales de hasta 150 UIT.' },
  { id: 'pequena', nombre: 'Pequeña empresa (REMYPE)', detalle: 'Hasta 100 trabajadores y ventas anuales de hasta 1,700 UIT.' },
  { id: 'general', nombre: 'Régimen general', detalle: 'Sin acogerse al régimen especial de la mype.' },
];

export const RUBROS = [
  'Metalmecánica', 'Construcción', 'Manufactura', 'Alimentos y panadería', 'Comercio y almacén', 'Transporte y logística',
  'Minería (proveedores)', 'Servicios generales', 'Salud', 'Educación', 'Agroindustria', 'Otro',
];

export const AREAS = ['Producción', 'Mantenimiento', 'Almacén', 'Administración', 'Ventas', 'Seguridad y salud', 'Logística'];
