import { Fragment, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Field';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { IconCheck, IconFile, IconInfo, IconTrash } from '@/components/ui/icons';
import { totalTrabajadores } from '@/data/comite';
import { aTexto, camposUsados, llenar, plantillaPorId, type Bloque, type Vence } from '@/data/plantillas';
import { nombreCompleto, vencimientos } from '@/data/selectores';
import { useDatos } from '@/data/store';
import { formatDate, todayISO } from '@/lib/format';
import { tipoDoc } from '@/data/catalogo';

const CLAVE = 'buenpie.plantillas.v1';
type Valores = Record<string, string>;

function leer(): Valores {
  try { const v = JSON.parse(localStorage.getItem(CLAVE) ?? '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}

/** Texto con los datos ya puestos; lo que falta se marca (en pantalla) y se imprime como línea para completar a mano. */
function Texto({ s, v }: { s: string; v: Valores }) {
  return <>{llenar(s, v).map((t, i) => (t.vacio ? <mark key={i}>{t.texto}</mark> : <Fragment key={i}>{t.texto}</Fragment>))}</>;
}

function Cuerpo({ bloques, v }: { bloques: Bloque[]; v: Valores }) {
  return (
    <div className="grid gap-3 text-[0.95rem] leading-relaxed">
      {bloques.map((b, i) => {
        switch (b.t) {
          case 'h': return b.x === b.x.toUpperCase() && b.x.length > 12
            ? <h2 key={i} className="mt-2 text-center font-display text-lg font-extrabold tracking-wide">{b.x}</h2>
            : <h3 key={i} className="mt-3 font-display text-base font-bold"><Texto s={b.x} v={v} /></h3>;
          case 'p': return <p key={i} className="whitespace-pre-line"><Texto s={b.x} v={v} /></p>;
          case 'li': return <ul key={i} className="m-0 grid list-disc gap-1 pl-6">{b.x.map((x, k) => <li key={k}><Texto s={x} v={v} /></li>)}</ul>;
          case 'ol': return <ol key={i} className="m-0 grid list-decimal gap-1 pl-6">{b.x.map((x, k) => <li key={k}><Texto s={x} v={v} /></li>)}</ol>;
          case 'datos': return <dl key={i} className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">{b.x.map(([k, x]) => <Fragment key={k}><dt className="font-bold">{k}</dt><dd className="m-0"><Texto s={x} v={v} /></dd></Fragment>)}</dl>;
          case 'tabla': return (
            <div key={i} role="region" aria-label="Tabla de la plantilla" tabIndex={0} className="relative overflow-x-auto"><table className="w-full text-sm"><thead><tr>{b.cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
              <tbody>{b.filas.map((f, r) => <tr key={r}>{f.map((c, k) => <td key={k}>{c ? <Texto s={c} v={v} /> : ' '}</td>)}</tr>)}</tbody></table></div>);
          case 'firmas': return <div key={i} className="mt-8 grid gap-8 sm:grid-cols-2">{b.x.map((x, k) => <div key={k} className="grid gap-1 pt-10"><div className="border-t border-[#10231F]" /><p className="whitespace-pre-line text-sm"><Texto s={x} v={v} /></p></div>)}</div>;
          case 'aviso': return <p key={i} role="note" className="no-print mt-2 flex items-start gap-2 rounded-lg border border-[#e6c36a] bg-[#fff8e0] px-3 py-2 text-sm text-[#5a3b00]"><IconInfo width={16} height={16} className="mt-0.5 shrink-0" /><span><Texto s={b.x} v={v} /></span></p>;
        }
      })}
    </div>
  );
}

export default function PlantillaDetalle() {
  const { id = '' } = useParams();
  const { estado } = useDatos();
  const toast = useToast();
  const p = plantillaPorId(id);
  const [guardados, setGuardados] = useState<Valores>(leer);
  useEffect(() => { try { localStorage.setItem(CLAVE, JSON.stringify(guardados)); } catch { /* sin espacio: se sigue en memoria */ } }, [guardados]);

  const hoy = todayISO();
  const emp = estado.empresa;
  const v = useMemo<Valores>(() => ({
    ...guardados,
    empresa: emp?.nombre ?? '', ruc: emp?.ruc ?? '', rubro: emp?.rubro ?? '', trabajadores: String(totalTrabajadores(estado)),
    fecha: guardados.fecha?.trim() || formatDate(hoy),
  }), [guardados, emp, estado, hoy]);

  const vencen = useMemo<Vence[]>(() => vencimientos(estado, hoy).filter((x) => x.estado !== 'al-dia').slice(0, 12)
    .map((x) => ({ trabajador: nombreCompleto(x.trabajador), documento: tipoDoc(x.doc.tipo).nombre, fecha: x.doc.vence ? formatDate(x.doc.vence) : '', dias: x.dias, estado: x.estado })), [estado, hoy]);

  if (!p) return <div className="grid gap-4"><Volver to="/plantillas">Todas las plantillas</Volver><EmptyState tema="plantillas" title="No encontramos esa plantilla">Puede que el enlace esté mal escrito.</EmptyState></div>;

  const bloques = p.cuerpo({ vencen });
  const usados = camposUsados(bloques).filter((c) => !['empresa', 'ruc', 'rubro', 'trabajadores', 'fecha'].includes(c));
  const faltan = usados.filter((c) => !(v[c] ?? '').trim()).length;
  const set = (k: string) => (e: { target: { value: string } }) => setGuardados((g) => ({ ...g, [k]: e.target.value }));

  async function copiar() {
    const texto = aTexto(bloques, v);
    try { await navigator.clipboard.writeText(texto); toast('Texto copiado. Pégalo en Word o Google Docs.'); }
    catch { toast('No pudimos copiar. Usa «Imprimir» y guarda como PDF.', 'info'); }
  }

  return (
    <div className="grid gap-5">
      <Volver to="/plantillas">Todas las plantillas</Volver>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,22rem)_1fr]">
        <aside className="no-print grid gap-4 lg:sticky lg:top-4" aria-label="Datos de la plantilla">
          <div className="grid gap-2 rounded-xl border border-line bg-surface p-5 shadow-md">
            <span className="w-fit rounded-pill bg-brand-soft px-3 py-0.5 text-xs font-bold text-brand">{p.tipo}</span>
            <h1 className="text-s2">{p.titulo}</h1>
            <p className="text-muted">{p.resumen}</p>
            <dl className="m-0 mt-1 grid gap-2 text-sm">
              <div><dt className="font-bold">Base</dt><dd className="m-0 text-muted">{p.base}</dd></div>
              <div><dt className="font-bold">Cuándo</dt><dd className="m-0 text-muted">{p.cuando}</dd></div>
              <div><dt className="font-bold">A quién le corresponde</dt><dd className="m-0 text-muted">{p.aplicaTexto}</dd></div>
            </dl>
          </div>

          <form className="grid gap-4 rounded-xl border border-line bg-surface p-5 shadow-md" onSubmit={(e) => e.preventDefault()} aria-label="Completar datos">
            <h2 className="text-s1">Completa los datos</h2>
            <p className="text-sm text-muted">Con los datos de <strong>{emp?.nombre}</strong> ya puestos. Lo que dejes vacío saldrá como una línea para escribir a mano.</p>
            {p.campos.map((c) => c.largo
              ? <Textarea key={c.id} label={c.label} value={guardados[c.id] ?? ''} onChange={set(c.id)} placeholder={c.ejemplo} />
              : <Input key={c.id} label={c.label} value={guardados[c.id] ?? ''} onChange={set(c.id)} placeholder={c.ejemplo} autoComplete="off" />)}
            <Input label="Fecha del documento" value={guardados.fecha ?? ''} onChange={set('fecha')} placeholder={formatDate(hoy)} hint="Si la dejas vacía se usa la de hoy (dd/mm/aaaa)." autoComplete="off" />
            <p role="status" className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${faltan ? 'bg-warn-soft text-warn' : 'bg-ok-soft text-ok'}`}>
              {faltan ? <IconInfo width={16} height={16} /> : <IconCheck width={16} height={16} />}{faltan ? `Faltan ${faltan} ${faltan === 1 ? 'dato' : 'datos'} por completar` : 'Todos los datos están completos'}
            </p>
          </form>

          <div className="flex flex-wrap gap-3">
            <Button icon={<IconFile />} onClick={() => window.print()}>Imprimir o guardar PDF</Button>
            <Button variant="secondary" onClick={copiar}>Copiar texto</Button>
            <Button variant="ghost" icon={<IconTrash />} onClick={() => { setGuardados({}); toast('Se borraron tus respuestas.', 'info'); }}>Borrar mis respuestas</Button>
          </div>
          <p role="note" className="flex items-start gap-2 rounded-lg bg-warn-soft px-4 py-3 text-sm font-medium text-warn"><IconInfo className="mt-0.5 shrink-0" width={18} height={18} />Formato referencial. Revísalo con un abogado o un especialista en SST antes de usarlo.</p>
        </aside>

        <article className="hoja rounded-xl border border-line-strong p-6 shadow-lg sm:p-10" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }} aria-label={`Vista previa: ${p.titulo}`}>
          <header className="mb-5 flex items-end justify-between gap-4 border-b-2 border-[#10231F] pb-3">
            <div><p className="font-display text-base font-extrabold">{emp?.nombre}</p><p className="text-xs">RUC {emp?.ruc}</p></div>
            <p className="text-xs">{v.fecha}</p>
          </header>
          <Cuerpo bloques={bloques} v={v} />
        </article>
      </div>
    </div>
  );
}
