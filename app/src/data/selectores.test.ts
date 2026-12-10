import { describe, expect, it } from 'vitest';
import { addDays } from '@/lib/format';
import { estadoDemo } from './semilla';
import { activos, completitud, legajoDe, mensajeAviso, peorEstado, resumen, umbralDe, vencimientos, yaAvisado } from './selectores';

describe('selectores de vencimientos y legajo', () => {
  const e = estadoDemo();
  const hoy = '2026-12-10';
  it('umbrales 30/15/7 y vencido', () => {
    expect(umbralDe(-1)).toBe(0);
    expect(umbralDe(0)).toBe(7);
    expect(umbralDe(7)).toBe(7);
    expect(umbralDe(8)).toBe(15);
    expect(umbralDe(15)).toBe(15);
    expect(umbralDe(16)).toBe(30);
    expect(umbralDe(30)).toBe(30);
    expect(umbralDe(31)).toBeNull();
  });
  it('lista ordenada del más urgente al más lejano', () => {
    const v = vencimientos(e);
    expect(v.length).toBeGreaterThan(20);
    for (let i = 1; i < v.length; i++) expect(v[i].dias).toBeGreaterThanOrEqual(v[i - 1].dias);
    expect(v[0].estado).toBe('vencido');
  });
  it('un trabajador dado de baja sale de los vencimientos pero se conserva el registro', () => {
    const t = e.trabajadores[0];
    const e2 = { ...e, trabajadores: e.trabajadores.map((x) => (x.id === t.id ? { ...x, eliminadoEn: hoy } : x)) };
    expect(vencimientos(e2).some((v) => v.trabajador.id === t.id)).toBe(false);
    expect(activos(e2).length).toBe(activos(e).length - 1);
    expect(e2.trabajadores.length).toBe(e.trabajadores.length);
  });
  it('legajo y completitud sobre documentos obligatorios', () => {
    const faltan = legajoDe(e, 't11').filter((f) => f.falta).map((f) => f.tipo.id);
    expect(faltan).toContain('emo_ingreso');
    const c = completitud(e, 't11');
    expect(c.hechos).toBeLessThan(c.total);
    expect(completitud(e, 't8').pct).toBe(100);
  });
  it('peor estado y resumen', () => {
    expect(peorEstado(e, 't1')).toBe('vencido');
    const r = resumen(e);
    expect(r.vencidos + r.porVencer + r.alDia).toBe(r.total);
  });
  it('un aviso por umbral: el aviso de un umbral no tapa el siguiente', () => {
    const v = vencimientos(e).find((x) => x.doc.id === 'd7-7')!; // licencia vencida de Pedro, ya avisada (umbral 0)
    expect(yaAvisado(e, v)).toBe(true);
    expect(yaAvisado({ ...e, avisos: [] }, v)).toBe(false);
    expect(yaAvisado({ ...e, avisos: [{ id: 'x', documentoId: 'd7-7', umbral: 30, enviadoEn: hoy }] }, v)).toBe(false);
  });
  it('mensaje de WhatsApp claro y con fecha', () => {
    const base = vencimientos(e)[0];
    const m = mensajeAviso({ ...base, dias: 9, doc: { ...base.doc, vence: addDays('2026-12-10', 9) } }, 'Taller Andes');
    expect(m).toContain('Taller Andes');
    expect(m).toContain('en 9 días');
    expect(m).toContain('19/12/2026');
  });
});
