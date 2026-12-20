import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { IconAlert, IconCheck, IconClock, IconFile, IconWhatsapp } from '../ui/icons';

const NOMBRES = ['Rosa Quispe', 'Luis Ramos', 'Mónica Huamán', 'César Paredes'];

const Chip = ({ tono, children }: { tono: 'ok' | 'warn' | 'bad'; children: ReactNode }) => (
  <span className={`inline-flex items-center gap-1 rounded-pill px-2.5 py-0.5 text-xs font-semibold ${tono === 'ok' ? 'bg-ok-soft text-ok' : tono === 'warn' ? 'bg-warn-soft text-warn' : 'bg-bad-soft text-bad'}`}>
    {tono === 'ok' ? <IconCheck width={13} height={13} /> : tono === 'warn' ? <IconClock width={13} height={13} /> : <IconAlert width={13} height={13} />}{children}
  </span>
);

/** Maquetas pequeñas de cada módulo. Son decorativas (aria-hidden): el texto de al lado dice lo mismo. */
const Legajo = () => (
  <div className="grid gap-3">
    <div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-pill bg-[linear-gradient(135deg,var(--ss-sun-soft),var(--ss-accent-soft))] font-display font-extrabold text-brand">RQ</span><div><p className="font-bold">{NOMBRES[0]}</p><p className="text-sm text-muted">Operaria · Producción</p></div></div>
    <div className="h-2 rounded-pill bg-line"><div className="h-2 w-3/4 rounded-pill bg-brand" /></div>
    <ul className="m-0 grid list-none gap-2 p-0 text-sm">
      {[['DNI', 'ok', 'Al día'], ['Contrato', 'ok', 'Al día'], ['EMO (aptitud)', 'warn', 'Vence en 12 días'], ['SCTR', 'bad', 'Falta']].map(([d, t, l]) => (
        <li key={d} className="flex items-center justify-between rounded-lg bg-surface-2 px-3 py-2"><span className="font-medium">{d}</span><Chip tono={t as 'ok'}>{l}</Chip></li>
      ))}
    </ul>
  </div>
);

const Vencimientos = () => (
  <div className="grid gap-2.5">
    {[[NOMBRES[1], 'EMO', '7 días', 'bad'], [NOMBRES[2], 'SCTR', '15 días', 'warn'], [NOMBRES[3], 'Carné de sanidad', '30 días', 'warn']].map(([n, d, t, tono]) => (
      <div key={n} className="flex flex-wrap items-center gap-2 rounded-lg bg-surface-2 px-3 py-2.5 text-sm">
        <div className="min-w-0 flex-1"><p className="truncate font-semibold">{n}</p><p className="text-muted">{d}</p></div>
        <Chip tono={tono as 'warn'}>{t}</Chip>
        <span className="inline-flex items-center gap-1 rounded-pill bg-ok px-3 py-1 text-xs font-bold text-[#ffffff]"><IconWhatsapp width={14} height={14} />Avisar</span>
      </div>
    ))}
    <p className="rounded-lg border border-dashed border-line-strong px-3 py-2 text-sm text-muted">«Hola Mónica, tu SCTR vence en 15 días. Por favor envíanos la renovación.»</p>
  </div>
);

const Iperc = () => (
  <div className="grid gap-3">
    <div className="grid grid-cols-4 gap-1.5">
      {[0, 1, 2, 3].flatMap((f) => [0, 1, 2, 3].map((c) => {
        const v = (4 - f) * (c + 1);
        const tono = v <= 4 ? 'bg-ok-soft' : v <= 8 ? 'bg-warn-soft' : 'bg-bad-soft';
        return <span key={`${f}${c}`} className={`grid h-10 place-items-center rounded-md text-xs font-bold ${tono}`}>{v}{f === 1 && c === 3 && <span className="ml-1 size-2.5 rounded-pill bg-ink" />}</span>;
      }))}
    </div>
    <p className="text-sm text-muted">Probabilidad × severidad. Un peligro importante por controlar: <strong className="text-ink">trabajo en altura</strong>.</p>
  </div>
);

const Expediente = () => (
  <ul className="m-0 grid list-none gap-2 p-0 text-sm">
    {['Política de SST', 'Matriz IPERC', 'Plan anual', 'Capacitaciones con firmas', 'Entrega de EPP', 'Actas del Comité'].map((x, i) => (
      <li key={x} className="flex items-center gap-2 rounded-lg bg-surface-2 px-3 py-2"><IconFile width={16} height={16} className="text-brand" /><span className="flex-1 font-medium">{x}</span>{i < 5 ? <Chip tono="ok">Listo</Chip> : <Chip tono="warn">Falta un acta</Chip>}</li>
    ))}
    <li className="mt-1 rounded-pill bg-brand px-4 py-2 text-center font-bold text-on-brand">Descargar ZIP</li>
  </ul>
);

const TABS: { id: string; titulo: string; lema: string; texto: string; Mock: () => ReactNode }[] = [
  { id: 'legajo', titulo: 'Legajo digital', lema: 'Cada persona, con su carpeta completa', texto: 'Reúne el DNI, el contrato, el examen médico (solo la aptitud, nunca el diagnóstico) y las constancias de cada trabajador. Lo que falta se ve de inmediato.', Mock: Legajo },
  { id: 'venc', titulo: 'Vencimientos', lema: 'Te avisamos antes de que venza', texto: 'Un semáforo con los documentos por vencer a 30, 15 y 7 días, y un mensaje de WhatsApp ya redactado para que lo envíes en un toque.', Mock: Vencimientos },
  { id: 'iperc', titulo: 'Matriz IPERC', lema: 'Peligros y riesgos, con criterio', texto: 'Identifica peligros, evalúa el riesgo con la matriz 4×4 y registra los controles. Los riesgos importantes quedan marcados hasta que se controlen.', Mock: Iperc },
  { id: 'exp', titulo: 'Expediente', lema: 'Todo junto cuando te visitan', texto: 'Arma en un clic el expediente con lo que tienes registrado, en PDF o ZIP, y ve de una vez qué documentos aún faltan.', Mock: Expediente },
];

/** Recorrido por pestañas (patrón WAI-ARIA tabs: flechas, Inicio y Fin). */
export function Tour() {
  const [i, setI] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const ir = (n: number) => { const k = (n + TABS.length) % TABS.length; setI(k); refs.current[k]?.focus(); };
  const tecla = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); ir(i + 1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); ir(i - 1); }
    else if (e.key === 'Home') { e.preventDefault(); ir(0); }
    else if (e.key === 'End') { e.preventDefault(); ir(TABS.length - 1); }
  };
  const t = TABS[i];
  return (
    <div className="grid gap-5">
      <div role="tablist" aria-label="Recorrido por la plataforma" onKeyDown={tecla} className="flex flex-wrap gap-2">
        {TABS.map((x, k) => (
          <button key={x.id} ref={(el) => { refs.current[k] = el; }} role="tab" id={`tab-${x.id}`} aria-selected={k === i} aria-controls={`panel-${x.id}`} tabIndex={k === i ? 0 : -1} type="button" onClick={() => setI(k)}
            className={`hit rounded-pill border-2 px-5 font-semibold transition-[background,color,border-color] ${k === i ? 'border-brand bg-brand text-on-brand shadow-md' : 'border-line-strong bg-surface hover:border-brand'}`}>{x.titulo}</button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} tabIndex={0} className="grid items-center gap-6 rounded-xl border border-line bg-surface p-5 sm:p-8 lg:grid-cols-2">
        <div className="grid content-center gap-3">
          <h3 className="text-s3">{t.lema}</h3>
          <p className="text-muted">{t.texto}</p>
        </div>
        <div key={t.id} aria-hidden className="rounded-lg bg-[linear-gradient(135deg,var(--ss-sun-soft),var(--ss-accent-soft))] p-4 sm:p-5">
          <div className="rounded-lg bg-surface p-4 shadow-md"><t.Mock /></div>
        </div>
      </div>
    </div>
  );
}
