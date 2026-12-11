import { describe, expect, it } from 'vitest';
import { calcularMulta, tramoDe, tablaDe } from './multas';
import { ahorroAnual, diasDePrueba, planPara, PLANES, precioMensual, precioPorMes } from './planes';
import { aTexto, camposUsados, llenar, PLANTILLAS } from './plantillas';

describe('multas (D.S. 008-2020-TR, art. 48.1)', () => {
  it('reproduce las celdas verificadas en la norma', () => {
    expect(calcularMulta('micro', 'leve', 1)).toMatchObject({ uit: 0.045, soles: 247.5 });
    expect(calcularMulta('micro', 'muy-grave', 10)).toMatchObject({ uit: 0.68, soles: 3740 });
    expect(calcularMulta('micro', 'muy-grave', 500)).toMatchObject({ uit: 0.68, soles: 3740 });
    expect(calcularMulta('pequena', 'grave', 15)).toMatchObject({ uit: 0.77, soles: 4235, etiquetaTramo: '11 a 20' });
    expect(calcularMulta('pequena', 'muy-grave', 100)).toMatchObject({ uit: 7.65, soles: 42075 });
    expect(calcularMulta('general', 'grave', 1)).toMatchObject({ uit: 1.57, soles: 8635 });
    expect(calcularMulta('general', 'muy-grave', 1000)).toMatchObject({ uit: 52.53, soles: 288915 });
  });
  it('cambia de tramo en los bordes', () => {
    expect(tramoDe('pequena', 5)).toBe(0);
    expect(tramoDe('pequena', 6)).toBe(1);
    expect(tramoDe('pequena', 99)).toBe(8);
    expect(tramoDe('pequena', 100)).toBe(9);
    expect(tramoDe('general', 999)).toBe(8);
    expect(tramoDe('general', 0)).toBe(0);
  });
  it('cada tabla tiene 10 tramos y valores crecientes por gravedad', () => {
    for (const t of ['micro', 'pequena', 'general'] as const) {
      const tb = tablaDe(t);
      expect(tb.uit.leve).toHaveLength(10);
      tb.uit['muy-grave'].forEach((v, i) => { expect(v).toBeGreaterThan(tb.uit.grave[i]); expect(tb.uit.grave[i]).toBeGreaterThan(tb.uit.leve[i]); });
      for (const g of ['leve', 'grave', 'muy-grave'] as const) tb.uit[g].forEach((v, i, a) => i && expect(v).toBeGreaterThanOrEqual(a[i - 1]));
    }
  });
});

describe('planes', () => {
  it('asigna el plan por cantidad de trabajadores (el corte de 20 es legal)', () => {
    expect(planPara(1).id).toBe('inicio');
    expect(planPara(19).id).toBe('inicio');
    expect(planPara(20).id).toBe('crece');
    expect(planPara(49).id).toBe('crece');
    expect(planPara(50).id).toBe('empresa');
    expect(planPara(500).id).toBe('empresa');
  });
  it('cobra el adicional pasados los 100 trabajadores', () => {
    expect(precioMensual(100)).toBe(299);
    expect(precioMensual(120)).toBe(349);
    expect(precioMensual(34)).toBe(149);
  });
  it('el anual regala dos meses', () => {
    expect(PLANES.map(ahorroAnual)).toEqual([118, 298, 598]);
    expect(precioPorMes(10, 'anual')).toBeCloseTo(49.17, 2);
  });
  it('cuenta los días de prueba', () => {
    expect(diasDePrueba('2026-12-10', '2026-12-10')).toBe(14);
    expect(diasDePrueba('2026-12-10', '2026-12-20')).toBe(4);
    expect(diasDePrueba('2026-12-10', '2027-02-01')).toBe(0);
    expect(diasDePrueba(undefined, '2026-12-10')).toBeNull();
  });
});

describe('plantillas', () => {
  const base = { empresa: 'Taller Andes S.A.C.', ruc: '20100070970', rubro: 'Metalmecánica', trabajadores: '34', fecha: '11/12/2026' };
  const ctx = { vencen: [{ trabajador: 'Pedro Ccama', documento: 'EMO', fecha: '2026-12-01', dias: -10, estado: 'vencido' as const }] };
  it('tienen id único y base normativa', () => {
    expect(new Set(PLANTILLAS.map((p) => p.id)).size).toBe(PLANTILLAS.length);
    PLANTILLAS.forEach((p) => { expect(p.base.length).toBeGreaterThan(5); expect(p.titulo.length).toBeGreaterThan(5); });
  });
  it('solo usan campos declarados o de la empresa', () => {
    const propios = new Set(Object.keys(base));
    for (const p of PLANTILLAS) {
      const decl = new Set([...p.campos.map((c) => c.id), ...propios]);
      camposUsados(p.cuerpo(ctx)).forEach((c) => expect(decl.has(c), `${p.id} usa «${c}» sin declararlo`).toBe(true));
    }
  });
  it('con todos los campos llenos no queda ningún hueco ni corchete', () => {
    for (const p of PLANTILLAS) {
      const v = { ...base, ...Object.fromEntries(p.campos.map((c) => [c.id, `dato-${c.id}`])) };
      const txt = aTexto(p.cuerpo(ctx), v);
      expect(txt, p.id).not.toContain('[[');
      expect(txt.replace(/_{22}/g, ''), p.id).not.toContain('__________');
    }
  });
  it('sin datos deja una línea para completar a mano y no inventa nada', () => {
    expect(llenar('Firma [[representante]]', {})).toEqual([{ texto: 'Firma ', vacio: false }, { texto: '__________', vacio: true }]);
    expect(llenar('[[empresa]]', { empresa: ' X ' })).toEqual([{ texto: 'X', vacio: false }]);
  });
  it('la aplicabilidad respeta el corte de 20 trabajadores', () => {
    const f = (id: string) => PLANTILLAS.find((p) => p.id === id)!;
    expect(f('acta-comite').aplica(19)).toBe(false);
    expect(f('acta-comite').aplica(20)).toBe(true);
    expect(f('acta-supervisor').aplica(19)).toBe(true);
    expect(f('acta-supervisor').aplica(20)).toBe(false);
    expect(f('cargo-risst').aplica(12)).toBe(false);
  });
  it('el comunicado usa los vencimientos reales', () => {
    const p = PLANTILLAS.find((x) => x.id === 'aviso-vencimientos')!;
    expect(aTexto(p.cuerpo(ctx), base)).toContain('Pedro Ccama | EMO | 01/12/2026 | Venció hace 10 días');
    expect(aTexto(p.cuerpo({ vencen: [] }), base)).toContain('no hay documentos vencidos');
  });
});
