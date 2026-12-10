import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select } from '@/components/ui/Field';
import { IconCheck, IconPlus, IconTrash } from '@/components/ui/icons';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { CATEGORIAS_PLAN, MESES } from '@/data/catalogo';
import type { ActividadPlan, CategoriaPlan } from '@/data/modelo';
import { uid, useDatos } from '@/data/store';
import { todayISO } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const mesActual = () => Number(todayISO().slice(5, 7)) - 1;

function ActividadDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (a: ActividadPlan) => void }) {
  const [v, setV] = useState({ titulo: '', categoria: 'capacitacion' as CategoriaPlan, mes: mesActual(), responsable: '' });
  const [err, setErr] = useState('');
  useEffect(() => { if (open) { setV({ titulo: '', categoria: 'capacitacion', mes: mesActual(), responsable: '' }); setErr(''); } }, [open]);
  function enviar(e: FormEvent) {
    e.preventDefault();
    if (!v.titulo.trim()) { setErr('Escribe qué se va a hacer.'); return; }
    onSave({ id: uid(), titulo: v.titulo.trim(), categoria: v.categoria, mes: v.mes, responsable: v.responsable.trim() });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title="Agregar actividad al plan"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-actividad">Guardar</Button></>}>
      <form id="form-actividad" onSubmit={enviar} noValidate className="grid gap-4">
        <Input label="Actividad" value={v.titulo} onChange={(e) => setV({ ...v, titulo: e.target.value })} error={err} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Tipo" value={v.categoria} onChange={(e) => setV({ ...v, categoria: e.target.value as CategoriaPlan })}>
            {Object.entries(CATEGORIAS_PLAN).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </Select>
          <Select label="Mes" value={v.mes} onChange={(e) => setV({ ...v, mes: Number(e.target.value) })}>
            {MESES.map((m, i) => <option key={m} value={i}>{m}</option>)}
          </Select>
        </div>
        <Input label="Responsable" value={v.responsable} onChange={(e) => setV({ ...v, responsable: e.target.value })} />
      </form>
    </Dialog>
  );
}

export default function Plan() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const [nuevo, setNuevo] = useState(false);
  const [borrar, setBorrar] = useState<ActividadPlan | null>(null);
  const anio = new Date().getFullYear();
  const hechas = estado.plan.filter((a) => a.hechaEn).length;
  const pct = estado.plan.length ? Math.round((hechas / estado.plan.length) * 100) : 0;
  const hoyMes = mesActual();

  const alternar = (a: ActividadPlan) => {
    guardar('plan', { ...a, hechaEn: a.hechaEn ? undefined : todayISO() }, `Plan: ${a.titulo}`);
    toast(a.hechaEn ? 'Actividad reabierta.' : 'Actividad marcada como hecha.');
  };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <div className="enter flex flex-wrap items-end justify-between gap-4" style={delay(0)}>
        <div className="grid gap-1">
          <h1 className="text-s4">Plan anual {anio}</h1>
          <p className="max-w-prose text-muted">Qué vas a hacer cada mes en seguridad y salud. Marca lo que ya hiciste para ver tu avance.</p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => window.print()} disabled={estado.plan.length === 0}>Descargar PDF</Button>
          <Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Agregar actividad</Button>
        </div>
      </div>

      {estado.plan.length === 0 ? (
        <EmptyState title="Tu plan anual está vacío" action={<Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Agregar la primera actividad</Button>}>
          Empieza por lo básico: capacitaciones, inspecciones y un simulacro de sismo.
        </EmptyState>
      ) : (
        <>
          <Card className="enter" style={delay(1)}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="text-s1">Avance del año</h2>
              <p className="tnum font-display text-s2 font-extrabold">{hechas} de {estado.plan.length} <span className="text-base font-semibold text-muted">· {pct}%</span></p>
            </div>
            <div role="progressbar" aria-label="Avance del plan anual" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-3 overflow-hidden rounded-pill bg-surface-2">
              <div className="h-full rounded-pill bg-brand transition-[width] duration-[var(--ss-dur-slow)]" style={{ width: `${pct}%` }} />
            </div>
          </Card>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {MESES.map((m, i) => {
              const acts = estado.plan.filter((a) => a.mes === i);
              if (acts.length === 0 && i !== hoyMes) return null;
              return (
                <Card key={m} className="enter" style={delay(Math.min(i + 2, 8))} aria-labelledby={`mes-${i}`}>
                  <h2 id={`mes-${i}`} className="mb-3 flex items-center gap-2 text-s1 capitalize">
                    {m}
                    {i === hoyMes && <span className="rounded-pill bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand">Este mes</span>}
                  </h2>
                  {acts.length === 0 ? <p className="text-sm text-muted">Nada programado este mes.</p> : (
                    <ul className="grid gap-2">
                      {acts.map((a) => (
                        <li key={a.id} className="flex items-start gap-2 rounded-lg bg-surface-2 p-3">
                          <button type="button" role="checkbox" aria-checked={!!a.hechaEn} aria-label={`${a.titulo}: ${a.hechaEn ? 'hecha' : 'pendiente'}`} onClick={() => alternar(a)}
                            className={`hit grid shrink-0 place-items-center rounded-lg border-2 ${a.hechaEn ? 'border-ok bg-ok text-on-brand' : 'border-line-strong bg-surface'}`}>
                            {a.hechaEn && <IconCheck width={18} height={18} />}
                          </button>
                          <div className="min-w-0 flex-1">
                            <p className={`font-semibold ${a.hechaEn ? 'text-muted line-through' : ''}`}>{a.titulo}</p>
                            <p className="text-sm text-muted">{CATEGORIAS_PLAN[a.categoria]}{a.responsable ? ` · ${a.responsable}` : ''}</p>
                          </div>
                          <button type="button" aria-label={`Eliminar ${a.titulo}`} onClick={() => setBorrar(a)} className="no-print hit grid shrink-0 place-items-center rounded-pill text-muted hover:bg-bad-soft hover:text-bad"><IconTrash /></button>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              );
            })}
          </div>
        </>
      )}
      <p className="text-sm text-muted">Plan referencial. Debe ser revisado y aprobado por un especialista en SST y por el comité o supervisor de SST.</p>

      <ActividadDialog open={nuevo} onClose={() => setNuevo(false)} onSave={(a) => { guardar('plan', a, `Plan: ${a.titulo}`); toast('Actividad agregada al plan.'); }} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar esta actividad?" message={`Se quitará «${borrar?.titulo}» del plan. Queda anotado en la bitácora.`}
        onConfirm={() => { if (borrar) { quitar('plan', borrar.id, `Plan: ${borrar.titulo}`); toast('Actividad eliminada.', 'info'); } }} />
    </div>
  );
}
