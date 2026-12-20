import type { ComponentType, CSSProperties, ReactNode, SVGProps } from 'react';
import { Baldosa } from '@/components/sitio/Visuales';
import { useAnimado } from '@/components/charts/useAnimado';

type Ico = ComponentType<SVGProps<SVGSVGElement>>;
export type Tono = 'sun' | 'ok' | 'bad' | 'accent' | 'ink';

const brillo: Record<Tono, string> = {
  sun: 'rgb(245 184 46 / .30)', ok: 'rgb(31 122 77 / .22)', bad: 'rgb(185 28 28 / .20)', accent: 'rgb(240 112 30 / .26)', ink: 'rgb(26 27 24 / .12)',
};
const texto: Record<Tono, string> = { sun: 'text-warn', ok: 'text-ok', bad: 'text-bad', accent: 'text-accent', ink: 'text-ink' };

/** Mosaico de indicador: ícono en baldosa, cifra grande, nota y, si se quiere, un gráfico pequeño debajo. */
export function Kpi({ Icon, tono = 'sun', valor, etiqueta, nota, children, className = '', style, destacado = false }: { Icon: Ico; tono?: Tono; valor: ReactNode; etiqueta: string; nota?: ReactNode; children?: ReactNode; className?: string; style?: CSSProperties; destacado?: boolean }) {
  return (
    <div className={`enter relative isolate grid min-w-0 content-start gap-1 overflow-hidden rounded-xl p-4 sm:p-5 ${destacado ? 'bg-amanecer on-amanecer shadow-lg' : 'cristal'} ${className}`} style={style}>
      {!destacado && <span aria-hidden className="pointer-events-none absolute -right-8 -top-10 -z-10 size-32 rounded-full blur-2xl" style={{ background: brillo[tono] }} />}
      <div className="flex items-center gap-3">
        <Baldosa Icon={Icon} tono={tono} className="!size-10 !rounded-lg" />
        <p className={`min-w-0 text-sm font-semibold leading-tight ${destacado ? 'opacity-95' : 'text-muted'}`}>{etiqueta}</p>
      </div>
      <p className={`tnum mt-2 font-display text-s4 font-extrabold leading-none ${destacado ? '' : texto[tono]}`}>{valor}</p>
      {nota && <p className={`text-sm ${destacado ? 'opacity-90' : 'text-muted'}`}>{nota}</p>}
      {children && <div className="mt-2">{children}</div>}
    </div>
  );
}

/** Tarjeta de cristal con cabecera: ícono + título (+ nota y acciones a la derecha). Sustituye a las cajas planas con filetes. */
export function Seccion({ Icon, tono = 'sun', titulo, nota, acciones, children, className = '', id, style }: { Icon?: Ico; tono?: Tono; titulo: string; nota?: ReactNode; acciones?: ReactNode; children: ReactNode; className?: string; id?: string; style?: CSSProperties }) {
  return (
    <section aria-labelledby={id} className={`enter cristal relative overflow-hidden rounded-xl p-5 sm:p-6 ${className}`} style={style}>
      <header className="mb-4 flex flex-wrap items-center gap-3">
        {Icon && <Baldosa Icon={Icon} tono={tono} className="!size-10 !rounded-lg" />}
        <div className="min-w-0 flex-1">
          <h2 id={id} className="text-s1">{titulo}</h2>
          {nota && <p className="text-sm text-muted">{nota}</p>}
        </div>
        {acciones && <div className="no-print flex flex-wrap items-center gap-2">{acciones}</div>}
      </header>
      {children}
    </section>
  );
}

export type ParteApilada = { id: string; etiqueta: string; valor: number; color: string };

/** Barra horizontal dividida en partes + leyenda con nombre y número (nunca solo color). */
export function Apilada({ partes, titulo, alto = 14 }: { partes: ParteApilada[]; titulo: string; alto?: number }) {
  const total = partes.reduce((a, p) => a + p.valor, 0);
  const p = useAnimado(1);
  return (
    <figure className="m-0 grid gap-2.5" role="img" aria-label={`${titulo}. ${partes.map((x) => `${x.etiqueta}: ${x.valor}`).join('; ')}`}>
      <div aria-hidden className="flex w-full gap-[3px] overflow-hidden rounded-pill bg-surface-2" style={{ height: alto }}>
        {total > 0 && partes.filter((x) => x.valor > 0).map((x) => (
          <span key={x.id} className="h-full rounded-pill transition-[flex-grow] duration-[var(--ss-dur-count)] ease-out" style={{ flexGrow: x.valor * p, flexBasis: 0, background: x.color }} />
        ))}
      </div>
      <ul aria-hidden className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-sm">
        {partes.map((x) => (
          <li key={x.id} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-[3px]" style={{ background: x.color }} />{x.etiqueta} <strong className="tnum font-display">{x.valor}</strong></li>
        ))}
      </ul>
    </figure>
  );
}

/** Barra de progreso con degradado (una sola métrica). */
export function Progreso({ valor, max = 100, etiqueta, color = 'var(--ss-sun)', alto = 10 }: { valor: number; max?: number; etiqueta: string; color?: string; alto?: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((valor / max) * 100)) : 0;
  const p = useAnimado(pct);
  return (
    <div role="progressbar" aria-label={etiqueta} aria-valuemin={0} aria-valuemax={max} aria-valuenow={valor} className="overflow-hidden rounded-pill bg-surface-2 shadow-[inset_0_1px_2px_rgb(26_27_24/.12)]" style={{ height: alto }}>
      <div className="h-full rounded-pill transition-[width] duration-[var(--ss-dur-count)] ease-out" style={{ width: `${p}%`, background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 65%, #fff))` }} />
    </div>
  );
}

/** Línea de tendencia mínima (decorativa; el dato siempre está escrito al lado). */
export function Spark({ datos, color = 'var(--ss-brand)', alto = 36 }: { datos: number[]; color?: string; alto?: number }) {
  const W = 120;
  const max = Math.max(...datos, 1);
  const paso = datos.length > 1 ? W / (datos.length - 1) : W;
  const pts = datos.map((d, i) => [i * paso, alto - 4 - (d / max) * (alto - 10)] as const);
  const linea = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${alto}`} className="h-9 w-full" preserveAspectRatio="none">
      <path d={`${linea} L${W} ${alto} L0 ${alto} Z`} fill={color} opacity=".12" />
      <path d={linea} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      {pts.length > 0 && <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="3.5" fill={color} />}
    </svg>
  );
}

/** Fila de lista como tarjeta: riel de color a la izquierda según el estado, para dejar el aspecto de «renglones». */
export function filaCls(tono: 'ok' | 'warn' | 'bad' | 'ink' | 'sun' = 'ink') {
  const riel = { ok: 'before:bg-ok', warn: 'before:bg-sun', bad: 'before:bg-bad', ink: 'before:bg-line-strong', sun: 'before:bg-sun' }[tono];
  return `cristal relative overflow-hidden rounded-xl before:absolute before:inset-y-0 before:left-0 before:w-1.5 ${riel}`;
}
