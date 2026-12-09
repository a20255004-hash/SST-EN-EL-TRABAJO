import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { IconAlert } from './icons';

type Common = { label: string; hint?: string; error?: string };
const control =
  'hit w-full rounded-md border-2 bg-surface px-4 py-2.5 text-ink placeholder:text-muted transition-[border-color,box-shadow] duration-[var(--ss-dur-fast)] disabled:opacity-60';
const border = (error?: string) => (error ? 'border-bad' : 'border-line-strong hover:border-brand');

function Shell({ id, label, hint, error, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {children}
      {hint && !error && <p id={`${id}-hint`} className="text-sm text-muted">{hint}</p>}
      {error && (
        <p id={`${id}-err`} role="alert" className="flex items-center gap-1.5 text-sm font-medium text-bad">
          <IconAlert width={16} height={16} />{error}
        </p>
      )}
    </div>
  );
}
const describe = (id: string, hint?: string, error?: string) => (error ? `${id}-err` : hint ? `${id}-hint` : undefined);

export function Input({ label, hint, error, className = '', ...rest }: Common & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input id={id} aria-invalid={!!error || undefined} aria-describedby={describe(id, hint, error)} className={`${control} ${border(error)} ${className}`} {...rest} />
    </Shell>
  );
}

export function Select({ label, hint, error, children, className = '', ...rest }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <select id={id} aria-invalid={!!error || undefined} aria-describedby={describe(id, hint, error)} className={`${control} ${border(error)} ${className}`} {...rest}>
        {children}
      </select>
    </Shell>
  );
}

export function Textarea({ label, hint, error, className = '', ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea id={id} rows={3} aria-invalid={!!error || undefined} aria-describedby={describe(id, hint, error)} className={`${control} ${border(error)} ${className}`} {...rest} />
    </Shell>
  );
}
