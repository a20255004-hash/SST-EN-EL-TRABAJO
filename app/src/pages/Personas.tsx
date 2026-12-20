import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrabajadorDialog } from '@/components/personas/TrabajadorDialog';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Estado } from '@/components/ui/Estado';
import { IconAlert, IconCheck, IconFile, IconPlus, IconSearch, IconUsers } from '@/components/ui/icons';
import { Anillo } from '@/components/charts/Anillo';
import { Apilada, Kpi, Progreso, Seccion, filaCls } from '@/components/ui/Panel';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { activos, completitud, resumen, nombreCompleto, peorEstado } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { formatDate } from '@/lib/format';

type Filtro = 'todos' | 'incompleto' | 'vencidos';
const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Personas() {
  const { estado, agregarTrabajador } = useDatos();
  const toast = useToast();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [abierto, setAbierto] = useState(false);

  const filas = useMemo(() => activos(estado).map((t) => ({ t, c: completitud(estado, t.id), peor: peorEstado(estado, t.id) })), [estado]);
  const visibles = filas.filter(({ t, c, peor }) => {
    const txt = `${nombreCompleto(t)} ${t.dni} ${t.cargo} ${t.area}`.toLowerCase();
    if (q.trim() && !txt.includes(q.trim().toLowerCase())) return false;
    return filtro === 'todos' || (filtro === 'incompleto' ? c.pct < 100 : peor === 'vencido');
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
      <PageHero tema="personas" eyebrow="Legajo digital" title="Personas" action={<Button icon={<IconPlus />} onClick={() => setAbierto(true)}>Agregar trabajador</Button>}>
        {filas.length === 0 ? 'Aún no agregaste a nadie.' : `${filas.length} ${filas.length === 1 ? 'trabajador activo' : 'trabajadores activos'}.`} Cada persona tiene su legajo con documentos, semáforo de vencimientos y lo que aún falta cargar.
      </PageHero>


      {filas.length > 0 && <Resumen filas={filas} r={resumen(estado)} />}

      {filas.length > 0 && (
        <div className="enter grid gap-3" style={delay(3)}>
          <div className="relative max-w-md">
            <label htmlFor="buscar" className="sr-only">Buscar trabajador por nombre, DNI o cargo</label>
            <IconSearch aria-hidden className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input id="buscar" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nombre, DNI o cargo"
              className="hit w-full rounded-pill border-2 border-line-strong bg-surface py-2.5 pl-12 pr-4 text-ink placeholder:text-muted hover:border-brand" />
          </div>
          <Segmented label="Filtrar trabajadores" value={filtro} onChange={setFiltro} options={[
            { id: 'todos', label: 'Todos', count: filas.length },
            { id: 'incompleto', label: 'Legajo incompleto', count: filas.filter((f) => f.c.pct < 100).length },
            { id: 'vencidos', label: 'Con vencidos', count: filas.filter((f) => f.peor === 'vencido').length },
          ]} />
        </div>
      )}

      {filas.length === 0 ? (
        <EmptyState title="Todavía no hay trabajadores" action={<Button icon={<IconPlus />} onClick={() => setAbierto(true)}>Agregar al primero</Button>}>
          Empieza con una persona: su nombre, DNI y cargo. Luego le cargas los documentos del legajo.
        </EmptyState>
      ) : visibles.length === 0 ? (
        <EmptyState title="No encontramos coincidencias">Prueba con otro nombre o quita el filtro.</EmptyState>
      ) : (
        <ul className="m-0 grid list-none grid-cols-[minmax(0,1fr)] gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3" aria-label="Trabajadores">
          {visibles.map(({ t, c, peor }, i) => (
            <li key={t.id} className="enter min-w-0" style={delay(Math.min(i + 2, 10))}>
              <Link to={`/personas/${t.id}`} className={`modulo group grid h-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 p-5 pl-6 ${filaCls(peor === 'vencido' ? 'bad' : peor === 'por-vencer' ? 'warn' : 'ok')}`}>
                <div className="flex items-center gap-3">
                  <Avatar t={t} size={48} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-extrabold tracking-tight">{nombreCompleto(t)}</p>
                    <p className="truncate text-sm text-muted">{t.cargo} · {t.area}</p>
                  </div>
                  <span className={c.pct === 100 ? 'text-ok' : 'text-ink'}><Anillo valor={c.hechos} max={c.total} tam={56} etiqueta={`Legajo de ${nombreCompleto(t)}`} centro={`${c.pct}`} color={c.pct === 100 ? 'var(--ss-ok)' : 'var(--ss-sun)'} /></span>
                </div>
                <div className="flex items-center justify-between gap-2 text-sm"><span className="font-semibold">Legajo mínimo</span><span className="tnum text-muted">{c.hechos} de {c.total}</span></div>
                <Progreso valor={c.hechos} max={c.total} etiqueta={`Legajo mínimo de ${nombreCompleto(t)}`} color={c.pct === 100 ? 'var(--ss-ok)' : 'var(--ss-sun)'} />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Estado estado={peor} />
                  <span className="text-sm text-muted">DNI {t.dni} · ingresó {formatDate(t.ingreso)}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <TrabajadorDialog open={abierto} onClose={() => setAbierto(false)} dnis={estado.trabajadores.filter((t) => !t.eliminadoEn).map((t) => t.dni)}
        onSave={(t) => { const id = agregarTrabajador(t); toast(`${t.nombres} se agregó al equipo. Ahora carga su legajo.`); nav(`/personas/${id}`); }} />
    </div>
  );
}

type FilaP = { t: ReturnType<typeof activos>[number]; c: ReturnType<typeof completitud>; peor: ReturnType<typeof peorEstado> };

/** Panorama del equipo: cifras y gráficos antes de la lista. */
function Resumen({ filas, r }: { filas: FilaP[]; r: ReturnType<typeof resumen> }) {
  const completos = filas.filter((f) => f.c.pct === 100).length;
  const porArea = [...filas.reduce((m, f) => m.set(f.t.area, (m.get(f.t.area) ?? 0) + 1), new Map<string, number>())].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const conVenc = filas.filter((f) => f.peor === 'vencido').length;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <div className="grid grid-cols-2 gap-4">
        <Kpi Icon={IconUsers} tono="ink" valor={filas.length} etiqueta="Trabajadores activos" nota={`${porArea.length} ${porArea.length === 1 ? 'área' : 'áreas'}`} style={delay(1)} destacado />
        <Kpi Icon={IconCheck} tono="ok" valor={`${completos}/${filas.length}`} etiqueta="Legajos completos" style={delay(2)}><Progreso valor={completos} max={filas.length} etiqueta="Legajos completos" color="var(--ss-ok)" /></Kpi>
        <Kpi Icon={IconAlert} tono="bad" valor={conVenc} etiqueta="Con documentos vencidos" nota={conVenc ? 'Renueva primero a ellos' : 'Nadie con vencidos'} style={delay(2)} />
        <Kpi Icon={IconFile} tono="sun" valor={r.total} etiqueta="Documentos con vencimiento" nota={`${r.porVencer} por vencer`} style={delay(3)} />
      </div>
      <Seccion Icon={IconUsers} tono="accent" titulo="Tu equipo de un vistazo" nota="Personas por área y estado de sus documentos" id="h-equipo" style={delay(3)}>
        <div className="grid gap-5">
          <ul className="m-0 grid list-none gap-2.5 p-0" aria-label="Trabajadores por área">
            {porArea.map(([a, n], i) => (
              <li key={a} className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3 text-sm">
                <span className="truncate font-semibold">{a}</span>
                <Progreso valor={n} max={porArea[0][1]} etiqueta={`${a}: ${n} trabajadores`} color={i === 0 ? 'var(--ss-brand)' : 'var(--ss-sun)'} alto={12} />
                <span className="tnum w-6 text-right font-display font-extrabold">{n}</span>
              </li>
            ))}
          </ul>
          <Apilada titulo="Estado de los documentos del equipo" partes={[
            { id: 'ok', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' },
            { id: 'pv', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' },
            { id: 'v', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' },
          ]} />
        </div>
      </Seccion>
    </div>
  );
}
