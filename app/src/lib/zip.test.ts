import { describe, expect, it } from 'vitest';
import { aCsv } from './csv';
import { crc32, crearZip, dataUrlABytes } from './zip';

/** Lector mínimo del directorio central, solo para verificar lo que escribimos. */
function leer(zip: Uint8Array) {
  const v = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  const finOff = zip.length - 22;
  expect(v.getUint32(finOff, true)).toBe(0x06054b50);
  const n = v.getUint16(finOff + 10, true);
  let p = v.getUint32(finOff + 16, true);
  const dec = new TextDecoder();
  const out: { nombre: string; datos: Uint8Array; crc: number }[] = [];
  for (let i = 0; i < n; i++) {
    expect(v.getUint32(p, true)).toBe(0x02014b50);
    const crc = v.getUint32(p + 16, true);
    const tam = v.getUint32(p + 24, true);
    const nl = v.getUint16(p + 28, true);
    const off = v.getUint32(p + 42, true);
    const nombre = dec.decode(zip.subarray(p + 46, p + 46 + nl));
    expect(v.getUint32(off, true)).toBe(0x04034b50);
    const ln = v.getUint16(off + 26, true);
    const ex = v.getUint16(off + 28, true);
    const ini = off + 30 + ln + ex;
    out.push({ nombre, datos: zip.subarray(ini, ini + tam), crc });
    p += 46 + nl;
  }
  return out;
}

describe('zip y csv', () => {
  it('crc32 coincide con el valor conocido de "123456789"', () => {
    expect(crc32(new TextEncoder().encode('123456789'))).toBe(0xcbf43926);
  });
  it('escribe un zip legible con nombres en UTF-8 y datos íntegros', () => {
    const z = crearZip([{ nombre: 'a.txt', datos: 'hola' }, { nombre: 'firmas/ñandú.csv', datos: new Uint8Array([1, 2, 3, 250]) }], new Date(2026, 11, 10, 9, 30));
    const f = leer(z);
    expect(f.map((x) => x.nombre)).toEqual(['a.txt', 'firmas/ñandú.csv']);
    expect(new TextDecoder().decode(f[0].datos)).toBe('hola');
    expect(Array.from(f[1].datos)).toEqual([1, 2, 3, 250]);
    expect(f[0].crc).toBe(crc32(new TextEncoder().encode('hola')));
  });
  it('data URL de firma → bytes (SVG en texto y PNG en base64)', () => {
    expect(dataUrlABytes('data:image/svg+xml;utf8,%3Csvg%2F%3E')).toMatchObject({ ext: 'svg' });
    const png = dataUrlABytes('data:image/png;base64,AQID');
    expect(png?.ext).toBe('png');
    expect(Array.from(png!.datos)).toEqual([1, 2, 3]);
    expect(dataUrlABytes('no-es-data-url')).toBeNull();
  });
  it('csv: BOM, comillas, comas y protección contra fórmulas', () => {
    const c = aCsv(['a', 'b'], [['x,y', 'dijo "hola"'], ['=SUMA(A1)', -5], ['línea\nnueva', undefined]]);
    expect(c.startsWith('﻿')).toBe(true);
    expect(c).toContain('"x,y","dijo ""hola"""');
    expect(c).toContain("'=SUMA(A1)");
    expect(c).toContain(',-5');
    expect(c).toContain('"línea\nnueva",');
  });
});
