import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; loading?: boolean; icon?: ReactNode };

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-on-brand shadow-md hover:bg-brand-strong hover:shadow-lg',
  secondary: 'bg-surface text-ink border-2 border-line-strong hover:bg-surface-2',
  ghost: 'bg-transparent text-brand hover:bg-brand-soft',
  danger: 'bg-bad text-surface shadow-md hover:shadow-lg',
};

export function Button({ variant = 'primary', loading, icon, children, className = '', disabled, type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`hit inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-semibold transition-[background,box-shadow,transform] duration-[var(--ss-dur-base)] ease-out active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${className}`}
      {...rest}
    >
      {loading ? <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" /> : icon}
      <span className="whitespace-nowrap">{loading ? 'Procesando…' : children}</span>
    </button>
  );
}
