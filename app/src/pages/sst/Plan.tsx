import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select } from '@/components/ui/Field';
import { IconCalendar, IconCheck, IconPlus, IconTrash } from '@/components/ui/icons';
import { Anillo } from '@/components/charts/Anillo';
import { Apilada, Seccion, filaCls } from '@/components/ui/Panel';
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
  const colores = ['var(--ss-brand)', 'var(--ss-sun)', 'var(--ss-accent)', 'var(--ss-ok)', 'var(--ss-line-strong)', 'var(--ss-bad)'];
  const porCategoria = Object.entries(CATEGORIAS_PLAN).map(([k, l], j) => ({ id: k, etiqueta: l, valor: estado.plan.filter((a) => a.categoria === k).length, color: colores[j % colores.length] })).filter((x) => x.valor > 0);

  const alternar = (a: ActividadPlan) => {
    guardar('plan', { ...a, hechaEn: a.hechaEn ? undefined : todayISO() }, `Plan: ${a.titulo}`);
    toast(a.hechaEn ? 'Actividad reabierta.' : 'Actividad marcada como hecha.');
  };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="plan" title={`Plan anual ${anio}`} action={<><Button variant="secondary" onClick={() => window.print()} disabled={estado.plan.length === 0}>Descargar PDF</Button>
          <Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Agregar actividad</Button>
        </>}>
        Qué vas a hacer cada mes en seguridad y salud. Marca lo que ya hiciste para ver tu avance.
      </PageHero>

      {estado.plan.length === 0 ? (
        <EmptyState title="Tu plan anual está vacío" action={<Button icon={<IconPlus />} onClick={() => setNuevo(true)}>Agregar la primera actividad</Button>}>
          Empieza por lo básico: capacitaciones, inspecciones y un simulacro de sismo.
        </EmptyState>
      ) : (
        <>
          <Seccion Icon={IconCalendar} tono="sun" titulo="Avance del año" nota={`${hechas} de ${estado.plan.length} actividades hechas`} id="h-avance" style={delay(1)}>
            <div className="grid items-center gap-5 md:grid-cols-[auto_minmax(0,1fr)]">
              <div className="mx-auto grid place-items-center"><Anillo valor={hechas} max={estado.plan.length} tam={112} etiqueta="Avance del plan anual" centro={`${pct}%`} color="var(--ss-sun)" /></div>
              <div className="grid gap-4">
                <ol aria-label="Actividades por mes" className="m-0 grid list-none grid-cols-6 gap-1.5 p-0 sm:grid-cols-12">
                  {MESES.map((m, i) => {
                    const acts = estado.plan.filter((a) => a.mes === i);
                    return (
                      <li key={m} aria-label={`${m}: ${acts.filter((a) => a.hechaEn).length} de ${acts.length} hechas`} className={`grid min-w-0 content-start justify-items-center gap-1.5 rounded-lg px-1 pb-2 pt-1.5 ${i === hoyMes ? 'bg-sun-soft ring-2 ring-sun' : 'bg-surface-2/60'}`}>
                        <span className={`text-[11px] font-bold uppercase ${i === hoyMes ? 'text-ink' : 'text-muted'}`}>{m.slice(0, 3)}</span>
                        <span className="grid min-h-[3.25rem] content-end justify-items-center gap-1">
                          {acts.length === 0 ? <span aria-hidden className="size-1.5 rounded-full bg-line-strong/50" /> : acts.map((a) => (
                            <span key={a.id} aria-hidden className={`grid size-4 place-items-center rounded-full ${a.hechaEn ? 'bg-ok text-[#ffffff]' : 'border-2 border-line-strong bg-surface'}`}>{a.hechaEn && <IconCheck width={10} height={10} />}</span>
                          ))}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <Apilada titulo="Actividades por categoría" partes={porCategoria} />
              </div>
            </div>
          </Seccion>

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
                        <li key={a.id} className={`flex items-start gap-2 p-3 pl-4 ${filaCls(a.hechaEn ? 'ok' : i < hoyMes ? 'bad' : 'sun')}`}>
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
