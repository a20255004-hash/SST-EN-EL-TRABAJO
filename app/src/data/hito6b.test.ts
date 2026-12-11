import { describe, expect, it } from 'vitest';
import { categoriaDe, diaYHora, filtrarMovimientos, movimientos, porDia } from '@/lib/actividad';
import { buscar } from '@/lib/paleta';
import { validarRespaldo } from '@/lib/respaldo';
import { estadoDemo, estadoVacio } from './semilla';

describe('actividad', () => {
  it('clasifica los movimientos por su texto', () => {
    expect(categoriaDe('Trabajador agregado')).toBe('personas');
    expect(categoriaDe('Documento actualizado')).toBe('personas');
    expect(categoriaDe('Aviso por WhatsApp preparado')).toBe('avisos');
    expect(categoriaDe('Peligro: Soldadura registrado')).toBe('sst');
    expect(categoriaDe('Firma en capacitación: Uso de EPP')).toBe('sst');
    expect(categoriaDe('Reunión del comité 10/12/2026 registrado')).toBe('comite');
    expect(categoriaDe('Depósito de CTS (15/05/2026) registrado')).toBe('rrhh');
    expect(categoriaDe('Copia de seguridad restaurada')).toBe('sistema');
  });
  it('filtra sin importar tildes y agrupa por día', () => {
    const e = estadoDemo();
    e.bitacora = [
      { id: '1', cuando: '2026-12-10T15:00:00', accion: 'Trabajador agregado', detalle: 'Ángela Ríos' },
      { id: '2', cuando: '2026-12-10T09:00:00', accion: 'Peligro: Corte registrado', detalle: 'Peligro: Corte' },
      { id: '3', cuando: '2026-12-09T09:00:00', accion: 'Trabajador dado de baja', detalle: 'Luis' },
    ];
    const m = movimientos(e);
    expect(porDia(m).map((g) => g.items.length)).toEqual([2, 1]);
    expect(filtrarMovimientos(m, 'angela', 'todas')).toHaveLength(1);
    expect(filtrarMovimientos(m, '', 'sst')).toHaveLength(1);
    expect(diaYHora('2026-12-10T15:05:00').hora).toBe('15:05');
  });
});

describe('respaldo', () => {
  it('acepta una copia válida y rechaza lo demás', () => {
    const e = estadoDemo();
    expect(validarRespaldo(JSON.parse(JSON.stringify(e))).ok).toBe(true);
    expect(validarRespaldo(null).ok).toBe(false);
    expect(validarRespaldo({ ...e, v: 2 }).ok).toBe(false);
    expect(validarRespaldo({ ...e, empresa: null }).ok).toBe(false);
    expect(validarRespaldo({ ...e, trabajadores: 'x' }).ok).toBe(false);
    expect(validarRespaldo({ ...e, trabajadores: [{ nombre: 'sin id' }] }).ok).toBe(false);
  });
});

describe('paleta de comandos', () => {
  it('sin texto muestra solo páginas', () => {
    const r = buscar('', estadoVacio(null));
    expect(r.length).toBeGreaterThan(5);
    expect(r.every((x) => x.grupo === 'Ir a')).toBe(true);
  });
  it('encuentra páginas, personas y plantillas ignorando tildes', () => {
    const e = estadoDemo();
    const t = e.trabajadores[0];
    const porNombre = buscar(t.nombres.toLowerCase(), e);
    expect(porNombre.some((x) => x.to === `/personas/${t.id}`)).toBe(true);
    expect(buscar('politica', e).some((x) => x.to === '/plantillas/politica-sst')).toBe(true);
    expect(buscar('comite', e).some((x) => x.to === '/sst/comite')).toBe(true);
    expect(buscar('zzzzzz', e)).toHaveLength(0);
  });
});
