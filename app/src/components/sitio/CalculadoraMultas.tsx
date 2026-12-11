import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Segmented } from '../ui/Segmented';
import { Input, Select } from '../ui/Field';
import { IconAlert, IconInfo } from '../ui/icons';
import { calcularMulta, GRAVEDADES, mesesDePlan, tablaDe, TAMANOS, tramoDe, type Gravedad, type TamanoMulta } from '@/data/multas';
import { UIT } from '@/data/catalogo';
import { planPara, precioMensual } from '@/data/planes';
import { formatSoles } from '@/lib/format';

/** Cuenta hacia el valor con una pequeña animación (sin ella si la persona prefiere menos movimiento). */
function useContador(meta: number) {
  const [v, setV] = useState(meta);
  const actual = useRef(meta);
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { actual.current = meta; setV(meta); return; }
    const desde = actual.current;
    const ini = performance.now();
    let r = 0;
    const paso = (t: number) => {
      const k = Math.min(1, (t - ini) / 600);
      actual.current = desde + (meta - desde) * (1 - Math.pow(1 - k, 3));
      setV(actual.current);
      if (k < 1) r = requestAnimationFrame(paso);
    };
    r = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(r);
  }, [meta]);
  return v;
}

const COLORES: Record<TamanoMulta, string> = { micro: 'var(--ss-ok)', pequena: 'var(--ss-sun)', general: 'var(--ss-bad)' };
const NOMBRE_CORTO: Record<TamanoMulta, string> = { micro: 'Micro', pequena: 'Pequeña', general: 'General' };

/**
 * Calculadora «honesta» de multas: usa la tabla oficial (D.S. 019-2006-TR art. 48.1 según D.S. 008-2020-TR) y deja claro
 * que es una referencia: la calificación de la infracción la hace el inspector.
 */
export function CalculadoraMultas({ trabajadoresIniciales = 12, tamanoInicial = 'pequena' }: { trabajadoresIniciales?: number; tamanoInicial?: TamanoMulta }) {
  const id = useId();
  const [tamano, setTamano] = useState<TamanoMulta>(tamanoInicial);
  const [remype, setRemype] = useState<'si' | 'no'>('si');
  const [gravedad, setGravedad] = useState<Gravedad>('grave');
  const [afectados, setAfectados] = useState(String(Math.max(1, trabajadoresIniciales)));
  const n = Math.max(1, Math.min(5000, Math.floor(Number(afectados) || 1)));
  // Sin la constancia del REMYPE se aplica la tabla de régimen general, aunque la empresa sea pequeña.
  const aplicado: TamanoMulta = tamano !== 'general' && remype === 'no' ? 'general' : tamano;
  const m = useMemo(() => calcularMulta(aplicado, gravedad, n), [aplicado, gravedad, n]);
  const comparacion = useMemo(() => (['micro', 'pequena', 'general'] as const).map((t) => ({ t, m: calcularMulta(t, gravedad, n) })), [gravedad, n]);
  const tope = Math.max(...comparacion.map((c) => c.m.soles));
  const soles = useContador(m.soles);
  const planMes = precioMensual(n);
  const plan = planPara(n);
  const meses = mesesDePlan(m.soles, planMes);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="grid content-start gap-5 rounded-xl border border-line bg-surface p-5 shadow-md sm:p-6">
        <Select label="Tamaño de la empresa" value={tamano} onChange={(e) => setTamano(e.target.value as TamanoMulta)}>
          {TAMANOS.map((t) => <option key={t.id} value={t.id}>{t.nombre}</option>)}
        </Select>
        {tamano !== 'general' && (
          <div className="grid gap-1.5">
            <span id={`${id}-remype`} className="font-semibold">¿Tienes la constancia de inscripción en el REMYPE?</span>
            <div aria-labelledby={`${id}-remype`} role="group"><Segmented label="Constancia del REMYPE" value={remype} onChange={setRemype} options={[{ id: 'si', label: 'Sí, la tengo' }, { id: 'no', label: 'No la tengo' }]} /></div>
            {remype === 'no' && <p className="flex items-start gap-1.5 text-sm font-medium text-warn"><IconAlert className="mt-0.5 shrink-0" width={16} height={16} />Sin la constancia, se aplica la tabla de régimen general aunque seas una empresa pequeña.</p>}
          </div>
        )}
        <div className="grid gap-1.5">
          <span id={`${id}-grav`} className="font-semibold">Gravedad de la infracción</span>
          <Segmented label="Gravedad" value={gravedad} onChange={setGravedad} options={GRAVEDADES.map((g) => ({ id: g.id, label: g.nombre }))} />
          <p className="text-sm text-muted">{GRAVEDADES.find((g) => g.id === gravedad)!.ejemplo}</p>
        </div>
        <Input label="Trabajadores afectados" type="number" inputMode="numeric" min={1} max={5000} value={afectados} onChange={(e) => setAfectados(e.target.value)} hint="Cuántas personas comprende el incumplimiento (no necesariamente todo tu equipo)." />
      </div>

      <div className="grid content-start gap-4">
        <div className="bg-amanecer on-amanecer relative overflow-hidden rounded-xl p-6 shadow-lg" aria-live="polite">
          <p className="text-sm font-bold uppercase tracking-widest opacity-90">Una infracción {GRAVEDADES.find((g) => g.id === gravedad)!.nombre.toLowerCase()}</p>
          <p className="tnum mt-1 font-display text-s5 font-extrabold leading-none">{formatSoles(soles)}</p>
          <p className="mt-2 opacity-95"><span className="tnum font-bold">{m.uit.toFixed(m.uit < 0.1 ? 3 : 2)} UIT</span> × S/ {UIT.toLocaleString('en-US')} · tramo de {m.etiquetaTramo} {aplicado === 'micro' && n < 10 ? (n === 1 ? 'trabajador' : 'trabajadores') : 'trabajadores'}</p>
          <p className="mt-4 rounded-lg bg-[#ffffff1f] px-3 py-2 text-sm font-medium">
            Equivale a unos <span className="tnum font-extrabold">{meses >= 10 ? Math.round(meses) : meses.toFixed(1)} meses</span> del plan {plan.nombre} (S/ {planMes.toLocaleString('en-US')} al mes + IGV). Ordenarte cuesta mucho menos que un solo incumplimiento.
          </p>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 shadow-md">
          <h3 className="text-s1">La misma infracción, según tu tamaño</h3>
          <ul className="m-0 mt-3 grid list-none gap-3 p-0">
            {comparacion.map(({ t, m: x }) => (
              <li key={t} className={`rounded-lg p-2.5 ${t === aplicado ? 'bg-brand-soft ring-2 ring-brand' : ''}`}>
                <div className="flex items-baseline justify-between gap-3 text-sm"><span className="font-semibold">{NOMBRE_CORTO[t]}{t === aplicado && <span className="ml-2 rounded-pill bg-brand px-2 py-0.5 text-xs font-bold text-on-brand">tu caso</span>}</span><span className="tnum font-bold">{formatSoles(x.soles)}</span></div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-pill bg-surface-2" aria-hidden><div className="h-full rounded-pill transition-[width] duration-[var(--ss-dur-slow)]" style={{ width: `${Math.max(2, (x.soles / tope) * 100)}%`, background: COLORES[t] }} /></div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="min-w-0 rounded-xl border border-line bg-surface shadow-md lg:col-span-2">
        <summary className="hit cursor-pointer rounded-xl px-5 py-4 font-display text-s1 font-bold">Ver la tabla oficial completa ({TAMANOS.find((t) => t.id === aplicado)!.nombre})</summary>
        <div role="region" aria-label="Tabla oficial de multas" tabIndex={0} className="relative overflow-x-auto px-5 pb-5">
          <table className="tnum w-full min-w-[40rem] border-collapse text-sm">
            <caption className="pb-2 text-left text-muted">Multa en UIT según trabajadores afectados. Con UIT 2026 = S/ {UIT.toLocaleString('en-US')}.</caption>
            <thead><tr><th scope="col" className="p-2 text-left">Gravedad</th>{tablaDe(aplicado).etiquetas.map((e, i) => <th scope="col" key={e} className={`p-2 text-right ${i === tramoDe(aplicado, n) ? 'bg-brand-soft text-brand' : ''}`}>{e}</th>)}</tr></thead>
            <tbody>
              {GRAVEDADES.map((g) => (
                <tr key={g.id} className="border-t border-line">
                  <th scope="row" className={`p-2 text-left ${g.id === gravedad ? 'text-brand' : ''}`}>{g.nombre}</th>
                  {tablaDe(aplicado).uit[g.id].map((v, i) => <td key={i} className={`p-2 text-right ${g.id === gravedad && i === tramoDe(aplicado, n) ? 'rounded-md bg-brand font-extrabold text-on-brand' : i === tramoDe(aplicado, n) ? 'bg-brand-soft' : ''}`}>{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>

      <div className="flex items-start gap-3 rounded-xl border border-line bg-sun-soft p-4 text-sm text-warn lg:col-span-2" role="note">
        <IconInfo className="mt-0.5 shrink-0" width={20} height={20} />
        <div className="grid gap-1">
          <p><strong>Es una referencia, no un cálculo oficial.</strong> Fuente: D.S. 019-2006-TR, art. 48.1, en el texto del D.S. 008-2020-TR. La gravedad de cada infracción la califica el inspector.</p>
          <p>Las multas se suman por cada infracción detectada. Las cifras de micro y pequeña empresa ya incluyen la rebaja del 50 % y, en un mismo procedimiento, no pueden pasar del 1 % de los ingresos netos del año anterior. Los casos más graves (por ejemplo, un accidente mortal) tienen reglas especiales. El MTPE revisa la tabla cada dos años y una ley reciente podría cambiarla: confirma con un abogado laboral.</p>
        </div>
      </div>
    </div>
  );
}
