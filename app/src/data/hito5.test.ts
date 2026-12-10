import { describe, expect, it } from 'vitest';
import { obligacionesDe, diaDeSemana } from '@/lib/rrhh';
import { estadoComite, mesesCerrados, organoDe, quorum } from './comite';
import { armarExpediente, archivosExpediente } from './expediente';
import { bandaDe, calcularIndice } from './indice';
import { mapaDeObligaciones, resumenMapa } from './obligaciones';
import { estadoDemo, estadoVacio } from './semilla';

const hoy = '2026-12-10';

describe('RR. HH.: calendario de CTS y gratificaciones', () => {
  it('fechas legales: CTS 15/05 y 15/11; gratificaciones 15/07 y 15/12', () => {
    const o = obligacionesDe('general', 2026);
    expect(o.map((x) => x.fecha)).toEqual(['2026-05-15', '2026-07-15', '2026-11-15', '2026-12-15']);
  });
  it('microempresa REMYPE: no corresponde ninguna; pequeña y general sí', () => {
    expect(obligacionesDe('micro', 2026).every((x) => !x.aplica)).toBe(true);
    expect(obligacionesDe('pequena', 2026).every((x) => x.aplica)).toBe(true);
    expect(obligacionesDe('general', 2026).every((x) => x.aplica)).toBe(true);
  });
  it('la gratificación de pequeña empresa es media remuneración y no se corre la fecha', () => {
    const g = obligacionesDe('pequena', 2026).find((x) => x.clave === 'grati-2026-12')!;
    expect(g.detalle).toMatch(/media remuneración/);
    expect(g.fecha).toBe('2026-12-15');
  });
  it('avisa si la fecha cae en fin de semana sin moverla (15/11/2026 es domingo)', () => {
    expect(diaDeSemana('2026-11-15')).toBe('domingo');
    const c = obligacionesDe('general', 2026).find((x) => x.clave === 'cts-2026-11')!;
    expect(c.fecha).toBe('2026-11-15');
    expect(c.diaNoLaborable).toMatch(/domingo/);
  });
});

describe('Comité / supervisor de SST', () => {
  it('20 o más trabajadores → comité; menos → supervisor', () => {
    expect(organoDe(19)).toBe('supervisor');
    expect(organoDe(20)).toBe('comite');
  });
  it('quórum = mitad más uno', () => {
    expect(quorum(6)).toBe(4);
    expect(quorum(5)).toBe(3);
    expect(quorum(4)).toBe(3);
  });
  it('últimos meses cerrados', () => {
    expect(mesesCerrados('2026-01-10', 3)).toEqual(['2025-12', '2025-11', '2025-10']);
  });
  it('el comité del ejemplo es paritario, de 4 a 12 y con presidente y secretario', () => {
    const c = estadoComite(estadoDemo(), hoy);
    expect(c.organo).toBe('comite');
    expect(c.paritario && c.rangoOk && c.presidente && c.secretario).toBe(true);
    expect(c.problemas).toEqual([]);
    expect(c.reunionEsteMes).toBe(false);
  });
  it('un comité impar o fuera de rango se señala', () => {
    const e = estadoDemo();
    const e2 = { ...e, miembros: e.miembros.slice(0, 3) };
    expect(estadoComite(e2, hoy).problemas.join(' ')).toMatch(/4 a 12/);
    const e3 = { ...e, miembros: e.miembros.filter((m) => m.id !== 'm6') };
    expect(estadoComite(e3, hoy).problemas.join(' ')).toMatch(/paritario/);
  });
});

describe('Índice de orden', () => {
  it('pesos suman 100 y el total queda entre 0 y 100', () => {
    const r = calcularIndice(estadoDemo(), hoy);
    expect(r.componentes.reduce((a, c) => a + c.peso, 0)).toBe(100);
    expect(r.total).toBeGreaterThan(0);
    expect(r.total).toBeLessThanOrEqual(100);
    r.componentes.forEach((c) => { expect(c.puntaje).toBeGreaterThanOrEqual(0); expect(c.puntaje).toBeLessThanOrEqual(1); });
  });
  it('una empresa recién creada y vacía no suma puntos que no ganó', () => {
    const e = estadoVacio({ nombre: 'X', ruc: '20512345671', rubro: 'Otro', regimen: 'general', trabajadores: 5 });
    const r = calcularIndice(e, hoy);
    expect(r.total).toBe(0);
    expect(r.hayDatos).toBe(false);
    expect(r.pendientes.length).toBeGreaterThan(0);
  });
  it('las bandas nunca dicen «cumple»', () => {
    for (const n of [0, 39, 40, 69, 70, 89, 90, 100]) expect(`${bandaDe(n).nombre} ${bandaDe(n).mensaje}`).not.toMatch(/cumpl|certific/i);
  });
  it('los pendientes se ordenan por lo que más pesa', () => {
    const r = calcularIndice(estadoDemo(), hoy);
    const falta = r.pendientes.map((p) => p.peso * (1 - p.puntaje));
    for (let i = 1; i < falta.length; i++) expect(falta[i]).toBeLessThanOrEqual(falta[i - 1]);
  });
});

describe('Mapa de obligaciones y expediente', () => {
  it('lo que la plataforma no genera sale como «Falta» (política, mapa de riesgos, monitoreo, auditorías)', () => {
    const m = mapaDeObligaciones(estadoDemo(), hoy);
    for (const id of ['politica', 'mapa', 'r-monitoreo', 'r-auditorias']) expect(m.find((x) => x.id === id)?.cobertura).toBe('no');
    expect(resumenMapa(m).total).toBeGreaterThan(10);
  });
  it('el RISST solo aplica desde 20 trabajadores', () => {
    const e = estadoVacio({ nombre: 'X', ruc: '20512345671', rubro: 'Otro', regimen: 'general', trabajadores: 12 });
    expect(mapaDeObligaciones(e, hoy).find((x) => x.id === 'risst')?.cobertura).toBe('na');
  });
  it('el expediente tiene todas las secciones y no inventa datos sin registros', () => {
    const x = armarExpediente(estadoDemo(), hoy);
    expect(x.secciones.map((s) => s.id)).toEqual(['empresa', 'organizacion', 'actas', 'iperc', 'programa', 'capacitaciones', 'epp', 'eventos', 'legajos', 'mapa', 'rrhh']);
    expect(x.secciones.find((s) => s.id === 'iperc')!.filas.length).toBe(6);
    x.secciones.forEach((s) => s.filas.forEach((f) => expect(f.length).toBe(s.columnas.length)));
  });
  it('el ZIP trae LEEME, HTML, un CSV por sección y las firmas', () => {
    const nombres = archivosExpediente(estadoDemo(), hoy).map((a) => a.nombre);
    expect(nombres).toContain('LEEME.txt');
    expect(nombres).toContain('expediente.html');
    expect(nombres.filter((n) => n.endsWith('.csv')).length).toBe(11);
    expect(nombres.filter((n) => n.startsWith('firmas/')).length).toBeGreaterThan(5);
  });
  it('el HTML escapa el contenido (sin inyección)', () => {
    const e = estadoDemo();
    e.empresa = { ...e.empresa!, nombre: '<img src=x onerror=alert(1)>' };
    const html = archivosExpediente(e, hoy).find((a) => a.nombre === 'expediente.html')!.datos as string;
    expect(html).not.toContain('<img src=x');
    expect(html).toContain('&lt;img');
  });
});
