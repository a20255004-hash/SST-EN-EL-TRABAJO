/** Validadores y enlaces de uso en Perú. Funciones puras, sin dependencias. */

const soloDigitos = (s: string) => s.replace(/\D/g, '');

/** DNI peruano: 8 dígitos. */
export function validarDni(valor: string): boolean {
  return /^\d{8}$/.test(valor.trim());
}

/** RUC peruano: 11 dígitos, prefijo 10/15/16/17/20 y dígito verificador módulo 11. */
export function validarRuc(valor: string): boolean {
  const ruc = valor.trim();
  if (!/^\d{11}$/.test(ruc)) return false;
  if (!['10', '15', '16', '17', '20'].includes(ruc.slice(0, 2))) return false;
  const pesos = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
  const suma = pesos.reduce((acc, p, i) => acc + p * Number(ruc[i]), 0);
  const digito = (11 - (suma % 11)) % 10;
  return digito === Number(ruc[10]);
}

/** Celular peruano de 9 dígitos que empieza con 9 (acepta +51, espacios y guiones). Devuelve `51XXXXXXXXX` o null. */
export function normalizarCelular(valor: string | undefined): string | null {
  if (!valor) return null;
  let d = soloDigitos(valor);
  if (d.length === 11 && d.startsWith('51')) d = d.slice(2);
  return /^9\d{8}$/.test(d) ? `51${d}` : null;
}

/** `987 654 321` para mostrar. */
export function formatearCelular(valor: string | undefined): string {
  const n = normalizarCelular(valor);
  if (!n) return valor ?? '';
  const l = n.slice(2);
  return `${l.slice(0, 3)} ${l.slice(3, 6)} ${l.slice(6)}`;
}

/** Enlace `wa.me` con el mensaje listo. Sin número válido abre WhatsApp para elegir contacto. */
export function enlaceWhatsApp(celular: string | undefined, mensaje: string): string {
  const n = normalizarCelular(celular);
  return `https://wa.me/${n ?? ''}?text=${encodeURIComponent(mensaje)}`;
}
