import { Link } from 'react-router-dom';
import { Anillo } from '@/components/charts/Anillo';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconArrowRight, IconCheck, IconFile } from '@/components/ui/icons';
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

      <Card className="enter" style={delay(3)} aria-labelledby="h-falta">
        <h2 id="h-falta" className="text-s2">Qué conviene hacer primero</h2>
        {idx.pendientes.length === 0 ? (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-ok-soft p-4 font-medium text-ok"><IconCheck />No hay pendientes en lo que mide el índice. Sigue revisándolo con tu especialista.</p>
        ) : (
          <ol className="m-0 mt-3 grid list-none gap-2 p-0">
            {idx.pendientes.slice(0, 6).map((c, i) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg bg-surface-2 p-3">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-brand font-display text-sm font-extrabold text-on-brand">{i + 1}</span>
                <span className="min-w-[14rem] flex-1"><span className="font-semibold">{c.nombre}: </span>{c.falta}</span>
                <Link to={c.enlace} className="hit inline-flex items-center gap-1.5 rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ir<IconArrowRight width={18} height={18} /></Link>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <section aria-labelledby="h-mapa" className="grid gap-4">
        <div className="enter flex flex-wrap items-end justify-between gap-4" style={delay(4)}>
          <div className="grid gap-1">
            <h2 id="h-mapa" className="text-s3">Mapa de obligaciones</h2>
            <p className="max-w-prose text-muted">Lo que la Ley 29783 y su Reglamento piden tener, y cuánto de eso ya está cubierto con lo que cargaste aquí. Somos claros con lo que la plataforma todavía no genera.</p>
          </div>
          <Donut titulo="Cobertura del mapa de obligaciones" centro={`${rm.si}/${rm.total}`} etiquetaCentro="cubiertas" partes={[
            { id: 'si', etiqueta: 'Cubiertas', valor: rm.si, color: 'var(--ss-ok)' }, { id: 'parcial', etiqueta: 'Parciales', valor: rm.parcial, color: 'var(--ss-sun)' }, { id: 'no', etiqueta: 'Faltan', valor: rm.no, color: 'var(--ss-bad)' },
          ]} />
        </div>
        {grupos.map((g, gi) => (
          <Card key={g} className="enter" style={delay(5 + gi)} aria-labelledby={`g-${gi}`}>
            <h3 id={`g-${gi}`} className="text-s1">{g}</h3>
            <ul className="m-0 mt-3 grid list-none gap-2 p-0">
              {mapa.filter((m) => m.grupo === g).map((m) => (
                <li key={m.id} className="grid gap-1 rounded-lg bg-surface-2/70 p-3 sm:grid-cols-[1fr_auto] sm:items-start sm:gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug">{m.titulo}</p>
                    <p className="text-sm text-muted">{m.nota}</p>
                    <p className="mt-0.5 text-xs text-muted">{m.base}{m.enlace && m.cobertura !== 'na' ? <> · <Link to={m.enlace} className="font-semibold text-brand underline underline-offset-2">Abrir</Link></> : null}</p>
                  </div>
                  <span className={`inline-flex w-fit items-center rounded-pill px-3 py-1 text-sm font-semibold ${COBERTURA[m.cobertura].cls}`}>{COBERTURA[m.cobertura].label}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
        <p className="text-sm text-muted">Lectura orientativa, no una auditoría legal. «Falta» significa que la plataforma aún no lo genera o no tiene el dato; no es una conclusión sobre tu empresa.</p>
        <div className="no-print"><Link to="/cumplimiento/expediente"><Button icon={<IconFile />}>Armar el expediente de inspección</Button></Link></div>
      </section>
    </div>
  );
}
