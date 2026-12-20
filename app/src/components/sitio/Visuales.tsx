import type { ComponentType, ReactNode, SVGProps } from 'react';
import { Anillo } from '@/components/charts/Anillo';
import { IconAlert, IconArrowRight, IconBell, IconBox, IconCheck, IconClipboard, IconClock, IconFile, IconHelmet, IconPen, IconShield, IconUsers, IconX } from '@/components/ui/icons';

/* Maquetas de interfaz hechas con HTML y los tokens de la marca: se ven nítidas en cualquier pantalla,
   siguen el tema claro/oscuro y no dependen de capturas. Son decorativas (aria-hidden) y llevan datos inventados. */

type Ico = ComponentType<SVGProps<SVGSVGElement>>;

/** Ícono sobre una baldosa de color, como en las plataformas de referencia. */
export function Baldosa({ Icon, tono = 'sun', className = '' }: { Icon: Ico; tono?: 'sun' | 'ok' | 'bad' | 'accent' | 'ink'; className?: string }) {
  const t = { sun: 'bg-sun text-[#3d2a00]', ok: 'bg-ok text-[#ffffff]', bad: 'bg-bad text-[#ffffff]', accent: 'bg-accent text-on-accent', ink: 'bg-ink text-canvas' }[tono];
  return <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-xl shadow-[0_6px_14px_rgb(26_27_24/.18),inset_0_1px_0_rgb(255_255_255/.45)] ${t} ${className}`}><Icon width={22} height={22} /></span>;
}

const Punto = ({ c }: { c: string }) => <span className={`inline-block size-2 shrink-0 rounded-full ${c}`} />;

/* ───────── Panel del producto (portada) ───────── */
export function VentanaPanel({ className = '' }: { className?: string }) {
  const filas: { n: string; t: string; e: 'warn' | 'bad' | 'ok'; Ico: Ico; x: string }[] = [
    { n: 'Pedro R.', t: 'EMO vence en 12 días', e: 'warn', Ico: IconClock, x: 'Avisar' },
    { n: 'Lucía Q.', t: 'SCTR vencido', e: 'bad', Ico: IconAlert, x: 'Subir' },
    { n: 'Equipo de almacén', t: 'Capacitación firmada', e: 'ok', Ico: IconCheck, x: 'Ver' },
  ];
  const cls = { warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad', ok: 'bg-ok-soft text-ok' };
  return (
    <div aria-hidden className={`cristal rounded-2xl p-4 sm:p-5 ${className}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold">Panel · Taller Metálico Andes</p>
        <span className="rounded-md bg-sun-soft px-2 py-0.5 text-xs font-bold text-warn">Ejemplo</span>
      </div>
      <div className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4">
        <div className="text-center"><Anillo valor={77} tam={86} etiqueta="Índice de orden" color="var(--ss-sun)" /><p className="mt-0.5 text-[11px] font-semibold text-muted">índice de orden</p></div>
        <ul className="m-0 grid list-none gap-2 p-0">
          {filas.map((f) => (
            <li key={f.n} className="flex items-center gap-2.5 rounded-lg bg-surface/80 p-2">
              <span className={`grid size-8 shrink-0 place-items-center rounded-lg ${cls[f.e]}`}><f.Ico width={16} height={16} /></span>
              <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[13px] font-bold">{f.n}</span><span className="block truncate text-xs text-muted">{f.t}</span></span>
              <span className="hidden rounded-md bg-ink px-2 py-1 text-[11px] font-bold text-canvas sm:block">{f.x}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ───────── Teléfono con el aviso de WhatsApp ───────── */
export function TelefonoAviso({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden className={`rounded-[2rem] border-[5px] border-ink bg-ink p-0 shadow-[0_24px_48px_rgb(26_27_24/.28)] ${className}`}>
      <div className="overflow-hidden rounded-[1.5rem] bg-[#ECE5D8]">
        <div className="flex items-center gap-2 bg-[#1F6B45] px-3 py-2.5 text-[#ffffff]">
          <span className="grid size-7 place-items-center rounded-full bg-sun text-[#3d2a00]"><IconHelmet width={16} height={16} /></span>
          <span className="text-xs font-bold leading-tight">Buen Pie<span className="block text-[10px] font-medium opacity-80">aviso de vencimiento</span></span>
        </div>
        <div className="grid gap-2 p-2.5 text-[#1A1B18]">
          <p className="mr-4 rounded-lg rounded-tl-none bg-[#ffffff] p-2 text-[11px] leading-snug shadow-sm">Hola Pedro, tu examen médico ocupacional vence el <strong>14/01/2027</strong> (en 30 días). Agéndalo y envíanos la constancia.</p>
          <p className="ml-4 rounded-lg rounded-tr-none bg-[#D9F2C5] p-2 text-[11px] leading-snug shadow-sm">Listo, tengo cita el lunes.</p>
          <p className="text-center text-[10px] text-[#5a5a52]">Recordatorio 30 · 15 · 7 días antes</p>
        </div>
      </div>
    </div>
  );
}

/* ───────── Minivisuales de cada módulo ───────── */
export function MiniLegajo() {
  const p: [string, string, string, 'ok' | 'warn' | 'bad', string][] = [
    ['RQ', 'Rosa Quispe', 'Operaria · Producción', 'ok', 'Al día'],
    ['PR', 'Pedro Ramos', 'Almacén', 'warn', 'EMO por vencer'],
    ['LC', 'Lucía Campos', 'Soldadora', 'bad', 'Falta SCTR'],
    ['JM', 'Jorge Medina', 'Supervisor', 'ok', 'Al día'],
  ];
  const c = { ok: 'bg-ok-soft text-ok', warn: 'bg-warn-soft text-warn', bad: 'bg-bad-soft text-bad' };
  return (
    <div aria-hidden className="grid gap-1.5">
      {p.map(([i, n, r, e, t]) => (
        <div key={n} className="flex items-center gap-2.5 rounded-lg bg-surface/85 p-2 shadow-sm">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sun text-xs font-extrabold text-[#3d2a00]">{i}</span>
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[13px] font-bold">{n}</span><span className="block truncate text-xs text-muted">{r}</span></span>
          <span className={`shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold ${c[e]}`}>{t}</span>
        </div>
      ))}
    </div>
  );
}

export function MiniCalendario() {
  // diciembre de ejemplo: marcamos días con vencimientos
  const dias = Array.from({ length: 35 }, (_, i) => i - 1); // empieza martes
  const warn = new Set([9, 14, 22]); const bad = new Set([3]); const ok = new Set([17]);
  return (
    <div aria-hidden className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-end gap-3">
      <div className="rounded-xl bg-surface/85 p-2.5 shadow-sm">
        <p className="mb-1.5 text-xs font-bold">Enero 2027</p>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-muted">
          {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <span key={i}>{d}</span>)}
          {dias.map((d, i) => d < 1 || d > 31 ? <span key={i} /> : (
            <span key={i} className={`grid aspect-square place-items-center rounded-md text-[10px] ${bad.has(d) ? 'bg-bad font-extrabold text-[#ffffff]' : warn.has(d) ? 'bg-sun font-extrabold text-[#3d2a00]' : ok.has(d) ? 'bg-ok font-extrabold text-[#ffffff]' : 'text-ink'}`}>{d}</span>
          ))}
        </div>
      </div>
      <ul className="m-0 grid list-none gap-1.5 p-0 text-[11px] font-semibold">
        <li className="flex items-center gap-1.5"><Punto c="bg-bad" />Vencido</li>
        <li className="flex items-center gap-1.5"><Punto c="bg-sun" />Por vencer</li>
        <li className="flex items-center gap-1.5"><Punto c="bg-ok" />Renovado</li>
        <li className="mt-1 rounded-lg bg-ink px-2 py-1.5 text-canvas"><IconBell width={13} height={13} className="mb-0.5 mr-1 inline" />Aviso a 30, 15 y 7 días</li>
      </ul>
    </div>
  );
}

export function MiniMatriz() {
  const nivel = (p: number, s: number) => { const v = p * s; return v <= 4 ? 'bg-ok-soft' : v <= 8 ? 'bg-sun-soft' : v <= 12 ? 'bg-accent-soft' : 'bg-bad-soft'; };
  const punto = (p: number, s: number) => (p === 3 && s === 3) || (p === 2 && s === 4) || (p === 4 && s === 1);
  return (
    <div aria-hidden className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2">
      <span className="text-[10px] font-bold text-muted [writing-mode:vertical-rl] rotate-180">Probabilidad</span>
      <div>
        <div className="grid grid-cols-4 gap-1">
          {[4, 3, 2, 1].flatMap((p) => [1, 2, 3, 4].map((s) => (
            <span key={`${p}${s}`} className={`grid h-7 place-items-center rounded-md text-[10px] font-bold ${nivel(p, s)}`}>{punto(p, s) ? <span className="size-3 rounded-full bg-ink ring-2 ring-surface" /> : p * s}</span>
          )))}
        </div>
        <p className="mt-1 text-center text-[10px] font-bold text-muted">Severidad</p>
      </div>
    </div>
  );
}

export function MiniFirma() {
  return (
    <div aria-hidden className="rounded-xl bg-surface/90 p-3 shadow-sm">
      <p className="text-xs font-bold">Constancia · Trabajo en altura</p>
      <p className="text-[11px] text-muted">18 asistentes · 2 h</p>
      <svg viewBox="0 0 220 56" className="mt-1 h-12 w-full" fill="none"><path d="M8 38c12-30 18 8 30-6s10-18 22-4 12 14 26-10c6-10 10 14 22 10s14-16 26-6 18 10 30-4 10 2 22-2" stroke="var(--ss-ink)" strokeWidth="2.4" strokeLinecap="round" /><path d="M8 48h204" stroke="var(--ss-line-strong)" strokeDasharray="3 4" /></svg>
      <p className="mt-1 flex items-center gap-1 text-[11px] font-bold text-ok"><IconCheck width={13} height={13} />Firmada en pantalla</p>
    </div>
  );
}

export function MiniEpp() {
  const f: [string, string, string][] = [['Casco de seguridad', 'Entregado 03/11/2026', 'Repone 03/11/2027'], ['Lentes de seguridad', 'Entregado 03/11/2026', 'Repone 03/05/2027'], ['Guantes de cuero', 'Entregado 03/11/2026', 'Repone 03/02/2027']];
  return (
    <ul aria-hidden className="m-0 grid list-none gap-1.5 p-0">
      {f.map(([n, a, b], i) => (
        <li key={n} className="flex items-center gap-2.5 rounded-lg bg-surface/85 p-2 shadow-sm">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sun-soft text-warn">{i === 0 ? <IconHelmet width={17} height={17} /> : i === 1 ? <IconShield width={17} height={17} /> : <IconCheck width={17} height={17} />}</span>
          <span className="min-w-0 flex-1 leading-tight"><span className="block truncate text-[13px] font-bold">{n}</span><span className="block truncate text-[11px] text-muted">{a} · {b}</span></span>
        </li>
      ))}
    </ul>
  );
}

export function MiniActa() {
  return (
    <div aria-hidden className="rounded-xl bg-surface/90 p-3 shadow-sm">
      <div className="flex items-center justify-between"><p className="text-xs font-bold">Acta N.º 04 · Comité de SST</p><span className="rounded-md bg-ok-soft px-1.5 py-0.5 text-[10px] font-bold text-ok">Quórum 4/6</span></div>
      <div className="mt-2 grid gap-1.5">{[88, 100, 64].map((w) => <span key={w} className="h-1.5 rounded-full bg-line" style={{ width: `${w}%` }} />)}</div>
      <div className="mt-2.5 flex -space-x-1.5">{['MS', 'JR', 'AL', 'CP'].map((x) => <span key={x} className="grid size-7 place-items-center rounded-full border-2 border-surface bg-sun text-[10px] font-extrabold text-[#3d2a00]">{x}</span>)}<span className="grid size-7 place-items-center rounded-full border-2 border-dashed border-line-strong bg-surface text-[10px] font-bold text-muted">+2</span></div>
    </div>
  );
}

export function MiniPlantillas() {
  return (
    <div aria-hidden className="relative h-32">
      {[{ r: '-rotate-6', l: 'left-2', t: 'top-3' }, { r: 'rotate-3', l: 'left-10', t: 'top-1.5' }].map((d, i) => <span key={i} className={`absolute ${d.l} ${d.t} h-28 w-24 ${d.r} rounded-md border border-line bg-surface shadow-md`} />)}
      <div className="absolute left-5 top-0 w-36 rounded-md border border-line bg-[#ffffff] p-2.5 text-[#1A1B18] shadow-lg">
        <p className="text-[10px] font-extrabold">POLÍTICA DE SST</p>
        <p className="mt-1 text-[9px] leading-snug">La empresa <mark className="rounded bg-[#FFE69A] px-0.5">Taller Metálico Andes S.A.C.</mark>, RUC <mark className="rounded bg-[#FFE69A] px-0.5">20•••••••••</mark>, se compromete a…</p>
        <span className="mt-1.5 block h-1 w-3/4 rounded-full bg-[#dcd9cf]" /><span className="mt-1 block h-1 w-1/2 rounded-full bg-[#dcd9cf]" />
      </div>
      <span className="absolute -right-1 bottom-2 grid size-9 place-items-center rounded-full bg-ink text-canvas shadow-lg"><IconPen width={16} height={16} /></span>
    </div>
  );
}

export function MiniExpediente() {
  const f = ['Legajos y vencimientos', 'Matriz IPERC', 'Capacitaciones y actas', 'Entrega de EPP'];
  return (
    <div aria-hidden className="rounded-xl bg-surface/90 p-3 shadow-sm">
      <ul className="m-0 grid list-none gap-1 p-0">{f.map((x) => <li key={x} className="flex items-center gap-2 text-[12px] font-semibold"><IconFile width={14} height={14} className="text-muted" /><span className="flex-1 truncate">{x}</span><IconCheck width={14} height={14} className="text-ok" /></li>)}</ul>
      <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-ink px-3 py-2 text-canvas"><span className="flex items-center gap-1.5 text-xs font-bold"><IconBox width={15} height={15} />Expediente.zip</span><IconArrowRight width={15} height={15} /></div>
    </div>
  );
}

/* ───────── Cinta de normas ───────── */
const NORMAS: [string, string][] = [
  ['Ley 29783', 'Seguridad y Salud en el Trabajo'], ['D.S. 005-2012-TR', 'Reglamento de la Ley 29783'], ['R.M. 050-2013-TR', 'Formatos de registros'],
  ['R.M. 245-2021-TR', 'Comité de SST'], ['D.S. 019-2006-TR', 'Infracciones y multas'], ['D.S. 001-97-TR', 'CTS'], ['Ley 27735', 'Gratificaciones'],
];
export function CintaNormas() {
  const items = (dup: boolean) => NORMAS.map(([a, b]) => (
    <li key={a + dup} {...(dup ? { 'data-dup': true, 'aria-hidden': true } : {})} className="cristal flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5">
      <Baldosa Icon={IconClipboard} tono="ink" className="!size-8 !rounded-lg" />
      <span className="leading-tight"><span className="block text-sm font-extrabold">{a}</span><span className="block text-xs text-muted">{b}</span></span>
    </li>
  ));
  return (
    <div className="cinta-wrap" role="group" aria-label="Normas en las que se apoya Buen Pie">
      <ul className="cinta m-0 list-none p-1">{items(false)}{items(true)}</ul>
    </div>
  );
}

/* ───────── Antes / con Buen Pie ───────── */
const FILAS: { q: string; antes: string; ahora: string; Ico: Ico }[] = [
  { q: 'Dónde vive cada dato', antes: 'Carpetas, Excel y chats sueltos', ahora: 'Un legajo digital por trabajador', Ico: IconUsers },
  { q: 'Quién avisa que algo vence', antes: 'Nadie, hasta que ya venció', ahora: 'Aviso a 30, 15 y 7 días con el mensaje listo', Ico: IconBell },
  { q: 'La constancia de capacitación', antes: 'Se imprime, se firma y se pierde', ahora: 'Se firma en pantalla y queda guardada', Ico: IconPen },
  { q: 'El día de la inspección', antes: 'Buscar papeles entre áreas', ahora: 'Un expediente en PDF o ZIP, en un clic', Ico: IconBox },
  { q: 'Las plantillas', antes: 'Copiar, pegar y corregir a mano', ahora: 'Se llenan con los datos de tu empresa', Ico: IconFile },
];
export function AntesDespues() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="rounded-2xl border border-line bg-surface-2/70 p-5 sm:p-6">
        <p className="mb-3 flex items-center gap-2 font-display text-s1 font-extrabold text-muted"><span className="grid size-7 place-items-center rounded-full bg-bad-soft text-bad"><IconX width={15} height={15} /></span>Hoy, en muchas empresas</p>
        <ul className="m-0 grid list-none gap-2 p-0">{FILAS.map((f) => <li key={f.q} className="rounded-xl bg-surface/70 p-3"><span className="block text-xs font-bold text-muted">{f.q}</span><span className="block font-semibold">{f.antes}</span></li>)}</ul>
      </div>
      <div className="cristal rounded-2xl p-5 sm:p-6 ring-2 ring-sun/70">
        <p className="mb-3 flex items-center gap-2 font-display text-s1 font-extrabold"><span className="grid size-7 place-items-center rounded-full bg-ok text-[#ffffff]"><IconCheck width={15} height={15} /></span>Con Buen Pie</p>
        <ul className="m-0 grid list-none gap-2 p-0">{FILAS.map((f) => <li key={f.q} className="flex items-center gap-3 rounded-xl bg-surface/85 p-3"><Baldosa Icon={f.Ico} className="!size-9 !rounded-lg" /><span><span className="block text-xs font-bold text-muted">{f.q}</span><span className="block font-semibold">{f.ahora}</span></span></li>)}</ul>
      </div>
    </div>
  );
}

/* ───────── Tarjeta de módulo del bento ───────── */
export function ModuloCard({ Icon, tono, titulo, texto, norma, children, className = '' }: { Icon: Ico; tono?: 'sun' | 'ok' | 'bad' | 'accent' | 'ink'; titulo: string; texto: string; norma?: string; children: ReactNode; className?: string }) {
  return (
    <article className={`modulo cristal grid content-start gap-4 overflow-hidden rounded-2xl p-5 sm:p-6 ${className}`}>
      <div className="flex items-start gap-3.5">
        <Baldosa Icon={Icon} tono={tono} />
        <div className="min-w-0"><h3 className="text-s1">{titulo}</h3>{norma && <p className="text-xs font-bold text-muted">{norma}</p>}</div>
      </div>
      <p className="text-muted">{texto}</p>
      <div className="mt-auto pt-1">{children}</div>
    </article>
  );
}
