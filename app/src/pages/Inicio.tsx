import { Link } from 'react-router-dom';
import { ArcGauge } from '@/components/ui/ArcGauge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Estado } from '@/components/ui/Estado';
import { IconCheck, IconWhatsapp } from '@/components/ui/icons';
import { capacitacionesDemo, empresaDemo, indiceOrdenDemo, pasosOnboarding, vencimientosDemo } from '@/data/demo';
import { daysUntil, describeDays, formatDate, semaforo } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Inicio() {
  const hechos = pasosOnboarding.filter((p) => p.hecho).length;
  const pct = Math.round((capacitacionesDemo.hechas / capacitacionesDemo.minimo) * 100);
  return (
    <div className="grid gap-5">
      <div className="enter grid gap-1" style={delay(0)}>
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">Datos de demostración</p>
        <h1 className="text-s4">Hola, {empresaDemo.nombre}</h1>
        <p className="max-w-prose text-muted">{empresaDemo.trabajadores} trabajadores · {empresaDemo.rubro}. Así se verá tu panel cuando conectes tu información.</p>
      </div>

      {/* Bento asimétrico */}
      <div className="grid gap-5 lg:grid-cols-6">
        <Card tone="hero" className="enter rounded-tr-[6rem] lg:col-span-3 lg:row-span-2" style={delay(1)} aria-labelledby="h-indice">
          <h2 id="h-indice" className="text-s2">Tu índice de orden</h2>
          <div className="my-4 grid place-items-center"><ArcGauge value={indiceOrdenDemo.valor} /></div>
          <p className="max-w-prose font-medium">{indiceOrdenDemo.faltan}</p>
          <p className="mt-2 text-sm opacity-90">Meta {indiceOrdenDemo.meta}. Es una guía de orden interno, no una certificación de cumplimiento.</p>
        </Card>

        <Card className="enter lg:col-span-3" style={delay(2)} aria-labelledby="h-venc">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="h-venc" className="text-s2">Lo que vence pronto</h2>
            <Link to="/vencimientos" className="hit inline-flex items-center rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ver todo</Link>
          </div>
          <ul className="m-0 grid list-none gap-3 p-0">
            {vencimientosDemo.slice(0, 3).map((v) => {
              const d = daysUntil(v.vence);
              return (
                <li key={v.id} className="grid gap-2 rounded-lg bg-surface-2 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold">{v.documento}</p>
                    <Estado estado={semaforo(d)} />
                  </div>
                  <p className="text-sm text-muted">{v.persona} · {describeDays(d)} ({formatDate(v.vence)})</p>
                  {d <= 30 && (
                    <Button variant="secondary" icon={<IconWhatsapp />} className="justify-self-start text-sm"
                      onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(`Hola, te recordamos que "${v.documento}" ${describeDays(d).toLowerCase()} (${formatDate(v.vence)}). ¿Coordinamos para renovarlo?`)}`, '_blank', 'noopener')}>
                      Avisar por WhatsApp
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>
        </Card>

        <Card tone="soft" className="enter lg:col-span-2" style={delay(3)} aria-labelledby="h-cap">
          <h2 id="h-cap" className="text-s2">Capacitaciones del año</h2>
          <p className="tnum mt-2 font-display text-s4 font-bold">{capacitacionesDemo.hechas}<span className="text-s2 font-medium text-muted"> de {capacitacionesDemo.minimo}</span></p>
          <div role="progressbar" aria-valuemin={0} aria-valuemax={capacitacionesDemo.minimo} aria-valuenow={capacitacionesDemo.hechas} aria-label="Capacitaciones realizadas" className="mt-3 h-3 overflow-hidden rounded-pill bg-surface">
            <div className="h-full rounded-pill bg-brand transition-[width] duration-[var(--ss-dur-count)] ease-out" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-3 text-sm text-muted">La ley pide un mínimo de 4 al año.</p>
        </Card>

        <Card className="enter lg:col-span-1" style={delay(4)} aria-labelledby="h-pasos">
          <h2 id="h-pasos" className="text-s1">Primeros pasos</h2>
          <p className="mt-1 text-sm text-muted">{hechos} de {pasosOnboarding.length}</p>
          <ol className="m-0 mt-3 grid list-none gap-2 p-0">
            {pasosOnboarding.map((p) => (
              <li key={p.id} className="flex items-start gap-2 text-sm">
                <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-pill ${p.hecho ? 'bg-ok-soft text-ok' : 'border-2 border-line-strong'}`}>{p.hecho && <IconCheck width={14} height={14} />}</span>
                <span className={p.hecho ? 'text-muted line-through' : 'font-semibold'}>{p.titulo}<span className="sr-only">{p.hecho ? ' (listo)' : ' (pendiente)'}</span></span>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
