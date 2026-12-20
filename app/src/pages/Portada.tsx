import { Link, useNavigate } from 'react-router-dom';
import { Barras } from '@/components/charts/Barras';
import { Donut } from '@/components/charts/Donut';
import { RadialScore } from '@/components/charts/RadialScore';
import { Button } from '@/components/ui/Button';
import { IconArrowRight, IconBell, IconBox, IconChart, IconClipboard, IconFile, IconHelmet, IconPen, IconUsers, IconShield, IconCalendar } from '@/components/ui/icons';
import { Faq } from '@/components/sitio/Faq';
import { Finder } from '@/components/sitio/Finder';
import { PlanCards } from '@/components/sitio/PlanCards';
import { FotoImg } from '@/components/sitio/FotoImg';
import { Tour } from '@/components/sitio/Tour';
import { AntesDespues, CintaNormas, MiniActa, MiniCalendario, MiniEpp, MiniExpediente, MiniFirma, MiniLegajo, MiniMatriz, MiniPlantillas, ModuloCard, TelefonoAviso, VentanaPanel } from '@/components/sitio/Visuales';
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
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-20 sm:gap-28">
      {/* Portada: titular específico, foto real y el producto a la vista */}
      <section aria-labelledby="h-hero" className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
        <div className="grid gap-6">
          <h1 id="h-hero" className="text-[clamp(2.25rem,4.4vw,3.6rem)]">Que la inspección te encuentre con <span className="rounded-lg bg-sun px-2 text-[#2b1d00] [box-decoration-break:clone]">todo en orden.</span></h1>
          <p className="max-w-prose text-s1 text-muted">
            Buen Pie lleva el legajo de cada trabajador, te avisa 30, 15 y 7 días antes de que venza un EMO, un SCTR o un contrato, y arma el expediente que te piden en una visita de SUNAFIL. Para empresas peruanas de 10 a 100 trabajadores o más.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-brand px-7 py-3 text-s0 font-bold text-on-brand shadow-[0_10px_24px_rgb(26_27_24/.25)] transition-[transform,background] hover:-translate-y-0.5 hover:bg-brand-strong">
              Crear mi empresa<IconArrowRight />
            </Link>
            <Button variant="secondary" onClick={probar}>Explorar con datos de ejemplo</Button>
          </div>
          <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 text-sm font-semibold text-muted">
            <li className="flex items-center gap-1.5"><IconShield width={16} height={16} className="text-ok" />Sin tarjeta</li>
            <li className="flex items-center gap-1.5"><IconHelmet width={16} height={16} className="text-warn" />Hecho para el celular</li>
            <li className="flex items-center gap-1.5"><IconBell width={16} height={16} className="text-accent" />Avisos por WhatsApp</li>
          </ul>
        </div>
        <div className="relative pb-6 lg:pb-14 lg:pr-6">
          <div className="foto aspect-[4/3] lg:aspect-[5/4]"><FotoImg id="almacen" prioridad sizes="(min-width: 1024px) 55vw, 100vw" /></div>
          <VentanaPanel className="float-a relative z-10 mx-3 -mt-14 lg:absolute lg:-bottom-2 lg:-left-12 lg:mx-0 lg:mt-0 lg:w-[74%]" />
          <TelefonoAviso className="float-b absolute right-2 top-4 z-10 hidden w-[34%] max-w-[190px] sm:block lg:-right-2 lg:-top-6" />
        </div>
      </section>

      {/* Normas */}
      <section aria-label="Normas" className="-mt-8 grid gap-4 sm:-mt-14">
        <p className="text-center text-sm font-semibold text-muted">Construido sobre lo que dice la norma peruana</p>
        <CintaNormas />
      </section>

      {/* ¿Qué te toca? */}
      <section aria-labelledby="h-toca" className="grid scroll-mt-24 gap-8">
        <div id="que-te-toca" className="grid max-w-prose scroll-mt-24 gap-2"><h2 id="h-toca" className="text-s4">¿Qué te toca según tu empresa?</h2><p className="text-muted">Dinos cuántas personas trabajan contigo y te mostramos, en lenguaje claro, lo que la ley suele pedir.</p></div>
        <Finder />
      </section>

      {/* Cómo funciona: foto + pasos con filetes */}
      <section aria-labelledby="h-como" className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div className="foto aspect-[3/2] lg:order-2"><FotoImg id="documentos" /></div>
        <div className="grid gap-6">
          <h2 id="h-como" className="text-s4">Tres pasos, y ya sabes qué falta</h2>
          <ol className="m-0 grid list-none p-0">
            {PASOS.map((p) => (
              <li key={p.n} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-t border-line py-5 last:border-b">
                <span aria-hidden className="tnum font-display text-s3 font-extrabold leading-none text-brand">{p.n}</span>
                <div><h3 className="text-s1">{p.titulo}</h3><p className="mt-1 text-muted">{p.texto}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Antes / con Buen Pie */}
      <section aria-labelledby="h-antes" className="grid gap-8">
        <div className="grid max-w-prose gap-2"><h2 id="h-antes" className="text-s4">El mismo trabajo, sin perseguir papeles</h2><p className="text-muted">Lo que hoy se reparte entre carpetas, Excel y WhatsApp queda en un solo lugar, con fecha y con aviso.</p></div>
        <AntesDespues />
      </section>

      {/* Módulos: bento con la interfaz real de cada pieza */}
      <section id="modulos" aria-labelledby="h-mod" className="grid scroll-mt-24 gap-8">
        <div className="grid max-w-prose gap-2"><h2 id="h-mod" className="text-s4">Cada pieza, a la vista</h2><p className="text-muted">Lo que de verdad te piden: tener el papel, con fecha y firma, cuando alguien lo pregunta.</p></div>
        <div className="grid gap-4 md:grid-cols-6 lg:grid-cols-12">
          <ModuloCard className="md:col-span-6 lg:col-span-7" Icon={IconUsers} titulo="Legajo digital de cada trabajador" texto="Contrato, DNI, EMO, SCTR y lo demás en un solo lugar, con lo que falta marcado en rojo."><MiniLegajo /></ModuloCard>
          <ModuloCard className="md:col-span-6 lg:col-span-5" Icon={IconCalendar} tono="bad" titulo="Semáforo de vencimientos" texto="Aviso a los 30, 15 y 7 días con el mensaje de WhatsApp ya escrito. Incluye CTS y gratificaciones."><MiniCalendario /></ModuloCard>
          <ModuloCard className="md:col-span-3 lg:col-span-4" Icon={IconChart} tono="accent" titulo="Matriz IPERC" norma="Ley 29783" texto="Peligros, riesgos y medidas de control, con matriz de 4×4."><MiniMatriz /></ModuloCard>
          <ModuloCard className="md:col-span-3 lg:col-span-4" Icon={IconPen} tono="ok" titulo="Capacitaciones con firma" norma="R.M. 050-2013-TR" texto="Constancia lista para imprimir, firmada en pantalla o en papel."><MiniFirma /></ModuloCard>
          <ModuloCard className="md:col-span-3 lg:col-span-4" Icon={IconHelmet} titulo="Entrega de EPP" norma="R.M. 050-2013-TR" texto="Quién recibió qué, cuándo, y cuándo toca reponerlo."><MiniEpp /></ModuloCard>
          <ModuloCard className="md:col-span-3 lg:col-span-4" Icon={IconClipboard} tono="ink" titulo="Comité de SST y actas" norma="R.M. 245-2021-TR" texto="Miembros, mandato, quórum y reuniones mensuales con su acta."><MiniActa /></ModuloCard>
          <ModuloCard className="md:col-span-3 lg:col-span-4" Icon={IconFile} tono="sun" titulo={`${PLANTILLAS.length} plantillas referenciales`} texto="Política, actas y registros que se llenan solos con los datos de tu empresa."><MiniPlantillas /></ModuloCard>
          <ModuloCard className="md:col-span-6 lg:col-span-4" Icon={IconBox} tono="ok" titulo="Expediente de inspección" texto="Todo junto, en PDF o ZIP, para el día en que te visiten."><MiniExpediente /></ModuloCard>
        </div>
      </section>

      {/* Recorrido */}
      <section id="recorrido" aria-labelledby="h-tour" className="grid scroll-mt-24 gap-8">
        <h2 id="h-tour" className="max-w-prose text-s4">Así se ve cada pieza por dentro</h2>
        <Tour />
      </section>

      {/* Vista previa del panel */}
      <section aria-labelledby="h-vista" className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:items-center lg:gap-14">
        <div className="grid gap-4">
          <h2 id="h-vista" className="text-s4">Un panel que te dice qué hacer primero</h2>
          <p className="text-muted">El índice de orden resume qué tan ordenada está tu información y lista lo más importante que falta. Es una guía para priorizar, no una certificación.</p>
          <Button variant="secondary" className="w-fit" onClick={() => { cargarEjemplo(); nav('/cumplimiento'); }}>Ver el panel con ejemplos</Button>
        </div>
        <figure className="m-0 rounded-xl border border-line bg-surface p-3">
          <div className="grid gap-3 sm:grid-cols-5">
            <div className="bg-amanecer on-amanecer relative grid place-items-center overflow-hidden rounded-lg p-4 sm:col-span-2"><RadialScore value={idx.total} banda={idx.banda.nombre} sobreOscuro /></div>
            <div className="grid gap-3 sm:col-span-3">
              <div className="rounded-lg bg-surface-2 p-4"><Donut titulo="Documentos por estado (ejemplo)" centro={String(r.total)} etiquetaCentro="documentos" partes={[{ id: 'a', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' }, { id: 'b', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' }, { id: 'c', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' }]} /></div>
              <div className="rounded-lg bg-surface-2 p-4"><p className="mb-1 text-sm font-semibold text-muted">Vencimientos de los próximos meses</p><Barras titulo="Vencimientos por mes (ejemplo)" unidad="documentos" alto={96} datos={barras} /></div>
            </div>
          </div>
          <figcaption className="mt-3 px-1 text-xs text-muted">Vista de ejemplo con datos inventados.</figcaption>
        </figure>
      </section>

      {/* Multas: la razón de fondo, con números oficiales */}
      <section aria-labelledby="h-multas" className="grid gap-8 border-y border-line py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div className="grid gap-4">
          <h2 id="h-multas" className="text-s4">La multa no es la misma para todos</h2>
          <p className="text-muted">La tabla oficial (D.S. 019-2006-TR, art. 48.1) depende de tu tamaño, de la gravedad de la infracción y de cuántos trabajadores afecta. Con tus datos reales, calcúlala tú mismo.</p>
          <Link to="/precios" onClick={() => setTimeout(() => irA('multas'), 80)} className="hit inline-flex w-fit items-center gap-2 rounded-pill bg-brand px-6 font-bold text-on-brand hover:bg-brand-strong">Calcular la de mi empresa<IconArrowRight /></Link>
        </div>
        <figure className="m-0 grid gap-4">
          <figcaption className="text-sm font-semibold text-muted">Infracción grave que afecta a 12 trabajadores (tabla oficial)</figcaption>
          {([['micro', 'Microempresa (REMYPE)'], ['pequena', 'Pequeña empresa (REMYPE)'], ['general', 'Régimen general']] as const).map(([k, nombre]) => {
            const mm = m12[k];
            return (
              <div key={k} className="grid gap-1.5">
                <div className="flex items-baseline justify-between gap-3"><span className="font-medium">{nombre}</span><span className="tnum font-display text-s1 font-extrabold">{formatSoles(mm.soles)}</span></div>
                <div className="h-2.5 rounded-sm bg-surface-2"><div className="h-full rounded-sm bg-bad" style={{ width: `${Math.max(6, (mm.soles / m12.general.soles) * 100)}%` }} /></div>
              </div>
            );
          })}
          <p className="text-xs text-muted">Referencia, no predicción: la autoridad califica la infracción y gradúa la sanción.</p>
        </figure>
      </section>

      {/* Planes (adelanto) */}
      <section aria-labelledby="h-planes" className="grid gap-8">
        <div className="grid max-w-prose gap-2"><h2 id="h-planes" className="text-s4">Un plan según el tamaño de tu equipo</h2><p className="text-muted">Desde {formatSoles(PLANES[0].mensual)} al mes, sin IGV. Pruébalo {DIAS_DE_PRUEBA} días sin tarjeta.</p></div>
        <PlanCards ciclo="mensual" />
        <Link to="/precios" className="hit inline-flex w-fit items-center gap-2 rounded-pill px-3 font-semibold text-brand hover:bg-brand-soft">Comparar planes y ver el detalle<IconArrowRight /></Link>
      </section>

      {/* Preguntas */}
      <section id="preguntas" aria-labelledby="h-faq" className="grid scroll-mt-24 gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <h2 id="h-faq" className="text-s4">Lo que suelen preguntar primero</h2>
        <Faq items={PREGUNTAS} />
      </section>

      {/* Honestidad, con foto */}
      <section aria-labelledby="h-honesto" className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-14">
        <div className="foto aspect-[3/2]"><FotoImg id="dialogo" /></div>
        <div className="grid gap-5">
          <h2 id="h-honesto" className="text-s4">Con los pies en la tierra</h2>
          <p><strong>Ordenamos y avisamos.</strong> <span className="text-muted">Te ayudamos a tener la información al día y a no olvidar fechas. No reemplazamos a tu especialista en seguridad ni a tu contador.</span></p>
          <p><strong>No certificamos.</strong> <span className="text-muted">El índice de orden es una guía. Ninguna pantalla de Buen Pie dice «cumples»: eso solo lo determina la autoridad.</span></p>
          <p><strong>Los formatos son referenciales.</strong> <span className="text-muted">Las plantillas deben ser revisadas por un abogado o un especialista en SST antes de usarlas.</span></p>
        </div>
      </section>

      {/* Cierre */}
      <section aria-labelledby="h-cierre" className="bg-amanecer on-amanecer grid overflow-hidden rounded-xl lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]">
        <div className="grid content-center gap-5 p-8 sm:p-12">
          <h2 id="h-cierre" className="text-s4">Empieza hoy y ordena a tu ritmo</h2>
          <p className="max-w-prose opacity-95">Crea tu empresa en dos minutos, o recórrela primero con datos de ejemplo.</p>
          <div className="flex flex-wrap gap-3">
            <Link to="/bienvenida" className="hit inline-flex items-center gap-2 rounded-pill bg-[#ffffff] px-7 py-3 font-bold text-[#1A1B18] hover:bg-[#ecebe5]">Crear mi empresa<IconArrowRight /></Link>
            <button type="button" onClick={probar} className="hit inline-flex items-center rounded-pill border-2 border-[#ffffff] px-6 py-3 font-bold text-[#ffffff] hover:bg-[#ffffff22]">Explorar con ejemplos</button>
          </div>
        </div>
        <div className="aspect-[3/2] lg:aspect-auto"><FotoImg id="obra" sizes="(min-width: 1024px) 40vw, 100vw" /></div>
      </section>
    </div>
  );
}
