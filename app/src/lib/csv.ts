/** CSV listo para Excel: UTF-8 con BOM, comillas dobles y saltos de línea CRLF. */
export function aCsv(columnas: string[], filas: (string | number | undefined | null)[][]): string {
  const celda = (v: string | number | undefined | null) => {
    const s = v === undefined || v === null ? '' : String(v);
    // Evita que Excel interprete una celda como fórmula (inyección de fórmulas en CSV).
    const seguro = /^[=+\-@\t\r]/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s) ? `'${s}` : s;
    return /[",\r\n;]/.test(seguro) ? `"${seguro.replace(/"/g, '""')}"` : seguro;
  };
  return '﻿' + [columnas, ...filas].map((f) => f.map(celda).join(',')).join('\r\n') + '\r\n';
}
