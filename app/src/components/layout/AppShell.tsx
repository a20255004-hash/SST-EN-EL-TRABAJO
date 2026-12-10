import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { brand } from '@/brand.config';
import { useDatos } from '@/data/store';
import { FloatingNav } from './FloatingNav';
import { Isotipo } from './Isotipo';
import { ThemeToggle } from './ThemeToggle';
import { UpdatePrompt } from './UpdatePrompt';
import { ToastProvider } from '../ui/Toast';
import { Disclaimer } from '../ui/Disclaimer';

/** Rutas que se pueden ver sin haber creado una empresa. */
const PUBLICAS = ['/', '/bienvenida', '/marca', '/componentes', '/galeria'];

export function AppShell() {
  const { estado, salirDelEjemplo } = useDatos();
  const { pathname } = useLocation();
  const nav = useNavigate();
  const sinEmpresa = !estado.empresa;
  if (sinEmpresa && !PUBLICAS.includes(pathname)) return <Navigate to="/" replace />;
  const enDemo = estado.modo === 'demo';

  return (
    <ToastProvider>
      <a href="#principal" className="skip-link">Saltar al contenido</a>
      <header className="no-print mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <Link to="/" className="hit flex items-center gap-2.5 rounded-pill pr-3 font-display text-s1 font-bold">
          <Isotipo size={36} />
          <span>{brand.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          {estado.empresa && <span className="hidden max-w-56 truncate rounded-pill border border-line bg-surface/80 px-4 py-2 text-sm font-semibold backdrop-blur sm:inline-block">{estado.empresa.nombre}</span>}
          <ThemeToggle />
        </div>
      </header>
      {enDemo && (
        <div className="no-print mx-auto mt-4 max-w-6xl px-4 sm:px-6"><div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-line bg-sun-soft px-4 py-2.5 text-sm font-semibold text-warn shadow-sm">
          <span className="flex-1">Estás explorando una empresa de ejemplo con datos inventados.</span>
          <Link to="/bienvenida" className="hit inline-flex items-center rounded-pill bg-brand px-4 text-on-brand shadow-md hover:bg-brand-strong">Empezar con mi empresa</Link>
          <button type="button" onClick={() => { salirDelEjemplo(); nav('/'); }} className="hit inline-flex items-center rounded-pill px-3 underline underline-offset-2 hover:bg-[#ffffff80]">Salir del ejemplo</button>
        </div></div>
      )}
      <main id="principal" tabIndex={-1} className={`mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 ${sinEmpresa ? 'pb-16' : 'pb-40'}`}>
        <Outlet />
        <Disclaimer className="mt-10" />
        <footer className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <p>{brand.name} · {brand.tagline}</p>
          <nav aria-label="Sistema de diseño" className="flex gap-4">
            <Link to="/marca" className="underline underline-offset-2 hover:text-brand">Marca</Link>
            <Link to="/componentes" className="underline underline-offset-2 hover:text-brand">Componentes</Link>
            <Link to="/galeria" className="underline underline-offset-2 hover:text-brand">Ilustraciones</Link>
          </nav>
        </footer>
      </main>
      {!sinEmpresa && <FloatingNav />}
      <UpdatePrompt />
    </ToastProvider>
  );
}
