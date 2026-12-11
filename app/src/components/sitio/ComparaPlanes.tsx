import { IconCheck } from '../ui/icons';
import { PLANES } from '@/data/planes';

const SI = true, NO = false;
type Fila = { fila: string; valores: (string | boolean)[] };

const FILAS: { grupo: string; filas: Fila[] }[] = [
  { grupo: 'Capacidad', filas: [
    { fila: 'Trabajadores activos', valores: ['1 a 19', '20 a 49', '50 o más'] },
    { fila: 'Usuarios', valores: PLANES.map((p) => p.usuarios) },
    { fila: 'Sedes', valores: PLANES.map((p) => p.sedes) },
    { fila: 'Almacenamiento', valores: PLANES.map((p) => p.almacenamiento) },
  ] },
  { grupo: 'Personas y vencimientos', filas: [
    { fila: 'Legajo digital con semáforo', valores: [SI, SI, SI] },
    { fila: 'Avisos a 30, 15 y 7 días', valores: [SI, SI, SI] },
    { fila: 'Mensaje de WhatsApp listo para enviar', valores: [NO, SI, SI] },
  ] },
  { grupo: 'Seguridad y salud', filas: [
    { fila: 'IPERC, plan anual, capacitaciones y EPP', valores: [SI, SI, SI] },
    { fila: 'Supervisor de SST (menos de 20)', valores: [SI, NO, NO] },
    { fila: 'Comité de SST con quórum y actas firmadas', valores: [NO, SI, SI] },
    { fila: 'Biblioteca de plantillas referenciales', valores: [SI, SI, SI] },
  ] },
  { grupo: 'Para una inspección', filas: [
    { fila: 'Índice de orden y mapa de obligaciones', valores: [SI, SI, SI] },
    { fila: 'Expediente en PDF y ZIP', valores: [SI, SI, SI] },
    { fila: 'Historial de expedientes', valores: [NO, NO, SI] },
  ] },
  { grupo: 'Acompañamiento', filas: [{ fila: 'Soporte', valores: PLANES.map((p) => p.soporte) }] },
];

/** Tabla comparativa. Cada celda dice «Incluido» o «No incluido» con texto (no solo con un ícono). */
export function ComparaPlanes({ recomendado }: { recomendado?: string }) {
  return (
    <div role="region" aria-label="Comparación de planes" tabIndex={0} className="relative min-w-0 overflow-x-auto rounded-xl border border-line bg-surface shadow-md">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <caption className="sr-only">Qué incluye cada plan</caption>
        <thead>
          <tr className="bg-surface-2">
            <th scope="col" className="px-4 py-3"><span className="sr-only">Característica</span></th>
            {PLANES.map((p) => <th key={p.id} scope="col" className={`px-4 py-3 font-display text-s1 ${recomendado === p.id ? 'text-brand' : ''}`}>{p.nombre}{recomendado === p.id && <span className="ml-2 rounded-pill bg-brand px-2 py-0.5 text-xs font-bold text-on-brand">Te corresponde</span>}</th>)}
          </tr>
        </thead>
        {FILAS.map((g) => (
          <tbody key={g.grupo}>
            <tr><th colSpan={4} scope="colgroup" className="bg-brand-soft px-4 py-2 text-sm font-bold uppercase tracking-widest text-brand">{g.grupo}</th></tr>
            {g.filas.map((f) => (
              <tr key={f.fila} className="border-t border-line">
                <th scope="row" className="px-4 py-3 font-medium">{f.fila}</th>
                {f.valores.map((v, i) => (
                  <td key={i} className="px-4 py-3">
                    {typeof v === 'string' ? <span className="font-semibold">{v}</span> : v
                      ? <span className="inline-flex items-center gap-1.5 font-semibold text-ok"><IconCheck width={18} height={18} />Incluido</span>
                      : <span className="text-muted"><span aria-hidden>—</span><span className="sr-only">No incluido</span></span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}
