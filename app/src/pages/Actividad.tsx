import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { PageHero } from '@/components/ui/PageHero';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { IconCalendar, IconChart, IconFile, IconInfo, IconPulse } from '@/components/ui/icons';
import { Barras } from '@/components/charts/Barras';
import { Apilada, Kpi, Seccion } from '@/components/ui/Panel';
import { useDatos } from '@/data/store';
import { CATEGORIAS_ACTIVIDAD, filtrarMovimientos, movimientos, porDia, type CategoriaActividad } from '@/lib/actividad';
import { aCsv } from '@/lib/csv';
import { descargarTexto } from '@/lib/descarga';
import { addDays, formatDate, todayISO } from '@/lib/format';

const TONO: Record<CategoriaActividad, string> = {
  personas: 'bg-brand-soft text-brand', avisos: 'bg-ok-soft text-ok', sst: 'bg-sun-soft text-warn',
  comite: 'bg-info-soft text-info', rrhh: 'bg-accent-soft text-accent', sistema: 'bg-surface-2 text-muted',
};

const etiquetaDia = (dia: string, hoy: string) => (dia === hoy ? 'Hoy' : dia === addDays(hoy, -1) ? 'Ayer' : formatDate(dia));

/** Bitácora de actividad: quién hizo qué y cuándo. Hoy vive en este navegador; con la base de datos será inmutable. */
export default function Actividad() {
  const { estado } = useDatos();
  const hoy = todayISO();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<CategoriaActividad | 'todas'>('todas');
  const todos = useMemo(() => movimientos(estado), [estado]);
  const lista = useMemo(() => filtrarMovimientos(todos, q, cat), [todos, q, cat]);
  const grupos = useMemo(() => porDia(lista), [lista]);
  const cuenta = (c: CategoriaActividad) => todos.filter((m) => m.categoria === c).length;
  const semana = Array.from({ length: 7 }, (_, i) => { const d = addDays(hoy, i - 6); return { etiqueta: i === 6 ? 'Hoy' : formatDate(d).slice(0, 5), valor: todos.filter((m) => m.dia === d).length, tono: (i === 6 ? 'brand' : 'sun') as 'brand' | 'sun', actual: i === 6 }; });
  const presentes = (Object.keys(CATEGORIAS_ACTIVIDAD) as CategoriaActividad[]).filter((c) => cuenta(c) > 0);

  function exportar() {
    descargarTexto(`buenpie-actividad-${hoy}.csv`, aCsv(['Fecha', 'Hora', 'Tipo', 'Acción', 'Detalle'], lista.map((m) => [formatDate(m.dia), m.hora, CATEGORIAS_ACTIVIDAD[m.categoria], m.accion, m.detalle])), 'text/csv');
  }

  return (
    <div className="grid gap-5">
      <PageHero tema="actividad" eyebrow="Bitácora" title="Actividad de tu empresa"
        action={todos.length > 0 ? <Button icon={<IconFile />} onClick={exportar}>Descargar como CSV</Button> : undefined}>
        Cada cambio importante queda registrado con su fecha y hora: altas y bajas de personas, documentos, avisos, actas y más. Sirve para saber qué pasó y cuándo.
      </PageHero>

      {todos.length === 0 ? (
        <EmptyState tema="actividad" title="Aún no hay actividad">Cuando agregues personas, documentos o registros de seguridad, aparecerán aquí.</EmptyState>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
            <div className="grid grid-cols-2 content-start gap-4">
              <Kpi Icon={IconPulse} tono="ink" valor={todos.length} etiqueta="Movimientos guardados" nota="Últimos registrados" destacado style={{ '--i': 1 } as React.CSSProperties} />
              <Kpi Icon={IconCalendar} tono="sun" valor={todos.filter((m) => m.dia === hoy).length} etiqueta="Hoy" nota={`${presentes.length} ${presentes.length === 1 ? 'tipo' : 'tipos'} de movimiento`} style={{ '--i': 2 } as React.CSSProperties} />
            </div>
            <Seccion Icon={IconChart} tono="accent" titulo="Últimos 7 días" nota="Cuántas acciones se registraron cada día" id="h-semana" style={{ '--i': 2 } as React.CSSProperties}>
              <div className="grid gap-4">
                <div className="mx-auto w-full max-w-md"><Barras titulo="Acciones por día" unidad="acciones" alto={84} datos={semana} /></div>
                <Apilada titulo="Movimientos por tipo" partes={presentes.map((c, j) => ({ id: c, etiqueta: CATEGORIAS_ACTIVIDAD[c], valor: cuenta(c), color: ['var(--ss-brand)', 'var(--ss-ok)', 'var(--ss-sun)', 'var(--ss-line-strong)', 'var(--ss-accent)', 'var(--ss-bad)'][j % 6] }))} />
              </div>
            </Seccion>
          </div>

          <div className="enter cristal grid gap-4 rounded-xl p-4 sm:p-5" style={{ '--i': 1 } as React.CSSProperties}>
            <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_1fr] md:items-end">
              <Input label="Buscar en la actividad" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: EPP, nombre, acta…" autoComplete="off" />
              <Segmented<CategoriaActividad | 'todas'> label="Tipo de movimiento" value={cat} onChange={setCat}
                options={[{ id: 'todas', label: 'Todo', count: todos.length }, ...presentes.map((c) => ({ id: c, label: CATEGORIAS_ACTIVIDAD[c], count: cuenta(c) }))]} />
            </div>
          </div>

          {grupos.length === 0 ? (
            <EmptyState tema="actividad" title="Nada coincide con tu búsqueda">Prueba con otra palabra o elige «Todo».</EmptyState>
          ) : (
            <div className="grid gap-6" aria-live="polite">
              {grupos.map((g, gi) => (
                <section key={g.dia} aria-labelledby={`d-${g.dia}`} className="enter grid gap-3" style={{ '--i': Math.min(gi + 2, 8) } as React.CSSProperties}>
                  <h2 id={`d-${g.dia}`} className="flex items-center gap-3 text-s1"><span>{etiquetaDia(g.dia, hoy)}</span><span className="tnum rounded-pill bg-surface-2 px-2.5 py-0.5 text-sm font-semibold text-muted">{g.items.length}</span></h2>
                  <ol className="relative m-0 grid list-none gap-0 border-l-2 border-line p-0 pl-5">
                    {g.items.map((m) => (
                      <li key={m.id} className="relative grid gap-1 pb-4 last:pb-0 sm:grid-cols-[4.5rem_1fr] sm:gap-4">
                        <span aria-hidden className="absolute -left-[1.72rem] top-1.5 size-3 rounded-full border-2 border-brand bg-surface" />
                        <time dateTime={m.cuando} className="tnum text-sm font-semibold text-muted sm:pt-0.5">{m.hora}</time>
                        <div className="cristal rounded-xl px-4 py-3">
                          <div className="flex flex-wrap items-center gap-2"><p className="font-bold">{m.accion}</p><span className={`rounded-pill px-2.5 py-0.5 text-xs font-semibold ${TONO[m.categoria]}`}>{CATEGORIAS_ACTIVIDAD[m.categoria]}</span></div>
                          {m.detalle && m.detalle !== m.accion && <p className="mt-0.5 text-sm text-muted">{m.detalle}</p>}
                        </div>
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </div>
          )}
        </>
      )}

      <p role="note" className="flex items-start gap-2 rounded-lg bg-brand-soft px-4 py-3 text-sm font-medium text-brand">
        <IconInfo className="mt-0.5 shrink-0" width={18} height={18} />
        Por ahora se guardan las últimas 200 acciones en este navegador. Cuando exista la base de datos, la bitácora será inmutable: nadie podrá editarla ni borrarla.
      </p>
    </div>
  );
}
