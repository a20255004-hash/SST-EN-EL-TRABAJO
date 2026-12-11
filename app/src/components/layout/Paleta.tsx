import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconSearch } from '../ui/icons';
import { useDatos } from '@/data/store';
import { buscar } from '@/lib/paleta';

/** Paleta de comandos (Ctrl o ⌘ + K): salta a cualquier página, persona o plantilla escribiendo unas letras. */
export function Paleta() {
  const { estado } = useDatos();
  const nav = useNavigate();
  const ref = useRef<HTMLDialogElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const id = useId();
  const [abierta, setAbierta] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const resultados = useMemo(() => (abierta ? buscar(q, estado) : []), [abierta, q, estado]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); abrir(); }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);

  function abrir() { setQ(''); setSel(0); setAbierta(true); ref.current?.showModal(); setTimeout(() => entrada.current?.focus(), 0); }
  function cerrar() { setAbierta(false); if (ref.current?.open) ref.current.close(); }
  function ir(i: number) { const r = resultados[i]; if (!r) return; cerrar(); nav(r.to); }
  function teclas(e: React.KeyboardEvent) {
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(resultados.length - 1, s + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); ir(sel); }
  }
  useEffect(() => { document.getElementById(`${id}-${sel}`)?.scrollIntoView({ block: 'nearest' }); }, [sel, id]);

  let grupoAnterior = '';
  return (
    <>
      <button type="button" onClick={abrir} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K"
        className="hit inline-flex items-center gap-2 rounded-pill border-2 border-line-strong bg-surface px-3 text-sm font-semibold text-muted transition-colors hover:border-brand hover:text-ink">
        <IconSearch width={18} height={18} /><span className="sr-only sm:not-sr-only">Buscar</span><kbd className="hidden rounded border border-line bg-surface-2 px-1.5 text-xs font-bold sm:inline">Ctrl K</kbd>
      </button>
      <dialog ref={ref} onClose={() => setAbierta(false)} onClick={(e) => e.target === ref.current && cerrar()} aria-label="Buscar"
        className="mx-auto mt-[12vh] w-[min(36rem,calc(100vw-1.5rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-lg backdrop:bg-ink/50 backdrop:backdrop-blur-sm">
        <div className="grid">
          <div className="flex items-center gap-3 border-b border-line px-4">
            <IconSearch width={20} height={20} className="shrink-0 text-muted" />
            <input ref={entrada} role="combobox" aria-expanded aria-controls={resultados.length ? `${id}-lista` : undefined} aria-activedescendant={resultados[sel] ? `${id}-${sel}` : undefined} aria-autocomplete="list" aria-label="Buscar páginas, personas y plantillas"
              value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={teclas} placeholder="Busca una página, una persona o una plantilla…" autoComplete="off"
              className="hit w-full bg-transparent py-3.5 text-s0 outline-none placeholder:text-muted" />
            <button type="button" onClick={cerrar} className="hit rounded-pill px-3 text-sm font-semibold text-muted hover:bg-surface-2">Esc</button>
          </div>
          {resultados.length === 0 ? <p role="status" className="px-3 py-8 text-center text-muted">No encontramos nada con «{q}». Prueba con otra palabra.</p> : <ul id={`${id}-lista`} role="listbox" aria-label="Resultados" className="m-0 grid max-h-[50vh] list-none gap-0.5 overflow-y-auto p-2">
            {resultados.map((r, i) => {
              const nuevo = r.grupo !== grupoAnterior; grupoAnterior = r.grupo;
              return (
                <li key={r.id} role="presentation">
                  {nuevo && <p aria-hidden className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-widest text-muted">{r.grupo}</p>}
                  <div id={`${id}-${i}`} role="option" aria-selected={i === sel} onClick={() => ir(i)} onMouseMove={() => setSel(i)}
                    className={`hit flex cursor-pointer flex-col justify-center rounded-lg px-3 py-2 ${i === sel ? 'bg-brand text-on-brand' : 'hover:bg-surface-2'}`}>
                    <span className="font-semibold">{r.titulo}</span>
                    {r.detalle && <span className={`text-sm ${i === sel ? 'opacity-90' : 'text-muted'}`}>{r.detalle}</span>}
                  </div>
                </li>
              );
            })}
          </ul>}
          <p aria-live="polite" className="sr-only">{resultados.length} resultados</p>
        </div>
      </dialog>
    </>
  );
}
