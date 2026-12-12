import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { DocumentoDialog } from '@/components/personas/DocumentoDialog';
import { TrabajadorDialog } from '@/components/personas/TrabajadorDialog';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete } from '@/components/ui/Dialog';
import { Estado } from '@/components/ui/Estado';
import { IconAlert, IconArrowLeft, IconEdit, IconFile, IconLock, IconPlus, IconTrash, IconWhatsapp } from '@/components/ui/icons';
import { useToast } from '@/components/ui/Toast';
import type { Documento } from '@/data/modelo';
import { completitud, legajoDe, nombreCompleto } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { daysUntil, describeDays, formatDate, semaforo } from '@/lib/format';
import { enlaceWhatsApp, formatearCelular, normalizarCelular } from '@/lib/validators';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

function antiguedad(iso: string): string {
  const d = -daysUntil(iso);
  if (d < 31) return 'menos de un mes';
  const meses = Math.floor(d / 30.4375);
  if (meses < 12) return `${meses} ${meses === 1 ? 'mes' : 'meses'}`;
  const a = Math.floor(meses / 12), m = meses % 12;
  return `${a} ${a === 1 ? 'año' : 'años'}${m ? ` y ${m} ${m === 1 ? 'mes' : 'meses'}` : ''}`;
}

export default function PersonaDetalle() {
  const { id } = useParams();
  const nav = useNavigate();
  const toast = useToast();
  const { estado, editarTrabajador, darDeBaja, agregarDoc, editarDoc, quitarDoc } = useDatos();
  const t = estado.trabajadores.find((x) => x.id === id && !x.eliminadoEn);
  const [editando, setEditando] = useState(false);
  const [baja, setBaja] = useState(false);
  const [docDlg, setDocDlg] = useState<{ existente?: Documento; tipo?: string } | null>(null);
  const [borrar, setBorrar] = useState<Documento | null>(null);
  if (!t) return <Navigate to="/personas" replace />;

  const c = completitud(estado, t.id);
  const legajo = legajoDe(estado, t.id);
  const faltan = legajo.filter((f) => f.falta);
  const conCel = !!normalizarCelular(t.celular);

  return (
    <div className="grid gap-5">
      <Link to="/personas" className="hit inline-flex w-fit items-center gap-2 rounded-pill pr-3 font-semibold text-brand hover:bg-brand-soft"><IconArrowLeft />Personas</Link>

      <Card tone="hero" className="enter rounded-tr-[5rem]" style={delay(0)} aria-labelledby="h-persona">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar t={t} size={68} />
          <div className="min-w-0 flex-1">
            <h1 id="h-persona" className="text-s3">{nombreCompleto(t)}</h1>
            <p className="font-medium">{t.cargo} · {t.area}</p>
            <p className="text-sm opacity-90">DNI {t.dni} · ingresó el {formatDate(t.ingreso)} ({antiguedad(t.ingreso)}){t.celular ? ` · ${formatearCelular(t.celular)}` : ''}</p>
          </div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div>
            <p className="mb-1.5 text-sm font-semibold">Legajo mínimo: {c.hechos} de {c.total} documentos obligatorios</p>
            <div role="progressbar" aria-label="Legajo mínimo" aria-valuemin={0} aria-valuemax={c.total} aria-valuenow={c.hechos} className="h-3 overflow-hidden rounded-pill bg-[rgb(255_255_255/0.25)]">
              <div className="h-full rounded-pill bg-[#ffffff] transition-[width] duration-[var(--ss-dur-count)] ease-out" style={{ width: `${c.pct}%` }} />
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {conCel && (
              <a href={enlaceWhatsApp(t.celular, `Hola ${t.nombres.split(' ')[0]}, te escribimos de ${estado.empresa?.nombre ?? 'tu empresa'}.`)} target="_blank" rel="noopener"
                className="hit inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-4 font-semibold text-[#1A1B18] shadow-md hover:shadow-lg"><IconWhatsapp />WhatsApp</a>
            )}
            <button type="button" onClick={() => setEditando(true)} className="hit inline-flex items-center gap-2 rounded-pill border-2 border-[rgb(255_255_255/0.7)] px-4 font-semibold hover:bg-[#ffffff]/15"><IconEdit />Editar</button>
          </div>
        </div>
      </Card>

      {faltan.length > 0 && (
        <p role="note" className="enter flex items-start gap-2 rounded-lg bg-warn-soft px-4 py-3 font-medium text-warn" style={delay(1)}>
          <IconAlert className="mt-0.5 shrink-0" width={18} height={18} />
          Falta cargar: {faltan.map((f) => f.tipo.nombre).join(' · ')}.
        </p>
      )}

      <Card className="enter" style={delay(2)} aria-labelledby="h-legajo">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="h-legajo" className="text-s2">Legajo digital</h2>
          <Button icon={<IconPlus />} onClick={() => setDocDlg({})}>Agregar documento</Button>
        </div>
        <ul className="m-0 grid list-none gap-3 p-0">
          {legajo.filter((f) => f.docs.length > 0 || f.tipo.obligatorio).map((f) => (
            <li key={f.tipo.id} className="grid gap-2 rounded-lg bg-surface-2 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="flex items-center gap-2 font-semibold">
                  {f.tipo.nombre}
                  {(f.tipo.salud || f.tipo.soloRrhh) && <span className="inline-flex items-center gap-1 rounded-pill bg-info-soft px-2 py-0.5 text-xs font-semibold text-info"><IconLock width={12} height={12} />{f.tipo.salud ? 'Salud' : 'Solo admin'}</span>}
                </p>
                {f.falta ? (
                  <span className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-pill bg-bad-soft px-3 py-1 text-sm font-semibold text-bad"><IconAlert width={16} height={16} />Falta</span>
                    <Button variant="secondary" className="text-sm" icon={<IconPlus />} onClick={() => setDocDlg({ tipo: f.tipo.id })}>Cargar</Button>
                  </span>
                ) : f.docs.length === 0 ? (
                  <Button variant="ghost" className="text-sm" icon={<IconPlus />} onClick={() => setDocDlg({ tipo: f.tipo.id })}>Cargar</Button>
                ) : null}
              </div>
              {f.docs.map((d) => {
                const dias = d.vence ? daysUntil(d.vence) : null;
                return (
                  <div key={d.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2">
                    <div className="grid gap-0.5 text-sm">
                      <span className="flex items-center gap-2 text-muted"><IconFile width={16} height={16} />{d.archivo ?? 'Sin archivo'}</span>
                      <span className="text-muted">
                        {d.emision ? `Emitido ${formatDate(d.emision)}` : 'Sin fecha de emisión'}
                        {d.vence && dias !== null ? ` · ${describeDays(dias)} (${formatDate(d.vence)})` : ''}
                      </span>
                      {d.nota && <span className="text-muted">Nota: {d.nota}</span>}
                    </div>
                    <div className="flex items-center gap-1">
                      {dias !== null && <Estado estado={semaforo(dias)} className="mr-1" />}
                      <button type="button" aria-label={`Editar ${f.tipo.nombre}`} onClick={() => setDocDlg({ existente: d })} className="hit grid place-items-center rounded-pill text-muted hover:bg-surface hover:text-brand"><IconEdit /></button>
                      <button type="button" aria-label={`Eliminar ${f.tipo.nombre}`} onClick={() => setBorrar(d)} className="hit grid place-items-center rounded-pill text-muted hover:bg-bad-soft hover:text-bad"><IconTrash /></button>
                    </div>
                  </div>
                );
              })}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">En el EMO se registra solo la aptitud, nunca diagnósticos. Los datos de salud los ven únicamente el administrador y el supervisor SST.</p>
      </Card>

      <div className="enter flex justify-end" style={delay(3)}>
        <Button variant="secondary" icon={<IconTrash />} onClick={() => setBaja(true)}>Dar de baja</Button>
      </div>

      <TrabajadorDialog open={editando} onClose={() => setEditando(false)} existente={t} dnis={estado.trabajadores.filter((x) => !x.eliminadoEn).map((x) => x.dni)}
        onSave={(v) => { editarTrabajador({ ...t, ...v }); toast('Datos guardados.'); }} />
      <DocumentoDialog open={!!docDlg} onClose={() => setDocDlg(null)} existente={docDlg?.existente} tipoInicial={docDlg?.tipo}
        onSave={(v) => { if (docDlg?.existente) editarDoc({ ...docDlg.existente, ...v }); else agregarDoc({ ...v, trabajadorId: t.id }); toast('Documento guardado en el legajo.'); }} />
      <ConfirmDelete open={!!borrar} onClose={() => setBorrar(null)} title="¿Eliminar este documento?"
        message={<>Se quitará «{borrar ? legajoDe(estado, t.id).find((f) => f.tipo.id === borrar.tipo)?.tipo.nombre : ''}» del legajo de {t.nombres}. Queda anotado en la bitácora.</>}
        onConfirm={() => { if (borrar) { quitarDoc(borrar.id); toast('Documento eliminado.', 'info'); } }} />
      <ConfirmDelete open={baja} onClose={() => setBaja(false)} title={`¿Dar de baja a ${t.nombres}?`} typeToConfirm={t.dni} confirmLabel="Dar de baja"
        message="Dejará de aparecer en tu equipo y sus vencimientos, pero su legajo se conserva por el plazo de ley. No se borra nada de forma definitiva."
        onConfirm={() => { darDeBaja(t.id); toast(`${t.nombres} fue dado de baja. Su legajo se conserva.`, 'info'); nav('/personas'); }} />
    </div>
  );
}
