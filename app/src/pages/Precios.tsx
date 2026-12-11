import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalculadoraMultas } from '@/components/sitio/CalculadoraMultas';
import { ComparaPlanes } from '@/components/sitio/ComparaPlanes';
import { Faq } from '@/components/sitio/Faq';
import { PlanCards } from '@/components/sitio/PlanCards';
import { Reveal } from '@/components/sitio/Reveal';
import { Segmented } from '@/components/ui/Segmented';
import { IconArrowRight, IconCheck, IconInfo, IconLock } from '@/components/ui/icons';
import { totalTrabajadores } from '@/data/comite';
import { ADICIONAL_POR_TRABAJADOR, DIAS_DE_PRUEBA, INCLUIDOS_EMPRESA, PLANES, ahorroAnual, planPara, precioMensual, type Ciclo } from '@/data/planes';
import { useDatos } from '@/data/store';
import { formatSoles } from '@/lib/format';

const PREGUNTAS = [
  { q: '¿Qué cuenta como «trabajador activo»?', a: <p>Cada persona que figura vigente en tu lista de Personas. Quienes ya dejaron la empresa se dan de baja y dejan de contar, aunque su historial se conserva.</p> },
  { q: '¿Qué pasa si paso de 19 a 20 trabajadores?', a: <p>Te corresponde el plan Crece y, además, la ley te pide un Comité de SST en lugar de un Supervisor. Buen Pie te lo marca en el índice de orden y en el mapa de obligaciones.</p> },
  { q: '¿Cuándo empieza el cobro?', a: <p>Todavía no hay cobro en línea: lo agregaremos más adelante. Hoy puedes probar todo sin tarjeta y los precios de esta página son referenciales.</p> },
  { q: '¿Qué pasa si dejo de pagar?', a: <p>Nunca te bloquearemos el acceso a tus registros legales: podrás verlos y descargarlos. Lo que se limita es agregar más trabajadores o usuarios.</p> },
  { q: '¿Los precios incluyen IGV?', a: <p>No. Todos los precios se muestran sin IGV.</p> },
  { q: '¿La calculadora de multas es exacta?', a: <p>Usa la tabla oficial de infracciones en seguridad y salud en el trabajo, pero es una referencia: la autoridad califica la infracción y gradúa la sanción. Confírmalo con tu abogado o especialista.</p> },
];

export default function Precios() {
  const { estado } = useDatos();
  const id = useId();
  const [ciclo, setCiclo] = useState<Ciclo>('anual');
  const base = estado.empresa ? Math.max(1, totalTrabajadores(estado)) : 25;
  const [valor, setValor] = useState(String(base));
  const n = Math.max(1, Math.min(5000, Math.floor(Number(valor) || 1)));
  const plan = planPara(n);
  const mensual = precioMensual(n);
  const anual = (mensual * 10);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-20 sm:gap-24">
      <section id="planes" aria-labelledby="h-precios" className="grid scroll-mt-24 gap-8">
        <div className="enter grid max-w-3xl gap-3">
          <p className="text-sm font-bold uppercase tracking-widest text-brand">Precios</p>
          <h1 id="h-precios" className="text-s5">Precios claros, según el tamaño de tu equipo</h1>
          <p className="text-s1 text-muted">Pagas por la cantidad de trabajadores que registras, no por cada módulo. Pruébalo {DIAS_DE_PRUEBA} días sin tarjeta.</p>
        </div>

        <div className="enter grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end" style={{ '--i': 1 } as React.CSSProperties}>
          <div className="vidrio grid gap-4 rounded-xl p-5 shadow-md sm:grid-cols-[auto_1fr] sm:items-center sm:gap-6 sm:p-6">
            <div className="grid gap-1.5">
              <label htmlFor={id} className="font-semibold">¿Cuántas personas trabajan contigo?</label>
              <input id={id} inputMode="numeric" value={valor} onChange={(e) => setValor(e.target.value.replace(/\D/g, '').slice(0, 4))} className="hit tnum w-40 rounded-md border-2 border-line-strong bg-surface px-4 py-2.5 font-display text-s3 font-extrabold hover:border-brand" />
            </div>
            <div aria-live="polite">
              <p className="text-sm font-semibold text-muted">Te corresponde el plan <span className="font-extrabold text-brand">{plan.nombre}</span></p>
              <p className="tnum font-display text-s4 font-extrabold">{formatSoles(ciclo === 'mensual' ? mensual : anual / 12)}<span className="text-base font-medium text-muted"> al mes + IGV</span></p>
              {ciclo === 'anual' && <p className="text-sm text-muted">Pagas {formatSoles(anual)} al año: ahorras {formatSoles(mensual * 12 - anual)} frente al pago mensual.</p>}
              {n > INCLUIDOS_EMPRESA && <p className="text-sm text-muted">Incluye {formatSoles((n - INCLUIDOS_EMPRESA) * ADICIONAL_POR_TRABAJADOR)} al mes por los {n - INCLUIDOS_EMPRESA} trabajadores sobre los {INCLUIDOS_EMPRESA} incluidos.</p>}
            </div>
          </div>
          <Segmented<Ciclo> label="Forma de pago" value={ciclo} onChange={setCiclo} options={[{ id: 'mensual', label: 'Mensual' }, { id: 'anual', label: 'Anual · 2 meses gratis' }]} />
        </div>

        <PlanCards ciclo={ciclo} recomendado={plan.id} />

        <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
          {[[IconCheck, 'Sin tarjeta para probar', `${DIAS_DE_PRUEBA} días con todo incluido.`], [IconLock, 'Tus registros siempre son tuyos', 'Podrás verlos y descargarlos aunque dejes de pagar.'], [IconInfo, 'Precios referenciales', 'El cobro en línea llegará más adelante; hoy nada se cobra.']].map(([Icon, t, x]) => {
            const I = Icon as typeof IconCheck;
            return <li key={t as string} className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-sm"><I width={22} height={22} className="mt-0.5 shrink-0 text-brand" /><div><p className="font-bold">{t as string}</p><p className="text-sm text-muted">{x as string}</p></div></li>;
          })}
        </ul>
        <p className="text-sm text-muted">Ahorro con el pago anual: {PLANES.map((p) => `${p.nombre} ${formatSoles(ahorroAnual(p))}`).join(' · ')}.</p>
      </section>

      <Reveal as="section" className="grid grid-cols-[minmax(0,1fr)] scroll-mt-24 gap-8">
        <div id="multas" className="grid max-w-3xl scroll-mt-24 gap-2">
          <p className="text-sm font-bold uppercase tracking-widest text-brand">Calculadora de multas</p>
          <h2 className="text-s4">¿Cuánto podría costar un incumplimiento?</h2>
          <p className="text-muted">Con la tabla oficial del art. 48.1 del Reglamento de la Ley General de Inspección del Trabajo. Compara qué cambia según tu tamaño, la gravedad y a cuántas personas afecta.</p>
        </div>
        <CalculadoraMultas trabajadoresIniciales={base} tamanoInicial={estado.empresa?.regimen ?? 'pequena'} />
      </Reveal>

      <Reveal as="section" className="grid grid-cols-[minmax(0,1fr)] scroll-mt-24 gap-6">
        <div id="comparar" className="grid max-w-3xl scroll-mt-24 gap-2"><p className="text-sm font-bold uppercase tracking-widest text-brand">Comparar</p><h2 className="text-s4">Qué incluye cada plan</h2></div>
        <ComparaPlanes recomendado={plan.id} />
      </Reveal>

      <section id="preguntas" aria-labelledby="h-faq-p" className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="grid content-start gap-2"><p className="text-sm font-bold uppercase tracking-widest text-brand">Preguntas frecuentes</p><h2 id="h-faq-p" className="text-s4">Sobre precios y planes</h2></Reveal>
        <Reveal i={1}><Faq items={PREGUNTAS} /></Reveal>
      </section>

      <Reveal as="section" className="bg-amanecer on-amanecer relative overflow-hidden rounded-xl p-8 text-center shadow-lg sm:p-14">
        <h2 className="text-s4">Pruébalo {DIAS_DE_PRUEBA} días, sin tarjeta</h2>
        <p className="mx-auto mt-2 max-w-prose opacity-95">Crea tu empresa y empieza por lo que más te preocupa: los vencimientos.</p>
        <div className="mt-6 flex justify-center"><Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-7 py-3 font-bold text-[#064F57] shadow-lg hover:-translate-y-0.5">Crear mi empresa<IconArrowRight /></Link></div>
      </Reveal>
    </div>
  );
}
