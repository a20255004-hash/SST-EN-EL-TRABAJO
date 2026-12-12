import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconCheck, IconFile } from '@/components/ui/icons';
import { PageHero } from '@/components/ui/PageHero';
import { useToast } from '@/components/ui/Toast';
import { Volver } from '@/components/ui/Volver';
import { armarExpediente, nombreZip, zipExpediente } from '@/data/expediente';
import { useDatos } from '@/data/store';
import { formatDate } from '@/lib/format';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Expediente() {
  const { estado } = useDatos();
  const toast = useToast();
  const [armando, setArmando] = useState(false);
  const x = useMemo(() => armarExpediente(estado), [estado]);
  const vacias = x.secciones.filter((s) => s.filas.length === 0).length;

  function descargar() {
    setArmando(true);
    // Se difiere un cuadro para que el botón muestre «Procesando…» antes del trabajo síncrono.
    setTimeout(() => {
      try {
        const bytes = zipExpediente(estado);
        const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/zip' }));
        const a = document.createElement('a');
        a.href = url; a.download = nombreZip(estado); document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('Expediente descargado (ZIP).');
      } catch {
        toast('No pudimos armar el ZIP. Intenta de nuevo.', 'error');
      } finally { setArmando(false); }
    }, 30);
  }

  return (
    <div className="grid gap-5">
      <Volver to="/cumplimiento">Índice de orden</Volver>
      <PageHero tema="expediente" eyebrow="Si te visitan" title="Expediente de inspección"
        action={<><Button icon={<IconFile />} onClick={() => window.print()}>Imprimir o guardar como PDF</Button><Button variant="secondary" loading={armando} onClick={descargar}>Descargar ZIP</Button></>}>
        Junta en un solo documento lo que suelen pedir en una visita: organización, actas, IPERC, programa anual, capacitaciones, EPP, eventos y legajos. El ZIP trae además hojas de cálculo y las firmas.
      </PageHero>

      <p role="note" className="no-print rounded-lg bg-warn-soft px-4 py-3 text-sm font-medium text-warn">
        Es un resumen ordenado de lo que cargaste aquí. No reemplaza tus documentos originales, debe revisarlo un especialista en SST y no certifica cumplimiento.
        {vacias > 0 ? ` Hay ${vacias} ${vacias === 1 ? 'sección' : 'secciones'} sin registros: aparecerán vacías.` : ''}
      </p>

      <ul className="no-print m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3" aria-label="Contenido del expediente">
        {x.secciones.map((s, i) => (
          <li key={s.id} className="enter" style={delay(Math.min(i + 1, 8))}>
            <Card tone={s.filas.length ? 'plain' : 'soft'} className="flex h-full items-center gap-3 !p-4">
              <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-pill ${s.filas.length ? 'bg-ok-soft text-ok' : 'bg-surface text-muted'}`}>{s.filas.length ? <IconCheck width={20} height={20} /> : <span className="font-display font-extrabold">–</span>}</span>
              <span><span className="block font-semibold leading-tight">{s.titulo}</span><span className="text-sm text-muted">{s.filas.length ? `${s.filas.length} ${s.filas.length === 1 ? 'registro' : 'registros'}` : 'Sin registros todavía'}</span></span>
            </Card>
          </li>
        ))}
      </ul>

      {/* Documento completo: solo se ve al imprimir o guardar como PDF. */}
      <article className="hidden print:block" aria-label="Expediente de inspección completo">
        <p className="text-sm">Buen Pie · Expediente de inspección</p>
        <h1 className="text-s3">{x.empresa}</h1>
        <p className="text-sm">Generado el {formatDate(x.generado)}. Referencial: debe ser revisado por un especialista en SST; no certifica cumplimiento.</p>
        {x.secciones.map((s) => (
          <section key={s.id} className="mt-6 break-inside-avoid-page">
            <h2 className="border-b-2 border-black pb-1 text-s1">{s.titulo}</h2>
            {s.nota && <p className="mt-1 text-xs">{s.nota}</p>}
            {s.filas.length ? (
              <table className="mt-2 w-full border-collapse text-left text-[8.5pt]">
                <thead><tr>{s.columnas.map((c) => <th key={c} scope="col" className="border border-black bg-[#ecebe5] p-1">{c}</th>)}</tr></thead>
                <tbody>{s.filas.map((f, i) => <tr key={i}>{f.map((c, j) => <td key={j} className="border border-black p-1 align-top">{c}</td>)}</tr>)}</tbody>
              </table>
            ) : <p className="mt-2 text-sm italic">Sin registros.</p>}
          </section>
        ))}
      </article>
    </div>
  );
}
