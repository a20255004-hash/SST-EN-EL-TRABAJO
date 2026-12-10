import { Link } from 'react-router-dom';
import { ArcGauge } from '@/components/ui/ArcGauge';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Estado } from '@/components/ui/Estado';
import { IconCheck, IconPlus, IconWhatsapp } from '@/components/ui/icons';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { activos, completitud, mensajeAviso, nombreCompleto, vencimientos, yaAvisado } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { describeDays, formatDate } from '@/lib/format';
import { enlaceWhatsApp } from '@/lib/validators';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Inicio() {
  const { estado, registrarAviso } = useDatos();
  const toast = useToast();
  const { empresa } = estado;
  const equipo = activos(estado);
  const proximos = vencimientos(estado).filter((v) => v.umbral !== null);

  // Orden de legajos: promedio del avance del legajo mínimo. El índice completo de orden llega con el panel de cumplimiento.
  const avances = equipo.map((t) => completitud(estado, t.id));
  const orden = avances.length ? Math.round(avances.reduce((a, c) => a + c.pct, 0) / avances.length) : 0;
  const completos = avances.filter((c) => c.pct === 100).length;
  const faltantes = avances.reduce((a, c) => a + (c.total - c.hechos), 0);

  const pasos = [
    { id: 'empresa', titulo: 'Cuéntanos de tu empresa', hecho: !!empresa && estado.modo === 'propio' },
    { id: 'equipo', titulo: 'Agrega a tu equipo', hecho: estado.modo === 'propio' && equipo.length > 0 },
    { id: 'legajo', titulo: 'Carga sus documentos', hecho: estado.modo === 'propio' && estado.documentos.length > 0 },
    { id: 'avisos', titulo: 'Avisa un vencimiento', hecho: estado.avisos.length > 0 && estado.modo === 'propio' },
  ];
  const hechos = pasos.filter((p) => p.hecho).length;
  const cap = { hechas: Math.min(4, estado.capacitaciones.filter((c) => c.fecha.startsWith(String(new Date().getFullYear()))).length), minimo: 4 };
  const pct = Math.round((cap.hechas / cap.minimo) * 100);

  return (
    <div className="grid gap-5">
      <div className="enter grid gap-1" style={delay(0)}>
        {estado.modo === 'demo' ? (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold uppercase tracking-widest text-brand">
            Datos de demostración
            <Link to="/bienvenida" className="hit inline-flex items-center rounded-pill bg-brand px-4 text-sm normal-case tracking-normal text-on-brand shadow-md hover:bg-brand-strong">Usar mi empresa</Link>
          </p>
        ) : <p className="text-sm font-semibold uppercase tracking-widest text-brand">Tu panel</p>}
        <h1 className="text-s4">Hola, {empresa?.nombre ?? 'bienvenido'}</h1>
        <p className="max-w-prose text-muted">
          {equipo.length} {equipo.length === 1 ? 'trabajador activo' : 'trabajadores activos'}{empresa ? ` · ${empresa.rubro}` : ''}.
          {estado.modo === 'demo' ? ' Así se verá tu panel cuando cargues tu información.' : ''}
        </p>
      </div>

      {equipo.length === 0 ? (
        <EmptyState title="Empecemos por tu equipo" action={<Link to="/personas" className="hit inline-flex items-center gap-2 rounded-pill bg-brand px-5 font-semibold text-on-brand shadow-md hover:bg-brand-strong"><IconPlus />Agregar trabajadores</Link>}>
          Cuando agregues a tu gente y sus documentos, aquí verás qué vence pronto y qué falta ordenar.
        </EmptyState>
      ) : (
        <div className="grid gap-5 lg:grid-cols-6">
          <Card tone="hero" className="enter rounded-tr-[6rem] lg:col-span-3 lg:row-span-2" style={delay(1)} aria-labelledby="h-indice">
            <h2 id="h-indice" className="text-s2">Orden de tus legajos</h2>
            <div className="my-4 grid place-items-center"><ArcGauge value={orden} label="Legajos al día" /></div>
            <p className="max-w-prose font-medium">
              {completos} de {equipo.length} trabajadores tienen su legajo mínimo completo.
              {faltantes > 0 ? ` Faltan ${faltantes} ${faltantes === 1 ? 'documento obligatorio' : 'documentos obligatorios'}.` : ' ¡Todo cargado!'}
            </p>
            <p className="mt-2 text-sm opacity-90">Es una guía de orden interno, no una certificación de cumplimiento. El índice completo llega con el panel de cumplimiento.</p>
            <Link to="/personas" className="hit mt-4 inline-flex items-center rounded-pill bg-[#ffffff] px-5 font-semibold text-[#064F57] shadow-md hover:shadow-lg">Ver legajos</Link>
          </Card>

          <Card className="enter lg:col-span-3" style={delay(2)} aria-labelledby="h-venc">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 id="h-venc" className="text-s2">Lo que vence pronto</h2>
              <Link to="/vencimientos" className="hit inline-flex items-center rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ver todo</Link>
            </div>
            {proximos.length === 0 ? (
              <p className="flex items-center gap-2 rounded-lg bg-ok-soft p-4 font-medium text-ok"><IconCheck />Nada vence en los próximos 30 días.</p>
            ) : (
              <ul className="m-0 grid list-none gap-3 p-0">
                {proximos.slice(0, 3).map((v) => (
                  <li key={v.doc.id} className="grid gap-2 rounded-lg bg-surface-2 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold">{v.tipo.nombre}</p>
                      <Estado estado={v.estado} />
                    </div>
                    <p className="flex items-center gap-2 text-sm text-muted">
                      <Avatar t={v.trabajador} size={24} />
                      <span><Link to={`/personas/${v.trabajador.id}`} className="font-semibold text-brand hover:underline">{nombreCompleto(v.trabajador)}</Link> · {describeDays(v.dias)} ({formatDate(v.doc.vence!)})</span>
                    </p>
                    {!yaAvisado(estado, v) && v.umbral !== null && (
                      <Button variant="secondary" icon={<IconWhatsapp />} className="justify-self-start text-sm"
                        onClick={() => { window.open(enlaceWhatsApp(v.trabajador.celular, mensajeAviso(v, empresa?.nombre ?? 'tu empresa')), '_blank', 'noopener'); registrarAviso(v.doc.id, v.umbral!); toast('Aviso preparado. Envíalo desde WhatsApp.'); }}>
                        Avisar por WhatsApp
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card tone="soft" className="enter lg:col-span-2" style={delay(3)} aria-labelledby="h-cap">
            <h2 id="h-cap" className="text-s2">Capacitaciones del año</h2>
            <p className="tnum mt-2 font-display text-s4 font-extrabold">{cap.hechas}<span className="text-s2 font-medium text-muted"> de {cap.minimo}</span></p>
            <div role="progressbar" aria-valuemin={0} aria-valuemax={cap.minimo} aria-valuenow={cap.hechas} aria-label="Capacitaciones realizadas" className="mt-3 h-3 overflow-hidden rounded-pill bg-surface">
              <div className="h-full rounded-pill bg-brand transition-[width] duration-[var(--ss-dur-count)] ease-out" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 text-sm text-muted">La ley pide un mínimo de 4 al año. <Link to="/sst/capacitaciones" className="font-semibold text-brand underline underline-offset-2">Ver y registrar</Link></p>
          </Card>

          <Card className="enter lg:col-span-1" style={delay(4)} aria-labelledby="h-pasos">
            <h2 id="h-pasos" className="text-s1">Primeros pasos</h2>
            <p className="mt-1 text-sm text-muted">{hechos} de {pasos.length}</p>
            <ol className="m-0 mt-3 grid list-none gap-2 p-0">
              {pasos.map((p) => (
                <li key={p.id} className="flex items-start gap-2 text-sm">
                  <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-pill ${p.hecho ? 'bg-ok-soft text-ok' : 'border-2 border-line-strong'}`}>{p.hecho && <IconCheck width={14} height={14} />}</span>
                  <span className={p.hecho ? 'text-muted line-through' : 'font-semibold'}>{p.titulo}<span className="sr-only">{p.hecho ? ' (listo)' : ' (pendiente)'}</span></span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      )}
    </div>
  );
}
