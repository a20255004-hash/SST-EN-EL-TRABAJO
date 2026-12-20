import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { IconAlert, IconCheck, IconClock, IconLock, IconPlus, IconPulse, IconTrash } from '@/components/ui/icons';
import { Donut } from '@/components/charts/Donut';
import { Kpi, Seccion, filaCls } from '@/components/ui/Panel';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import type { EventoSst, TipoEvento } from '@/data/modelo';
import { activos, nombreCompleto } from '@/data/selectores';
import { uid, useDatos } from '@/data/store';
import { daysUntil, formatDate, todayISO } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const TIPOS: Record<TipoEvento, string> = {
  accidente: 'Accidente de trabajo',
  'accidente-mortal': 'Accidente mortal',
  incidente: 'Incidente (casi accidente)',
  'incidente-peligroso': 'Incidente peligroso',
  inspeccion: 'Inspección',
};
type Filtro = 'todos' | 'accidentes' | 'incidentes' | 'inspecciones';
const GRUPO: Record<TipoEvento, Exclude<Filtro, 'todos'>> = {
  accidente: 'accidentes', 'accidente-mortal': 'accidentes', incidente: 'incidentes', 'incidente-peligroso': 'incidentes', inspeccion: 'inspecciones',
};

/** Qué hacer según el tipo. Solo el accidente mortal y el incidente peligroso los notifica el empleador al MTPE (24 h). */
const AVISOS: Partial<Record<TipoEvento, { tono: 'alerta' | 'info'; texto: string }>> = {
  'accidente-mortal': { tono: 'alerta', texto: 'Debes notificarlo al MTPE dentro de las 24 horas (por el SAT, en gob.pe). Además, convoca una sesión extraordinaria del Comité de SST, investiga lo ocurrido y conserva el registro 10 años.' },
  'incidente-peligroso': { tono: 'alerta', texto: 'Debes notificarlo al MTPE dentro de las 24 horas (por el SAT, en gob.pe). Investiga las causas y conserva el registro 10 años.' },
  accidente: { tono: 'info', texto: 'Los accidentes no mortales los notifica el centro médico que atiende al trabajador; tú colaboras con la información. Igual regístralo, investígalo y conserva el registro 10 años. Si fue mortal, elige «Accidente mortal».' },
  incidente: { tono: 'info', texto: 'Un casi accidente no se notifica al MTPE, pero sí se registra, se investiga y se corrige. Si pudo causar un daño grave a varias personas o a la instalación, regístralo como «Incidente peligroso».' },
};

function EventoDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (e: EventoSst) => void }) {
  const { estado } = useDatos();
  const personas = activos(estado);
  const base = { tipo: 'incidente' as TipoEvento, fecha: todayISO(), trabajadorId: '', descripcion: '', acciones: '', plazo: '' };
  const [v, setV] = useState(base);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setV({ ...base, fecha: todayISO() }); setErr({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!v.fecha) er.fecha = 'Indica la fecha.';
    if (v.descripcion.trim().length < 10) er.descripcion = 'Cuenta qué pasó con un poco más de detalle.';
    if (!v.acciones.trim()) er.acciones = 'Anota al menos una acción correctiva.';
    if (v.plazo && v.plazo < v.fecha) er.plazo = 'El plazo no puede ser anterior a la fecha del evento.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ id: uid(), tipo: v.tipo, fecha: v.fecha, trabajadorId: v.trabajadorId || undefined, descripcion: v.descripcion.trim(), acciones: v.acciones.trim(), plazo: v.plazo || undefined });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title="Registrar evento"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-evento">Guardar</Button></>}>
      <form id="form-evento" onSubmit={enviar} noValidate className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Tipo" value={v.tipo} onChange={(e) => setV({ ...v, tipo: e.target.value as TipoEvento })}>
            {Object.entries(TIPOS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </Select>
          <Input label="Fecha" type="date" value={v.fecha} onChange={(e) => setV({ ...v, fecha: e.target.value })} error={err.fecha} />
        </div>
        {AVISOS[v.tipo] && (
          <p role="note" className={`flex items-start gap-2 rounded-lg px-4 py-3 text-sm font-medium ${AVISOS[v.tipo]!.tono === 'alerta' ? 'bg-warn-soft text-warn' : 'bg-info-soft text-info'}`}>
            <IconAlert className="mt-0.5 shrink-0" width={18} height={18} />
            <span>{AVISOS[v.tipo]!.texto} Confirma el procedimiento con tu especialista SST.</span>
          </p>
        )}
        {v.tipo !== 'inspeccion' && (
          <Select label="Persona involucrada (opcional)" value={v.trabajadorId} onChange={(e) => setV({ ...v, trabajadorId: e.target.value })}>
            <option value="">Ninguna / no aplica</option>
            {personas.map((p) => <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>)}
          </Select>
        )}
        <Textarea label={v.tipo === 'inspeccion' ? 'Qué se encontró' : 'Qué pasó'} value={v.descripcion} onChange={(e) => setV({ ...v, descripcion: e.target.value })} error={err.descripcion} />
        <Textarea label="Acciones correctivas" value={v.acciones} onChange={(e) => setV({ ...v, acciones: e.target.value })} error={err.acciones} />
        <Input label="Plazo para cerrar (opcional)" type="date" value={v.plazo} onChange={(e) => setV({ ...v, plazo: e.target.value })} error={err.plazo} hint="Si lo pones, te avisamos cuando se acerque." />
      </form>
    </Dialog>
  );
}

export default function Eventos() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [nuevo, setNuevo] = useState(false);
  const [borrar, setBorrar] = useState<EventoSst | null>(null);
  const todos = [...estado.eventos].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const lista = filtro === 'todos' ? todos : todos.filter((e) => GRUPO[e.tipo] === filtro);
  const conteo = (g: Exclude<Filtro, 'todos'>) => estado.eventos.filter((e) => GRUPO[e.tipo] === g).length;
  const abiertos = estado.eventos.filter((e) => !e.cerradoEn).length;
  const cerrados = estado.eventos.length - abiertos;
  const vencidosEv = estado.eventos.filter((e) => !e.cerradoEn && e.plazo && daysUntil(e.plazo) < 0).length;
  const nom = (id?: string) => { const t = estado.trabajadores.find((x) => x.id === id); return t ? nombreCompleto(t) : undefined; };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="eventos" title="Accidentes, incidentes e inspecciones" action={<><Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Registrar evento</Button></>}>
        Registra lo ocurrido, las acciones correctivas y ciérralas a tiempo.
      </PageHero>

      <p role="note" className="flex items-start gap-2 rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info">
        <IconLock className="mt-0.5 shrink-0" width={18} height={18} />
        Pueden incluir datos de salud: solo los ven el administrador y el supervisor SST.
      </p>

      {estado.eventos.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-2 gap-4">
            <Kpi Icon={IconPulse} tono="ink" valor={estado.eventos.length} etiqueta="Eventos registrados" nota={`${cerrados} cerrados`} destacado style={delay(1)} />
            <Kpi Icon={IconClock} tono="sun" valor={abiertos} etiqueta="Abiertos" nota="Con acciones por cerrar" style={delay(2)} />
            <Kpi Icon={IconAlert} tono="bad" valor={vencidosEv} etiqueta="Plazo vencido" nota={vencidosEv ? 'Cierra o reprograma' : 'Todo en plazo'} style={delay(2)} />
            <Kpi Icon={IconCheck} tono="ok" valor={cerrados} etiqueta="Cerrados" nota="Con sus acciones hechas" style={delay(3)} />
          </div>
          <Seccion Icon={IconPulse} tono="accent" titulo="Qué tipo de eventos tienes" id="h-tipos" style={delay(2)}>
            <Donut titulo="Eventos por tipo" etiquetaCentro="eventos" partes={[
              { id: 'a', etiqueta: 'Accidentes', valor: conteo('accidentes'), color: 'var(--ss-bad)' },
              { id: 'i', etiqueta: 'Incidentes', valor: conteo('incidentes'), color: 'var(--ss-accent)' },
              { id: 'n', etiqueta: 'Inspecciones', valor: conteo('inspecciones'), color: 'var(--ss-sun)' },
            ]} />
          </Seccion>
        </div>
      )}

      <Segmented<Filtro> label="Tipo de evento" value={filtro} onChange={setFiltro} options={[
        { id: 'todos', label: 'Todos', count: estado.eventos.length },
        { id: 'accidentes', label: 'Accidentes', count: conteo('accidentes') },
        { id: 'incidentes', label: 'Incidentes', count: conteo('incidentes') },
        { id: 'inspecciones', label: 'Inspecciones', count: conteo('inspecciones') },
      ]} />

      {lista.length === 0 ? (
        <EmptyState title={filtro === 'todos' ? 'Aún no hay eventos registrados' : 'No hay eventos de este tipo'} action={<Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Registrar evento</Button>}>
          Anota inspecciones, incidentes y accidentes para tener el historial listo si te lo piden.
        </EmptyState>
      ) : (
        <ul className="grid gap-4">
          {lista.map((ev, i) => {
            const dias = ev.plazo ? daysUntil(ev.plazo) : null;
            const vencido = !ev.cerradoEn && dias !== null && dias < 0;
            const persona = nom(ev.trabajadorId);
            return (
              <li key={ev.id} className="enter" style={delay(Math.min(i + 1, 8))}>
                <Card as="article" aria-labelledby={`ev-${ev.id}`} className={`!pl-7 ${filaCls(ev.cerradoEn ? 'ok' : vencido ? 'bad' : 'sun')}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 id={`ev-${ev.id}`} className="text-s1">{TIPOS[ev.tipo]} · {formatDate(ev.fecha)}</h2>
                      {persona && <p className="text-sm text-muted">Persona: {persona}</p>}
                    </div>
                    {ev.cerradoEn ? (
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-ok-soft px-3 py-1 text-sm font-semibold text-ok"><IconCheck width={16} height={16} /> Cerrado {formatDate(ev.cerradoEn)}</span>
                    ) : vencido ? (
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-bad-soft px-3 py-1 text-sm font-semibold text-bad"><IconAlert width={16} height={16} /> Plazo vencido</span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-pill bg-warn-soft px-3 py-1 text-sm font-semibold text-warn"><IconClock width={16} height={16} /> Abierto{ev.plazo ? ` · vence ${formatDate(ev.plazo)}` : ''}</span>
                    )}
                  </div>
                  <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div><dt className="text-sm font-semibold text-muted">{ev.tipo === 'inspeccion' ? 'Qué se encontró' : 'Qué pasó'}</dt><dd>{ev.descripcion}</dd></div>
                    <div><dt className="text-sm font-semibold text-muted">Acciones correctivas</dt><dd>{ev.acciones}</dd></div>
                  </dl>
                  <div className="no-print mt-4 flex flex-wrap justify-end gap-2">
                    {!ev.cerradoEn
                      ? <Button variant="secondary" icon={<IconCheck />} onClick={() => { guardar('eventos', { ...ev, cerradoEn: todayISO() }, `Evento cerrado: ${TIPOS[ev.tipo]} ${formatDate(ev.fecha)}`); toast('Evento cerrado.'); }}>Marcar como cerrado</Button>
                      : <Button variant="ghost" onClick={() => { guardar('eventos', { ...ev, cerradoEn: undefined }, `Evento reabierto: ${TIPOS[ev.tipo]} ${formatDate(ev.fecha)}`); toast('Evento reabierto.', 'info'); }}>Reabrir</Button>}
                    <Button variant="ghost" icon={<IconTrash />} aria-label={`Eliminar ${TIPOS[ev.tipo]} del ${formatDate(ev.fecha)}`} onClick={() => setBorrar(ev)}>Eliminar</Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-muted">Registro referencial. La notificación a la autoridad y la investigación formal las define tu especialista SST.</p>

      <EventoDialog open={nuevo} onClose={() => setNuevo(false)} onSave={(e) => { guardar('eventos', e, `Evento: ${TIPOS[e.tipo]} ${formatDate(e.fecha)}`); toast('Evento registrado.'); }} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar este evento?" message="Se eliminará el registro con sus acciones correctivas. Queda anotado en la bitácora."
        onConfirm={() => { if (borrar) { quitar('eventos', borrar.id, `Evento: ${TIPOS[borrar.tipo]} ${formatDate(borrar.fecha)}`); toast('Evento eliminado.', 'info'); } }} />
    </div>
  );
}
