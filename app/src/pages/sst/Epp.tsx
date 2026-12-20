import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Estado } from '@/components/ui/Estado';
import { FirmaPad } from '@/components/ui/FirmaPad';
import { Input, Select } from '@/components/ui/Field';
import { IconAlert, IconBox, IconCheck, IconFile, IconHelmet, IconPlus, IconTrash, IconUsers } from '@/components/ui/icons';
import { Apilada, Kpi, Seccion } from '@/components/ui/Panel';
import { Progreso } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { EPP_CATALOGO } from '@/data/catalogo';
import type { EntregaEpp } from '@/data/modelo';
import { activos, nombreCompleto } from '@/data/selectores';
import { uid, useDatos } from '@/data/store';
import { daysUntil, formatDate, semaforo, todayISO } from '@/lib/format';
import { eppRepone } from './epp-util';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

function EntregaDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (e: EntregaEpp) => void }) {
  const { estado } = useDatos();
  const personas = activos(estado);
  const [v, setV] = useState({ trabajadorId: '', epp: EPP_CATALOGO[0].nombre, otro: '', cantidad: '1', fecha: todayISO(), meses: String(EPP_CATALOGO[0].meses) });
  const [firma, setFirma] = useState<string | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    if (open) { setV({ trabajadorId: '', epp: EPP_CATALOGO[0].nombre, otro: '', cantidad: '1', fecha: todayISO(), meses: String(EPP_CATALOGO[0].meses) }); setFirma(null); setErr({}); }
  }, [open]);
  const quien = personas.find((p) => p.id === v.trabajadorId);
  const eligeEpp = (nombre: string) => setV((x) => ({ ...x, epp: nombre, meses: String(EPP_CATALOGO.find((c) => c.nombre === nombre)?.meses ?? 6) }));
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    const nombre = v.epp === 'Otro' ? v.otro.trim() : v.epp;
    const cant = Number(v.cantidad);
    const meses = Number(v.meses);
    if (!v.trabajadorId) er.trabajadorId = 'Elige a quién se entrega.';
    if (!nombre) er.otro = 'Escribe qué EPP es.';
    if (!(Number.isInteger(cant) && cant >= 1)) er.cantidad = 'Usa un número entero desde 1.';
    if (!(Number.isInteger(meses) && meses >= 1 && meses <= 120)) er.meses = 'Indica los meses de duración (1 a 120).';
    if (!firma) er.firma = 'Falta la firma de quien recibe.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ id: uid(), trabajadorId: v.trabajadorId, epp: nombre, cantidad: cant, fecha: v.fecha, reposicionMeses: meses, firma: firma!, firmadoEn: todayISO() });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title="Registrar entrega de EPP"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-epp">Guardar entrega</Button></>}>
      <form id="form-epp" onSubmit={enviar} noValidate className="grid gap-4">
        <Select label="Entregado a" value={v.trabajadorId} onChange={(e) => setV({ ...v, trabajadorId: e.target.value })} error={err.trabajadorId}>
          <option value="">Elige una persona…</option>
          {personas.map((p) => <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>)}
        </Select>
        <Select label="EPP" value={v.epp} onChange={(e) => eligeEpp(e.target.value)}>{EPP_CATALOGO.map((c) => <option key={c.nombre}>{c.nombre}</option>)}</Select>
        {v.epp === 'Otro' && <Input label="¿Cuál EPP?" value={v.otro} onChange={(e) => setV({ ...v, otro: e.target.value })} error={err.otro} />}
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Cantidad" inputMode="numeric" value={v.cantidad} onChange={(e) => setV({ ...v, cantidad: e.target.value })} error={err.cantidad} />
          <Input label="Fecha" type="date" value={v.fecha} onChange={(e) => setV({ ...v, fecha: e.target.value })} />
          <Input label="Dura (meses)" inputMode="numeric" value={v.meses} onChange={(e) => setV({ ...v, meses: e.target.value })} error={err.meses} hint="Cuándo toca reponer." />
        </div>
        {open && <FirmaPad key={v.trabajadorId} nombre={quien ? nombreCompleto(quien) : ''} onChange={setFirma} />}
        {err.firma && <p role="alert" className="-mt-2 text-sm font-medium text-bad">{err.firma}</p>}
      </form>
    </Dialog>
  );
}

export default function Epp() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const [nueva, setNueva] = useState(false);
  const [borrar, setBorrar] = useState<EntregaEpp | null>(null);
  const filas = [...estado.epp].map((e) => ({ e, repone: eppRepone(e) })).sort((a, b) => a.repone.localeCompare(b.repone));
  const personas = activos(estado).length;
  const personasConEpp = new Set(estado.epp.map((e) => e.trabajadorId).filter((id) => activos(estado).some((t) => t.id === id))).size;
  const est = filas.map(({ repone }) => semaforo(daysUntil(repone)));
  const vencidos = est.filter((x) => x === 'vencido').length;
  const porRepo = est.filter((x) => x === 'por-vencer').length;
  const alDia = est.filter((x) => x === 'al-dia').length;
  const nom = (id: string) => { const t = estado.trabajadores.find((x) => x.id === id); return t ? nombreCompleto(t) : 'Persona eliminada'; };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="epp" title="Entrega de EPP" action={<><Button variant="secondary" icon={<IconFile />} onClick={() => window.print()} disabled={filas.length === 0}>Descargar PDF</Button>
          <Button icon={<IconPlus />} onClick={() => setNueva(true)}>Registrar entrega</Button>
        </>}>
        El EPP lo entrega la empresa sin costo y debe ser adecuado al riesgo. Cada entrega queda firmada por quien recibe y se conserva 5 años. Ordenamos por la fecha en que toca reponer.
      </PageHero>

      {filas.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <div className="grid grid-cols-2 gap-4">
            <Kpi Icon={IconBox} tono="ink" valor={filas.length} etiqueta="Entregas registradas" nota={`${personasConEpp} de ${personas} trabajadores`} destacado style={delay(1)} />
            <Kpi Icon={IconAlert} tono="bad" valor={vencidos} etiqueta="Reposición vencida" nota="Entrega de nuevo" style={delay(2)} />
            <Kpi Icon={IconHelmet} tono="sun" valor={porRepo} etiqueta="Por reponer pronto" nota="En 30 días o menos" style={delay(2)} />
            <Kpi Icon={IconCheck} tono="ok" valor={alDia} etiqueta="Al día" nota="Vida útil vigente" style={delay(3)} />
          </div>
          <Seccion Icon={IconUsers} tono="accent" titulo="Quién ya recibió EPP" nota="Trabajadores activos con al menos una entrega" id="h-cob" style={delay(2)}>
            <div className="grid gap-4">
              <div className="flex items-baseline justify-between"><span className="font-semibold">Cobertura del equipo</span><span className="tnum font-display text-s3 font-extrabold">{personasConEpp}/{personas}</span></div>
              <Progreso valor={personasConEpp} max={personas} etiqueta="Trabajadores con EPP registrado" color="var(--ss-ok)" alto={14} />
              <Apilada titulo="Estado de reposición" partes={[
                { id: 'ok', etiqueta: 'Al día', valor: alDia, color: 'var(--ss-ok)' },
                { id: 'pv', etiqueta: 'Por reponer', valor: porRepo, color: 'var(--ss-sun)' },
                { id: 'v', etiqueta: 'Vencidas', valor: vencidos, color: 'var(--ss-bad)' },
              ]} />
            </div>
          </Seccion>
        </div>
      )}

      {filas.length === 0 ? (
        <EmptyState title="Aún no hay entregas de EPP" action={<Button icon={<IconPlus />} onClick={() => setNueva(true)}>Registrar la primera</Button>}>
          Anota qué se entregó, a quién y cuándo. La persona firma en pantalla.
        </EmptyState>
      ) : (
        <Card className="enter overflow-x-auto" style={delay(1)}>
          <table className="w-full min-w-[46rem] border-collapse text-left text-sm">
            <caption className="sr-only">Entregas de equipos de protección personal</caption>
            <thead><tr className="border-b-2 border-line bg-surface-2/70 text-muted">
              {['Persona', 'EPP', 'Cant.', 'Entrega', 'Repone el', 'Firma'].map((h) => <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>)}
              <th scope="col" className="no-print px-3 py-2"><span className="sr-only">Acciones</span></th>
            </tr></thead>
            <tbody>
              {filas.map(({ e, repone }) => {
                const dias = daysUntil(repone);
                return (
                  <tr key={e.id} className="border-b border-line align-middle transition-colors hover:bg-sun-soft/40">
                    <td className="px-3 py-3 font-semibold">{nom(e.trabajadorId)}</td>
                    <td className="px-3 py-3">{e.epp}</td>
                    <td className="tnum px-3 py-3">{e.cantidad}</td>
                    <td className="px-3 py-3">{formatDate(e.fecha)}</td>
                    <td className="px-3 py-3"><span className="mr-2">{formatDate(repone)}</span><Estado estado={semaforo(dias)} className="no-print" /></td>
                    <td className="px-3 py-3">{e.firma ? <img src={e.firma} alt={`Firma de ${nom(e.trabajadorId)}`} className="h-9 w-32 object-contain object-left" /> : '—'}</td>
                    <td className="no-print px-3 py-3"><button type="button" aria-label={`Eliminar entrega de ${e.epp} a ${nom(e.trabajadorId)}`} onClick={() => setBorrar(e)} className="hit grid place-items-center rounded-pill text-muted hover:bg-bad-soft hover:text-bad"><IconTrash /></button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      <p className="text-sm text-muted">Registro referencial. La vida útil es una estimación: ajústala según el uso real y la ficha del fabricante.</p>

      <EntregaDialog open={nueva} onClose={() => setNueva(false)} onSave={(e) => { guardar('epp', e, `EPP: ${e.epp} a ${nom(e.trabajadorId)}`); toast('Entrega registrada con firma.'); }} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar esta entrega?" message={`Se eliminará la entrega de «${borrar?.epp}» con su firma. Queda anotado en la bitácora.`}
        onConfirm={() => { if (borrar) { quitar('epp', borrar.id, `EPP: ${borrar.epp} a ${nom(borrar.trabajadorId)}`); toast('Entrega eliminada.', 'info'); } }} />
    </div>
  );
}
