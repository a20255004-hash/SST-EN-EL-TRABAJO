import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { IconAlert, IconCheck, IconEdit, IconFile, IconGrid, IconPlus, IconShield, IconTrash } from '@/components/ui/icons';
import { Donut } from '@/components/charts/Donut';
import { Kpi, Seccion } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { AREAS } from '@/data/catalogo';
import type { EstadoControl, Peligro } from '@/data/modelo';
import { uid, useDatos } from '@/data/store';
import { NIVELES, PROBABILIDAD, SEVERIDAD, nivelRiesgo, valorRiesgo } from '@/lib/riesgo';

const ESTADOS: Record<EstadoControl, string> = { pendiente: 'Pendiente', 'en-curso': 'En curso', controlado: 'Controlado' };
const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const nuevo = (): Peligro => ({ id: uid(), area: AREAS[0], actividad: '', peligro: '', riesgo: '', probabilidad: 2, severidad: 2, controles: '', responsable: '', estado: 'pendiente' });

function Nivel({ p, s }: { p: number; s: number }) {
  const n = NIVELES[nivelRiesgo(valorRiesgo(p, s))];
  return <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill px-3 py-1 text-sm font-semibold ${n.cls}`}>{n.label} · {valorRiesgo(p, s)}</span>;
}

function PeligroDialog({ open, onClose, inicial, onSave }: { open: boolean; onClose: () => void; inicial: Peligro | null; onSave: (p: Peligro) => void }) {
  const [v, setV] = useState<Peligro>(nuevo());
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setV(inicial ?? nuevo()); setErr({}); } }, [open, inicial]);
  const set = <K extends keyof Peligro>(k: K, val: Peligro[K]) => setV((x) => ({ ...x, [k]: val }));
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!v.actividad.trim()) er.actividad = 'Indica la actividad.';
    if (!v.peligro.trim()) er.peligro = 'Describe el peligro.';
    if (!v.riesgo.trim()) er.riesgo = 'Describe el riesgo (qué puede pasar).';
    if (!v.controles.trim()) er.controles = 'Escribe al menos un control.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ ...v, actividad: v.actividad.trim(), peligro: v.peligro.trim(), riesgo: v.riesgo.trim(), controles: v.controles.trim(), responsable: v.responsable.trim() });
    onClose();
  }
  const nivel = NIVELES[nivelRiesgo(valorRiesgo(v.probabilidad, v.severidad))];
  return (
    <Dialog open={open} onClose={onClose} title={inicial ? 'Editar peligro' : 'Agregar peligro'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-peligro">Guardar</Button></>}>
      <form id="form-peligro" onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
        <Select label="Área" value={v.area} onChange={(e) => set('area', e.target.value)}>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>
        <Input label="Actividad" value={v.actividad} onChange={(e) => set('actividad', e.target.value)} error={err.actividad} />
        <Input label="Peligro" value={v.peligro} onChange={(e) => set('peligro', e.target.value)} error={err.peligro} hint="La fuente de daño. Ej.: piso mojado." />
        <Input label="Riesgo" value={v.riesgo} onChange={(e) => set('riesgo', e.target.value)} error={err.riesgo} hint="Lo que puede pasar. Ej.: caída." />
        <Select label="Probabilidad" value={v.probabilidad} onChange={(e) => set('probabilidad', Number(e.target.value) as Peligro['probabilidad'])}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} · {PROBABILIDAD[n]}</option>)}</Select>
        <Select label="Severidad" value={v.severidad} onChange={(e) => set('severidad', Number(e.target.value) as Peligro['severidad'])}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} · {SEVERIDAD[n]}</option>)}</Select>
        <p role="status" className={`sm:col-span-2 rounded-lg px-4 py-3 text-sm font-medium ${nivel.cls}`}>Nivel de riesgo: <strong>{nivel.label} ({valorRiesgo(v.probabilidad, v.severidad)})</strong>. {nivel.accion}</p>
        <div className="sm:col-span-2"><Textarea label="Medidas de control" value={v.controles} onChange={(e) => set('controles', e.target.value)} error={err.controles} /></div>
        <Input label="Responsable" value={v.responsable} onChange={(e) => set('responsable', e.target.value)} />
        <Select label="Estado del control" value={v.estado} onChange={(e) => set('estado', e.target.value as EstadoControl)}>{Object.entries(ESTADOS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
      </form>
    </Dialog>
  );
}

export default function Iperc() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const [dlg, setDlg] = useState<{ p: Peligro | null } | null>(null);
  const [borrar, setBorrar] = useState<Peligro | null>(null);
  const filas = [...estado.iperc].sort((a, b) => valorRiesgo(b.probabilidad, b.severidad) - valorRiesgo(a.probabilidad, a.severidad));
  const porNivel = (n: string[]) => estado.iperc.filter((x) => n.includes(nivelRiesgo(valorRiesgo(x.probabilidad, x.severidad)))).length;
  const criticos = porNivel(['importante', 'intolerable']);
  const controlados = estado.iperc.filter((x) => x.estado === 'controlado').length;
  const celda = (p: number, s: number) => estado.iperc.filter((x) => x.probabilidad === p && x.severidad === s).length;

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="iperc" title="Matriz IPERC" action={<><Button variant="secondary" icon={<IconFile />} onClick={() => window.print()} disabled={filas.length === 0}>Descargar PDF</Button>
          <Button icon={<IconPlus />} onClick={() => setDlg({ p: null })}>Agregar peligro</Button>
        </>}>
        Identificación de peligros, evaluación de riesgos y controles. Nivel = probabilidad × severidad (matriz 4×4 referencial).
      </PageHero>

      {estado.iperc.length > 0 && (
        <div className="no-print grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Seccion Icon={IconGrid} tono="accent" titulo="Mapa de calor" nota="Cuántos peligros hay en cada combinación. Arriba a la derecha es lo más urgente." id="h-mapa" style={delay(1)}>
            <div className="mx-auto grid max-w-md grid-cols-[auto_repeat(4,1fr)] gap-1.5 text-center text-sm" role="table" aria-label="Mapa de calor de riesgos">
              {[4, 3, 2, 1].map((pr) => (
                <div key={pr} role="row" className="contents">
                  <span role="rowheader" className="grid place-items-center pr-2 text-xs text-muted">{PROBABILIDAD[pr]}</span>
                  {[1, 2, 3, 4].map((sv) => {
                    const n = celda(pr, sv); const nv = NIVELES[nivelRiesgo(pr * sv)];
                    return <span key={sv} role="cell" aria-label={`Probabilidad ${PROBABILIDAD[pr]}, severidad ${SEVERIDAD[sv]}: ${n}`} className={`grid aspect-square place-items-center rounded-lg font-display text-lg font-extrabold ${nv.cls} ${n ? 'shadow-md ring-2 ring-[color:var(--ss-surface)]' : 'opacity-45'}`}>{n || ''}</span>;
                  })}
                </div>
              ))}
              <span />{[1, 2, 3, 4].map((sv) => <span key={sv} className="pt-1 text-xs text-muted">{SEVERIDAD[sv]}</span>)}
            </div>
          </Seccion>
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-4">
              <Kpi Icon={IconAlert} tono="bad" valor={criticos} etiqueta="Importantes o intolerables" nota={criticos ? 'Actúa primero aquí' : 'Ninguno pendiente'} style={delay(2)} />
              <Kpi Icon={IconCheck} tono="ok" valor={`${controlados}/${estado.iperc.length}`} etiqueta="Con control aplicado" nota="Estado «Controlado»" style={delay(2)} />
            </div>
            <Seccion Icon={IconShield} tono="ink" titulo="Peligros por nivel" id="h-niveles" style={delay(3)}>
              <Donut titulo="Peligros por nivel de riesgo" etiquetaCentro="peligros" partes={[
                { id: 'ok', etiqueta: 'Trivial o tolerable', valor: porNivel(['trivial', 'tolerable']), color: 'var(--ss-ok)' },
                { id: 'mod', etiqueta: 'Moderado', valor: porNivel(['moderado']), color: 'var(--ss-sun)' },
                { id: 'imp', etiqueta: 'Importante', valor: porNivel(['importante']), color: 'var(--ss-accent)' },
                { id: 'int', etiqueta: 'Intolerable', valor: porNivel(['intolerable']), color: 'var(--ss-bad)' },
              ]} />
            </Seccion>
          </div>
        </div>
      )}

      {filas.length === 0 ? (
        <EmptyState title="Aún no hay peligros registrados" action={<Button icon={<IconPlus />} onClick={() => setDlg({ p: null })}>Agregar el primero</Button>}>
          Recorre tu centro de trabajo, anota qué puede hacer daño en cada actividad y cómo lo controlas.
        </EmptyState>
      ) : (
        <Card className="enter hidden overflow-x-auto md:block print:block" style={delay(2)}>
          <table className="w-full min-w-[56rem] border-collapse text-left text-sm">
            <caption className="sr-only">Matriz IPERC, ordenada del riesgo más alto al más bajo</caption>
            <thead><tr className="border-b-2 border-line bg-surface-2/70 text-muted">
              {['Nivel', 'Área y actividad', 'Peligro → riesgo', 'Medidas de control', 'Responsable', 'Estado'].map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}
              <th scope="col" className="no-print px-3 py-2"><span className="sr-only">Acciones</span></th>
            </tr></thead>
            <tbody>
              {filas.map((p) => (
                <tr key={p.id} className="border-b border-line align-top transition-colors hover:bg-sun-soft/40">
                  <td className="px-3 py-3"><Nivel p={p.probabilidad} s={p.severidad} /></td>
                  <td className="px-3 py-3"><strong>{p.actividad}</strong><br /><span className="text-muted">{p.area}</span></td>
                  <td className="px-3 py-3">{p.peligro}<br /><span className="text-muted">→ {p.riesgo}</span></td>
                  <td className="max-w-xs px-3 py-3">{p.controles}</td>
                  <td className="px-3 py-3">{p.responsable || '—'}</td>
                  <td className="px-3 py-3">{ESTADOS[p.estado]}</td>
                  <td className="no-print px-3 py-3"><div className="flex">
                    <button type="button" aria-label={`Editar ${p.actividad}: ${p.peligro}`} onClick={() => setDlg({ p })} className="hit grid place-items-center rounded-pill text-muted hover:bg-surface-2 hover:text-brand"><IconEdit /></button>
                    <button type="button" aria-label={`Eliminar ${p.actividad}: ${p.peligro}`} onClick={() => setBorrar(p)} className="hit grid place-items-center rounded-pill text-muted hover:bg-bad-soft hover:text-bad"><IconTrash /></button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      {filas.length > 0 && (
        <ul className="enter grid gap-3 md:hidden print:hidden" style={delay(2)} aria-label="Peligros registrados">
          {filas.map((p) => (
            <li key={p.id}>
              <Card as="article" className="grid gap-2 !p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Nivel p={p.probabilidad} s={p.severidad} />
                  <span className="text-sm font-semibold text-muted">{ESTADOS[p.estado]}</span>
                </div>
                <h3 className="text-s1">{p.actividad}</h3>
                <p className="-mt-1 text-sm text-muted">{p.area}{p.responsable ? ` · ${p.responsable}` : ''}</p>
                <p><strong>Peligro:</strong> {p.peligro} <span className="text-muted">→ {p.riesgo}</span></p>
                <p><strong>Control:</strong> {p.controles}</p>
                <div className="-mb-1 flex justify-end">
                  <button type="button" aria-label={`Editar ${p.actividad}: ${p.peligro}`} onClick={() => setDlg({ p })} className="hit grid place-items-center rounded-pill text-muted hover:bg-surface-2 hover:text-brand"><IconEdit /></button>
                  <button type="button" aria-label={`Eliminar ${p.actividad}: ${p.peligro}`} onClick={() => setBorrar(p)} className="hit grid place-items-center rounded-pill text-muted hover:bg-bad-soft hover:text-bad"><IconTrash /></button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
      <p className="text-sm text-muted">Formato referencial. Debe ser revisado y aprobado por un especialista en SST antes de usarse como documento oficial.</p>

      <PeligroDialog open={!!dlg} onClose={() => setDlg(null)} inicial={dlg?.p ?? null} onSave={(p) => { guardar('iperc', p, `Peligro: ${p.actividad}`); toast('Peligro guardado en la matriz.'); }} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar este peligro?" message={`Se quitará «${borrar?.actividad}» de la matriz. Queda anotado en la bitácora.`}
        onConfirm={() => { if (borrar) { quitar('iperc', borrar.id, `Peligro: ${borrar.actividad}`); toast('Peligro eliminado.', 'info'); } }} />
    </div>
  );
}
