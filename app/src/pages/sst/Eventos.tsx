import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { IconAlert, IconCheck, IconClock, IconLock, IconPlus, IconTrash } from '@/components/ui/icons';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import type { EventoSst, TipoEvento } from '@/data/modelo';
import { activos, nombreCompleto } from '@/data/selectores';
import { uid, useDatos } from '@/data/store';
import { daysUntil, formatDate, todayISO } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const TIPOS: Record<TipoEvento, string> = { accidente: 'Accidente', incidente: 'Incidente', inspeccion: 'Inspección' };
type Filtro = 'todos' | TipoEvento;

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
        {(v.tipo === 'accidente' || v.tipo === 'incidente') && (
          <p role="note" className="flex items-start gap-2 rounded-lg bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
            <IconAlert className="mt-0.5 shrink-0" width={18} height={18} />
            Un accidente mortal o un incidente peligroso debe notificarse al MTPE dentro de 24 horas. Confirma el procedimiento con tu especialista SST.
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
  const lista = filtro === 'todos' ? todos : todos.filter((e) => e.tipo === filtro);
  const conteo = (t: TipoEvento) => estado.eventos.filter((e) => e.tipo === t).length;
  const nom = (id?: string) => { const t = estado.trabajadores.find((x) => x.id === id); return t ? nombreCompleto(t) : undefined; };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <div className="enter flex flex-wrap items-end justify-between gap-4" style={delay(0)}>
        <div className="grid gap-1">
          <h1 className="text-s4">Accidentes, incidentes e inspecciones</h1>
          <p className="max-w-prose text-muted">Registra lo ocurrido, las acciones correctivas y ciérralas a tiempo.</p>
        </div>
        <Button className="no-print" icon={<IconPlus />} onClick={() => setNuevo(true)}>Registrar evento</Button>
      </div>

      <p role="note" className="flex items-start gap-2 rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info">
        <IconLock className="mt-0.5 shrink-0" width={18} height={18} />
        Pueden incluir datos de salud: solo los ven el administrador y el supervisor SST.
      </p>

      <Segmented<Filtro> label="Tipo de evento" value={filtro} onChange={setFiltro} options={[
        { id: 'todos', label: 'Todos', count: estado.eventos.length },
        { id: 'accidente', label: 'Accidentes', count: conteo('accidente') },
        { id: 'incidente', label: 'Incidentes', count: conteo('incidente') },
        { id: 'inspeccion', label: 'Inspecciones', count: conteo('inspeccion') },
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
                <Card as="article" aria-labelledby={`ev-${ev.id}`}>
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
