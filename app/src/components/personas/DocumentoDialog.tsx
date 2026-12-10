import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input, Select, Textarea } from '../ui/Field';
import { IconLock } from '../ui/icons';
import { tipoDoc, TIPOS_DOC } from '@/data/catalogo';
import type { Documento } from '@/data/modelo';

type Vals = { tipo: string; emision: string; vence: string; archivo: string; nota: string };
type Errs = Partial<Record<keyof Vals, string>>;

/** Alta y edición de un documento del legajo. En la demo el archivo no se sube: solo se guarda su nombre. */
export function DocumentoDialog({ open, onClose, onSave, existente, tipoInicial }: {
  open: boolean; onClose: () => void; existente?: Documento; tipoInicial?: string;
  onSave: (d: Omit<Documento, 'id' | 'trabajadorId'>) => void;
}) {
  const [v, setV] = useState<Vals>({ tipo: 'dni', emision: '', vence: '', archivo: '', nota: '' });
  const [e, setE] = useState<Errs>({});
  useEffect(() => {
    if (!open) return;
    setE({});
    setV(existente
      ? { tipo: existente.tipo, emision: existente.emision ?? '', vence: existente.vence ?? '', archivo: existente.archivo ?? '', nota: existente.nota ?? '' }
      : { tipo: tipoInicial ?? 'dni', emision: '', vence: '', archivo: '', nota: '' });
  }, [open, existente, tipoInicial]);
  const t = tipoDoc(v.tipo);
  const set = (k: keyof Vals) => (ev: { target: { value: string } }) => setV((x) => ({ ...x, [k]: ev.target.value }));

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const err: Errs = {};
    if (t.vence && !v.vence) err.vence = 'Este documento vence: indica hasta cuándo es válido.';
    if (v.emision && v.vence && v.vence < v.emision) err.vence = 'El vencimiento no puede ser anterior a la emisión.';
    setE(err);
    if (Object.keys(err).length) return;
    onSave({ tipo: v.tipo, emision: v.emision || undefined, vence: v.vence || undefined, archivo: v.archivo || undefined, nota: v.nota.trim() || undefined });
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} title={existente ? 'Editar documento' : 'Agregar documento'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-documento">Guardar</Button></>}>
      <form id="form-documento" onSubmit={enviar} noValidate className="grid gap-4">
        <Select label="Tipo de documento" value={v.tipo} onChange={set('tipo')}>
          {TIPOS_DOC.map((x) => <option key={x.id} value={x.id}>{x.nombre}</option>)}
        </Select>
        {(t.salud || t.soloRrhh) && (
          <p className="flex items-start gap-2 rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info">
            <IconLock className="mt-0.5 shrink-0" width={18} height={18} />
            {t.salud ? 'Dato de salud: lo ven solo el administrador y el supervisor SST. ' : 'Solo lo ve la administración. '}{t.nota}
          </p>
        )}
        {(v.tipo === 'emo_ingreso' || v.tipo === 'emo_periodico') && (
          <p role="note" className="rounded-lg bg-surface-2 px-4 py-3 text-sm text-muted">
            El examen médico ocupacional se repite como mínimo <strong>cada 2 años</strong> (más seguido si tu rubro es de alto riesgo, según el estándar del sector). Siempre lo paga la empresa. Guarda solo la aptitud y la fecha: nunca el diagnóstico.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Fecha de emisión" type="date" value={v.emision} onChange={set('emision')} />
          <Input label={t.vence ? 'Vence el' : 'Vence el (si aplica)'} type="date" value={v.vence} onChange={set('vence')} error={e.vence} hint={t.vence ? 'Con esta fecha te avisamos a 30, 15 y 7 días.' : undefined} />
        </div>
        <Input label="Archivo (PDF o foto)" type="file" accept=".pdf,image/*" hint="En la demo no se sube el archivo: solo se guarda su nombre."
          onChange={(ev) => setV((x) => ({ ...x, archivo: ev.target.files?.[0]?.name ?? x.archivo }))} />
        {v.archivo && <p className="-mt-2 text-sm text-muted">Archivo: <strong>{v.archivo}</strong></p>}
        <Textarea label="Nota (opcional)" value={v.nota} onChange={set('nota')} />
      </form>
    </Dialog>
  );
}
