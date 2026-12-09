// Datos ficticios de demostración (no son personas ni empresas reales).
import { addDays, todayISO } from '@/lib/format';

const hoy = todayISO();

export const empresaDemo = { nombre: 'Taller Metálico Andes S.A.C.', ruc: '20512345678', trabajadores: 34, rubro: 'Metalmecánica' };

export const vencimientosDemo = [
  { id: 1, persona: 'Luis Quispe Huamán', documento: 'EMO (examen médico ocupacional)', vence: addDays(hoy, -4) },
  { id: 2, persona: 'Rosa Mamani Ccori', documento: 'Constancia de capacitación en uso de extintores', vence: addDays(hoy, 9) },
  { id: 3, persona: 'Jorge Paredes Salas', documento: 'SCTR pensión', vence: addDays(hoy, 24) },
  { id: 4, persona: 'Equipo de la empresa', documento: 'Simulacro de sismo del año', vence: addDays(hoy, 62) },
  { id: 5, persona: 'Marta Cárdenas Vega', documento: 'Entrega de EPP: casco y guantes', vence: addDays(hoy, 140) },
];

export const indiceOrdenDemo = { valor: 72, meta: 80, faltan: 'Registra las 2 capacitaciones que faltan este año y subes a 80.' };
export const capacitacionesDemo = { hechas: 2, minimo: 4 };
export const pasosOnboarding = [
  { id: 'empresa', titulo: 'Cuéntanos de tu empresa', hecho: true },
  { id: 'equipo', titulo: 'Agrega a tu equipo', hecho: true },
  { id: 'vencimientos', titulo: 'Revisa tus primeros vencimientos', hecho: false },
];
