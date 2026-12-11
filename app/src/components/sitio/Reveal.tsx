import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

/** Hace aparecer su contenido cuando entra en pantalla. Sin IntersectionObserver o con movimiento reducido, ya está visible. */
export function Reveal({ children, as = 'div', i = 0, className = '' }: { children: ReactNode; as?: 'div' | 'li' | 'section' | 'article' | 'figure'; i?: number; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  const [visto, setVisto] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const el = ref.current;
    if (!el || visto) return;
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setVisto(true); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    io.observe(el);
    return () => io.disconnect();
  }, [visto]);
  return createElement(as, { ref, className: `reveal ${visto ? 'in' : ''} ${className}`, style: { '--i': i } as CSSProperties }, children);
}
