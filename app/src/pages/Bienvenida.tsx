import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Field';
import { IconArrowLeft, IconArrowRight, IconBuilding, IconCheck, IconUsers } from '@/components/ui/icons';
import { useToast } from '@/components/ui/Toast';
import { REGIMENES, RUBROS } from '@/data/catalogo';
import type { Regimen } from '@/data/modelo';
import { useDatos } from '@/data/store';
import { validarRuc } from '@/lib/validators';

const PASOS = ['Tu empresa', 'Tu equipo', 'Listo'] as const;

export default function Bienvenida() {
  const { guardarEmpresa, estado } = useDatos();
  const toast = useToast();
  const nav = useNavigate();
  const [paso, setPaso] = useState(0);
  const [v, setV] = useState({ nombre: '', ruc: '', rubro: RUBROS[0], trabajadores: '', regimen: 'general' as Regimen, contacto: '' });
  const [e, setE] = useState<Partial<Record<'nombre' | 'ruc' | 'trabajadores', string>>>({});
  const set = (k: keyof typeof v) => (ev: { target: { value: string } }) => setV((x) => ({ ...x, [k]: ev.target.value }));

  function siguiente(ev: FormEvent) {
    ev.preventDefault();
    if (paso === 0) {
      const err: typeof e = {};
      if (v.nombre.trim().length < 3) err.nombre = 'Escribe la razón social o el nombre de tu negocio.';
      if (!validarRuc(v.ruc)) err.ruc = 'Revisa el RUC: tiene 11 dígitos y empieza con 10 o 20.';
      setE(err);
      if (Object.keys(err).length) return;
      setPaso(1);
    } else if (paso === 1) {
      const n = Number(v.trabajadores);
      if (!Number.isInteger(n) || n < 1 || n > 5000) { setE({ trabajadores: 'Indica cuántas personas trabajan contigo (un número entre 1 y 5,000).' }); return; }
      setE({});
      setPaso(2);
    }
  }

  function terminar() {
    guardarEmpresa({ nombre: v.nombre.trim(), ruc: v.ruc.trim(), rubro: v.rubro, regimen: v.regimen, trabajadores: Number(v.trabajadores), contacto: v.contacto.trim() || undefined }, { vaciar: true });
    toast('Tu empresa está lista. Empieza agregando a tu equipo.');
    nav('/personas');
  }

  const enDemo = estado.modo === 'demo';
  return (
    <div className="mx-auto grid max-w-2xl gap-5">
      <div className="enter grid gap-1">
        <p className="text-sm font-semibold uppercase tracking-widest text-brand">Paso {paso + 1} de {PASOS.length}</p>
        <h1 className="text-s4">{paso === 0 ? 'Cuéntanos de tu empresa' : paso === 1 ? '¿Cuántas personas son?' : 'Todo listo para empezar'}</h1>
        <ol aria-label="Progreso" className="m-0 mt-2 flex list-none gap-2 p-0">
          {PASOS.map((p, i) => (
            <li key={p} aria-current={i === paso ? 'step' : undefined} className="flex-1">
              <div className={`h-2 rounded-pill transition-[background] duration-[var(--ss-dur-base)] ${i <= paso ? 'bg-brand' : 'bg-line'}`} />
              <span className={`mt-1.5 block text-sm ${i === paso ? 'font-semibold text-ink' : 'text-muted'}`}>{p}</span>
            </li>
          ))}
        </ol>
      </div>

      {enDemo && <p role="note" className="rounded-lg bg-info-soft px-4 py-3 text-sm font-medium text-info">Estás explorando la empresa de ejemplo. Al terminar, se reemplaza por la tuya y empiezas con todo vacío.</p>}

      <Card className="enter">
        {paso < 2 ? (
          <form onSubmit={siguiente} noValidate className="grid gap-4">
            {paso === 0 && (<>
              <div className="flex items-center gap-3 text-brand"><IconBuilding width={28} height={28} /><p className="font-semibold text-ink">Datos básicos</p></div>
              <Input label="Razón social o nombre del negocio" value={v.nombre} onChange={set('nombre')} error={e.nombre} autoComplete="organization" />
              <Input label="RUC" inputMode="numeric" maxLength={11} value={v.ruc} onChange={set('ruc')} error={e.ruc} hint="11 dígitos. Lo validamos con el dígito verificador." />
              <Select label="¿A qué se dedican?" value={v.rubro} onChange={set('rubro')} hint="Nos ayuda a sugerirte peligros y plantillas de tu rubro.">{RUBROS.map((r) => <option key={r}>{r}</option>)}</Select>
            </>)}
            {paso === 1 && (<>
              <div className="flex items-center gap-3 text-brand"><IconUsers width={28} height={28} /><p className="font-semibold text-ink">Tu equipo</p></div>
              <Input label="Número de trabajadores" inputMode="numeric" value={v.trabajadores} onChange={set('trabajadores')} error={e.trabajadores} hint="Incluye a todos, también a los que están a prueba." />
              <Input label="WhatsApp o correo de contacto (opcional)" value={v.contacto} onChange={set('contacto')} hint="Para ti, no para tu equipo." />
              <p className="text-sm text-muted">Con esto sabemos qué obligaciones te tocan. A partir de 20 trabajadores corresponde un Comité de SST paritario (de 4 a 12 miembros: la mitad elegida por los trabajadores y la mitad designada por la empresa) y el Reglamento Interno de SST. Con menos de 20, basta un Supervisor de SST elegido por los trabajadores.</p>
            </>)}
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              {paso > 0 ? <Button variant="secondary" icon={<IconArrowLeft />} onClick={() => setPaso(paso - 1)}>Atrás</Button> : <span />}
              <Button type="submit" icon={<IconArrowRight />}>Continuar</Button>
            </div>
          </form>
        ) : (
          <div className="grid gap-4">
            <dl className="m-0 grid gap-3 sm:grid-cols-2">
              {[['Empresa', v.nombre], ['RUC', v.ruc], ['Rubro', v.rubro], ['Trabajadores', v.trabajadores]].map(([k, val]) => (
                <div key={k} className="rounded-lg bg-surface-2 p-3.5"><dt className="text-sm text-muted">{k}</dt><dd className="m-0 font-semibold">{val}</dd></div>
              ))}
            </dl>
            <Select label="Régimen laboral" value={v.regimen} onChange={set('regimen')} hint={`${REGIMENES.find((r) => r.id === v.regimen)?.detalle} El régimen depende de tus ventas anuales, no de cuántas personas trabajan contigo. Confírmalo con tu contador.`}>
              {REGIMENES.map((r) => <option key={r.id} value={r.id}>{r.nombre}</option>)}
            </Select>
            <ul className="m-0 grid list-none gap-2 p-0 text-sm">
              {['Agrega a tu equipo (nombre, DNI y cargo).', 'Carga los documentos de cada legajo.', 'Mira tus vencimientos y avisa por WhatsApp.'].map((s) => (
                <li key={s} className="flex items-start gap-2"><IconCheck className="mt-0.5 shrink-0 text-ok" width={18} height={18} />{s}</li>
              ))}
            </ul>
            <div className="flex flex-wrap justify-between gap-3 pt-2">
              <Button variant="secondary" icon={<IconArrowLeft />} onClick={() => setPaso(1)}>Atrás</Button>
              <Button onClick={terminar}>Empezar con mis datos</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
