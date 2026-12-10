import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { Input, Select } from '../ui/Field';
import { AREAS } from '@/data/catalogo';
import type { Trabajador } from '@/data/modelo';
import { todayISO } from '@/lib/format';
import { normalizarCelular, validarDni } from '@/lib/validators';

type Vals = { nombres: string; apellidos: string; dni: string; cargo: string; area: string; ingreso: string; celular: string };
type Errs = Partial<Record<keyof Vals, string>>;

const vacio = (): Vals => ({ nombres: '', apellidos: '', dni: '', cargo: '', area: AREAS[0], ingreso: todayISO(), celular: '' });

/** Alta y edición de un trabajador. `existente` rellena el formulario; `dnis` evita duplicados dentro de la empresa. */
export function TrabajadorDialog({ open, onClose, onSave, existente, dnis }: {
  open: boolean; onClose: () => void; existente?: Trabajador; dnis: string[];
  onSave: (t: Omit<Trabajador, 'id'>) => void;
}) {
  const [v, setV] = useState<Vals>(vacio());
  const [e, setE] = useState<Errs>({});
  useEffect(() => {
    if (!open) return;
    setE({});
    setV(existente ? { nombres: existente.nombres, apellidos: existente.apellidos, dni: existente.dni, cargo: existente.cargo, area: existente.area, ingreso: existente.ingreso, celular: existente.celular ?? '' } : vacio());
  }, [open, existente]);
  const set = (k: keyof Vals) => (ev: { target: { value: string } }) => setV((x) => ({ ...x, [k]: ev.target.value }));

  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const err: Errs = {};
    if (!v.nombres.trim()) err.nombres = 'Escribe el nombre.';
    if (!v.apellidos.trim()) err.apellidos = 'Escribe los apellidos.';
    if (!validarDni(v.dni)) err.dni = 'El DNI tiene 8 dígitos.';
    else if (dnis.includes(v.dni.trim()) && v.dni.trim() !== existente?.dni) err.dni = 'Ya hay un trabajador con este DNI.';
    if (!v.cargo.trim()) err.cargo = 'Indica el cargo.';
    if (!v.ingreso) err.ingreso = 'Indica la fecha de ingreso.';
    else if (v.ingreso > todayISO()) err.ingreso = 'La fecha de ingreso no puede ser futura.';
    if (v.celular.trim() && !normalizarCelular(v.celular)) err.celular = 'Un celular peruano tiene 9 dígitos y empieza con 9.';
    setE(err);
    if (Object.keys(err).length) return;
    onSave({ nombres: v.nombres.trim(), apellidos: v.apellidos.trim(), dni: v.dni.trim(), cargo: v.cargo.trim(), area: v.area, ingreso: v.ingreso, celular: v.celular.trim() || undefined });
    onClose();
  }

  return (
    <Dialog open={open} onClose={onClose} title={existente ? 'Editar trabajador' : 'Agregar trabajador'}
      footer={<><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" form="form-trabajador">Guardar</Button></>}>
      <form id="form-trabajador" onSubmit={enviar} noValidate className="grid gap-4 sm:grid-cols-2">
        <Input label="Nombres" value={v.nombres} onChange={set('nombres')} error={e.nombres} autoComplete="given-name" />
        <Input label="Apellidos" value={v.apellidos} onChange={set('apellidos')} error={e.apellidos} autoComplete="family-name" />
        <Input label="DNI" inputMode="numeric" maxLength={8} value={v.dni} onChange={set('dni')} error={e.dni} hint="8 dígitos." />
        <Input label="Celular (opcional)" inputMode="tel" value={v.celular} onChange={set('celular')} error={e.celular} hint="Para avisarle por WhatsApp." autoComplete="tel" />
        <Input label="Cargo" value={v.cargo} onChange={set('cargo')} error={e.cargo} />
        <Select label="Área" value={v.area} onChange={set('area')}>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>
        <Input label="Fecha de ingreso" type="date" value={v.ingreso} max={todayISO()} onChange={set('ingreso')} error={e.ingreso} className="sm:col-span-1" />
      </form>
    </Dialog>
  );
}
