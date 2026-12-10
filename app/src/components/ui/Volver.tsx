import { Link } from 'react-router-dom';
import { IconArrowLeft } from './icons';

export function Volver({ to, children }: { to: string; children: string }) {
  return <Link to={to} className="no-print hit inline-flex w-fit items-center gap-2 rounded-pill pr-3 font-semibold text-brand hover:bg-brand-soft"><IconArrowLeft />{children}</Link>;
}
