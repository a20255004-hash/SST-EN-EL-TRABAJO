import { Link } from 'react-router-dom';
import { brand } from '@/brand.config';
import { IconArrowRight } from '../ui/icons';
import { Isotipo } from './Isotipo';
import { ThemeToggle } from './ThemeToggle';

/** Lleva suavemente a una sección de la página (botón, no ancla: funciona igual en la vista previa y con teclado). */
export function irA(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: quieto ? 'auto' : 'smooth', block: 'start' });
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

const SECCIONES: Record<'inicio' | 'precios', { id: string; label: string }[]> = {
  inicio: [{ id: 'que-te-toca', label: 'Qué te toca' }, { id: 'modulos', label: 'Módulos' }, { id: 'recorrido', label: 'Recorrido' }, { id: 'preguntas', label: 'Preguntas' }],
  precios: [{ id: 'planes', label: 'Planes' }, { id: 'multas', label: 'Multas' }, { id: 'comparar', label: 'Comparar' }, { id: 'preguntas', label: 'Preguntas' }],
};

/** Cabecera del sitio público: fija arriba, navegación por secciones y un único llamado a la acción. */
export function SitioHeader({ pagina }: { pagina: 'inicio' | 'precios' }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-line/70 bg-canvas/70 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6">
        <Link to="/" className="hit flex shrink-0 items-center gap-2 rounded-pill pr-1 font-display sm:gap-2.5 sm:pr-3 text-s1 font-bold">
          <Isotipo size={42} className="h-auto w-9 shrink-0 sm:w-[42px]" /><span className="whitespace-nowrap">{brand.name}</span>
        </Link>
        <nav aria-label="Secciones" className="hidden items-center gap-1 lg:flex">
          {pagina === 'precios' && <Link to="/" className="hit inline-flex items-center rounded-pill px-3 text-sm font-semibold hover:bg-surface-2">Inicio</Link>}
          {SECCIONES[pagina].map((s) => (
            <button key={s.id} type="button" onClick={() => irA(s.id)} className="hit rounded-pill px-3 text-sm font-semibold hover:bg-surface-2">{s.label}</button>
          ))}
          {pagina === 'inicio' && <Link to="/precios" className="hit inline-flex items-center rounded-pill px-3 text-sm font-semibold hover:bg-surface-2">Precios</Link>}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          {pagina === 'inicio' && <Link to="/precios" className="hit inline-flex items-center rounded-pill px-2 text-sm font-semibold hover:bg-surface-2 sm:px-2.5 lg:hidden">Precios</Link>}
          <Link to="/bienvenida" className="hit inline-flex items-center gap-1.5 rounded-pill bg-brand px-3.5 text-sm font-bold text-on-brand shadow-md transition-[background,transform] hover:-translate-y-px hover:bg-brand-strong sm:px-5">
            <span className="sm:hidden">Empezar</span><span className="hidden sm:inline">Crear mi empresa</span><IconArrowRight width={16} height={16} className="hidden sm:block" />
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
