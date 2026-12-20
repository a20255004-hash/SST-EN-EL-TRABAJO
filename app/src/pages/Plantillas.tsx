import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '@/components/ui/PageHero';
import { Input } from '@/components/ui/Field';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { IconArrowRight, IconCheck, IconClipboard, IconClock, IconFile, IconInfo, IconPen, IconBell } from '@/components/ui/icons';
import { Baldosa } from '@/components/sitio/Visuales';
import { Apilada, Kpi, Seccion } from '@/components/ui/Panel';
import { totalTrabajadores } from '@/data/comite';
import { CATEGORIAS_PLANTILLA, PLANTILLAS, type CategoriaPlantilla } from '@/data/plantillas';
import { useDatos } from '@/data/store';
import { normalizar } from '@/lib/paleta';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

/** Biblioteca de plantillas referenciales: se filtran por tema y se marcan las que le corresponden a tu empresa. */
export default function Plantillas() {
  const { estado } = useDatos();
  const n = Math.max(1, totalTrabajadores(estado));
  const [cat, setCat] = useState<CategoriaPlantilla | 'todas'>('todas');
  const [q, setQ] = useState('');
  const [solo, setSolo] = useState(false);

  const lista = useMemo(() => {
    const t = normalizar(q).split(/\s+/).filter(Boolean);
    return PLANTILLAS.filter((p) => (cat === 'todas' || p.categoria === cat) && (!solo || p.aplica(n)) && t.every((x) => normalizar(`${p.titulo} ${p.resumen} ${p.base}`).includes(x)));
  }, [cat, q, solo, n]);

  return (
    <div className="grid gap-5">
      <PageHero tema="plantillas" eyebrow="Biblioteca" title="Plantillas referenciales">
        Formatos que se llenan solos con los datos de tu empresa y que puedes imprimir o copiar. Son punto de partida: que los revise un abogado o un especialista en SST antes de usarlos.
      </PageHero>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="grid grid-cols-2 gap-4">
          <Kpi Icon={IconFile} tono="ink" valor={PLANTILLAS.length} etiqueta="Formatos en la biblioteca" nota="Se llenan con tus datos" destacado style={delay(1)} />
          <Kpi Icon={IconCheck} tono="ok" valor={PLANTILLAS.filter((p) => p.aplica(n)).length} etiqueta="Te corresponden" nota={`Con ${n} ${n === 1 ? 'trabajador' : 'trabajadores'}`} style={delay(2)} />
        </div>
        <Seccion Icon={IconClipboard} tono="accent" titulo="Qué hay por tema" id="h-temas" style={delay(2)}>
          <Apilada titulo="Plantillas por tema" partes={(Object.entries(CATEGORIAS_PLANTILLA) as [CategoriaPlantilla, string][]).map(([id, label], j) => ({ id, etiqueta: label, valor: PLANTILLAS.filter((p) => p.categoria === id).length, color: ['var(--ss-brand)', 'var(--ss-sun)', 'var(--ss-accent)', 'var(--ss-ok)', 'var(--ss-line-strong)', 'var(--ss-bad)'][j % 6] }))} alto={16} />
        </Seccion>
      </div>

      <div className="enter cristal grid gap-4 rounded-xl p-4 sm:p-5" style={delay(1)}>
        <div className="grid gap-4 md:grid-cols-[minmax(0,22rem)_1fr] md:items-end">
          <Input label="Buscar una plantilla" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: acta, EPP, política…" autoComplete="off" />
          <Segmented<CategoriaPlantilla | 'todas'> label="Tema" value={cat} onChange={setCat}
            options={[{ id: 'todas', label: 'Todas', count: PLANTILLAS.length }, ...(Object.entries(CATEGORIAS_PLANTILLA) as [CategoriaPlantilla, string][]).map(([id, label]) => ({ id, label, count: PLANTILLAS.filter((p) => p.categoria === id).length }))]} />
        </div>
        <button type="button" aria-pressed={solo} onClick={() => setSolo((v) => !v)}
          className={`hit inline-flex w-fit items-center gap-2 rounded-pill border-2 px-4 text-sm font-semibold ${solo ? 'border-brand bg-brand-soft text-brand' : 'border-line-strong bg-surface hover:border-brand'}`}>
          {solo && <IconCheck width={16} height={16} />}Solo las que le corresponden a una empresa de {n} {n === 1 ? 'trabajador' : 'trabajadores'}
        </button>
      </div>

      {lista.length === 0 ? (
        <EmptyState tema="plantillas" title="No encontramos una plantilla así" action={<button type="button" onClick={() => { setQ(''); setCat('todas'); setSolo(false); }} className="hit rounded-pill px-4 font-semibold text-brand underline underline-offset-2">Ver todas</button>}>Prueba con otra palabra o quita los filtros.</EmptyState>
      ) : (
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3" aria-label="Plantillas">
          {lista.map((p, i) => {
            const aplica = p.aplica(n);
            return (
              <li key={p.id} className="enter" style={delay(i % 6 + 2)}>
                <Link to={`/plantillas/${p.id}`} className="modulo cristal group flex h-full flex-col gap-3 rounded-xl p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Baldosa Icon={{ documentos: IconFile, actas: IconPen, registros: IconClipboard, comunicacion: IconBell }[p.categoria]} tono={aplica ? 'sun' : 'ink'} className="!size-9 !rounded-lg" />
                    <span className="rounded-pill bg-brand-soft px-3 py-0.5 text-xs font-bold text-brand">{p.tipo}</span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted"><IconClock width={14} height={14} />≈ {p.minutos} min</span>
                  </div>
                  <h2 className="text-s1">{p.titulo}</h2>
                  <p className="flex-1 text-sm text-muted">{p.resumen}</p>
                  <p className="text-xs font-medium text-muted"><IconFile width={14} height={14} className="mr-1 inline" />{p.base}</p>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-bold ${aplica ? 'bg-ok-soft text-ok' : 'bg-surface-2 text-muted'}`}>{aplica ? <IconCheck width={14} height={14} /> : <IconInfo width={14} height={14} />}{aplica ? 'Te corresponde' : 'Aún no te corresponde'}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-brand">Llenar<IconArrowRight width={18} height={18} className="transition-transform group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
