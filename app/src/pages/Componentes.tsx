import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete } from '@/components/ui/Dialog';
import { Estado } from '@/components/ui/Estado';
import { Input, Select, Textarea } from '@/components/ui/Field';
import { EmptyState, ErrorState, LoadingList } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { formatDate, formatSoles } from '@/lib/format';

/** Catálogo vivo de componentes y estados (carga, vacío, error, éxito). Sirve de QA visual. */
export default function Componentes() {
  const toast = useToast();
  const [borrar, setBorrar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [dni, setDni] = useState('');
  const error = dni && !/^\d{8}$/.test(dni) ? 'El DNI tiene 8 números.' : undefined;
  const simular = () => { setCargando(true); setTimeout(() => { setCargando(false); toast('Listo. Guardamos los cambios.'); }, 1400); };

  return (
    <div className="grid gap-5">
      <h1 className="enter text-s4">Componentes y estados</h1>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card aria-labelledby="c-btn" className="enter">
          <h2 id="c-btn" className="mb-4 text-s2">Botones</h2>
          <div className="flex flex-wrap gap-3">
            <Button>Principal</Button>
            <Button variant="secondary">Secundario</Button>
            <Button variant="ghost">Texto</Button>
            <Button variant="danger" onClick={() => setBorrar(true)}>Eliminar…</Button>
            <Button loading={cargando} onClick={simular}>Guardar</Button>
            <Button disabled>Deshabilitado</Button>
          </div>
        </Card>
        <Card aria-labelledby="c-sem" className="enter">
          <h2 id="c-sem" className="mb-4 text-s2">Semáforo (ícono + texto)</h2>
          <div className="flex flex-wrap gap-3"><Estado estado="al-dia" /><Estado estado="por-vencer" /><Estado estado="vencido" /></div>
          <p className="mt-4 tnum text-muted">Formatos: {formatDate('2026-12-09')} · {formatSoles(5500)} · {formatSoles(1490)}</p>
        </Card>
        <Card aria-labelledby="c-form" className="enter">
          <h2 id="c-form" className="mb-4 text-s2">Formulario</h2>
          <div className="grid gap-4">
            <Input label="DNI" inputMode="numeric" value={dni} onChange={(e) => setDni(e.target.value)} hint="Solo números." error={error} />
            <Select label="Régimen laboral" defaultValue="general"><option value="general">General</option><option value="mype">Mype</option></Select>
            <Textarea label="Observaciones" hint="Opcional." />
          </div>
        </Card>
        <Card aria-labelledby="c-est" className="enter grid gap-4">
          <h2 id="c-est" className="text-s2">Estados</h2>
          <LoadingList rows={2} />
          <EmptyState title="Aún no hay trabajadores" action={<Button>Agregar al primero</Button>}>Agrega al primero y arma su legajo en 2 minutos.</EmptyState>
          <ErrorState action={<Button variant="secondary" onClick={() => toast('Reintentando…', 'info')}>Reintentar</Button>}>Tu información sigue aquí. Revisa tu conexión y vuelve a intentarlo.</ErrorState>
        </Card>
      </div>
      <ConfirmDelete open={borrar} onClose={() => setBorrar(false)} onConfirm={() => toast('Registro eliminado.', 'info')}
        title="Eliminar empresa" typeToConfirm="Taller Metálico Andes" message="Se archivarán sus datos. Los registros de conservación obligatoria no se pueden borrar." />
    </div>
  );
}
