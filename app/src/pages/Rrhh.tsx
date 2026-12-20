import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { IconAlert, IconBriefcase, IconCalendar, IconCheck, IconClock, IconInfo } from '@/components/ui/icons';
import { Kpi, Seccion, filaCls } from '@/components/ui/Panel';
import { MESES } from '@/data/catalogo';
import { PageHero } from '@/components/ui/PageHero';
import { useToast } from '@/components/ui/Toast';
import { REGIMENES } from '@/data/catalogo';
import type { Regimen } from '@/data/modelo';
import { uid, useDatos } from '@/data/store';
import { daysUntil, describeDays, formatDate, todayISO } from '@/lib/format';
import { obligacionesDe, RECORDATORIOS_RRHH, type ObligacionRrhh } from '@/lib/rrhh';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Rrhh() {
  const { estado, guardar, quitar, guardarEmpresa } = useDatos();
  const toast = useToast();
  const hoy = todayISO();
  const anio = Number(hoy.slice(0, 4));
  const regimen: Regimen = estado.empresa?.regimen ?? 'general';
  const lista = obligacionesDe(regimen, anio);
  const hecho = (o: ObligacionRrhh) => estado.rrhh.find((r) => r.clave === o.clave);
  const proxima = lista.find((o) => o.aplica && !hecho(o) && o.fecha >= hoy);
  const [marcando, setMarcando] = useState<ObligacionRrhh | null>(null);
  const [fecha, setFecha] = useState(hoy);
  const [nota, setNota] = useState('');
  const aplican = lista.filter((o) => o.aplica);
  const cumplidas = aplican.filter((o) => hecho(o)).length;
  const regInfo = REGIMENES.find((r) => r.id === regimen)!;

  return (
    <div className="grid gap-5">
      <PageHero tema="rrhh" eyebrow="Sin cálculo de planilla" title="RR. HH. ligero">
        Un calendario con las fechas de CTS y gratificaciones que te tocan según tu régimen, para que no se te pasen. No calculamos montos: eso lo hace tu contador.
      </PageHero>

      <Card className="enter flex flex-wrap items-end gap-4" style={delay(1)} aria-labelledby="h-regimen">
        <div className="grid min-w-[16rem] flex-1 gap-1">
          <h2 id="h-regimen" className="text-s1">Tu régimen laboral</h2>
          <p className="text-sm text-muted">{regInfo.detalle} El régimen depende de tus ventas anuales, no de cuántas personas trabajan contigo.</p>
        </div>
        {estado.empresa && (
          <div className="w-full sm:w-72">
            <Select label="Régimen" value={regimen} onChange={(e) => { guardarEmpresa({ ...estado.empresa!, regimen: e.target.value as Regimen }); toast('Régimen actualizado.'); }}>
              {REGIMENES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </Select>
          </div>
        )}
      </Card>

      {regimen === 'micro' && (
        <p role="note" className="enter flex items-start gap-2 rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info" style={delay(2)}>
          <IconInfo className="mt-0.5 shrink-0" width={18} height={18} />
          Como microempresa inscrita en el REMYPE no te corresponden CTS ni gratificaciones (salvo trabajadores contratados antes de tu inscripción). Si no estás inscrito, te rige el régimen general: cámbialo arriba.
        </p>
      )}

      {proxima && (
        <Card tone="hero" className="enter" style={delay(2)} aria-labelledby="h-prox">
          <p className="text-sm font-bold uppercase tracking-widest opacity-90">Lo que viene</p>
          <h2 id="h-prox" className="mt-1 text-s3">{proxima.titulo}</h2>
          <p className="mt-1 text-s1 font-semibold">{formatDate(proxima.fecha)} · {(() => { const d = daysUntil(proxima.fecha, hoy); return d === 0 ? 'es hoy' : d === 1 ? 'falta 1 día' : `faltan ${d} días`; })()}</p>
          {proxima.diaNoLaborable && <p className="mt-2 max-w-prose text-sm">{proxima.diaNoLaborable}</p>}
          <Button variant="secondary" className="mt-4 !border-[#ffffff] !bg-[#ffffff] !text-[#1A1B18]" onClick={() => { setMarcando(proxima); setFecha(hoy); setNota(''); }}>Marcar como cumplida</Button>
        </Card>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <div className="grid grid-cols-2 gap-4">
          <Kpi Icon={IconBriefcase} tono="ink" valor={aplican.length} etiqueta="Fechas que te tocan" nota={`Régimen ${regInfo.nombre.toLowerCase()}`} destacado style={delay(2)} />
          <Kpi Icon={IconCheck} tono="ok" valor={cumplidas} etiqueta="Cumplidas" nota={`${aplican.length - cumplidas} pendientes`} style={delay(3)} />
        </div>
        <Seccion Icon={IconCalendar} tono="accent" titulo={`Tu año ${anio} de un vistazo`} nota="CTS en amarillo, gratificaciones en naranja" id="h-linea" style={delay(3)}>
          <ol aria-label="Fechas por mes" className="m-0 grid list-none grid-cols-6 gap-1.5 p-0 sm:grid-cols-12">
            {MESES.map((m, i) => {
              const aqui = lista.filter((o) => o.aplica && Number(o.fecha.slice(5, 7)) - 1 === i);
              const mesHoy = Number(hoy.slice(5, 7)) - 1 === i;
              return (
                <li key={m} aria-label={`${m}: ${aqui.length ? aqui.map((o) => o.titulo).join(', ') : 'sin fechas'}`} className={`grid min-w-0 content-start justify-items-center gap-1.5 rounded-lg px-1 pb-2 pt-1.5 ${mesHoy ? 'bg-sun-soft ring-2 ring-sun' : 'bg-surface-2/60'}`}>
                  <span className={`text-[11px] font-bold uppercase ${mesHoy ? 'text-ink' : 'text-muted'}`}>{m.slice(0, 3)}</span>
                  <span className="grid min-h-[2.5rem] content-end justify-items-center gap-1">
                    {aqui.length === 0 ? <span aria-hidden className="size-1.5 rounded-full bg-line-strong/50" /> : aqui.map((o) => (
                      <span key={o.clave} aria-hidden className={`grid size-6 place-items-center rounded-full text-[#ffffff] ${hecho(o) ? 'bg-ok' : o.tipo === 'cts' ? 'bg-sun !text-[#3d2a00]' : 'bg-accent'}`}>{hecho(o) ? <IconCheck width={13} height={13} /> : <IconCalendar width={13} height={13} />}</span>
                    ))}
                  </span>
                </li>
              );
            })}
          </ol>
        </Seccion>
      </div>

      <section aria-labelledby="h-cal" className="grid gap-3">
        <h2 id="h-cal" className="text-s2">Calendario {anio}</h2>
        <ol className="m-0 grid list-none gap-4 p-0 md:grid-cols-2">
          {lista.map((o, i) => {
            const h = hecho(o);
            const dias = daysUntil(o.fecha, hoy);
            const vencida = o.aplica && !h && dias < 0;
            return (
              <li key={o.clave} className="enter" style={delay(i + 3)}>
                <Card as="article" aria-labelledby={`o-${o.clave}`} className={`h-full !pl-7 ${filaCls(!o.aplica ? 'ink' : h ? 'ok' : vencida ? 'bad' : 'sun')} ${!o.aplica ? 'opacity-80' : ''}`}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span aria-hidden className={`grid size-12 shrink-0 place-items-center rounded-lg font-display font-extrabold ${o.tipo === 'cts' ? 'bg-brand-soft text-brand' : 'bg-accent-soft text-accent'}`}><IconCalendar width={24} height={24} /></span>
                      <div>
                        <h3 id={`o-${o.clave}`} className="text-s1">{o.titulo}</h3>
                        <p className="text-sm text-muted">Hasta el <strong className="text-ink">{formatDate(o.fecha)}</strong> · periodo {o.periodo}</p>
                      </div>
                    </div>
                    {!o.aplica ? <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface-2 px-3 py-1 text-sm font-semibold text-muted">No te corresponde</span>
                      : h ? <span className="inline-flex items-center gap-1.5 rounded-pill bg-ok-soft px-3 py-1 text-sm font-semibold text-ok"><IconCheck width={16} height={16} />Cumplida el {formatDate(h.cumplidoEn)}</span>
                      : vencida ? <span className="inline-flex items-center gap-1.5 rounded-pill bg-bad-soft px-3 py-1 text-sm font-semibold text-bad"><IconAlert width={16} height={16} />Fecha pasada sin marcar</span>
                      : <span className="inline-flex items-center gap-1.5 rounded-pill bg-warn-soft px-3 py-1 text-sm font-semibold text-warn"><IconClock width={16} height={16} />{describeDays(dias)}</span>}
                  </div>
                  <p className="mt-3 text-sm">{o.detalle}</p>
                  {o.aplica && o.diaNoLaborable && <p className="mt-2 flex items-start gap-2 text-sm font-medium text-warn"><IconAlert className="mt-0.5 shrink-0" width={16} height={16} />{o.diaNoLaborable}</p>}
                  {h?.nota && <p className="mt-2 text-sm text-muted">Nota: {h.nota}</p>}
                  {o.aplica && (
                    <div className="mt-3 flex justify-end">
                      {h ? <Button variant="ghost" onClick={() => { quitar('rrhh', h.id, `${o.titulo} (${formatDate(o.fecha)})`); toast('Se quitó la marca.', 'info'); }}>Deshacer</Button>
                        : <Button variant="secondary" icon={<IconCheck />} onClick={() => { setMarcando(o); setFecha(hoy); setNota(''); }}>Marcar como cumplida</Button>}
                    </div>
                  )}
                </Card>
              </li>
            );
          })}
        </ol>
        <p className="text-sm text-muted">Referencial: confirma plazos y montos con tu contador. Si la fecha cae en día no laborable, no la movemos por ti.</p>
      </section>

      <section aria-labelledby="h-rec" className="grid gap-3">
        <h2 id="h-rec" className="text-s2">Para tener presente</h2>
        <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-3">
          {RECORDATORIOS_RRHH.map((r) => (
            <li key={r.titulo}><Card tone="soft" className="h-full !p-4"><h3 className="text-s1">{r.titulo}</h3><p className="mt-1 text-sm">{r.texto}</p></Card></li>
          ))}
        </ul>
      </section>

      <Dialog open={!!marcando} onClose={() => setMarcando(null)} title="Marcar como cumplida"
        footer={<><Button variant="secondary" onClick={() => setMarcando(null)}>Cancelar</Button><Button onClick={() => {
          if (marcando) { guardar('rrhh', { id: uid(), clave: marcando.clave, cumplidoEn: fecha, nota: nota.trim() || undefined }, `${marcando.titulo} (${formatDate(marcando.fecha)})`); toast('Marcada como cumplida.'); setMarcando(null); }
        }}>Guardar</Button></>}>
        {marcando && <div className="grid gap-4">
          <p className="font-semibold">{marcando.titulo} · {formatDate(marcando.fecha)}</p>
          <Input label="Fecha en que se cumplió" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          <Textarea label="Nota (opcional)" value={nota} onChange={(e) => setNota(e.target.value)} hint="Por ejemplo: «Pagado con la planilla de noviembre» o «No aplicaba: empresa nueva»." />
        </div>}
      </Dialog>
    </div>
  );
}
