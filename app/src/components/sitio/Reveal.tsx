import { createElement, type CSSProperties, type ReactNode } from 'react';

/** Contenedor de sección. Ya no anima la entrada: el contenido está visible desde el primer momento. */
export function Reveal({ children, as = 'div', i = 0, className = '' }: { children: ReactNode; as?: 'div' | 'li' | 'section' | 'article' | 'figure'; i?: number; className?: string }) {
  return createElement(as, { className, style: { '--i': i } as CSSProperties }, children);
}
