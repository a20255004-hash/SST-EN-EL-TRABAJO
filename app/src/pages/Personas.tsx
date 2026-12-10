import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { TrabajadorDialog } from '@/components/personas/TrabajadorDialog';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PageHero } from '@/components/ui/PageHero';
import { Estado } from '@/components/ui/Estado';
import { IconPlus, IconSearch } from '@/components/ui/icons';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { activos, completitud, nombreCompleto, peorEstado } from '@/data/selectores';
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

      {filas.length > 0 && (
        <div className="enter grid gap-3" style={delay(1)}>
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
              <Link to={`/personas/${t.id}`} className="group grid h-full min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-3 rounded-xl border border-line bg-surface p-5 shadow-md transition-[transform,box-shadow] duration-[var(--ss-dur-base)] hover:-translate-y-0.5 hover:shadow-lg">
                <div className="flex items-center gap-3">
                  <Avatar t={t} />
                  <div className="min-w-0">
                    <p className="truncate font-display font-extrabold tracking-tight">{nombreCompleto(t)}</p>
                    <p className="truncate text-sm text-muted">{t.cargo} · {t.area}</p>
                  </div>
                </div>
                <div>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-semibold">Legajo mínimo</span>
                    <span className="tnum text-muted">{c.hechos} de {c.total}</span>
                  </div>
                  <div role="progressbar" aria-label={`Legajo de ${nombreCompleto(t)}`} aria-valuemin={0} aria-valuemax={c.total} aria-valuenow={c.hechos} className="h-2.5 overflow-hidden rounded-pill bg-surface-2">
                    <div className={`h-full rounded-pill transition-[width] duration-[var(--ss-dur-count)] ease-out ${c.pct === 100 ? 'bg-ok' : 'bg-brand'}`} style={{ width: `${c.pct}%` }} />
                  </div>
                </div>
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
