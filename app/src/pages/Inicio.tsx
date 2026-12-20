import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Spot, type TemaArte } from '@/components/art/Spot';
import { Anillo } from '@/components/charts/Anillo';
import { Barras } from '@/components/charts/Barras';
import { filaCls } from '@/components/ui/Panel';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Estado } from '@/components/ui/Estado';
import { IconArrowRight, IconCheck, IconPlus, IconWhatsapp } from '@/components/ui/icons';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { MESES, REGIMENES } from '@/data/catalogo';
import { estadoComite } from '@/data/comite';
import { calcularIndice } from '@/data/indice';
import { activos, mensajeAviso, nombreCompleto, resumen, vencimientos, yaAvisado } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { addDays, daysUntil, describeDays, formatDate, todayISO } from '@/lib/format';
import { obligacionesDe } from '@/lib/rrhh';
import { enlaceWhatsApp } from '@/lib/validators';
import { CATEGORIAS_ACTIVIDAD, movimientos } from '@/lib/actividad';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const ATAJOS: { to: string; titulo: string; tema: TemaArte }[] = [
  { to: '/personas', titulo: 'Personas y legajos', tema: 'personas' },
  { to: '/vencimientos', titulo: 'Vencimientos', tema: 'vencimientos' },
  { to: '/sst', titulo: 'Seguridad y salud', tema: 'sst' },
  { to: '/sst/comite', titulo: 'Comité y actas', tema: 'comite' },
  { to: '/rrhh', titulo: 'CTS y gratificaciones', tema: 'rrhh' },
  { to: '/cumplimiento/expediente', titulo: 'Expediente de inspección', tema: 'expediente' },
  { to: '/plantillas', titulo: 'Plantillas', tema: 'plantillas' },
  { to: '/actividad', titulo: 'Actividad', tema: 'actividad' },
];

export default function Inicio() {
  const { estado, registrarAviso } = useDatos();
  const toast = useToast();
  const { empresa } = estado;
  const hoy = todayISO();
  const equipo = activos(estado);
  const idx = useMemo(() => calcularIndice(estado, hoy), [estado, hoy]);
  const r = resumen(estado, hoy);
  const proximos = vencimientos(estado, hoy).filter((v) => v.umbral !== null);
  const comite = estadoComite(estado, hoy);
  const anio = Number(hoy.slice(0, 4));
  const caps = Math.min(4, estado.capacitaciones.filter((c) => c.fecha.startsWith(String(anio))).length);
  const regimen = REGIMENES.find((x) => x.id === empresa?.regimen)?.nombre ?? '';
  const reciente = useMemo(() => movimientos(estado).slice(0, 5), [estado]);
  const proximaRrhh = obligacionesDe(empresa?.regimen ?? 'general', anio).find((o) => o.aplica && !estado.rrhh.some((h) => h.clave === o.clave) && o.fecha >= hoy);

  const barras = useMemo(() => {
    const v = vencimientos(estado, hoy);
    const ya = v.filter((x) => x.dias < 0).length;
    const meses = Array.from({ length: 6 }, (_, i) => addDays(`${hoy.slice(0, 7)}-01`, i * 31).slice(0, 7));
    return [
      { etiqueta: 'Ya', valor: ya, tono: 'bad' as const },
      ...meses.map((m, i) => ({ etiqueta: MESES[Number(m.slice(5)) - 1].slice(0, 3), valor: v.filter((x) => x.dias >= 0 && x.doc.vence!.startsWith(m)).length, tono: (i === 0 ? 'warn' : 'brand') as 'warn' | 'brand', actual: i === 0 })),
    ];
  }, [estado, hoy]);

  const pasos = [
    { id: 'empresa', titulo: 'Cuéntanos de tu empresa', hecho: !!empresa },
    { id: 'equipo', titulo: 'Agrega a tu equipo', hecho: equipo.length > 0 },
    { id: 'legajo', titulo: 'Carga sus documentos', hecho: estado.documentos.length > 0 },
    { id: 'avisos', titulo: 'Avisa un vencimiento', hecho: estado.avisos.length > 0 },
  ];

  return (
    <div className="grid gap-5">
      {/* Cabecera con el índice de orden */}
      <section aria-labelledby="h-hola" className="bg-amanecer on-amanecer enter relative isolate grid gap-6 overflow-hidden rounded-xl p-6 shadow-lg sm:p-8 lg:grid-cols-[1.3fr_auto] lg:items-center" style={delay(0)}>
        <div className="relative z-10 grid gap-3">
          <p className="text-sm font-bold uppercase tracking-widest opacity-90">{estado.modo === 'demo' ? 'Empresa de ejemplo' : 'Tu panel'}</p>
          <h1 id="h-hola" className="text-s4">Hola, {empresa?.nombre}</h1>
          <p className="flex flex-wrap gap-2 text-sm font-semibold">
            {[empresa?.rubro, (equipo.length === 0 ? 'Sin equipo cargado' : `${equipo.length} ${equipo.length === 1 ? 'trabajador activo' : 'trabajadores activos'}`), regimen].filter(Boolean).map((t) => <span key={t} className="rounded-pill border border-[#ffffff40] bg-[#ffffff1f] px-3 py-1 backdrop-blur">{t}</span>)}
          </p>
          {idx.hayDatos
            ? <p className="max-w-prose"><strong>{idx.banda.nombre}.</strong> {idx.banda.mensaje}</p>
            : <p className="max-w-prose">Cuando cargues a tu equipo y sus documentos, aquí verás qué vence pronto y qué falta ordenar.</p>}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[r.vencidos, 'vencidos'], [r.porVencer, 'por vencer'], [`${caps}/4`, 'capacitaciones'], [idx.pendientes.length, 'pendientes']].map(([n, t]) => (
              <div key={t} className="rounded-lg border border-[#ffffff33] bg-[#ffffff1a] p-3 backdrop-blur"><p className="tnum font-display text-s3 font-extrabold leading-none">{n}</p><p className="mt-1 text-sm opacity-95">{t}</p></div>
            ))}
          </div>
          <Link to="/cumplimiento" className="hit mt-1 inline-flex w-fit items-center gap-2 rounded-pill bg-[#ffffff] px-6 font-bold text-[#1A1B18] shadow-md hover:shadow-lg">Ver mi índice de orden<IconArrowRight width={18} height={18} /></Link>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-[16rem]"><RadialScore value={idx.total} banda={idx.banda.nombre} sobreOscuro /></div>
      </section>
      <p className="-mt-3 px-1 text-xs text-muted">El índice de orden es una guía interna, no una certificación de cumplimiento.</p>

      {equipo.length === 0 ? (
        <div className="grid gap-5 lg:grid-cols-5">
          <div className="enter lg:col-span-3" style={delay(1)}>
            <EmptyState tema="personas" title="Empecemos por tu equipo" action={<Link to="/personas" className="hit inline-flex items-center gap-2 rounded-pill bg-brand px-5 font-semibold text-on-brand shadow-md hover:bg-brand-strong"><IconPlus />Agregar trabajadores</Link>}>
              Agrega a tu gente y sus documentos. Aquí verás qué vence pronto, qué falta ordenar y cuánto avanzas.
            </EmptyState>
          </div>
          <Card className="enter lg:col-span-2" style={delay(2)} aria-labelledby="h-pasos">
            <h2 id="h-pasos" className="text-s2">Primeros pasos</h2>
            <ol className="m-0 mt-3 grid list-none gap-3 p-0">
              {pasos.map((p) => (
                <li key={p.id} className="flex items-start gap-3">
                  <span aria-hidden className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-pill ${p.hecho ? 'bg-ok-soft text-ok' : 'border-2 border-line-strong'}`}>{p.hecho && <IconCheck width={16} height={16} />}</span>
                  <span className={p.hecho ? 'text-muted line-through' : 'font-semibold'}>{p.titulo}<span className="sr-only">{p.hecho ? ' (listo)' : ' (pendiente)'}</span></span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-6">
          <Card className="enter lg:col-span-2" style={delay(1)} aria-labelledby="h-estado">
            <h2 id="h-estado" className="text-s2">Documentos</h2>
            <div className="mt-3"><Donut vertical titulo="Documentos con vencimiento por estado" centro={String(r.total)} etiquetaCentro="con fecha" partes={[
              { id: 'a', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' }, { id: 'b', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' }, { id: 'c', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' },
            ]} /></div>
          </Card>
          <Card className="enter lg:col-span-4" style={delay(2)} aria-labelledby="h-meses">
            <div className="flex items-start justify-between gap-3"><h2 id="h-meses" className="text-s2">Qué vence en los próximos meses</h2><Link to="/vencimientos" className="hit inline-flex shrink-0 items-center rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ver todo</Link></div>
            <div className="mt-3"><Barras titulo="Documentos que vencen por mes" unidad="documentos" datos={barras} alto={130} /></div>
          </Card>

          <Card className="enter lg:col-span-3" style={delay(3)} aria-labelledby="h-venc">
            <h2 id="h-venc" className="mb-3 text-s2">Lo que vence pronto</h2>
            {proximos.length === 0 ? (
              <p className="flex items-center gap-2 rounded-lg bg-ok-soft p-4 font-medium text-ok"><IconCheck />Nada vence en los próximos 30 días.</p>
            ) : (
              <ul className="m-0 grid list-none gap-3 p-0">
                {proximos.slice(0, 3).map((v) => (
                  <li key={v.doc.id} className={`grid gap-2 p-3.5 pl-5 ${filaCls(v.estado === 'vencido' ? 'bad' : 'warn')}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-semibold">{v.tipo.nombre}</p><Estado estado={v.estado} /></div>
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

          <Card className="enter lg:col-span-3" style={delay(4)} aria-labelledby="h-falta">
            <h2 id="h-falta" className="mb-3 text-s2">Qué conviene hacer primero</h2>
            {idx.pendientes.length === 0 ? (
              <p className="flex items-center gap-2 rounded-lg bg-ok-soft p-4 font-medium text-ok"><IconCheck />Todo lo que mide el índice está al día.</p>
            ) : (
              <ol className="m-0 grid list-none gap-2 p-0">
                {idx.pendientes.slice(0, 5).map((c, i) => (
                  <li key={c.id}>
                    <Link to={c.enlace} className={`modulo group flex items-center gap-3 p-3 pl-5 ${filaCls(i < 2 ? 'bad' : 'sun')}`}>
                      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-pill bg-brand font-display text-sm font-extrabold text-on-brand">{i + 1}</span>
                      <span className="flex-1 text-sm"><span className="font-semibold">{c.nombre}: </span>{c.falta}</span>
                      <IconArrowRight className="shrink-0 text-brand transition-transform group-hover:translate-x-1" width={18} height={18} />
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card tone="soft" className="enter lg:col-span-2" style={delay(5)} aria-labelledby="h-cap">
            <h2 id="h-cap" className="text-s1">Capacitaciones del año</h2>
            <div className="mt-3 flex items-center gap-4">
              <Anillo valor={caps} max={4} tam={76} etiqueta="Capacitaciones realizadas" centro={`${caps}/4`} />
              <p className="text-sm text-muted">La ley pide un mínimo de 4 al año. <Link to="/sst/capacitaciones" className="font-semibold text-brand underline underline-offset-2">Ver y registrar</Link></p>
            </div>
          </Card>
          <Card tone="soft" className="enter lg:col-span-2" style={delay(6)} aria-labelledby="h-com">
            <h2 id="h-com" className="text-s1">{comite.organo === 'comite' ? 'Comité de SST' : 'Supervisor de SST'}</h2>
            <p className="mt-2 text-sm">{comite.problemas[0] ?? (comite.organo === 'comite' ? (comite.reunionEsteMes ? 'Ya hubo reunión ordinaria este mes.' : 'Falta la reunión ordinaria de este mes.') : 'Supervisor registrado.')}</p>
            <Link to="/sst/comite" className="mt-3 inline-flex font-semibold text-brand underline underline-offset-2">Abrir</Link>
          </Card>
          <Card tone="soft" className="enter lg:col-span-2" style={delay(7)} aria-labelledby="h-rrhh">
            <h2 id="h-rrhh" className="text-s1">Próxima fecha de RR. HH.</h2>
            {proximaRrhh ? <><p className="mt-2 text-sm"><strong>{proximaRrhh.titulo}</strong> · {formatDate(proximaRrhh.fecha)} ({daysUntil(proximaRrhh.fecha, hoy) === 0 ? 'hoy' : `en ${daysUntil(proximaRrhh.fecha, hoy)} días`})</p><Link to="/rrhh" className="mt-3 inline-flex font-semibold text-brand underline underline-offset-2">Ver calendario</Link></>
              : <><p className="mt-2 text-sm">{empresa?.regimen === 'micro' ? 'Como microempresa REMYPE no te corresponden CTS ni gratificaciones.' : 'No hay fechas pendientes este año.'}</p><Link to="/rrhh" className="mt-3 inline-flex font-semibold text-brand underline underline-offset-2">Ver calendario</Link></>}
          </Card>

          <Card className="enter lg:col-span-6" style={delay(8)} aria-labelledby="h-act">
            <div className="flex items-start justify-between gap-3"><h2 id="h-act" className="text-s2">Actividad reciente</h2><Link to="/actividad" className="hit inline-flex shrink-0 items-center rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Ver todo</Link></div>
            {reciente.length === 0 ? <p className="mt-2 text-muted">Aún no hay movimientos.</p> : (
              <ul className="m-0 mt-3 grid list-none gap-2 p-0">
                {reciente.map((m) => (
                  <li key={m.id} className="relative flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-line bg-surface/60 px-3.5 py-2.5 text-sm"><span aria-hidden className="size-2.5 shrink-0 rounded-full bg-sun shadow-[0_0_0_3px_var(--ss-sun-soft)]" />
                    <time dateTime={m.cuando} className="tnum font-semibold text-muted">{m.dia === hoy ? 'Hoy' : formatDate(m.dia)} · {m.hora}</time>
                    <span className="font-semibold">{m.accion}</span>
                    <span className="text-muted">{CATEGORIAS_ACTIVIDAD[m.categoria]}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <section aria-labelledby="h-ir" className="lg:col-span-6">
            <h2 id="h-ir" className="mb-3 text-s2">Ir a</h2>
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3 lg:grid-cols-4">
              {ATAJOS.map((a, i) => (
                <li key={a.to} className="enter" style={delay(9 + i)}>
                  <Link to={a.to} className="modulo cristal group grid h-full justify-items-center gap-1 rounded-xl p-3 text-center">
                    <Spot tema={a.tema} className="w-full max-w-36 transition-transform duration-[var(--ss-dur-slow)] group-hover:scale-105" />
                    <span className="text-sm font-semibold">{a.titulo}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
