import { useEffect, useState } from 'react';

/** Devuelve 0 en el primer cuadro y luego `valor`, para que las transiciones CSS «dibujen» el gráfico al aparecer. */
export function useAnimado(valor: number): number {
  const [v, setV] = useState(0);
  useEffect(() => {
    const r = requestAnimationFrame(() => setV(valor));
    return () => cancelAnimationFrame(r);
  }, [valor]);
  return v;
}
