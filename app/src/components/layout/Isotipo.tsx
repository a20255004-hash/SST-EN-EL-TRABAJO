/** Isotipo: la «b» de Buen, que abriga a una persona. Colores desde tokens (se adapta a claro/oscuro). */
export function Isotipo({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false" className={className}>
      <path d="M17 8V56H31a16 16 0 0 0 0-32H17" fill="none" stroke="var(--ss-brand)" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="33" cy="40" r="6" fill="var(--ss-accent)" />
    </svg>
  );
}
