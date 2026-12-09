import { brand } from '@/brand.config';
import { IconInfo } from './icons';

/** Aviso legal visible: las plantillas son referenciales; la plataforma no certifica. */
export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p role="note" className={`flex items-start gap-2 rounded-lg bg-warn-soft px-4 py-3 text-sm font-medium text-warn ${className}`}>
      <IconInfo className="mt-0.5 shrink-0" width={18} height={18} />
      {brand.legalNotice}
    </p>
  );
}
