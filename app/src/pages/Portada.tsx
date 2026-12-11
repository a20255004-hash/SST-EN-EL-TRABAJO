import { Link, useNavigate } from 'react-router-dom';
import { EscenaTaller } from '@/components/art/EscenaTaller';
import { Spot, type TemaArte } from '@/components/art/Spot';
import { Barras } from '@/components/charts/Barras';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Button } from '@/components/ui/Button';
import { IconAlert, IconArrowRight, IconCheck, IconLock, IconShield, IconUsers } from '@/components/ui/icons';
import { Faq } from '@/components/sitio/Faq';
import { Finder } from '@/components/sitio/Finder';
import { PlanCards } from '@/components/sitio/PlanCards';
import { Reveal } from '@/components/sitio/Reveal';
import { Tour } from '@/components/sitio/Tour';
import { irA } from '@/components/layout/SitioHeader';
import { calcularMulta } from '@/data/multas';
import { PLANTILLAS } from '@/data/plantillas';
import { DIAS_DE_PRUEBA, PLANES } from '@/data/planes';
import { formatSoles } from '@/lib/format';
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
  { tema: 'plantillas', titulo: `${PLANTILLAS.length} plantillas referenciales`, texto: 'Política, actas y registros que se llenan solos con los datos de tu empresa.', cls: 'lg:col-span-2' },
  { tema: 'rrhh', titulo: 'CTS y gratificaciones', texto: 'Las fechas que te tocan según tu régimen. Sin planilla.', cls: 'lg:col-span-2' },
  { tema: 'expediente', titulo: 'Expediente de inspección', texto: 'Todo junto en PDF o ZIP cuando te visitan.', cls: 'lg:col-span-2' },
];

const PASOS = [
  { n: '1', titulo: 'Cuéntanos de tu empresa', texto: 'Razón social, RUC y cuántas personas trabajan contigo. Con eso sabemos qué obligaciones te tocan.' },
  { n: '2', titulo: 'Carga a tu equipo y sus documentos', texto: 'Agrega a tu gente y sube sus documentos con fecha de vencimiento.' },
  { n: '3', titulo: 'Recibe avisos y ordena lo que falta', texto: 'Mira tu índice de orden, avisa por WhatsApp y arma tu expediente.' },
];

const PREGUNTAS = [
  { q: '¿Buen Pie certifica que cumplo con la ley?', a: <p>No. Ordena tu información y te muestra qué te falta, pero solo la autoridad (SUNAFIL) determina si cumples. Por eso ninguna pantalla dice «cumples»: el índice de orden es una guía para priorizar.</p> },
  { q: '¿Dónde se guardan mis datos?', a: <><p>Por ahora, en tu propio navegador: no salen de tu dispositivo ni los vemos nosotros. Por eso en <strong>Mi empresa</strong> puedes descargar una copia de seguridad y restaurarla en otro equipo.</p><p>Con la versión en la nube tendrás usuarios, roles y respaldo automático.</p></> },
  { q: '¿Las plantillas son asesoría legal?', a: <p>No. Son formatos referenciales basados en la Ley 29783 y en los formatos del MTPE. Antes de usarlos, que los revise un abogado o un especialista en SST de tu confianza.</p> },
  { q: '¿Reemplaza a mi especialista en seguridad o a mi contador?', a: <p>No, los complementa. Tu especialista decide cómo se aplica la norma a tu actividad; tu contador calcula los montos. Buen Pie evita que se pierdan fechas y papeles entre ambos.</p> },
  { q: '¿Calculan la planilla, la CTS o las gratificaciones?', a: <p>No calculamos montos ni hacemos planilla. Te mostramos las fechas límite que te tocan según tu régimen y te dejamos marcar cuándo cumpliste cada una.</p> },
  { q: '¿Por qué me preguntan por el REMYPE?', a: <p>Porque cambia lo que te toca: las micro y pequeñas empresas inscritas en el REMYPE tienen otro régimen laboral y otra tabla de multas. El tamaño se define por tus ventas anuales, no por cuántas personas trabajan contigo.</p> },
  { q: '¿Cuánto cuesta y cuándo se cobra?', a: <p>Los precios están en la página de <Link to="/precios">Precios</Link>, sin IGV. Hoy puedes probar sin tarjeta; el cobro en línea llegará más adelante y nunca bloqueará el acceso a tus registros legales.</p> },
  { q: '¿Funciona en el celular?', a: <p>Sí, está pensada primero para el celular y se puede instalar como una app. Una vez abierta, como tus datos viven en el mismo dispositivo, puedes seguir consultándola aunque se vaya la señal.</p> },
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

  const m12 = { pequena: calcularMulta('pequena', 'grave', 12), general: calcularMulta('general', 'grave', 12), micro: calcularMulta('micro', 'grave', 12) };
  const probar = () => { cargarEjemplo(); nav('/'); };
  const Eyebrow = ({ children }: { children: string }) => <p className="text-sm font-bold uppercase tracking-widest text-brand">{children}</p>;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-20 sm:gap-28">
      {/* Héroe */}
      <section aria-labelledby="h-hero" className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_1fr]">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 -z-10 size-96 rounded-full bg-[radial-gradient(closest-side,var(--ss-sun-soft),transparent)] opacity-80 blur-2xl" />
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
            <Button variant="secondary" onClick={probar}>Explorar con datos de ejemplo</Button>
          </div>
          <ul className="enter m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm font-medium text-muted" style={delay(4)}>
            {['Sin tarjeta ni instalación', 'Funciona en el celular', 'Tus datos se quedan en tu navegador'].map((t) => <li key={t} className="flex items-center gap-1.5"><IconCheck width={16} height={16} className="text-ok" />{t}</li>)}
          </ul>
        </div>
        <div className="enter relative" style={delay(2)}>
          <EscenaTaller className="w-full drop-shadow-[0_30px_40px_rgba(6,63,70,.25)]" />
          <div aria-hidden className="vidrio float-a absolute left-2 top-4 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold shadow-lg sm:left-0">
            <span className="grid size-8 place-items-center rounded-pill bg-warn-soft text-warn"><IconAlert width={16} height={16} /></span>EMO vence en 12 días
          </div>
          <div aria-hidden className="vidrio float-b absolute bottom-6 right-2 flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold shadow-lg sm:right-0">
            <span className="grid size-8 place-items-center rounded-pill bg-ok-soft text-ok"><IconUsers width={16} height={16} /></span>Comité con quórum
          </div>
        </div>
      </section>

      {/* Cifras */}
      <section aria-label="En números" className="enter -mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" style={delay(5)}>
        {[['30 · 15 · 7', 'días antes te avisamos de cada vencimiento'], ['4', 'capacitaciones al año es el mínimo que pide la ley'], ['20+', 'trabajadores: te toca un Comité de SST paritario'], [String(PLANTILLAS.length), 'plantillas referenciales que se llenan con tus datos']].map(([n, t]) => (
          <div key={t} className="vidrio rounded-xl p-5 shadow-md">
            <p className="tnum font-display text-s4 font-extrabold text-brand">{n}</p>
            <p className="text-muted">{t}</p>
          </div>
        ))}
      </section>

      {/* ¿Qué te toca? */}
      <Reveal as="section" className="grid scroll-mt-24 gap-8">
        <div id="que-te-toca" className="grid max-w-prose gap-2 scroll-mt-24"><Eyebrow>Empieza por aquí</Eyebrow><h2 className="text-s4">¿Qué te toca según tu empresa?</h2><p className="text-muted">Dinos cuántas personas trabajan contigo y te mostramos, en lenguaje claro, lo que la ley suele pedir.</p></div>
        <Finder />
      </Reveal>

      {/* Cómo funciona */}
      <section aria-labelledby="h-como" className="grid gap-10">
        <Reveal className="grid max-w-prose gap-2"><Eyebrow>Cómo funciona</Eyebrow><h2 id="h-como" className="text-s4">Tres pasos y ya tienes el control</h2></Reveal>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
          {PASOS.map((p, i) => (
            <Reveal as="li" key={p.n} i={i} className="relative rounded-xl border border-line bg-surface p-6 shadow-md">
              <span aria-hidden className="absolute -top-5 left-6 grid size-11 place-items-center rounded-pill bg-brand font-display text-s1 font-extrabold text-on-brand shadow-lg">{p.n}</span>
              <h3 className="mt-4 text-s1">{p.titulo}</h3>
              <p className="mt-1 text-muted">{p.texto}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Módulos en bento */}
      <section id="modulos" aria-labelledby="h-mod" className="grid scroll-mt-24 gap-8">
        <Reveal className="grid max-w-prose gap-2"><Eyebrow>Todo en un lugar</Eyebrow><h2 id="h-mod" className="text-s4">Lo que tu equipo de seguridad llevaría en papeles, ordenado</h2></Reveal>
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-6">
          {MODULOS.map((m, i) => (
            <Reveal as="li" key={m.tema} i={i % 3} className={m.cls}>
              <article className="group relative h-full overflow-hidden rounded-xl border border-line bg-surface p-5 shadow-md transition-[transform,box-shadow] duration-[var(--ss-dur-base)] hover:-translate-y-1 hover:shadow-lg">
                <Spot tema={m.tema} className={`transition-transform duration-[var(--ss-dur-slow)] group-hover:scale-105 ${m.cls.includes('row-span-2') ? 'mx-auto w-full max-w-72' : 'mx-auto w-40'}`} />
                <h3 className="mt-2 text-s1">{m.titulo}</h3>
                <p className="mt-1 text-sm text-muted">{m.texto}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Recorrido */}
      <section id="recorrido" aria-labelledby="h-tour" className="grid scroll-mt-24 gap-8">
        <Reveal className="grid max-w-prose gap-2"><Eyebrow>Un vistazo por dentro</Eyebrow><h2 id="h-tour" className="text-s4">Mira cómo se ve cada pieza</h2></Reveal>
        <Reveal><Tour /></Reveal>
      </section>

      {/* Vista previa */}
      <section aria-labelledby="h-vista" className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-center">
        <Reveal className="grid gap-3">
          <Eyebrow>Así se ve el panel</Eyebrow>
          <h2 id="h-vista" className="text-s4">Un panel que te dice qué hacer primero</h2>
          <p className="text-muted">El índice de orden resume qué tan ordenada está tu información y te lista lo más importante pendiente. Es una guía para priorizar, no una certificación.</p>
          <Button variant="secondary" className="w-fit" onClick={() => { cargarEjemplo(); nav('/cumplimiento'); }}>Ver el panel con ejemplos</Button>
        </Reveal>
        <Reveal as="figure" i={1} className="m-0 rounded-xl border border-line bg-surface/70 p-3 shadow-lg backdrop-blur">
          <div className="mb-3 flex items-center gap-1.5 px-2" aria-hidden><span className="size-2.5 rounded-full bg-bad" /><span className="size-2.5 rounded-full bg-sun" /><span className="size-2.5 rounded-full bg-ok" /></div>
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="bg-amanecer on-amanecer relative grid place-items-center overflow-hidden rounded-lg p-4 sm:col-span-2"><RadialScore value={idx.total} banda={idx.banda.nombre} sobreOscuro /></div>
            <div className="grid gap-3 sm:col-span-3">
              <div className="rounded-lg bg-surface p-4"><Donut titulo="Documentos por estado (ejemplo)" centro={String(r.total)} etiquetaCentro="documentos" partes={[{ id: 'a', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' }, { id: 'b', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' }, { id: 'c', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' }]} /></div>
              <div className="rounded-lg bg-surface p-4"><p className="mb-1 text-sm font-semibold text-muted">Vencimientos de los próximos meses</p><Barras titulo="Vencimientos por mes (ejemplo)" unidad="documentos" alto={96} datos={barras} /></div>
            </div>
          </div>
          <figcaption className="mt-3 px-2 text-xs text-muted">Vista de ejemplo con datos inventados.</figcaption>
        </Reveal>
      </section>

      {/* Multas: la razón de fondo, con números oficiales */}
      <Reveal as="section" className="relative overflow-hidden rounded-xl border border-line bg-surface p-6 shadow-lg sm:p-10">
        <div aria-hidden className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[radial-gradient(closest-side,var(--ss-sun-soft),transparent)]" />
        <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div className="grid gap-3">
            <Eyebrow>Lo que está en juego</Eyebrow>
            <h2 className="text-s4">La multa no es la misma para todos</h2>
            <p className="text-muted">La tabla oficial (D.S. 019-2006-TR, art. 48.1) depende de tu tamaño, de la gravedad de la infracción y de cuántos trabajadores afecta. Con tus datos reales, calcúlala tú mismo.</p>
            <Link to="/precios" onClick={() => setTimeout(() => irA('multas'), 80)} className="hit inline-flex w-fit items-center gap-2 rounded-pill bg-brand px-6 font-bold text-on-brand shadow-md hover:bg-brand-strong">Calcular la de mi empresa<IconArrowRight /></Link>
          </div>
          <figure className="m-0 grid gap-3">
            <figcaption className="text-sm font-semibold text-muted">Infracción grave que afecta a 12 trabajadores (tabla oficial)</figcaption>
            {([['micro', 'Microempresa (REMYPE)'], ['pequena', 'Pequeña empresa (REMYPE)'], ['general', 'Régimen general']] as const).map(([k, nombre]) => {
              const mm = m12[k];
              return (
                <div key={k} className="grid gap-1">
                  <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{nombre}</span><span className="tnum font-display text-s1 font-extrabold">{formatSoles(mm.soles)}</span></div>
                  <div className="h-3 overflow-hidden rounded-pill bg-surface-2"><div className="h-full rounded-pill bg-[linear-gradient(90deg,var(--ss-sun),var(--ss-bad))]" style={{ width: `${Math.max(6, (mm.soles / m12.general.soles) * 100)}%` }} /></div>
                </div>
              );
            })}
            <p className="text-xs text-muted">Referencia, no predicción: la autoridad califica la infracción y gradúa la sanción.</p>
          </figure>
        </div>
      </Reveal>

      {/* Planes (adelanto) */}
      <section aria-labelledby="h-planes" className="grid gap-8">
        <Reveal className="grid max-w-prose gap-2"><Eyebrow>Precios</Eyebrow><h2 id="h-planes" className="text-s4">Un plan según el tamaño de tu equipo</h2><p className="text-muted">Desde {formatSoles(PLANES[0].mensual)} al mes, sin IGV. Pruébalo {DIAS_DE_PRUEBA} días sin tarjeta.</p></Reveal>
        <Reveal><PlanCards ciclo="mensual" /></Reveal>
        <Reveal><Link to="/precios" className="hit inline-flex items-center gap-2 rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Comparar planes y ver el detalle<IconArrowRight /></Link></Reveal>
      </section>

      {/* Preguntas */}
      <section id="preguntas" aria-labelledby="h-faq" className="grid scroll-mt-24 gap-8 lg:grid-cols-[1fr_1.6fr]">
        <Reveal className="grid content-start gap-2"><Eyebrow>Preguntas frecuentes</Eyebrow><h2 id="h-faq" className="text-s4">Lo que suelen preguntar primero</h2></Reveal>
        <Reveal i={1}><Faq items={PREGUNTAS} /></Reveal>
      </section>

      {/* Honestidad */}
      <Reveal as="section" className="rounded-xl border border-line bg-brand-soft p-6 shadow-md sm:p-10">
        <h2 className="text-s3">Con los pies en la tierra</h2>
        <ul className="m-0 mt-5 grid list-none gap-5 p-0 md:grid-cols-3">
          {[
            ['Ordena y avisa', 'Te ayudamos a tener la información al día y a no olvidar fechas. No reemplazamos a tu especialista en seguridad ni a tu contador.'],
            ['No certifica', 'El índice de orden es una guía. Ninguna pantalla de Buen Pie dice «cumples»: eso solo lo determina la autoridad.'],
            ['Formatos referenciales', 'Las plantillas deben ser revisadas por un abogado o especialista en SST antes de usarlas.'],
          ].map(([t, x]) => <li key={t} className="flex items-start gap-3"><IconLock className="mt-1 shrink-0 text-brand" width={22} height={22} /><div><h3 className="text-s1">{t}</h3><p className="mt-1 text-muted">{x}</p></div></li>)}
        </ul>
      </Reveal>

      {/* Cierre */}
      <Reveal as="section" className="bg-amanecer on-amanecer relative overflow-hidden rounded-xl p-8 text-center shadow-lg sm:p-14">
        <h2 className="text-s4">Empieza hoy, ordena a tu ritmo</h2>
        <p className="mx-auto mt-2 max-w-prose opacity-95">Crea tu empresa en dos minutos o recórrela primero con datos de ejemplo.</p>
        <div className="relative z-10 mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-7 py-3 font-bold text-[#064F57] shadow-lg hover:-translate-y-0.5">Crear mi empresa<IconArrowRight /></Link>
          <button type="button" onClick={probar} className="hit inline-flex items-center rounded-pill border-2 border-[#ffffff] px-6 py-3 font-bold text-[#ffffff] hover:bg-[#ffffff22]">Explorar con ejemplos</button>
        </div>
      </Reveal>
    </div>
  );
}
