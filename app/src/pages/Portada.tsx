import { Link, useNavigate } from 'react-router-dom';
import { EscenaTaller } from '@/components/art/EscenaTaller';
import { Spot, type TemaArte } from '@/components/art/Spot';
import { Barras } from '@/components/charts/Barras';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Button } from '@/components/ui/Button';
import { IconArrowRight, IconCheck, IconLock, IconShield } from '@/components/ui/icons';
import { calcularIndice } from '@/data/indice';
import { estadoDemo } from '@/data/semilla';
import { resumen, vencimientos } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { MESES } from '@/data/catalogo';
import { addDays } from '@/lib/format';
import { useMemo } from 'react';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

const MODULOS: { tema: TemaArte; titulo: string; texto: string; cls: string }[] = [
  { tema: 'personas', titulo: 'Legajo digital de cada trabajador', texto: 'Contrato, DNI, EMO, SCTR y más en un solo lugar, con lo que falta marcado.', cls: 'lg:col-span-3 lg:row-span-2' },
  { tema: 'vencimientos', titulo: 'Semáforo de vencimientos', texto: 'Avisos a 30, 15 y 7 días y mensaje listo para WhatsApp.', cls: 'lg:col-span-3' },
  { tema: 'iperc', titulo: 'Matriz IPERC', texto: 'Peligros, riesgos y controles con la matriz 4×4.', cls: 'lg:col-span-3' },
  { tema: 'capacitaciones', titulo: 'Capacitaciones con firma', texto: 'Constancia lista para imprimir, firmada en pantalla.', cls: 'lg:col-span-2' },
  { tema: 'epp', titulo: 'Entrega de EPP', texto: 'Quién recibió qué y cuándo toca reponer.', cls: 'lg:col-span-2' },
  { tema: 'comite', titulo: 'Comité de SST y actas', texto: 'Miembros, mandato, quórum y reuniones mensuales.', cls: 'lg:col-span-2' },
  { tema: 'rrhh', titulo: 'Calendario de CTS y gratificaciones', texto: 'Las fechas que te tocan según tu régimen. Sin planilla.', cls: 'lg:col-span-3' },
  { tema: 'expediente', titulo: 'Expediente de inspección', texto: 'Todo junto en PDF o ZIP cuando te visitan.', cls: 'lg:col-span-3' },
];

const PASOS = [
  { n: '1', titulo: 'Cuéntanos de tu empresa', texto: 'Razón social, RUC y cuántas personas trabajan contigo. Con eso sabemos qué obligaciones te tocan.' },
  { n: '2', titulo: 'Carga a tu equipo y sus documentos', texto: 'Agrega a tu gente y sube sus documentos con fecha de vencimiento.' },
  { n: '3', titulo: 'Recibe avisos y ordena lo que falta', texto: 'Mira tu índice de orden, avisa por WhatsApp y arma tu expediente.' },
];

/** Portada: lo primero que ve quien aún no creó su empresa. */
export default function Portada() {
  const { cargarEjemplo } = useDatos();
  const nav = useNavigate();
  // Vista previa con datos inventados: solo para mostrar cómo se ve por dentro.
  const demo = useMemo(() => estadoDemo(), []);
  const idx = useMemo(() => calcularIndice(demo), [demo]);
  const r = resumen(demo);
  const barras = useMemo(() => {
    const hoy = new Date().toISOString().slice(0, 7);
    const meses = Array.from({ length: 6 }, (_, i) => addDays(`${hoy}-01`, i * 31).slice(0, 7));
    const v = vencimientos(demo);
    return meses.map((m, i) => ({ etiqueta: MESES[Number(m.slice(5)) - 1].slice(0, 3), valor: v.filter((x) => x.doc.vence!.startsWith(m)).length, tono: (i === 0 ? 'warn' : 'brand') as 'warn' | 'brand', actual: i === 0 }));
  }, [demo]);

  return (
    <div className="grid gap-16 sm:gap-24">
      {/* Héroe */}
      <section aria-labelledby="h-hero" className="grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
        <div className="grid gap-5">
          <p className="enter inline-flex w-fit items-center gap-2 rounded-pill border border-line bg-surface/80 px-4 py-1.5 text-sm font-semibold text-brand shadow-sm backdrop-blur" style={delay(0)}>
            <IconShield width={18} height={18} />Pensado para empresas peruanas · Ley 29783
          </p>
          <h1 id="h-hero" className="enter text-s5" style={delay(1)}>Tu empresa en orden, <span className="bg-[linear-gradient(100deg,var(--ss-brand),var(--ss-accent))] bg-clip-text text-transparent">sin sustos.</span></h1>
          <p className="enter max-w-prose text-s1 text-muted" style={delay(2)}>
            Ordena los legajos, los vencimientos y la seguridad y salud en el trabajo de tu equipo en un solo lugar. Te avisamos antes de que algo venza, para que no te agarren desprevenido.
          </p>
          <div className="enter flex flex-wrap items-center gap-3" style={delay(3)}>
            <Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-brand px-7 py-3 text-s0 font-bold text-on-brand shadow-lg transition-[background,transform] duration-[var(--ss-dur-base)] hover:-translate-y-0.5 hover:bg-brand-strong">
              Crear mi empresa<IconArrowRight />
            </Link>
            <Button variant="secondary" onClick={() => { cargarEjemplo(); nav('/'); }}>Explorar con datos de ejemplo</Button>
          </div>
          <ul className="enter m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm font-medium text-muted" style={delay(4)}>
            {['Sin tarjeta ni instalación', 'Funciona en el celular', 'Tus datos se quedan en tu navegador'].map((t) => <li key={t} className="flex items-center gap-1.5"><IconCheck width={16} height={16} className="text-ok" />{t}</li>)}
          </ul>
        </div>
        <div className="enter relative" style={delay(2)}>
          <EscenaTaller className="w-full drop-shadow-[0_30px_40px_rgba(6,63,70,.25)]" />
        </div>
      </section>

      {/* Cifras */}
      <section aria-label="Lo que la norma pide" className="enter -mt-6 grid gap-3 sm:grid-cols-3" style={delay(5)}>
        {[['30 · 15 · 7', 'días antes te avisamos de cada vencimiento'], ['4', 'capacitaciones al año es el mínimo que pide la ley'], ['20+', 'trabajadores: te toca un Comité de SST paritario']].map(([n, t]) => (
          <div key={n} className="rounded-xl border border-line bg-surface/80 p-5 shadow-md backdrop-blur">
            <p className="tnum font-display text-s4 font-extrabold text-brand">{n}</p>
            <p className="text-muted">{t}</p>
          </div>
        ))}
      </section>

      {/* Cómo funciona */}
      <section aria-labelledby="h-como" className="grid gap-8">
        <div className="grid max-w-prose gap-2"><p className="text-sm font-bold uppercase tracking-widest text-brand">Cómo funciona</p><h2 id="h-como" className="text-s4">Tres pasos y ya tienes el control</h2></div>
        <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
          {PASOS.map((p, i) => (
            <li key={p.n} className="enter relative rounded-xl border border-line bg-surface p-6 shadow-md" style={delay(i)}>
              <span aria-hidden className="absolute -top-5 left-6 grid size-11 place-items-center rounded-pill bg-brand font-display text-s1 font-extrabold text-on-brand shadow-lg">{p.n}</span>
              <h3 className="mt-4 text-s1">{p.titulo}</h3>
              <p className="mt-1 text-muted">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Módulos en bento */}
      <section aria-labelledby="h-mod" className="grid gap-8">
        <div className="grid max-w-prose gap-2"><p className="text-sm font-bold uppercase tracking-widest text-brand">Todo en un lugar</p><h2 id="h-mod" className="text-s4">Lo que tu equipo de seguridad usaría en papeles, ordenado</h2></div>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-6">
          {MODULOS.map((m, i) => (
            <li key={m.tema} className={`enter ${m.cls}`} style={delay(i)}>
              <article className="group relative h-full overflow-hidden rounded-xl border border-line bg-surface p-5 shadow-md transition-[transform,box-shadow] duration-[var(--ss-dur-base)] hover:-translate-y-1 hover:shadow-lg">
                <Spot tema={m.tema} className={`transition-transform duration-[var(--ss-dur-slow)] group-hover:scale-105 ${m.cls.includes('row-span-2') ? 'mx-auto w-full max-w-72' : 'mx-auto w-40'}`} />
                <h3 className="mt-2 text-s1">{m.titulo}</h3>
                <p className="mt-1 text-sm text-muted">{m.texto}</p>
              </article>
            </li>
          ))}
        </ul>
      </section>

      {/* Vista previa */}
      <section aria-labelledby="h-vista" className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <div className="grid gap-3">
          <p className="text-sm font-bold uppercase tracking-widest text-brand">Así se ve por dentro</p>
          <h2 id="h-vista" className="text-s4">Un panel que te dice qué hacer primero</h2>
          <p className="text-muted">El índice de orden resume qué tan ordenada está tu información y te lista lo más importante pendiente. Es una guía para priorizar, no una certificación.</p>
          <Button variant="secondary" className="w-fit" onClick={() => { cargarEjemplo(); nav('/cumplimiento'); }}>Ver el panel con ejemplos</Button>
        </div>
        <figure className="m-0 rounded-xl border border-line bg-surface/70 p-3 shadow-lg backdrop-blur" aria-label="Vista de ejemplo con datos inventados">
          <div className="mb-3 flex items-center gap-1.5 px-2" aria-hidden><span className="size-2.5 rounded-full bg-bad" /><span className="size-2.5 rounded-full bg-sun" /><span className="size-2.5 rounded-full bg-ok" /></div>
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="bg-amanecer on-amanecer relative grid place-items-center rounded-lg p-4 sm:col-span-2"><RadialScore value={idx.total} banda={idx.banda.nombre} sobreOscuro /></div>
            <div className="grid gap-3 sm:col-span-3">
              <div className="rounded-lg bg-surface p-4"><Donut titulo="Documentos por estado (ejemplo)" centro={String(r.total)} etiquetaCentro="documentos" partes={[{ id: 'a', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' }, { id: 'b', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' }, { id: 'c', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' }]} /></div>
              <div className="rounded-lg bg-surface p-4"><p className="mb-1 text-sm font-semibold text-muted">Vencimientos de los próximos meses</p><Barras titulo="Vencimientos por mes (ejemplo)" unidad="documentos" alto={96} datos={barras} /></div>
            </div>
          </div>
          <figcaption className="mt-3 px-2 text-xs text-muted">Vista de ejemplo con datos inventados.</figcaption>
        </figure>
      </section>

      {/* Honestidad */}
      <section aria-labelledby="h-honesto" className="rounded-xl border border-line bg-brand-soft p-6 shadow-md sm:p-10">
        <h2 id="h-honesto" className="text-s3">Con los pies en la tierra</h2>
        <ul className="m-0 mt-5 grid list-none gap-5 p-0 md:grid-cols-3">
          {[
            ['Ordena y avisa', 'Te ayudamos a tener la información al día y a no olvidar fechas. No reemplazamos a tu especialista en seguridad ni a tu contador.'],
            ['No certifica', 'El índice de orden es una guía. Ninguna pantalla de Buen Pie dice «cumples»: eso solo lo determina la autoridad.'],
            ['Formatos referenciales', 'Las plantillas deben ser revisadas por un abogado o especialista en SST antes de usarlas.'],
          ].map(([t, x]) => <li key={t} className="flex items-start gap-3"><IconLock className="mt-1 shrink-0 text-brand" width={22} height={22} /><div><h3 className="text-s1">{t}</h3><p className="mt-1 text-muted">{x}</p></div></li>)}
        </ul>
      </section>

      {/* Cierre */}
      <section aria-labelledby="h-cierre" className="bg-amanecer on-amanecer relative overflow-hidden rounded-xl p-8 text-center shadow-lg sm:p-14">
        <h2 id="h-cierre" className="text-s4">Empieza hoy, ordena a tu ritmo</h2>
        <p className="mx-auto mt-2 max-w-prose opacity-95">Crea tu empresa en dos minutos o recórrela primero con datos de ejemplo.</p>
        <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-7 py-3 font-bold text-[#064F57] shadow-lg hover:-translate-y-0.5">Crear mi empresa<IconArrowRight /></Link>
          <button type="button" onClick={() => { cargarEjemplo(); nav('/'); }} className="hit inline-flex items-center rounded-pill border-2 border-[#ffffff] px-6 py-3 font-bold text-[#ffffff] hover:bg-[#ffffff22]">Explorar con ejemplos</button>
        </div>
      </section>
    </div>
  );
}
