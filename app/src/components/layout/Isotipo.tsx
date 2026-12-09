/** Isotipo: arco que abriga a una persona. Colores desde tokens (se adapta a claro/oscuro). */
export function Isotipo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" className={className}>
      <path d="M15 54V32a17 17 0 0 1 34 0v22" fill="none" stroke="var(--ss-brand)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="32" cy="42" r="8" fill="var(--ss-accent)" />
    </svg>
  );
}
