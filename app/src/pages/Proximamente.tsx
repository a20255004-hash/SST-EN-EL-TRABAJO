import { EmptyState } from '@/components/ui/States';

export default function Proximamente({ titulo, hito, detalle }: { titulo: string; hito: number; detalle: string }) {
  return (
    <div className="grid gap-5">
      <h1 className="enter text-s4">{titulo}</h1>
      <div className="enter" style={{ '--i': 1 } as React.CSSProperties}>
        <EmptyState title={`Este módulo llega en el Hito ${hito}`}>{detalle}</EmptyState>
      </div>
    </div>
  );
}
