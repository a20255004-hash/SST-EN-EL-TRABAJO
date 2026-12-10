// Datos ficticios de demostración (no son personas ni empresas reales; los celulares son de ejemplo).
import { addDays, todayISO } from '@/lib/format';
import type { Documento, Estado, Trabajador } from './modelo';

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
  return {
    v: 1,
    modo: 'demo',
    empresa: { nombre: 'Taller Metálico Andes S.A.C.', ruc: '20512345671', rubro: 'Metalmecánica', regimen: 'pequena', trabajadores: 34, contacto: '' },
    trabajadores,
    documentos,
    avisos: [{ id: 'a1', documentoId: 'd7-7', umbral: 0, enviadoEn: addDays(hoy, -2) }],
    bitacora: [{ id: 'b1', cuando: new Date().toISOString(), accion: 'Datos de demostración cargados', detalle: 'Puedes probar todo sin miedo: nada sale de tu navegador.' }],
  };
}

export function estadoVacio(empresa: NonNullable<Estado['empresa']>): Estado {
  return {
    v: 1, modo: 'propio', empresa, trabajadores: [], documentos: [], avisos: [],
    bitacora: [{ id: 'b0', cuando: new Date().toISOString(), accion: 'Empresa creada', detalle: empresa.nombre }],
  };
}
