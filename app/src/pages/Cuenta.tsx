import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmDelete, Dialog } from '@/components/ui/Dialog';
import { Input, Select } from '@/components/ui/Field';
import { PageHero } from '@/components/ui/PageHero';
import { useToast } from '@/components/ui/Toast';
import { IconArrowRight, IconBuilding, IconEdit, IconFile, IconInfo, IconLock, IconShield, IconTrash, IconUsers } from '@/components/ui/icons';
import { Baldosa } from '@/components/sitio/Visuales';
import { Seccion } from '@/components/ui/Panel';
import { REGIMENES, RUBROS } from '@/data/catalogo';
import { totalTrabajadores } from '@/data/comite';
import type { Empresa, Estado, Regimen } from '@/data/modelo';
import { DIAS_DE_PRUEBA, diasDePrueba, planPara, precioMensual } from '@/data/planes';
import { activos } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { descargarTexto } from '@/lib/descarga';
import { formatDate, formatSoles, todayISO } from '@/lib/format';
import { nombreRespaldo, validarRespaldo } from '@/lib/respaldo';
import { validarRuc } from '@/lib/validators';

const Dato = ({ k, v }: { k: string; v: string }) => <div><dt className="text-sm font-semibold text-muted">{k}</dt><dd className="m-0 font-medium">{v || '—'}</dd></div>;

function EditarEmpresa({ empresa, onClose, onSave }: { empresa: Empresa; onClose: () => void; onSave: (e: Empresa) => void }) {
  const [v, setV] = useState({ nombre: empresa.nombre, ruc: empresa.ruc, rubro: empresa.rubro, regimen: empresa.regimen as Regimen, trabajadores: String(empresa.trabajadores), contacto: empresa.contacto ?? '' });
  const [e, setE] = useState<Partial<Record<'nombre' | 'ruc' | 'trabajadores', string>>>({});
  const set = (k: keyof typeof v) => (ev: { target: { value: string } }) => setV((x) => ({ ...x, [k]: ev.target.value }));
  function enviar(ev: FormEvent) {
    ev.preventDefault();
    const err: typeof e = {};
    if (v.nombre.trim().length < 3) err.nombre = 'Escribe la razón social o el nombre de tu negocio.';
    if (!validarRuc(v.ruc)) err.ruc = 'Revisa el RUC: tiene 11 dígitos y empieza con 10 o 20.';
    const n = Number(v.trabajadores);
    if (!Number.isInteger(n) || n < 1 || n > 5000) err.trabajadores = 'Indica un número entre 1 y 5,000.';
    setE(err);
    if (Object.keys(err).length) return;
    onSave({ ...empresa, nombre: v.nombre.trim(), ruc: v.ruc.trim(), rubro: v.rubro, regimen: v.regimen, trabajadores: n, contacto: v.contacto.trim() || undefined });
  }
  return (
    <form id="form-empresa" onSubmit={enviar} className="grid gap-4">
      <Input label="Razón social o nombre" value={v.nombre} onChange={set('nombre')} error={e.nombre} autoComplete="organization" />
      <Input label="RUC" value={v.ruc} onChange={set('ruc')} error={e.ruc} inputMode="numeric" maxLength={11} />
      <Select label="Rubro" value={v.rubro} onChange={set('rubro')}>{RUBROS.map((r) => <option key={r}>{r}</option>)}</Select>
      <Select label="Tamaño (según REMYPE)" value={v.regimen} onChange={set('regimen')} hint="Se define por tus ventas anuales y exige estar inscrito en el REMYPE.">{REGIMENES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}</Select>
      <Input label="Trabajadores" value={v.trabajadores} onChange={set('trabajadores')} error={e.trabajadores} inputMode="numeric" />
      <Input label="Contacto (opcional)" value={v.contacto} onChange={set('contacto')} autoComplete="email" />
      <div className="flex flex-wrap justify-end gap-3"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit">Guardar cambios</Button></div>
    </form>
  );
}

/** «Mi empresa»: datos, plan que corresponde, prueba, copia de seguridad y borrado de datos. */
export default function Cuenta() {
  const { estado, guardarEmpresa, restaurar, salirDelEjemplo } = useDatos();
  const toast = useToast();
  const nav = useNavigate();
  const archivo = useRef<HTMLInputElement>(null);
  const [editando, setEditando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [pendiente, setPendiente] = useState<Estado | null>(null);
  const emp = estado.empresa;
  if (!emp) return null;

  const hoy = todayISO();
  const activa = activos(estado).length;
  const declarados = totalTrabajadores(estado);
  const plan = planPara(Math.max(1, declarados));
  const demo = estado.modo === 'demo';
  const dias = demo ? null : diasDePrueba(emp.creadaEn, hoy);
  const limite = plan.hasta === Infinity ? null : plan.hasta;
  const uso = limite ? Math.min(100, Math.round((activa / limite) * 100)) : 0;
  const registros = estado.iperc.length + estado.plan.length + estado.capacitaciones.length + estado.epp.length + estado.eventos.length + estado.miembros.length + estado.reuniones.length + estado.rrhh.length;
  const kb = Math.max(1, Math.round(JSON.stringify(estado).length / 1024));

  function exportar() {
    descargarTexto(nombreRespaldo(hoy), JSON.stringify(estado, null, 2), 'application/json');
    toast('Copia de seguridad descargada. Guárdala en un lugar seguro.');
  }

  async function elegirArchivo(f?: File) {
    if (!f) return;
    try {
      if (f.size > 8 * 1024 * 1024) throw new Error('El archivo es demasiado grande para ser una copia de Buen Pie.');
      const r = validarRespaldo(JSON.parse(await f.text()));
      if (!r.ok) throw new Error(r.error);
      setPendiente(r.estado);
    } catch (err) {
      toast(err instanceof SyntaxError ? 'Ese archivo no es una copia válida (no se pudo leer).' : (err as Error).message, 'info');
    } finally {
      if (archivo.current) archivo.current.value = '';
    }
  }

  return (
    <div className="grid gap-5">
      <PageHero tema="cuenta" eyebrow="Mi empresa" title={emp.nombre}
        action={<Button variant="secondary" icon={<IconEdit />} onClick={() => setEditando(true)}>Editar datos</Button>}>
        Aquí ves el plan que te corresponde, cómo va tu prueba y puedes llevarte una copia de tus datos.
      </PageHero>

      <div className="grid gap-5 lg:grid-cols-6">
        <Seccion Icon={IconBuilding} tono="accent" titulo="Datos de la empresa" id="h-datos" className="lg:col-span-3" style={{ '--i': 1 } as React.CSSProperties}>
          <dl className="m-0 grid gap-4 sm:grid-cols-2">
            <Dato k="RUC" v={emp.ruc} /><Dato k="Rubro" v={emp.rubro} />
            <Dato k="Tamaño (REMYPE)" v={REGIMENES.find((r) => r.id === emp.regimen)?.nombre ?? ''} />
            <Dato k="Trabajadores declarados" v={String(emp.trabajadores)} />
            <Dato k="Contacto" v={emp.contacto ?? ''} />
            <Dato k="En Buen Pie desde" v={emp.creadaEn ? formatDate(emp.creadaEn) : demo ? 'Empresa de ejemplo' : ''} />
          </dl>
        </Seccion>

        <Card tone="hero" className="enter lg:col-span-3" style={{ '--i': 2 } as React.CSSProperties}>
          <p className="text-sm font-bold uppercase tracking-widest opacity-90">Plan que te corresponde</p>
          <p className="mt-1 font-display text-s4 font-extrabold">{plan.nombre}</p>
          <p className="opacity-95">{formatSoles(precioMensual(Math.max(1, declarados)))} al mes + IGV · {plan.organo}</p>
          <div className="mt-4 grid gap-1.5">
            <div className="flex items-baseline justify-between text-sm font-semibold"><span>Trabajadores activos</span><span className="tnum">{activa}{limite ? ` de ${limite}` : ''}</span></div>
            <div className="h-3 overflow-hidden rounded-pill bg-[#ffffff33]" role="img" aria-label={limite ? `${activa} de ${limite} trabajadores del plan` : `${activa} trabajadores`}><div className="h-full rounded-pill bg-[#ffffff] transition-[width] duration-[var(--ss-dur-slow)]" style={{ width: `${limite ? Math.max(activa ? 4 : 0, uso) : 100}%` }} /></div>
          </div>
          <Link to="/precios" className="hit mt-4 inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-5 font-bold text-[#1A1B18] shadow-lg hover:-translate-y-0.5">Ver planes y precios<IconArrowRight /></Link>
        </Card>

        <Card className="enter lg:col-span-2" style={{ '--i': 3 } as React.CSSProperties}>
          <h2 className="text-s1">Tu prueba</h2>
          {demo ? <p className="mt-2 text-muted">Estás en la empresa de ejemplo: aquí la prueba no corre. Empieza con tus datos para activarla.</p>
            : dias === null ? <p className="mt-2 text-muted">Esta empresa no tiene fecha de creación registrada, así que no podemos contar la prueba.</p>
            : <>
              <p className="tnum mt-2 font-display text-s4 font-extrabold text-brand">{dias} {dias === 1 ? 'día' : 'días'}</p>
              <div className="mt-2 h-2.5 overflow-hidden rounded-pill bg-line" role="img" aria-label={`Quedan ${dias} de ${DIAS_DE_PRUEBA} días`}><div className="h-full rounded-pill bg-brand" style={{ width: `${(dias / DIAS_DE_PRUEBA) * 100}%` }} /></div>
              <p className="mt-2 text-sm text-muted">de {DIAS_DE_PRUEBA}. Hoy no se cobra nada y no se bloquea ningún registro.</p>
            </>}
        </Card>

        <Card className="enter lg:col-span-4" style={{ '--i': 4 } as React.CSSProperties}>
          <h2 className="text-s1">Copia de seguridad</h2>
          <p className="mt-1 text-muted">Tus datos viven en este navegador. Si borras los datos del navegador o cambias de equipo, se pierden: descarga una copia cada mes y guárdala en un lugar seguro.</p>
          <dl className="m-0 mt-4 grid grid-cols-3 gap-3 text-center">
            {([[activa, 'personas', IconUsers, 'sun'], [estado.documentos.length, 'documentos', IconFile, 'accent'], [registros, 'registros SST', IconShield, 'ok']] as const).map(([n, t, Ic, tono]) => <div key={t} className="grid justify-items-center gap-1 rounded-xl border border-line bg-surface/60 p-3"><Baldosa Icon={Ic} tono={tono} className="!size-9 !rounded-lg" /><dt className="sr-only">{t}</dt><dd className="m-0"><span className="tnum block font-display text-s3 font-extrabold">{n}</span><span className="text-sm text-muted">{t}</span></dd></div>)}
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button icon={<IconFile />} onClick={exportar}>Descargar copia (.json)</Button>
            <Button variant="secondary" onClick={() => archivo.current?.click()}>Restaurar desde un archivo</Button>
            <input ref={archivo} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Archivo de copia de seguridad" onChange={(e) => elegirArchivo(e.target.files?.[0])} />
            <span className="text-sm text-muted">Ocupa unos {kb} KB.</span>
          </div>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted"><IconLock width={16} height={16} className="mt-0.5 shrink-0" />La copia contiene datos personales de tu equipo (DNI, celulares y la aptitud médica). Trátala con cuidado y no la compartas.</p>
        </Card>

        <Card className="enter border-bad lg:col-span-6" style={{ '--i': 5 } as React.CSSProperties}>
          <h2 className="text-s1">Borrar todos mis datos</h2>
          <p className="mt-1 max-w-prose text-muted">Elimina de este navegador la empresa, el equipo y todos los registros. No se puede deshacer; descarga antes una copia si quieres conservarlos.</p>
          <Button variant="danger" className="mt-4" icon={<IconTrash />} onClick={() => setBorrando(true)}>Borrar todo</Button>
        </Card>
      </div>

      <p role="note" className="flex items-start gap-2 rounded-lg bg-brand-soft px-4 py-3 text-sm font-medium text-brand"><IconInfo className="mt-0.5 shrink-0" width={18} height={18} />Los precios y la prueba son referenciales: el cobro en línea llegará más adelante y nunca bloqueará el acceso a tus registros legales.</p>

      <Dialog open={editando} onClose={() => setEditando(false)} title="Editar datos de la empresa">
        <EditarEmpresa empresa={emp} onClose={() => setEditando(false)} onSave={(e) => { guardarEmpresa(e); setEditando(false); toast('Datos actualizados.'); }} />
      </Dialog>

      <Dialog open={!!pendiente} onClose={() => setPendiente(null)} title="¿Reemplazar tus datos?"
        footer={<><Button variant="secondary" onClick={() => setPendiente(null)}>Cancelar</Button><Button onClick={() => { if (pendiente) { restaurar(pendiente); toast('Copia restaurada.'); } setPendiente(null); }}>Sí, reemplazar</Button></>}>
        <p>Vas a reemplazar todos los datos actuales por los de la copia de <strong>{pendiente?.empresa?.nombre}</strong> ({pendiente?.trabajadores.length} personas, {pendiente?.documentos.length} documentos). Lo que tienes ahora se perderá.</p>
      </Dialog>

      <ConfirmDelete open={borrando} onClose={() => setBorrando(false)} title="¿Borrar todos tus datos?" typeToConfirm={emp.nombre} confirmLabel="Borrar todo"
        message="Se eliminarán la empresa, el equipo y todos los registros de este navegador. Esta acción no se puede deshacer."
        onConfirm={() => { salirDelEjemplo(); toast('Se borraron tus datos.', 'info'); nav('/'); }} />
    </div>
  );
}
