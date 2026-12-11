/**
 * Planes y precios. Son hipótesis de lanzamiento (docs/PLAN-MVP.md §8): se validan con clientes reales.
 * Los precios se muestran sin IGV. El cobro en línea llega en la V2; hoy la app muestra el plan que corresponde,
 * controla el límite de trabajadores y la prueba, pero nunca bloquea el acceso a los registros legales.
 */
export type PlanId = 'inicio' | 'crece' | 'empresa';
export type Ciclo = 'mensual' | 'anual';

export type Plan = {
  id: PlanId;
  nombre: string;
  lema: string;
  /** Rango de trabajadores activos. `hasta` = Infinity en el último. */
  desde: number;
  hasta: number;
  mensual: number;
  anual: number;
  organo: string;
  usuarios: string;
  sedes: string;
  almacenamiento: string;
  soporte: string;
  destacado?: boolean;
  puntos: string[];
};

export const PLANES: Plan[] = [
  {
    id: 'inicio', nombre: 'Inicio', lema: 'Para equipos pequeños que recién se ordenan', desde: 1, hasta: 19, mensual: 59, anual: 590,
    organo: 'Supervisor de SST', usuarios: '3', sedes: '1', almacenamiento: '2 GB', soporte: 'Correo',
    puntos: ['Legajo digital y semáforo de vencimientos', 'IPERC, plan anual, capacitaciones y EPP', 'Supervisor de SST y mapa de obligaciones', 'Expediente de inspección en PDF y ZIP'],
  },
  {
    id: 'crece', nombre: 'Crece', lema: 'Desde 20 trabajadores toca Comité de SST', desde: 20, hasta: 49, mensual: 149, anual: 1490, destacado: true,
    organo: 'Comité de SST y actas', usuarios: '8', sedes: '2', almacenamiento: '10 GB', soporte: 'Correo y WhatsApp',
    puntos: ['Todo lo de Inicio', 'Comité paritario con quórum y actas firmadas', 'RISST y registros desde 20 trabajadores', 'Avisos por WhatsApp listos para enviar'],
  },
  {
    id: 'empresa', nombre: 'Empresa', lema: 'Equipos grandes con más sedes y más manos', desde: 50, hasta: Infinity, mensual: 299, anual: 2990,
    organo: 'Comité de SST y actas', usuarios: 'Ilimitados', sedes: '5', almacenamiento: '40 GB', soporte: 'Prioritario y una sesión de arranque',
    puntos: ['Todo lo de Crece', 'Usuarios ilimitados y hasta 5 sedes', 'Historial del expediente de inspección', 'Acompañamiento de arranque'],
  },
];

/** Trabajadores incluidos en el plan Empresa antes del cargo adicional (hipótesis). */
export const INCLUIDOS_EMPRESA = 100;
export const ADICIONAL_POR_TRABAJADOR = 2.5;
export const DIAS_DE_PRUEBA = 14;

export const planPara = (trabajadores: number): Plan => PLANES.find((p) => trabajadores >= p.desde && trabajadores <= p.hasta) ?? PLANES[PLANES.length - 1];

/** Precio mensual (sin IGV) para esa cantidad de trabajadores, con el cargo adicional pasados los 100. */
export function precioMensual(trabajadores: number): number {
  const p = planPara(trabajadores);
  const extra = p.id === 'empresa' ? Math.max(0, trabajadores - INCLUIDOS_EMPRESA) * ADICIONAL_POR_TRABAJADOR : 0;
  return p.mensual + extra;
}

/** Precio por mes según el ciclo: el anual regala dos meses (10 meses de pago). */
export function precioPorMes(trabajadores: number, ciclo: Ciclo): number {
  return ciclo === 'mensual' ? precioMensual(trabajadores) : (precioMensual(trabajadores) * 10) / 12;
}

export const ahorroAnual = (p: Plan) => p.mensual * 12 - p.anual;

/** Días de prueba que quedan (null si la empresa no tiene fecha de creación, como el ejemplo). */
export function diasDePrueba(creadaEn: string | undefined, hoy: string): number | null {
  if (!creadaEn) return null;
  const pasados = Math.floor((Date.parse(`${hoy}T00:00:00Z`) - Date.parse(`${creadaEn}T00:00:00Z`)) / 86_400_000);
  return Math.max(0, DIAS_DE_PRUEBA - pasados);
}
