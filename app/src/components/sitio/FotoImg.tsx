import { FOTOS, type FotoId } from '@/data/fotos';

/** Fotografía con tamaño reservado. Solo la primera de la página debe usar `prioridad`. */
export function FotoImg({ id, className = '', prioridad = false, sizes = '(min-width: 1024px) 50vw, 100vw' }: { id: FotoId; className?: string; prioridad?: boolean; sizes?: string }) {
  const f = FOTOS[id];
  return (
    <img
      src={f.src}
      alt={f.alt}
      width={f.w}
      height={f.h}
      sizes={sizes}
      loading={prioridad ? 'eager' : 'lazy'}
      decoding="async"
      {...(prioridad ? { fetchPriority: 'high' as const } : {})}
      className={`block h-full w-full object-cover ${className}`}
    />
  );
}
