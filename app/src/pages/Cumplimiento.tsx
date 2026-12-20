import { Link } from 'react-router-dom';
import { Anillo } from '@/components/charts/Anillo';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconAlert, IconArrowRight, IconCheck, IconClipboard, IconClock, IconFile, IconShield } from '@/components/ui/icons';
import { Seccion, filaCls } from '@/components/ui/Panel';
import { PageHero } from '@/components/ui/PageHero';
import { calcularIndice } from '@/data/indice';
import { COBERTURA, mapaDeObligaciones, resumenMapa } from '@/data/obligaciones';
import { useDatos } from '@/data/store';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const colorDe = (p: number) => (p >= 0.8 ? 'var(--ss-ok)' : p >= 0.4 ? 'var(--ss-sun)' : 'var(--ss-bad)');

export default function Cumplimiento() {
  const { estado } = useDatos();
  const idx = calcularIndice(estado);
  const mapa = mapaDeObligaciones(estado);
  const rm = resumenMapa(mapa);
  const grupos = [...new Set(mapa.map((m) => m.grupo))];

  return (
    <div className="grid gap-5">
      <PageHero tema="cumplimiento" eyebrow="Panel de cumplimiento" title="Índice de orden"
        action={<Link to="/cumplimiento/expediente" className="hit inline-flex items-center gap-2 rounded-pill bg-brand px-5 font-semibold text-on-brand shadow-md hover:bg-brand-strong"><IconFile />Expediente de inspección</Link>}>
        Qué tan ordenada está la información que cargaste. Es una guía para priorizar, <strong>no una certificación</strong> ni una opinión legal: eso lo confirma tu especialista.
      </PageHero>

      <div className="grid gap-5 lg:grid-cols-6">
        <Card tone="hero" className="enter lg:col-span-2" style={delay(1)} aria-labelledby="h-total">
          <h2 id="h-total" className="sr-only">Tu índice de orden</h2>
          <div className="grid place-items-center"><RadialScore value={idx.total} banda={idx.banda.nombre} sobreOscuro /></div>
          <p className="mt-2 text-center text-s1 font-bold">{idx.banda.nombre}</p>
          <p className="mt-1 text-center text-sm opacity-95">{idx.hayDatos ? idx.banda.mensaje : 'Aún no cargas información. Empieza por tu equipo.'}</p>
        </Card>

        <Card className="enter lg:col-span-4" style={delay(2)} aria-labelledby="h-comp">
          <h2 id="h-comp" className="text-s2">De qué se compone</h2>
          <p className="mt-1 text-sm text-muted">Cada parte pesa distinto en los 100 puntos. Toca una para ir a completarla.</p>
          <ul className="m-0 mt-4 grid list-none gap-3 p-0 sm:grid-cols-2">
            {idx.componentes.map((c) => (
              <li key={c.id}>
                <Link to={c.enlace} className="group flex h-full items-center gap-3 rounded-lg border border-line bg-surface-2/60 p-3 transition-[transform,box-shadow] duration-[var(--ss-dur-base)] hover:-translate-y-0.5 hover:shadow-md">
                  <Anillo valor={Math.round(c.puntaje * 100)} etiqueta={c.nombre} centro={`${Math.round(c.puntaje * 100)}`} color={colorDe(c.puntaje)} tam={56} />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2"><span className="font-semibold leading-tight">{c.nombre}</span><span className="tnum shrink-0 text-xs text-muted">{c.peso} pts</span></span>
                    <span className="block text-sm text-muted">{c.resumen}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Seccion Icon={IconClipboard} tono="accent" titulo="Qué conviene hacer primero" nota="Ordenado de lo que más pesa en tu índice" id="h-falta" style={delay(3)}>
        {idx.pendientes.length === 0 ? (
          <p className="flex items-center gap-2 rounded-lg bg-ok-soft p-4 font-medium text-ok"><IconCheck />No hay pendientes en lo que mide el índice. Sigue revisándolo con tu especialista.</p>
        ) : (
          <ol className="m-0 grid list-none gap-2.5 p-0">
            {idx.pendientes.slice(0, 6).map((c, i) => (
              <li key={c.id} className={`flex flex-wrap items-center gap-3 p-3 pl-5 ${filaCls(i < 2 ? 'bad' : 'sun')}`}>
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-brand font-display text-sm font-extrabold text-on-brand">{i + 1}</span>
                <span className="min-w-[14rem] flex-1"><span className="font-semibold">{c.nombre}: </span>{c.falta}</span>
                <Link to={c.enlace} className="hit inline-flex items-center gap-1.5 rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ir<IconArrowRight width={18} height={18} /></Link>
              </li>
            ))}
          </ol>
        )}
      </Seccion>

      <section aria-labelledby="h-mapa" className="grid gap-4">
        <div className="enter flex flex-wrap items-end justify-between gap-4" style={delay(4)}>
          <div className="grid gap-1">
            <h2 id="h-mapa" className="text-s3">Mapa de obligaciones</h2>
            <p className="max-w-prose text-muted">Lo que la Ley 29783 y su Reglamento piden tener, y cuánto de eso ya está cubierto con lo que cargaste aquí. Somos claros con lo que la plataforma todavía no genera.</p>
          </div>
          <div className="cristal rounded-xl p-4"><Donut titulo="Cobertura del mapa de obligaciones" centro={`${rm.si}/${rm.total}`} etiquetaCentro="cubiertas" partes={[
            { id: 'si', etiqueta: 'Cubiertas', valor: rm.si, color: 'var(--ss-ok)' }, { id: 'parcial', etiqueta: 'Parciales', valor: rm.parcial, color: 'var(--ss-sun)' }, { id: 'no', etiqueta: 'Faltan', valor: rm.no, color: 'var(--ss-bad)' },
          ]} /></div>
        </div>
        {grupos.map((g, gi) => {
          const items = mapa.filter((m) => m.grupo === g);
          const ok = items.filter((m) => m.cobertura === 'si').length;
          return (
            <Seccion key={g} Icon={IconShield} tono={ok === items.length ? 'ok' : 'ink'} titulo={g} nota={`${ok} de ${items.length} cubiertas`} id={`g-${gi}`} style={delay(5 + gi)}>
              <ul className="m-0 grid list-none gap-2.5 p-0">
                {items.map((m) => {
                  const tono = m.cobertura === 'si' ? 'ok' : m.cobertura === 'parcial' ? 'sun' : m.cobertura === 'no' ? 'bad' : 'ink';
                  const Ic = m.cobertura === 'si' ? IconCheck : m.cobertura === 'parcial' ? IconClock : m.cobertura === 'no' ? IconAlert : IconShield;
                  const bg = { ok: 'bg-ok-soft text-ok', sun: 'bg-sun-soft text-warn', bad: 'bg-bad-soft text-bad', ink: 'bg-surface-2 text-muted' }[tono];
                  return (
                    <li key={m.id} className={`grid gap-1 p-3 pl-5 sm:grid-cols-[auto_1fr_auto] sm:items-start sm:gap-4 ${filaCls(tono === 'sun' ? 'warn' : tono)}`}>
                      <span aria-hidden className={`hidden size-9 place-items-center rounded-lg sm:grid ${bg}`}><Ic width={20} height={20} /></span>
                      <div className="min-w-0">
                        <p className="font-semibold leading-snug">{m.titulo}</p>
                        <p className="text-sm text-muted">{m.nota}</p>
                        <p className="mt-0.5 text-xs text-muted">{m.base}{m.enlace && m.cobertura !== 'na' ? <> · <Link to={m.enlace} className="font-semibold text-brand underline underline-offset-2">Abrir</Link></> : null}</p>
                      </div>
                      <span className={`inline-flex w-fit items-center rounded-pill px-3 py-1 text-sm font-semibold ${COBERTURA[m.cobertura].cls}`}>{COBERTURA[m.cobertura].label}</span>
                    </li>
                  );
                })}
              </ul>
            </Seccion>
          );
        })}
        <p className="text-sm text-muted">Lectura orientativa, no una auditoría legal. «Falta» significa que la plataforma aún no lo genera o no tiene el dato; no es una conclusión sobre tu empresa.</p>
        <div className="no-print"><Link to="/cumplimiento/expediente"><Button icon={<IconFile />}>Armar el expediente de inspección</Button></Link></div>
      </section>
    </div>
  );
}
