import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { FirmaPad } from '@/components/ui/FirmaPad';
import { Input, Select } from '@/components/ui/Field';
import { IconCheck, IconClock, IconFile, IconPen, IconPlus, IconTrash, IconUsers } from '@/components/ui/icons';
import { Anillo } from '@/components/charts/Anillo';
import { Kpi, Seccion, filaCls } from '@/components/ui/Panel';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { TEMAS_CAPACITACION } from '@/data/catalogo';
import type { Capacitacion } from '@/data/modelo';
import { activos, nombreCompleto } from '@/data/selectores';
import { uid, useDatos } from '@/data/store';
import { formatDate, todayISO } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const MINIMAS = 4;

function NuevaDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (c: Capacitacion) => void }) {
  const { estado } = useDatos();
  const personas = activos(estado);
  const [v, setV] = useState({ tema: TEMAS_CAPACITACION[0], otro: '', fecha: todayISO(), horas: '1', capacitador: '' });
  const [sel, setSel] = useState<string[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setV({ tema: TEMAS_CAPACITACION[0], otro: '', fecha: todayISO(), horas: '1', capacitador: '' }); setSel([]); setErr({}); } }, [open]);
  const tema = v.tema === '__otro' ? v.otro.trim() : v.tema;
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!tema) er.tema = 'Escribe el tema.';
    if (!v.fecha) er.fecha = 'Indica la fecha.';
    const h = Number(v.horas.replace(',', '.'));
    if (!(h > 0 && h <= 24)) er.horas = 'Usa un número de horas entre 0.5 y 24.';
    if (!v.capacitador.trim()) er.capacitador = 'Indica quién dictó la capacitación.';
    if (sel.length === 0) er.sel = 'Elige al menos un asistente.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ id: uid(), tema, fecha: v.fecha, horas: h, capacitador: v.capacitador.trim(), asistentes: sel.map((trabajadorId) => ({ trabajadorId })) });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title="Registrar capacitación"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-cap">Guardar</Button></>}>
      <form id="form-cap" onSubmit={enviar} noValidate className="grid gap-4">
        <Select label="Tema" value={v.tema} onChange={(e) => setV({ ...v, tema: e.target.value })}>
          {TEMAS_CAPACITACION.map((t) => <option key={t}>{t}</option>)}<option value="__otro">Otro tema…</option>
        </Select>
        {v.tema === '__otro' && <Input label="¿Cuál tema?" value={v.otro} onChange={(e) => setV({ ...v, otro: e.target.value })} error={err.tema} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Fecha" type="date" value={v.fecha} onChange={(e) => setV({ ...v, fecha: e.target.value })} error={err.fecha} />
          <Input label="Horas" inputMode="decimal" value={v.horas} onChange={(e) => setV({ ...v, horas: e.target.value })} error={err.horas} />
        </div>
        <Input label="Capacitador" value={v.capacitador} onChange={(e) => setV({ ...v, capacitador: e.target.value })} error={err.capacitador} />
        <fieldset className="grid gap-2">
          <legend className="font-semibold">Asistentes</legend>
          <label className="hit flex items-center gap-3 font-semibold text-brand">
            <input type="checkbox" className="size-5 accent-[var(--ss-brand)]" checked={sel.length === personas.length && personas.length > 0} onChange={(e) => setSel(e.target.checked ? personas.map((p) => p.id) : [])} />
            Todo el personal
          </label>
          <div className="grid max-h-48 gap-1 overflow-y-auto rounded-lg border border-line p-2">
            {personas.map((p) => (
              <label key={p.id} className="hit flex items-center gap-3">
                <input type="checkbox" className="size-5 accent-[var(--ss-brand)]" checked={sel.includes(p.id)} onChange={(e) => setSel(e.target.checked ? [...sel, p.id] : sel.filter((x) => x !== p.id))} />
                {nombreCompleto(p)}
              </label>
            ))}
          </div>
          {err.sel && <p role="alert" className="text-sm font-medium text-bad">{err.sel}</p>}
        </fieldset>
      </form>
    </Dialog>
  );
}

function FirmarDialog({ open, onClose, nombre, onSave }: { open: boolean; onClose: () => void; nombre: string; onSave: (firma: string) => void }) {
  const [firma, setFirma] = useState<string | null>(null);
  useEffect(() => { if (open) setFirma(null); }, [open]);
  return (
    <Dialog open={open} onClose={onClose} title={`Firma de ${nombre}`}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button disabled={!firma} onClick={() => { if (firma) { onSave(firma); onClose(); } }}>Guardar firma</Button></>}>
      {open && <FirmaPad key={nombre} nombre={nombre} onChange={setFirma} />}
      <p className="mt-3 text-sm text-muted">Una vez guardada, la firma no se puede editar. Si hubo un error, se elimina el registro y se vuelve a hacer.</p>
    </Dialog>
  );
}

function Constancia({ cap, onBack }: { cap: Capacitacion; onBack: () => void }) {
  const { estado } = useDatos();
  const filas = cap.asistentes.map((a) => ({ a, t: estado.trabajadores.find((t) => t.id === a.trabajadorId) }));
  return (
    <div className="grid gap-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={onBack}>Volver a la lista</Button>
        <Button icon={<IconFile />} onClick={() => window.print()}>Imprimir o guardar como PDF</Button>
      </div>
      <article className="rounded-xl border border-line bg-[#ffffff] p-6 text-[#1A1B18] shadow-md sm:p-10" aria-label="Constancia de capacitación">
        <p className="text-sm font-semibold uppercase tracking-wide">{estado.empresa?.nombre ?? "Mi empresa"}{estado.empresa ? ` · RUC ${estado.empresa.ruc}` : ""}</p>
        <h2 className="mt-2 text-s3">Constancia de capacitación en seguridad y salud en el trabajo</h2>
        <dl className="mt-4 grid gap-1 sm:grid-cols-2">
          <div><dt className="inline font-semibold">Tema: </dt><dd className="inline">{cap.tema}</dd></div>
          <div><dt className="inline font-semibold">Fecha: </dt><dd className="inline">{formatDate(cap.fecha)}</dd></div>
          <div><dt className="inline font-semibold">Duración: </dt><dd className="inline">{cap.horas} h</dd></div>
          <div><dt className="inline font-semibold">Capacitador: </dt><dd className="inline">{cap.capacitador}</dd></div>
        </dl>
        <table className="mt-5 w-full border-collapse text-left text-sm">
          <caption className="sr-only">Asistentes y firmas</caption>
          <thead><tr className="border-b-2 border-[#1A1B18]"><th scope="col" className="py-2 pr-3">Asistente</th><th scope="col" className="py-2 pr-3">DNI</th><th scope="col" className="py-2">Firma</th></tr></thead>
          <tbody>
            {filas.map(({ a, t }) => (
              <tr key={a.trabajadorId} className="border-b border-[#d6d3ca]">
                <td className="py-2 pr-3">{t ? nombreCompleto(t) : 'Persona eliminada'}</td>
                <td className="tnum py-2 pr-3">{t?.dni ?? '—'}</td>
                <td className="py-2">{a.firma ? <img src={a.firma} alt={`Firma de ${t ? nombreCompleto(t) : 'asistente'}`} className="h-10 w-40 object-contain object-left" /> : <span className="text-[#5b6b67]">Sin firmar</span>}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-6 text-xs text-[#5b6b67]">Formato referencial generado con Buen Pie. Debe ser revisado por un especialista en SST. No constituye certificación de cumplimiento.</p>
      </article>
    </div>
  );
}

export default function Capacitaciones() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const [nueva, setNueva] = useState(false);
  const [borrar, setBorrar] = useState<Capacitacion | null>(null);
  const [firmando, setFirmando] = useState<{ cap: Capacitacion; id: string } | null>(null);
  const [verId, setVerId] = useState<string | null>(null);
  const anio = new Date().getFullYear();
  const delAnio = estado.capacitaciones.filter((c) => c.fecha.startsWith(String(anio))).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const todas = [...estado.capacitaciones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const n = delAnio.length;
  const horas = Math.round(delAnio.reduce((a, c) => a + (Number(c.horas) || 0), 0) * 10) / 10;
  const asistencias = todas.reduce((a, c) => a + c.asistentes.length, 0);
  const pendientes = todas.reduce((a, c) => a + c.asistentes.filter((x) => !x.firma).length, 0);
  const ver = verId ? estado.capacitaciones.find((c) => c.id === verId) : undefined;

  if (ver) return <div className="grid gap-5"><Constancia cap={ver} onBack={() => setVerId(null)} /></div>;

  const firmar = (cap: Capacitacion, id: string, firma: string) => {
    guardar('capacitaciones', { ...cap, asistentes: cap.asistentes.map((a) => (a.trabajadorId === id && !a.firma ? { ...a, firma, firmadoEn: todayISO() } : a)) }, `Firma en capacitación: ${cap.tema}`);
    toast('Firma guardada.');
  };

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="capacitaciones" title="Capacitaciones" action={<><Button icon={<IconPlus />} onClick={() => setNueva(true)}>Registrar capacitación</Button></>}>
        La ley pide al menos {MINIMAS} capacitaciones al año. Deben darse en horario de trabajo y sin costo para el trabajador (la inducción al ingresar o al cambiar de puesto, de forma presencial). Registra cada una y recoge la firma en pantalla.
      </PageHero>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Seccion Icon={IconCheck} tono={n >= MINIMAS ? 'ok' : 'sun'} titulo={`Mínimo del ${anio}`} nota={n >= MINIMAS ? 'Ya cumples el mínimo este año.' : `Te faltan ${MINIMAS - n} para llegar al mínimo.`} id="h-min" style={delay(1)}>
          <div className="flex flex-wrap items-center gap-5">
            <Anillo valor={Math.min(n, MINIMAS)} max={MINIMAS} tam={104} etiqueta="Capacitaciones del año frente al mínimo" centro={`${n}/${MINIMAS}`} color={n >= MINIMAS ? 'var(--ss-ok)' : 'var(--ss-sun)'} />
            <ol aria-label="Casillas del mínimo anual" className="m-0 flex min-w-0 flex-1 list-none gap-2 p-0">
              {Array.from({ length: MINIMAS }, (_, i) => (
                <li key={i} aria-label={i < n ? `Capacitación ${i + 1}: hecha` : `Capacitación ${i + 1}: pendiente`} className={`grid h-16 min-w-0 flex-1 place-items-center rounded-xl border-2 ${i < n ? 'border-transparent bg-ok text-[#ffffff] shadow-md' : 'border-dashed border-line-strong text-muted'}`}>
                  {i < n ? <IconCheck width={26} height={26} /> : <span className="font-display text-lg font-extrabold">{i + 1}</span>}
                </li>
              ))}
            </ol>
          </div>
        </Seccion>
        <div className="grid grid-cols-2 gap-4">
          <Kpi Icon={IconClock} tono="accent" valor={`${horas} h`} etiqueta="Horas de formación" nota={`${todas.length} registradas`} style={delay(2)} />
          <Kpi Icon={IconPen} tono={pendientes ? 'bad' : 'ok'} valor={pendientes} etiqueta="Firmas pendientes" nota={`${asistencias} asistencias`} style={delay(3)} />
        </div>
      </div>

      {todas.length === 0 ? (
        <EmptyState title="Aún no registras capacitaciones" action={<Button icon={<IconPlus />} onClick={() => setNueva(true)}>Registrar la primera</Button>}>
          Anota el tema, quién la dictó y quiénes asistieron. Cada asistente firma en el celular o la tablet.
        </EmptyState>
      ) : (
        <ul className="grid gap-4">
          {todas.map((c, i) => {
            const firmados = c.asistentes.filter((a) => a.firma).length;
            return (
              <li key={c.id} className="enter" style={delay(Math.min(i + 2, 8))}>
                <Card as="article" aria-labelledby={`cap-${c.id}`} className={`!pl-7 ${filaCls(firmados === c.asistentes.length ? 'ok' : 'sun')}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 id={`cap-${c.id}`} className="text-s1">{c.tema}</h2>
                      <p className="text-sm text-muted">{formatDate(c.fecha)} · {c.horas} h · {c.capacitador}</p>
                    </div>
                    <p className={`rounded-pill px-3 py-1 text-sm font-semibold ${firmados === c.asistentes.length ? 'bg-ok-soft text-ok' : 'bg-warn-soft text-warn'}`}>{firmados} de {c.asistentes.length} firmaron</p>
                  </div>
                  <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                    {c.asistentes.map((a) => {
                      const t = estado.trabajadores.find((x) => x.id === a.trabajadorId);
                      const nom = t ? nombreCompleto(t) : 'Persona eliminada';
                      return (
                        <li key={a.trabajadorId} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface/60 px-3 py-2"><IconUsers aria-hidden width={18} height={18} className="shrink-0 text-muted" />
                          <span className="min-w-0 flex-1 truncate font-medium">{nom}</span>
                          {a.firma ? (
                            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ok"><IconCheck width={16} height={16} /> Firmó {a.firmadoEn ? formatDate(a.firmadoEn) : ''}</span>
                          ) : (
                            <Button variant="secondary" className="shrink-0 text-sm" aria-label={`Firmar por ${nom}`} onClick={() => setFirmando({ cap: c, id: a.trabajadorId })}>Firmar</Button>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                  <div className="no-print mt-4 flex flex-wrap justify-end gap-2">
                    <Button variant="secondary" icon={<IconFile />} onClick={() => setVerId(c.id)}>Constancia</Button>
                    <Button variant="ghost" icon={<IconTrash />} aria-label={`Eliminar capacitación ${c.tema}`} onClick={() => setBorrar(c)}>Eliminar</Button>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <p className="text-sm text-muted">La constancia es referencial: que la revise tu especialista SST antes de usarla como documento oficial.</p>

      <NuevaDialog open={nueva} onClose={() => setNueva(false)} onSave={(c) => { guardar('capacitaciones', c, `Capacitación: ${c.tema}`); toast('Capacitación registrada. Ahora recoge las firmas.'); }} />
      <FirmarDialog open={!!firmando} onClose={() => setFirmando(null)}
        nombre={(() => { const t = estado.trabajadores.find((x) => x.id === firmando?.id); return t ? nombreCompleto(t) : ''; })()}
        onSave={(f) => firmando && firmar(firmando.cap, firmando.id, f)} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar esta capacitación?" message={`Se eliminará «${borrar?.tema}» con sus firmas. Queda anotado en la bitácora.`}
        onConfirm={() => { if (borrar) { quitar('capacitaciones', borrar.id, `Capacitación: ${borrar.tema}`); toast('Capacitación eliminada.', 'info'); } }} />
    </div>
  );
}
