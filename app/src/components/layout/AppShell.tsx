import { Link, Outlet } from 'react-router-dom';
import { brand } from '@/brand.config';
import { FloatingNav } from './FloatingNav';
import { Isotipo } from './Isotipo';
import { ThemeToggle } from './ThemeToggle';
import { UpdatePrompt } from './UpdatePrompt';
import { ToastProvider } from '../ui/Toast';
import { Disclaimer } from '../ui/Disclaimer';

export function AppShell() {
  return (
    <ToastProvider>
      <a href="#principal" className="skip-link">Saltar al contenido</a>
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-5 sm:px-6">
        <Link to="/" className="hit flex items-center gap-2.5 rounded-pill pr-3 font-display text-s1 font-bold">
          <Isotipo size={36} />
          <span>{brand.name}</span>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/componentes" className="hit hidden items-center rounded-pill px-4 font-semibold text-brand hover:bg-brand-soft sm:inline-flex">Componentes</Link>
          <Link to="/marca" className="hit hidden items-center rounded-pill px-4 font-semibold text-brand hover:bg-brand-soft sm:inline-flex">Marca</Link>
          <ThemeToggle />
        </div>
      </header>
      <main id="principal" tabIndex={-1} className="mx-auto max-w-6xl px-4 pb-40 pt-6 sm:px-6 sm:pt-8">
        <Outlet />
        <Disclaimer className="mt-10" />
      </main>
      <FloatingNav />
      <UpdatePrompt />
    </ToastProvider>
  );
}
