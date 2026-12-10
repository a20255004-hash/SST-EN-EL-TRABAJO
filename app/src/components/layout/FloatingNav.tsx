import { NavLink } from 'react-router-dom';
import { IconBriefcase, IconCalendar, IconCheck, IconHome, IconShield, IconUsers } from '../ui/icons';

const items = [
  { to: '/', label: 'Inicio', Icon: IconHome, end: true },
  { to: '/personas', label: 'Personas', Icon: IconUsers },
  { to: '/vencimientos', label: 'Vencimientos', Icon: IconCalendar },
  { to: '/sst', label: 'SST', Icon: IconShield },
  { to: '/cumplimiento', label: 'Orden', Icon: IconCheck },
  { to: '/rrhh', label: 'RR. HH.', Icon: IconBriefcase },
] as const;

/** Navegación flotante en píldora (vidrio sutil). Objetivos ≥ 44 px; ícono + texto siempre. */
export function FloatingNav() {
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3">
      <ul className="m-0 flex list-none items-center gap-0.5 min-[400px]:gap-1 overflow-x-auto rounded-pill border border-line bg-surface/80 p-1 min-[400px]:p-1.5 shadow-float backdrop-blur-xl [scrollbar-width:none]">
        {items.map(({ to, label, Icon, ...rest }) => (
          <li key={to} className="flex-none">
            <NavLink to={to} {...rest}
              className={({ isActive }) =>
                `hit flex flex-col items-center gap-0.5 rounded-pill px-1 min-[400px]:px-3 py-1.5 text-[0.68rem] min-[400px]:text-[0.72rem] font-semibold leading-tight sm:flex-row sm:gap-2 sm:px-4 sm:py-2 sm:text-sm transition-[background,color] duration-[var(--ss-dur-base)] ${isActive ? 'bg-brand text-on-brand shadow-md' : 'text-ink hover:bg-surface-2'}`}>
              <Icon width={20} height={20} />
              <span className="whitespace-nowrap">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
