/** Filtro en píldoras. Botones con aria-pressed (se leen bien con lector de pantalla y teclado). */
export function Segmented<T extends string>({ label, value, onChange, options }: {
  label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string; count?: number }[];
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={value === o.id} onClick={() => onChange(o.id)}
          className={`hit inline-flex items-center gap-2 rounded-pill border-2 px-4 text-sm font-semibold transition-[background,border-color,color] duration-[var(--ss-dur-fast)] ${value === o.id ? 'border-brand bg-brand text-on-brand shadow-sm' : 'border-line-strong bg-surface text-ink hover:border-brand'}`}>
          {o.label}
          {o.count !== undefined && <span className={`tnum rounded-pill px-2 text-xs ${value === o.id ? 'bg-on-brand text-brand' : 'bg-surface-2 text-muted'}`}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}
