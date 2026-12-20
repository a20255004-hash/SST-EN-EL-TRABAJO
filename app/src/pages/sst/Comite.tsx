import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { FirmaPad } from '@/components/ui/FirmaPad';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { IconAlert, IconCheck, IconEdit, IconFile, IconPlus, IconTrash, IconUsers, IconPen, IconCalendar } from '@/components/ui/icons';
import { Apilada, Kpi, Seccion, filaCls } from '@/components/ui/Panel';
import { PageHero } from '@/components/ui/PageHero';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { estadoComite, MAX_MIEMBROS, MIN_MIEMBROS, quorumDe, vigente } from '@/data/comite';
import type { MiembroComite, Reunion, RolComite } from '@/data/modelo';
import { activos, nombreCompleto } from '@/data/selectores';
import { uid, useDatos } from '@/data/store';
import { addDays, daysUntil, formatDate, todayISO } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);
const ROL: Record<RolComite, string> = { presidente: 'Presidente', secretario: 'Secretario', miembro: 'Miembro', supervisor: 'Supervisor de SST' };
const iniciales = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase();

function MiembroDialog({ open, onClose, onSave, existente, supervisor }: { open: boolean; onClose: () => void; onSave: (m: MiembroComite) => void; existente?: MiembroComite; supervisor: boolean }) {
  const { estado } = useDatos();
  const personas = activos(estado);
  const hoy = todayISO();
  const base = { quien: '', otro: '', representa: supervisor ? 'trabajadores' : 'empleador', rol: supervisor ? 'supervisor' : 'miembro', titular: 'si', desde: hoy, hasta: addDays(hoy, 730) };
  const [v, setV] = useState<Record<string, string>>(base);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!open) return;
    setErr({});
    setV(existente ? { quien: existente.trabajadorId ?? '__otro', otro: existente.trabajadorId ? '' : existente.nombre, representa: existente.representa, rol: existente.rol, titular: existente.titular ? 'si' : 'no', desde: existente.desde, hasta: existente.hasta } : base);
  }, [open, existente]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (k: string) => (e: { target: { value: string } }) => setV((x) => ({ ...x, [k]: e.target.value }));
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    const persona = personas.find((p) => p.id === v.quien);
    const nombre = persona ? nombreCompleto(persona) : v.otro.trim();
    if (!nombre) er.quien = 'Elige a la persona o escribe su nombre.';
    if (!v.desde || !v.hasta) er.hasta = 'Indica cuándo empieza y termina el mandato.';
    else if (v.hasta <= v.desde) er.hasta = 'El fin del mandato debe ser posterior al inicio.';
    else if (daysUntil(v.hasta, v.desde) < 360 || daysUntil(v.hasta, v.desde) > 735) er.hasta = 'El mandato dura de 1 a 2 años.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ id: existente?.id ?? uid(), nombre, trabajadorId: persona?.id, representa: v.representa as MiembroComite['representa'], rol: v.rol as RolComite, titular: v.titular === 'si', desde: v.desde, hasta: v.hasta });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title={existente ? 'Editar miembro' : supervisor ? 'Registrar al supervisor de SST' : 'Agregar miembro'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-miembro">Guardar</Button></>}>
      <form id="form-miembro" onSubmit={enviar} noValidate className="grid gap-4">
        <Select label="Persona" value={v.quien} onChange={set('quien')} error={err.quien}>
          <option value="">Elige…</option>
          {personas.map((p) => <option key={p.id} value={p.id}>{nombreCompleto(p)}</option>)}
          <option value="__otro">Otra persona (escribir nombre)…</option>
        </Select>
        {v.quien === '__otro' && <Input label="Nombre completo" value={v.otro} onChange={set('otro')} error={err.quien} />}
        {!supervisor && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Representa a" value={v.representa} onChange={set('representa')} hint="La mitad por el empleador y la mitad por los trabajadores.">
              <option value="empleador">El empleador</option><option value="trabajadores">Los trabajadores</option>
            </Select>
            <Select label="Cargo en el comité" value={v.rol} onChange={set('rol')} hint="El presidente y el secretario los elige el propio comité.">
              <option value="miembro">Miembro</option><option value="presidente">Presidente</option><option value="secretario">Secretario</option>
            </Select>
          </div>
        )}
        {!supervisor && (
          <Select label="Condición" value={v.titular} onChange={set('titular')}><option value="si">Titular</option><option value="no">Suplente</option></Select>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Inicio del mandato" type="date" value={v.desde} onChange={set('desde')} />
          <Input label="Fin del mandato" type="date" value={v.hasta} onChange={set('hasta')} error={err.hasta} hint="De 1 a 2 años." />
        </div>
        <p className="text-sm text-muted">{supervisor ? 'Con menos de 20 trabajadores, los propios trabajadores eligen al Supervisor de SST.' : 'Elección y acta de instalación: sigue el procedimiento de la RM 245-2021-TR con tu especialista SST.'}</p>
      </form>
    </Dialog>
  );
}

function ReunionDialog({ open, onClose, onSave }: { open: boolean; onClose: () => void; onSave: (r: Reunion) => void }) {
  const { estado } = useDatos();
  const hoy = todayISO();
  const vig = estado.miembros.filter((m) => vigente(m, hoy));
  const [v, setV] = useState({ tipo: 'ordinaria', fecha: hoy, lugar: '', agenda: '', acuerdos: '' });
  const [sel, setSel] = useState<string[]>([]);
  const [err, setErr] = useState<Record<string, string>>({});
  useEffect(() => { if (open) { setV({ tipo: 'ordinaria', fecha: todayISO(), lugar: '', agenda: '', acuerdos: '' }); setSel(vig.map((m) => m.id)); setErr({}); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const titulares = vig.filter((m) => m.titular).length;
  const necesarios = Math.floor(titulares / 2) + 1;
  function enviar(e: FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!v.fecha) er.fecha = 'Indica la fecha.';
    if (v.agenda.trim().length < 5) er.agenda = 'Anota los temas que se vieron.';
    if (v.acuerdos.trim().length < 5) er.acuerdos = 'Anota al menos un acuerdo.';
    if (sel.length === 0) er.sel = 'Marca quiénes asistieron.';
    setErr(er);
    if (Object.keys(er).length) return;
    onSave({ id: uid(), tipo: v.tipo as Reunion['tipo'], fecha: v.fecha, lugar: v.lugar.trim() || undefined, agenda: v.agenda.trim(), acuerdos: v.acuerdos.trim(), asistentes: sel.map((miembroId) => ({ miembroId })) });
    onClose();
  }
  return (
    <Dialog open={open} onClose={onClose} title="Registrar reunión del comité"
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-reunion">Guardar acta</Button></>}>
      <form id="form-reunion" onSubmit={enviar} noValidate className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Tipo" value={v.tipo} onChange={(e) => setV({ ...v, tipo: e.target.value })} hint="Ordinaria: una vez al mes. Extraordinaria: p. ej. ante un accidente mortal.">
            <option value="ordinaria">Ordinaria (mensual)</option><option value="extraordinaria">Extraordinaria</option>
          </Select>
          <Input label="Fecha" type="date" value={v.fecha} onChange={(e) => setV({ ...v, fecha: e.target.value })} error={err.fecha} />
        </div>
        <Input label="Lugar (opcional)" value={v.lugar} onChange={(e) => setV({ ...v, lugar: e.target.value })} />
        <Textarea label="Temas tratados" value={v.agenda} onChange={(e) => setV({ ...v, agenda: e.target.value })} error={err.agenda} />
        <Textarea label="Acuerdos" value={v.acuerdos} onChange={(e) => setV({ ...v, acuerdos: e.target.value })} error={err.acuerdos} />
        <fieldset className="grid gap-2">
          <legend className="font-semibold">Asistentes</legend>
          <div className="grid gap-1 rounded-lg border border-line p-2">
            {vig.map((m) => (
              <label key={m.id} className="hit flex items-center gap-3">
                <input type="checkbox" className="size-5 accent-[var(--ss-brand)]" checked={sel.includes(m.id)} onChange={(e) => setSel(e.target.checked ? [...sel, m.id] : sel.filter((x) => x !== m.id))} />
                {m.nombre} <span className="text-sm text-muted">· {ROL[m.rol]}</span>
              </label>
            ))}
          </div>
          <p className={`text-sm font-medium ${sel.length >= necesarios ? 'text-ok' : 'text-warn'}`}>
            Quórum: se necesitan {necesarios} de {titulares} titulares (la mitad más uno). Hay {sel.length}{sel.length >= necesarios ? '. Se cumple.' : '. Aún no se cumple.'}
          </p>
          {err.sel && <p role="alert" className="text-sm font-medium text-bad">{err.sel}</p>}
        </fieldset>
      </form>
    </Dialog>
  );
}

function Acta({ r, onBack }: { r: Reunion; onBack: () => void }) {
  const { estado } = useDatos();
  const q = quorumDe(r, estado.miembros);
  return (
    <div className="grid gap-4">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Button variant="secondary" onClick={onBack}>Volver a la lista</Button>
        <Button icon={<IconFile />} onClick={() => window.print()}>Imprimir o guardar como PDF</Button>
      </div>
      <article className="rounded-xl border border-line bg-[#ffffff] p-6 text-[#1A1B18] shadow-md sm:p-10" aria-label="Acta de reunión del comité">
        <p className="text-sm font-semibold uppercase tracking-wide">{estado.empresa?.nombre}{estado.empresa ? ` · RUC ${estado.empresa.ruc}` : ''}</p>
        <h2 className="mt-2 text-s3">Acta de reunión {r.tipo === 'ordinaria' ? 'ordinaria' : 'extraordinaria'} del Comité de Seguridad y Salud en el Trabajo</h2>
        <p className="mt-2"><strong>Fecha:</strong> {formatDate(r.fecha)}{r.lugar ? ` · ${r.lugar}` : ''}</p>
        <p className="mt-1"><strong>Quórum:</strong> {q.hay ? 'Sí hay quórum' : 'No hay quórum'} ({q.presentes} presentes; se necesitan {q.necesarios}, la mitad más uno de los titulares).</p>
        <h3 className="mt-5 text-s1">Temas tratados</h3><p className="whitespace-pre-line">{r.agenda}</p>
        <h3 className="mt-5 text-s1">Acuerdos</h3><p className="whitespace-pre-line">{r.acuerdos}</p>
        <table className="mt-6 w-full border-collapse text-left text-sm">
          <caption className="sr-only">Asistentes y firmas</caption>
          <thead><tr className="border-b-2 border-[#1A1B18]"><th scope="col" className="py-2 pr-3">Miembro</th><th scope="col" className="py-2 pr-3">Cargo</th><th scope="col" className="py-2">Firma</th></tr></thead>
          <tbody>
            {r.asistentes.map((a) => {
              const m = estado.miembros.find((x) => x.id === a.miembroId);
              return (
                <tr key={a.miembroId} className="border-b border-[#d6d3ca]">
                  <td className="py-2 pr-3">{m?.nombre ?? 'Miembro eliminado'}</td><td className="py-2 pr-3">{m ? ROL[m.rol] : '—'}</td>
                  <td className="py-2">{a.firma ? <img src={a.firma} alt={`Firma de ${m?.nombre ?? 'miembro'}`} className="h-10 w-40 object-contain object-left" /> : <span className="text-[#5b6b67]">Sin firmar</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-6 text-xs text-[#5b6b67]">Formato referencial generado con Buen Pie; debe ser revisado por un especialista en SST. No constituye certificación de cumplimiento. Confirma si, además, debes asentar el acta en el libro de actas del comité.</p>
      </article>
    </div>
  );
}

export default function Comite() {
  const { estado, guardar, quitar } = useDatos();
  const toast = useToast();
  const hoy = todayISO();
  const c = estadoComite(estado, hoy);
  const sup = c.organo === 'supervisor';
  const [miembro, setMiembro] = useState<{ m?: MiembroComite } | null>(null);
  const [borrarM, setBorrarM] = useState<MiembroComite | null>(null);
  const [nueva, setNueva] = useState(false);
  const [borrarR, setBorrarR] = useState<Reunion | null>(null);
  const [firmando, setFirmando] = useState<{ r: Reunion; id: string } | null>(null);
  const [firma, setFirma] = useState<string | null>(null);
  const [verId, setVerId] = useState<string | null>(null);
  const ver = verId ? estado.reuniones.find((r) => r.id === verId) : undefined;
  const reuniones = [...estado.reuniones].sort((a, b) => b.fecha.localeCompare(a.fecha));
  const miembros = [...estado.miembros].sort((a, b) => Number(vigente(b, hoy)) - Number(vigente(a, hoy)) || a.nombre.localeCompare(b.nombre));
  const firmasTotal = reuniones.reduce((a, r) => a + r.asistentes.length, 0);
  const firmasHechas = reuniones.reduce((a, r) => a + r.asistentes.filter((x) => x.firma).length, 0);
  useEffect(() => { if (firmando) setFirma(null); }, [firmando]);

  if (ver) return <div className="grid gap-5"><Acta r={ver} onBack={() => setVerId(null)} /></div>;

  const aviso = c.organo === 'comite'
    ? `Con ${c.trabajadores} trabajadores te corresponde un Comité de SST paritario: de ${MIN_MIEMBROS} a ${MAX_MIEMBROS} miembros titulares (la mitad por el empleador y la mitad elegida por los trabajadores), con mandato de 1 a 2 años. Se reúne una vez al mes y el quórum es la mitad más uno. No constituirlo es una infracción grave.`
    : `Con ${c.trabajadores} trabajadores (menos de 20) no se exige un comité: te corresponde un Supervisor de SST elegido por los trabajadores. Desde 20 trabajadores, pasa a ser un comité.`;

  return (
    <div className="grid gap-5">
      <Volver to="/sst">Seguridad y salud</Volver>
      <PageHero tema="comite" eyebrow="Ley 29783, art. 29 y 30" title={sup ? 'Supervisor de SST' : 'Comité de SST y actas'}
        action={<>{sup ? <Button icon={<IconPlus />} onClick={() => setMiembro({})}>Registrar supervisor</Button> : <><Button variant="secondary" icon={<IconPlus />} onClick={() => setMiembro({})}>Agregar miembro</Button><Button icon={<IconPlus />} onClick={() => setNueva(true)} disabled={c.vigentes.length === 0}>Registrar reunión</Button></>}</>}>
        {aviso}
      </PageHero>

      {c.problemas.length > 0 && (
        <ul className="enter m-0 grid list-none gap-2 p-0" style={delay(1)} aria-label="Pendientes de organización">
          {c.problemas.map((p) => <li key={p} role="note" className="flex items-start gap-2 rounded-lg bg-warn-soft px-4 py-3 text-sm font-medium text-warn"><IconAlert className="mt-0.5 shrink-0" width={18} height={18} />{p}</li>)}
        </ul>
      )}
      {!sup && c.vigentes.length > 0 && !c.reunionEsteMes && (
        <p role="note" className="enter flex items-start gap-2 rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info" style={delay(1)}><IconAlert className="mt-0.5 shrink-0" width={18} height={18} />Aún no registras la reunión ordinaria de este mes.</p>
      )}

      {miembros.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3">
            <Kpi Icon={IconUsers} tono="ink" valor={c.vigentes.length} etiqueta={sup ? 'Supervisor vigente' : 'Miembros vigentes'} nota={sup ? 'Elegido por los trabajadores' : `${MIN_MIEMBROS} a ${MAX_MIEMBROS} titulares`} destacado style={delay(1)} />
            <Kpi Icon={IconCalendar} tono="sun" valor={c.reunionesAnio} etiqueta="Reuniones este año" nota={c.reunionEsteMes ? 'Ya hubo una este mes' : 'Falta la de este mes'} style={delay(2)} />
            <Kpi Icon={IconPen} tono="ok" valor={`${firmasHechas}/${firmasTotal}`} etiqueta="Firmas en actas" nota="Asistentes que firmaron" style={delay(3)} />
          </div>
          {!sup && (
            <Seccion Icon={IconUsers} tono="accent" titulo="Paridad del comité" nota="La mitad por el empleador y la mitad por los trabajadores" id="h-paridad" style={delay(2)}>
              <Apilada titulo="Miembros vigentes por representación" partes={[
                { id: 'emp', etiqueta: 'Empleador', valor: c.vigentes.filter((m) => m.representa === 'empleador').length, color: 'var(--ss-accent)' },
                { id: 'trab', etiqueta: 'Trabajadores', valor: c.vigentes.filter((m) => m.representa !== 'empleador').length, color: 'var(--ss-brand)' },
              ]} alto={18} />
            </Seccion>
          )}
        </div>
      )}

      <section aria-labelledby="h-miembros" className="grid gap-3">
        <h2 id="h-miembros" className="text-s2">{sup ? 'Supervisor registrado' : 'Miembros'}</h2>
        {miembros.length === 0 ? (
          <EmptyState tema="comite" title={sup ? 'Aún no registras al supervisor' : 'Aún no registras a los miembros'} action={<Button icon={<IconPlus />} onClick={() => setMiembro({})}>{sup ? 'Registrar supervisor' : 'Agregar al primero'}</Button>}>
            {sup ? 'Anota a la persona que eligieron los trabajadores y las fechas de su mandato.' : 'Agrega a los representantes del empleador y de los trabajadores, con su cargo y las fechas del mandato.'}
          </EmptyState>
        ) : (
          <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {miembros.map((m, i) => {
              const vig = vigente(m, hoy);
              return (
                <li key={m.id} className="enter" style={delay(Math.min(i + 2, 8))}>
                  <Card as="article" className={`modulo h-full !p-4 !pl-6 ${filaCls(vig ? 'ok' : 'bad')}`} aria-label={m.nombre}>
                    <div className="flex items-start gap-3">
                      <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-pill font-display font-extrabold ${m.representa === 'empleador' ? 'bg-accent-soft text-accent' : 'bg-brand-soft text-brand'}`}>{iniciales(m.nombre)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold leading-tight">{m.nombre}</p>
                        <p className="text-sm text-muted">{ROL[m.rol]}{!sup ? ` · ${m.representa === 'empleador' ? 'Empleador' : 'Trabajadores'}${m.titular ? '' : ' · suplente'}` : ''}</p>
                      </div>
                    </div>
                    <p className={`mt-3 inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-semibold ${vig ? 'bg-ok-soft text-ok' : 'bg-bad-soft text-bad'}`}>
                      {vig ? <IconCheck width={14} height={14} /> : <IconAlert width={14} height={14} />}{vig ? 'Mandato vigente' : 'Mandato vencido'} · hasta {formatDate(m.hasta)}
                    </p>
                    <div className="mt-2 flex justify-end gap-1">
                      <Button variant="ghost" icon={<IconEdit />} aria-label={`Editar a ${m.nombre}`} onClick={() => setMiembro({ m })}>Editar</Button>
                      <Button variant="ghost" icon={<IconTrash />} aria-label={`Quitar a ${m.nombre}`} onClick={() => setBorrarM(m)}>Quitar</Button>
                    </div>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {!sup && (
        <section aria-labelledby="h-reuniones" className="grid gap-3">
          <h2 id="h-reuniones" className="text-s2">Reuniones y actas</h2>
          {reuniones.length === 0 ? (
            <EmptyState tema="comite" title="Aún no hay actas" action={c.vigentes.length ? <Button icon={<IconPlus />} onClick={() => setNueva(true)}>Registrar la primera reunión</Button> : undefined}>
              Registra cada reunión mensual con sus acuerdos y la firma de los asistentes. Primero agrega a los miembros.
            </EmptyState>
          ) : (
            <ul className="m-0 grid list-none gap-4 p-0">
              {reuniones.map((r, i) => {
                const q = quorumDe(r, estado.miembros);
                const firmadas = r.asistentes.filter((a) => a.firma).length;
                return (
                  <li key={r.id} className="enter" style={delay(Math.min(i + 2, 8))}>
                    <Card as="article" aria-labelledby={`r-${r.id}`} className={`!pl-7 ${filaCls(q.hay ? 'ok' : 'bad')}`}>
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <h3 id={`r-${r.id}`} className="text-s1">Reunión {r.tipo === 'ordinaria' ? 'ordinaria' : 'extraordinaria'} · {formatDate(r.fecha)}</h3>
                          <p className="text-sm text-muted">{r.lugar ? `${r.lugar} · ` : ''}{r.asistentes.length} asistentes</p>
                        </div>
                        <span className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-sm font-semibold ${q.hay ? 'bg-ok-soft text-ok' : 'bg-bad-soft text-bad'}`}>
                          {q.hay ? <IconCheck width={16} height={16} /> : <IconAlert width={16} height={16} />}{q.hay ? 'Hay quórum' : 'Sin quórum'} ({q.presentes}/{q.necesarios})
                        </span>
                      </div>
                      <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div><dt className="text-sm font-semibold text-muted">Temas</dt><dd>{r.agenda}</dd></div>
                        <div><dt className="text-sm font-semibold text-muted">Acuerdos</dt><dd>{r.acuerdos}</dd></div>
                      </dl>
                      <div className="mt-3">
                        <p className="text-sm font-semibold text-muted">Firmas: {firmadas} de {r.asistentes.length}</p>
                        <ul className="no-print m-0 mt-2 flex list-none flex-wrap gap-2 p-0">
                          {r.asistentes.map((a) => {
                            const m = estado.miembros.find((x) => x.id === a.miembroId);
                            return a.firma
                              ? <li key={a.miembroId} className="inline-flex items-center gap-1.5 rounded-pill bg-ok-soft px-3 py-1 text-sm font-medium text-ok"><IconCheck width={14} height={14} />{m?.nombre.split(' ')[0]}<span className="sr-only"> firmó</span></li>
                              : <li key={a.miembroId}><Button variant="secondary" className="!py-1 text-sm" aria-label={`Firmar: ${m?.nombre ?? "miembro"}`} onClick={() => setFirmando({ r, id: a.miembroId })}>Firmar: {m?.nombre.split(' ')[0]}</Button></li>;
                          })}
                        </ul>
                      </div>
                      <div className="no-print mt-4 flex flex-wrap justify-end gap-2">
                        <Button variant="secondary" icon={<IconFile />} onClick={() => setVerId(r.id)}>Ver acta</Button>
                        <Button variant="ghost" icon={<IconTrash />} aria-label={`Eliminar acta del ${formatDate(r.fecha)}`} onClick={() => setBorrarR(r)}>Eliminar</Button>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
      <p className="text-sm text-muted">Referencial. La constitución del comité, la elección y las actas siguen el procedimiento que te indique tu especialista SST (RM 245-2021-TR).</p>

      <MiembroDialog open={!!miembro} onClose={() => setMiembro(null)} existente={miembro?.m} supervisor={sup}
        onSave={(m) => { guardar('miembros', m, `Miembro del comité: ${m.nombre}`); toast('Guardado.'); }} />
      <ReunionDialog open={nueva} onClose={() => setNueva(false)} onSave={(r) => { guardar('reuniones', r, `Reunión del comité ${formatDate(r.fecha)}`); toast('Acta registrada.'); }} />
      <Dialog open={!!firmando} onClose={() => setFirmando(null)} title={`Firma de ${estado.miembros.find((m) => m.id === firmando?.id)?.nombre ?? ''}`}
        footer={<><Button variant="secondary" onClick={() => setFirmando(null)}>Cancelar</Button><Button disabled={!firma} onClick={() => {
          if (firmando && firma) {
            guardar('reuniones', { ...firmando.r, asistentes: firmando.r.asistentes.map((a) => (a.miembroId === firmando.id && !a.firma ? { ...a, firma, firmadoEn: todayISO() } : a)) }, `Firma en acta ${formatDate(firmando.r.fecha)}`);
            toast('Firma guardada.'); setFirmando(null);
          }
        }}>Guardar firma</Button></>}>
        {firmando && <FirmaPad key={firmando.id} nombre={estado.miembros.find((m) => m.id === firmando.id)?.nombre} onChange={setFirma} />}
        <p className="mt-3 text-sm text-muted">Una vez guardada, la firma no se puede editar.</p>
      </Dialog>
      <ConfirmDelete open={!!borrarM} onClose={() => setBorrarM(null)} title="¿Quitar a esta persona?" message="Se quita del comité. Las actas ya registradas se conservan. Queda anotado en la bitácora."
        onConfirm={() => { if (borrarM) { quitar('miembros', borrarM.id, `Miembro del comité: ${borrarM.nombre}`); toast('Miembro quitado.', 'info'); } }} />
      <ConfirmDelete open={!!borrarR} onClose={() => setBorrarR(null)} title="¿Eliminar esta acta?" message="Se eliminará el acta con sus firmas. Queda anotado en la bitácora."
        onConfirm={() => { if (borrarR) { quitar('reuniones', borrarR.id, `Acta ${formatDate(borrarR.fecha)}`); toast('Acta eliminada.', 'info'); } }} />
    </div>
  );
}
