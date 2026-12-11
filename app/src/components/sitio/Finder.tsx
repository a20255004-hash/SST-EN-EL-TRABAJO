import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Segmented } from '../ui/Segmented';
import { IconArrowRight, IconBriefcase, IconCalendar, IconFile, IconInfo, IconShield, IconUsers } from '../ui/icons';
import { MAX_MIEMBROS, MIN_MIEMBROS, organoDe } from '@/data/comite';
import type { Regimen } from '@/data/modelo';
import { calcularMulta } from '@/data/multas';
import { DIAS_DE_PRUEBA, planPara, precioMensual } from '@/data/planes';
import { formatSoles } from '@/lib/format';
import { obligacionesDe } from '@/lib/rrhh';

const PRESETS = [5, 12, 25, 60, 150];

/**
 * «¿Qué te toca?»: con la cantidad de trabajadores y el tamaño de la empresa, muestra lo que la ley suele pedir.
 * Es una orientación general: el caso concreto lo confirma un especialista.
 */
export function Finder() {
  const id = useId();
  const [valor, setValor] = useState('25');
  const [regimen, setRegimen] = useState<Regimen>('pequena');
  const n = Math.max(1, Math.min(5000, Math.floor(Number(valor) || 1)));
  const organo = organoDe(n);
  const plan = planPara(n);
  const rrhh = useMemo(() => obligacionesDe(regimen, new Date().getFullYear()).find((o) => o.tipo === 'cts'), [regimen]);
  const grati = useMemo(() => obligacionesDe(regimen, new Date().getFullYear()).find((o) => o.tipo === 'gratificacion'), [regimen]);
  const multa = calcularMulta(regimen, 'grave', n);

  const tiles: { Icon: typeof IconShield; titulo: string; texto: string; nota?: string; ancho?: string }[] = [
    organo === 'comite'
      ? { Icon: IconUsers, titulo: 'Comité de SST paritario', texto: `De ${MIN_MIEMBROS} a ${MAX_MIEMBROS} miembros: la mitad elegida por los trabajadores y la otra mitad designada por la empresa. Mandato de 1 a 2 años y una reunión al mes.`, nota: 'Ley 29783 art. 29 · R.M. 245-2021-TR', ancho: 'sm:col-span-2' }
      : { Icon: IconUsers, titulo: 'Supervisor de SST', texto: 'Con menos de 20 trabajadores te toca un Supervisor de SST, elegido por los propios trabajadores.', nota: 'Ley 29783 art. 30 · R.M. 245-2021-TR', ancho: 'sm:col-span-2' },
    { Icon: IconFile, titulo: n >= 20 ? 'Reglamento Interno (RISST)' : 'Reglamento Interno: aún no obligatorio', texto: n >= 20 ? 'Debes tener un Reglamento Interno de SST y entregarlo a cada trabajador, con un cargo de recepción.' : 'Se vuelve obligatorio desde 20 trabajadores. Igual conviene tener reglas claras por escrito.', nota: 'Ley 29783 art. 34' },
    { Icon: IconCalendar, titulo: '4 capacitaciones al año', texto: 'Como mínimo, más la inducción a quien ingresa. Cada una con registro y firma de quienes asistieron.', nota: 'Ley 29783 art. 35' },
    { Icon: IconShield, titulo: 'Registros y matriz IPERC', texto: 'Matriz de identificación de peligros y evaluación de riesgos, registros de accidentes, exámenes médicos, inspecciones y capacitaciones.', nota: 'Reglamento art. 32 y 33 · Las MYPE pueden usar registros simplificados (R.M. 085-2013-TR): confírmalo con tu especialista.' },
    { Icon: IconBriefcase, titulo: regimen === 'micro' ? 'Sin CTS ni gratificaciones' : 'CTS y gratificaciones', texto: regimen === 'micro' ? 'La microempresa inscrita en el REMYPE no paga CTS ni gratificaciones. Si no estás inscrito, rige el régimen general.' : `${rrhh?.detalle} Fechas: 15 de mayo y 15 de noviembre (CTS); 15 de julio y 15 de diciembre (gratificaciones).`, nota: regimen === 'micro' ? undefined : grati?.titulo ? 'No movemos fechas: si cae en fin de semana, confírmalo con tu contador.' : undefined },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
      <div className="vidrio grid content-start gap-5 rounded-xl p-5 shadow-md sm:p-6">
        <div className="grid gap-2">
          <label htmlFor={id} className="font-semibold">¿Cuántas personas trabajan contigo?</label>
          <input id={id} inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value.replace(/\D/g, '').slice(0, 4))}
            className="hit tnum w-full rounded-md border-2 border-line-strong bg-surface px-4 py-2.5 font-display text-s3 font-extrabold hover:border-brand" aria-describedby={`${id}-h`} />
          <p id={`${id}-h`} className="text-sm text-muted">Incluye a todas las personas en planilla, a tiempo completo o parcial.</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Valores de ejemplo">
            {PRESETS.map((p) => <button key={p} type="button" onClick={() => setValor(String(p))} aria-pressed={n === p} className={`hit tnum rounded-pill border-2 px-4 text-sm font-bold ${n === p ? 'border-brand bg-brand text-on-brand' : 'border-line-strong bg-surface hover:border-brand'}`}>{p}</button>)}
          </div>
        </div>
        <Segmented<Regimen> label="Tamaño de tu empresa" value={regimen} onChange={setRegimen} options={[{ id: 'micro', label: 'Micro' }, { id: 'pequena', label: 'Pequeña' }, { id: 'general', label: 'General' }]} />
        <p className="flex items-start gap-2 text-sm text-muted"><IconInfo width={16} height={16} className="mt-0.5 shrink-0" />El tamaño se define por tus ventas anuales (hasta 150 UIT: micro; hasta 1,700 UIT: pequeña), no por la cantidad de trabajadores, y exige estar inscrito en el REMYPE.</p>
      </div>

      <div className="grid min-w-0 gap-4">
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2" aria-live="polite" aria-label={`Lo que te toca con ${n} trabajadores`}>
          {tiles.map((t) => (
            <li key={t.titulo} className={`rounded-xl border border-line bg-surface p-5 shadow-md ${t.ancho ?? ''}`}>
              <div className="flex items-start gap-3">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><t.Icon width={24} height={24} /></span>
                <div className="min-w-0">
                  <h3 className="text-s1">{t.titulo}</h3>
                  <p className="mt-1 text-muted">{t.texto}</p>
                  {t.nota && <p className="mt-2 text-xs font-medium text-muted">{t.nota}</p>}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <div className="bg-amanecer on-amanecer relative isolate grid gap-4 overflow-hidden rounded-xl p-5 shadow-lg sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-6">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest opacity-90">Plan que te corresponde</p>
            <p className="font-display text-s3 font-extrabold">{plan.nombre} · {formatSoles(precioMensual(n))} al mes</p>
            <p className="mt-1 opacity-95">Precio sin IGV. Probar {DIAS_DE_PRUEBA} días no necesita tarjeta.</p>
            <p className="mt-2 text-sm opacity-95">Referencia: la tabla oficial de multas señala {formatSoles(multa.soles)} para una infracción grave que afecte a {multa.afectados} {multa.afectados === 1 ? 'trabajador' : 'trabajadores'} en tu tamaño de empresa. La califica la autoridad; no es una predicción.</p>
          </div>
          <Link to="/bienvenida" className="hit inline-flex items-center justify-center gap-2 rounded-pill bg-[#ffffff] px-6 py-3 font-bold text-[#064F57] shadow-lg transition-transform hover:-translate-y-0.5">Crear mi empresa<IconArrowRight /></Link>
        </div>
      </div>
    </div>
  );
}
