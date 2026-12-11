import { Link } from 'react-router-dom';
import { IconArrowRight, IconCheck } from '../ui/icons';
import { ADICIONAL_POR_TRABAJADOR, DIAS_DE_PRUEBA, INCLUIDOS_EMPRESA, PLANES, ahorroAnual, type Ciclo, type Plan } from '@/data/planes';
import { formatSoles } from '@/lib/format';

function Tarjeta({ p, ciclo, recomendado, i }: { p: Plan; ciclo: Ciclo; recomendado: boolean; i: number }) {
  const mes = ciclo === 'mensual' ? p.mensual : p.anual / 12;
  const rango = p.hasta === Infinity ? `${p.desde} trabajadores o más` : `${p.desde} a ${p.hasta} trabajadores`;
  return (
    <article className={`enter relative flex h-full flex-col gap-4 rounded-xl p-6 shadow-md ${p.destacado ? 'borde-vivo shadow-lg' : 'border border-line bg-surface'}`} style={{ '--i': i } as React.CSSProperties} aria-labelledby={`plan-${p.id}`}>
      <div className="flex min-h-7 flex-wrap items-center gap-2">
        {p.destacado && <span className="rounded-pill bg-sun px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#3d2a00]">Incluye Comité de SST</span>}
        {recomendado && <span className="rounded-pill bg-brand px-3 py-0.5 text-xs font-bold text-on-brand">Te corresponde</span>}
      </div>
      <div>
        <h3 id={`plan-${p.id}`} className="text-s3">{p.nombre}</h3>
        <p className="mt-1 text-muted">{p.lema}</p>
      </div>
      <div>
        <p className="flex flex-wrap items-baseline gap-x-1.5"><span className="tnum whitespace-nowrap font-display text-s3 font-extrabold">{formatSoles(mes)}</span><span className="whitespace-nowrap text-muted">al mes + IGV</span></p>
        <p className="min-h-[1.5rem] text-sm text-muted">
          {ciclo === 'anual' ? <>Pagas {formatSoles(p.anual)} al año · ahorras <strong className="text-ok">{formatSoles(ahorroAnual(p))}</strong></> : <>Pago mes a mes, sin permanencia</>}
          {p.id === 'empresa' && <><br />Más {formatSoles(ADICIONAL_POR_TRABAJADOR)} al mes por trabajador desde el {INCLUIDOS_EMPRESA + 1}.º</>}
        </p>
      </div>
      <p className="rounded-lg bg-brand-soft px-3 py-2 text-sm font-semibold text-brand">{rango}</p>
      <ul className="m-0 grid flex-1 list-none gap-2 p-0">
        {p.puntos.map((x) => <li key={x} className="flex items-start gap-2"><IconCheck width={18} height={18} className="mt-0.5 shrink-0 text-ok" /><span>{x}</span></li>)}
      </ul>
      <Link to="/bienvenida" className={`hit inline-flex items-center justify-center gap-2 rounded-pill px-5 py-2.5 font-bold transition-[background,transform] hover:-translate-y-0.5 ${p.destacado ? 'bg-brand text-on-brand shadow-md hover:bg-brand-strong' : 'border-2 border-line-strong bg-surface hover:bg-surface-2'}`}>
        Probar {DIAS_DE_PRUEBA} días<IconArrowRight width={18} height={18} />
      </Link>
    </article>
  );
}

/** Las tres tarjetas de plan. `recomendado` marca la que corresponde a la cantidad de trabajadores. */
export function PlanCards({ ciclo, recomendado }: { ciclo: Ciclo; recomendado?: string }) {
  return (
    <div className="grid items-stretch gap-5 md:grid-cols-3">
      {PLANES.map((p, i) => <Tarjeta key={p.id} p={p} ciclo={ciclo} recomendado={recomendado === p.id} i={i} />)}
    </div>
  );
}
