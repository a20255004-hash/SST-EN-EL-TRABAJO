import { Suspense, useEffect } from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { brand } from '@/brand.config';
import { useDatos } from '@/data/store';
import { FloatingNav } from './FloatingNav';
import { Paleta } from './Paleta';
import { SitioFooter } from './SitioFooter';
import { SitioHeader } from './SitioHeader';
import { IconBuilding } from '../ui/icons';
import { Isotipo } from './Isotipo';
import { ThemeToggle } from './ThemeToggle';
import { UpdatePrompt } from './UpdatePrompt';
import { ToastProvider } from '../ui/Toast';
import { Disclaimer } from '../ui/Disclaimer';
import { LoadingList } from '../ui/States';

/** Fondo de degradados cálidos con manchas desenfocadas; decorativo. */
function FondoVivo() { return <div aria-hidden className="fondo-vivo"><i /><i /><i /></div>; }

/** Rutas que se pueden ver sin haber creado una empresa. */
const PUBLICAS = ['/', '/bienvenida', '/precios', '/marca', '/componentes', '/galeria'];

export function AppShell() {
  const { estado, salirDelEjemplo } = useDatos();
  const { pathname } = useLocation();
  const nav = useNavigate();
  const sinEmpresa = !estado.empresa;
  // Cada página nueva empieza arriba (React Router no lo hace solo).
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  const sitio = sinEmpresa && (pathname === '/' || pathname === '/precios');
  if (sinEmpresa && !PUBLICAS.includes(pathname)) return <Navigate to="/" replace />;
  const enDemo = estado.modo === 'demo';

  if (sitio) {
    return (
      <ToastProvider>
        <FondoVivo />
        <div className="sitio">
        <a href="#principal" className="skip-link">Saltar al contenido</a>
        <SitioHeader pagina={pathname === '/precios' ? 'precios' : 'inicio'} />
        <main id="principal" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12"><Suspense fallback={<LoadingList rows={4} />}><Outlet /></Suspense></main>
        <SitioFooter />
        </div>
        <UpdatePrompt />
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <FondoVivo />
      <a href="#principal" className="skip-link">Saltar al contenido</a>
      <header className="no-print mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <Link to="/" className="hit flex items-center gap-2.5 rounded-pill pr-3 font-display text-s1 font-bold">
          <Isotipo size={44} />
          <span>{brand.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          {estado.empresa && <Paleta />}
          {estado.empresa && <Link to="/cuenta" aria-label={`Mi empresa: ${estado.empresa.nombre}`} className="hit inline-flex max-w-56 items-center gap-2 rounded-pill border border-line bg-surface/80 px-3 text-sm font-semibold backdrop-blur hover:border-brand sm:px-4"><IconBuilding width={18} height={18} className="shrink-0 text-brand" /><span className="hidden truncate sm:inline">{estado.empresa.nombre}</span></Link>}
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
        <Suspense fallback={<LoadingList rows={4} />}><Outlet /></Suspense>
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
