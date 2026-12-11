import { EscenaTaller } from '@/components/art/EscenaTaller';
import { Spot, type TemaArte } from '@/components/art/Spot';
import { Anillo } from '@/components/charts/Anillo';
import { Barras } from '@/components/charts/Barras';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Card } from '@/components/ui/Card';

const TEMAS: TemaArte[] = ['personas', 'vencimientos', 'iperc', 'plan', 'capacitaciones', 'epp', 'eventos', 'comite', 'rrhh', 'expediente', 'cumplimiento', 'sst', 'inicio', 'plantillas', 'actividad', 'cuenta'];

/** Ilustraciones y gráficos del sistema de diseño (referencia visual y prueba de claro/oscuro). */
export default function Galeria() {
  return (
    <div className="grid gap-5">
      <h1 className="enter text-s4">Ilustraciones y gráficos</h1>
      <Card><EscenaTaller className="mx-auto w-full max-w-xl" /></Card>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {TEMAS.map((t) => <Card key={t} className="grid justify-items-center gap-1 p-3 sm:p-3"><Spot tema={t} className="w-full" /><p className="text-sm font-semibold">{t}</p></Card>)}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <Card tone="hero" className="grid place-items-center"><RadialScore value={72} banda="Bien encaminado" sobreOscuro /></Card>
        <Card className="grid place-items-center text-ink"><RadialScore value={34} banda="Por ordenar" /></Card>
        <Card><Donut titulo="Documentos" partes={[{ id: 'a', etiqueta: 'Al día', valor: 18, color: 'var(--ss-ok)' }, { id: 'b', etiqueta: 'Por vencer', valor: 5, color: 'var(--ss-sun)' }, { id: 'c', etiqueta: 'Vencidos', valor: 3, color: 'var(--ss-bad)' }]} centro="26" etiquetaCentro="documentos" /></Card>
        <Card><Barras titulo="Vencen por mes" unidad="documentos" datos={[{ etiqueta: 'dic', valor: 4, tono: 'bad', actual: true }, { etiqueta: 'ene', valor: 2, tono: 'warn' }, { etiqueta: 'feb', valor: 0 }, { etiqueta: 'mar', valor: 5 }, { etiqueta: 'abr', valor: 1 }, { etiqueta: 'may', valor: 3 }]} /></Card>
        <Card className="flex gap-4"><Anillo valor={2} max={4} etiqueta="Capacitaciones" centro="2/4" /><Anillo valor={80} etiqueta="Legajos" centro="80%" color="var(--ss-ok)" /></Card>
      </div>
    </div>
  );
}
