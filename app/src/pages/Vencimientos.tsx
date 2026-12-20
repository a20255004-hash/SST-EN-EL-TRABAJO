import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { Estado } from '@/components/ui/Estado';
import { IconAlert, IconBell, IconCalendar, IconCheck, IconClock, IconInfo, IconWhatsapp } from '@/components/ui/icons';
import { Barras } from '@/components/charts/Barras';
import { Apilada, Kpi, Seccion, filaCls } from '@/components/ui/Panel';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useToast } from '@/components/ui/Toast';
import { Avatar } from '@/components/ui/Avatar';
import { useDatos } from '@/data/store';
import { mensajeAviso, nombreCompleto, resumen, ultimoAviso, vencimientos, yaAvisado, type Vencimiento } from '@/data/selectores';
import { describeDays, formatDate } from '@/lib/format';
import { enlaceWhatsApp, normalizarCelular } from '@/lib/validators';

type Filtro = 'atender' | 'todos' | 'vencidos' | '7' | '15' | '30' | 'luego';
const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

const cumple = (f: Filtro, v: Vencimiento) =>
  f === 'todos' ? true : f === 'atender' ? v.dias <= 30 : f === 'vencidos' ? v.dias < 0 : f === 'luego' ? v.dias > 30 : v.dias >= 0 && v.dias <= Number(f);

export default function Vencimientos() {
  const { estado, registrarAviso } = useDatos();
  const toast = useToast();
  const [filtro, setFiltro] = useState<Filtro>('atender');
  const todos = useMemo(() => vencimientos(estado), [estado]);
  const r = resumen(estado);
  const lista = todos.filter((v) => cumple(filtro, v));
  const empresa = estado.empresa?.nombre ?? 'tu empresa';
  const horizontes = [
    { etiqueta: 'Vencidos', valor: todos.filter((v) => v.dias < 0).length, tono: 'bad' as const },
    { etiqueta: '≤7 d', valor: todos.filter((v) => v.dias >= 0 && v.dias <= 7).length, tono: 'warn' as const },
    { etiqueta: '≤15 d', valor: todos.filter((v) => v.dias > 7 && v.dias <= 15).length, tono: 'warn' as const },
    { etiqueta: '≤30 d', valor: todos.filter((v) => v.dias > 15 && v.dias <= 30).length, tono: 'warn' as const },
    { etiqueta: '≤90 d', valor: todos.filter((v) => v.dias > 30 && v.dias <= 90).length, tono: 'ok' as const },
    { etiqueta: '+90 d', valor: todos.filter((v) => v.dias > 90).length, tono: 'ok' as const },
  ];

  function avisar(v: Vencimiento) {
    if (v.umbral === null) return;
    window.open(enlaceWhatsApp(v.trabajador.celular, mensajeAviso(v, empresa)), '_blank', 'noopener');
    registrarAviso(v.doc.id, v.umbral);
    toast(`Aviso preparado para ${v.trabajador.nombres.split(' ')[0]}. Envíalo desde WhatsApp.`, 'ok');
  }

  return (
    <div className="grid gap-5">
      <PageHero tema="vencimientos" eyebrow="Semáforo" title="Vencimientos">
        Todo lo que vence, del más urgente al más lejano. Avisamos a 30, 15 y 7 días; tú decides cuándo mandar el mensaje por WhatsApp.
      </PageHero>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="grid grid-cols-2 gap-4">
          <Kpi Icon={IconAlert} tono="bad" valor={r.vencidos} etiqueta="Vencidos" nota="Hay que renovarlos ya." style={delay(1)} />
          <Kpi Icon={IconClock} tono="sun" valor={r.porVencer} etiqueta="Vencen en 30 días o menos" nota={`${r.sinAvisar} sin avisar todavía.`} style={delay(2)} />
          <Kpi Icon={IconCheck} tono="ok" valor={r.alDia} etiqueta="Al día" nota="Vigentes por más de 30 días." style={delay(3)} />
          <Kpi Icon={IconBell} tono="ink" valor={r.sinAvisar} etiqueta="Avisos pendientes" nota="Con WhatsApp listo" style={delay(3)} destacado />
        </div>
        <Seccion Icon={IconCalendar} tono="accent" titulo="Cuándo vence todo" nota="Documentos agrupados por plazo" id="h-cuando" style={delay(2)}>
          <div className="mx-auto max-w-md"><Barras titulo="Documentos por plazo de vencimiento" unidad="documentos" alto={110} datos={horizontes.map((h) => ({ etiqueta: h.etiqueta, valor: h.valor, tono: h.tono }))} /></div>
          <div className="mt-3"><Apilada titulo="Estado general" partes={[
            { id: 'v', etiqueta: 'Vencidos', valor: r.vencidos, color: 'var(--ss-bad)' },
            { id: 'p', etiqueta: 'Por vencer', valor: r.porVencer, color: 'var(--ss-sun)' },
            { id: 'o', etiqueta: 'Al día', valor: r.alDia, color: 'var(--ss-ok)' },
          ]} /></div>
        </Seccion>
      </div>

      <Segmented label="Filtrar vencimientos" value={filtro} onChange={setFiltro} options={[
        { id: 'atender', label: 'Para atender', count: todos.filter((v) => cumple('atender', v)).length },
        { id: 'todos', label: 'Todos', count: todos.length },
        { id: 'vencidos', label: 'Vencidos', count: todos.filter((v) => cumple('vencidos', v)).length },
        { id: '7', label: '7 días', count: todos.filter((v) => cumple('7', v)).length },
        { id: '15', label: '15 días', count: todos.filter((v) => cumple('15', v)).length },
        { id: '30', label: '30 días', count: todos.filter((v) => cumple('30', v)).length },
        { id: 'luego', label: 'Más adelante', count: todos.filter((v) => cumple('luego', v)).length },
      ]} />

      {todos.length === 0 ? (
        <EmptyState title="Aún no hay vencimientos" action={<Link to="/personas" className="hit inline-flex items-center rounded-pill bg-brand px-5 font-semibold text-on-brand shadow-md">Ir a Personas</Link>}>
          Cuando agregues documentos con fecha de vencimiento al legajo de tu equipo, aparecerán aquí con su semáforo.
        </EmptyState>
      ) : lista.length === 0 ? (
        <EmptyState title={filtro === 'atender' ? 'Nada por atender' : 'Nada en este filtro'}>{filtro === 'atender' ? 'No hay vencidos ni documentos que venzan en 30 días. Mira «Todos» para ver el resto.' : 'Prueba con otro plazo para ver el resto.'}</EmptyState>
      ) : (
        <ul className="m-0 grid list-none gap-3 p-0" aria-label="Lista de vencimientos">
          {lista.map((v, i) => {
            const avisado = yaAvisado(estado, v);
            const ultimo = ultimoAviso(estado, v.doc.id);
            const tieneCel = !!normalizarCelular(v.trabajador.celular);
            return (
              <li key={v.doc.id} className={`enter grid gap-3 p-4 pl-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-5 sm:pl-6 ${filaCls(v.estado === 'vencido' ? 'bad' : v.estado === 'por-vencer' ? 'warn' : 'ok')}`} style={delay(Math.min(i, 8))}>
                <div className="flex min-w-0 items-start gap-3">
                  <div className="grid shrink-0 place-items-center"><Avatar t={v.trabajador} size={48} /></div>
                  <div className="grid min-w-0 gap-1">
                    <p className="font-semibold">{v.tipo.nombre}</p>
                    <p className="text-sm text-muted">
                      <Link to={`/personas/${v.trabajador.id}`} className="font-semibold text-brand underline-offset-2 hover:underline">{nombreCompleto(v.trabajador)}</Link>
                      {' · '}{describeDays(v.dias)} ({formatDate(v.doc.vence!)})
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Estado estado={v.estado} />
                      {avisado && <span className="inline-flex items-center gap-1.5 rounded-pill bg-info-soft px-3 py-1 text-sm font-semibold text-info"><IconCheck width={16} height={16} />Avisado{ultimo ? ` el ${formatDate(ultimo)}` : ''}</span>}
                    </div>
                  </div>
                </div>
                {v.umbral !== null && (
                  tieneCel ? (
                    <Button variant={avisado ? 'secondary' : 'primary'} icon={<IconWhatsapp />} onClick={() => avisar(v)} className="justify-self-start text-sm sm:justify-self-end">
                      {avisado ? 'Volver a avisar' : v.umbral === 0 ? 'Avisar por WhatsApp' : `Avisar (${v.umbral} días)`}
                    </Button>
                  ) : (
                    <Link to={`/personas/${v.trabajador.id}`} className="hit inline-flex items-center gap-2 justify-self-start rounded-pill border-2 border-dashed border-line-strong px-4 text-sm font-semibold text-muted hover:border-brand hover:text-brand sm:justify-self-end">
                      <IconInfo width={18} height={18} />Falta su celular
                    </Link>
                  )
                )}
              </li>
            );
          })}
        </ul>
      )}

      <Card tone="soft" className="enter" style={delay(4)} aria-labelledby="h-como">
        <h2 id="h-como" className="text-s1">Cómo funcionan los avisos</h2>
        <ol className="m-0 mt-3 grid list-none gap-2 p-0 text-muted sm:grid-cols-3">
          <li><strong className="text-ink">1. Te toca avisar.</strong> Cuando un documento entra a 30, 15 o 7 días —o ya venció— se marca para avisar.</li>
          <li><strong className="text-ink">2. WhatsApp con el mensaje listo.</strong> Se abre la conversación con el texto escrito; tú lo revisas y lo envías.</li>
          <li><strong className="text-ink">3. Queda registro.</strong> Anotamos que avisaste. Si el plazo se acerca, vuelve a tocar el siguiente aviso.</li>
        </ol>
        <p className="mt-3 text-sm text-muted">El envío automático sin abrir WhatsApp llegará en una versión posterior.</p>
      </Card>
    </div>
  );
}
