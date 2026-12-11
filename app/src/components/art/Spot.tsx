import type { ReactNode } from 'react';
import { C, Casco, Check, Destello, Escudo, Obrero, PIELES } from './piezas';

export type TemaArte = 'personas' | 'vencimientos' | 'iperc' | 'plan' | 'capacitaciones' | 'epp' | 'eventos' | 'comite' | 'rrhh' | 'expediente' | 'cumplimiento' | 'sst' | 'inicio' | 'plantillas' | 'actividad' | 'cuenta';

/** Fondo común: una mancha suave con un destello. */
function Base({ children }: { children: ReactNode }) {
  return (
    <>
      <path d="M26 82 Q18 36 78 22 Q136 8 172 40 Q198 66 176 110 Q152 146 96 140 Q40 136 26 82Z" fill={C.soft} />
      <circle cx="160" cy="30" r="14" fill={C.sun} opacity=".9" />
      <Destello x={34} y={34} s={1} color={C.sun} />
      {children}
    </>
  );
}

const Hoja = ({ x, y, w = 62, h = 78, rot = 0, children }: { x: number; y: number; w?: number; h?: number; rot?: number; children?: ReactNode }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect width={w} height={h} rx="8" fill={C.surface} stroke={C.line} strokeWidth="1.5" />
    {children}
  </g>
);
const Lineas = ({ x, y, n = 3, w = 40, gap = 10 }: { x: number; y: number; n?: number; w?: number; gap?: number }) => (
  <>{Array.from({ length: n }, (_, i) => <rect key={i} x={x} y={y + i * gap} width={i === n - 1 ? w * 0.6 : w} height="4.5" rx="2.25" fill={C.line} />)}</>
);

const ESCENAS: Record<TemaArte, () => ReactNode> = {
  personas: () => (
    <>
      <Obrero x={62} y={86} s={0.78} piel={PIELES[0]} chaleco={C.accent} />
      <Obrero x={138} y={86} s={0.78} piel={PIELES[2]} chaleco={C.brand} giro={0} />
      <Obrero x={100} y={78} s={0.95} piel={PIELES[1]} />
      <g transform="translate(112 106) rotate(6)"><rect width="52" height="34" rx="6" fill={C.surface} stroke={C.line} strokeWidth="1.5" /><circle cx="14" cy="14" r="7" fill={C.soft} /><rect x="26" y="9" width="20" height="4.5" rx="2" fill={C.ink} opacity=".7" /><rect x="26" y="18" width="14" height="4" rx="2" fill={C.line} /><rect x="8" y="26" width="36" height="3.5" rx="1.75" fill={C.line} /></g>
    </>
  ),
  vencimientos: () => (
    <>
      <Hoja x={50} y={26} w={100} h={96}>
        <rect width="100" height="26" rx="8" fill={C.brand} /><rect y="14" width="100" height="12" fill={C.brand} />
        <circle cx="24" cy="2" r="4" fill={C.sun} /><circle cx="76" cy="2" r="4" fill={C.sun} />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={10 + (i % 3) * 28} y={36 + Math.floor(i / 3) * 24} width="22" height="16" rx="4" fill={i === 1 ? C.badSoft : i === 4 ? C.warnSoft : C.surface2} />)}
        <rect x="38" y="36" width="22" height="16" rx="4" fill={C.badSoft} /><circle cx="49" cy="44" r="3.5" fill={C.bad} />
        <circle cx="21" cy="68" r="3.5" fill={C.ok} /><circle cx="77" cy="68" r="3.5" fill={C.warn} />
      </Hoja>
      <g transform="translate(150 44)"><circle r="15" fill={C.accent} /><path d="M-6 3 Q-6 -8 0 -8 Q6 -8 6 3 L8 6 H-8Z" fill="#fff" /><circle cy="9" r="2.4" fill="#fff" /></g>
    </>
  ),
  iperc: () => {
    const col = [[C.okSoft, C.okSoft, C.warnSoft, C.warnSoft], [C.okSoft, C.warnSoft, C.warnSoft, C.badSoft], [C.warnSoft, C.warnSoft, C.badSoft, C.badSoft], [C.warnSoft, C.badSoft, C.badSoft, C.bad]];
    return (
      <>
        <g transform="translate(44 26)">
          <rect x="-6" y="-6" width="124" height="108" rx="12" fill={C.surface} stroke={C.line} strokeWidth="1.5" />
          {col.map((fila, r) => fila.map((fill, c) => <rect key={`${r}${c}`} x={4 + c * 28} y={4 + r * 24} width="25" height="21" rx="5" fill={fill} />))}
        </g>
        <g transform="translate(150 46)"><path d="M0 -18 L18 14 H-18Z" fill={C.sun} stroke={C.cascoBorde} strokeWidth="3" strokeLinejoin="round" /><rect x="-1.8" y="-6" width="3.6" height="11" rx="1.8" fill={C.ink} /><circle cy="9.5" r="2" fill={C.ink} /></g>
      </>
    );
  },
  plan: () => (
    <>
      <Hoja x={32} y={28} w={136} h={96}>
        {[0, 1, 2, 3].map((i) => <rect key={i} x={10 + i * 3} y={14 + i * 20} width={0} height="0" />)}
        {[[12, 56, C.brand], [36, 70, C.accent], [58, 52, C.ok], [26, 40, C.sun]].map(([x, w, fill], i) => <rect key={i} x={Number(x) + 8} y={14 + i * 20} width={Number(w)} height="12" rx="6" fill={String(fill)} />)}
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${20 + i * 26} 6 V90`} stroke={C.line} strokeDasharray="3 4" />)}
      </Hoja>
      <g transform="translate(160 36)"><path d="M0 0 V34" stroke={C.ink} strokeWidth="3" strokeLinecap="round" /><path d="M0 2 H22 L16 10 L22 18 H0Z" fill={C.accent} /></g>
    </>
  ),
  capacitaciones: () => (
    <>
      <g transform="translate(26 24)"><rect width="104" height="70" rx="8" fill={C.surface} stroke={C.line} strokeWidth="1.5" /><Lineas x={12} y={14} n={3} w={56} /><path d="M12 56 Q24 40 32 54 T52 52 T72 54" stroke={C.brand} strokeWidth="3" fill="none" strokeLinecap="round" /><circle cx="88" cy="20" r="10" fill={C.okSoft} /><Check x={88} y={21} s={0.6} color={C.ok} w={5} /></g>
      <Obrero x={152} y={92} s={0.9} piel={PIELES[1]} chaleco={C.brand} />
    </>
  ),
  epp: () => (
    <>
      <Casco x={100} y={78} s={1.35} />
      <g transform="translate(36 100) rotate(-12)"><rect width="38" height="34" rx="9" fill={C.accent} /><rect x="3" y="-14" width="7" height="22" rx="3.5" fill={C.accent} /><rect x="12" y="-18" width="7" height="26" rx="3.5" fill={C.accent} /><rect x="21" y="-16" width="7" height="24" rx="3.5" fill={C.accent} /><rect x="0" y="22" width="38" height="8" rx="3" fill={'#000'} opacity=".25" /></g>
      <g transform="translate(130 110)"><rect width="52" height="26" rx="13" fill="none" stroke={C.ink} strokeWidth="3.5" /><circle cx="14" cy="13" r="10" fill="#9ADBE0" opacity=".7" stroke={C.ink} strokeWidth="3" /><circle cx="38" cy="13" r="10" fill="#9ADBE0" opacity=".7" stroke={C.ink} strokeWidth="3" /></g>
    </>
  ),
  eventos: () => (
    <>
      <Hoja x={48} y={20} w={84} h={104} rot={-4}>
        <rect x="28" y="-8" width="28" height="14" rx="5" fill={C.accent} />
        <Lineas x={12} y={26} n={4} w={58} gap={13} />
        <rect x="12" y="82" width="26" height="12" rx="6" fill={C.warnSoft} />
      </Hoja>
      <g transform="translate(132 86)"><circle r="22" fill={C.surface} fillOpacity=".7" stroke={C.ink} strokeWidth="5" /><path d="M16 16 L34 34" stroke={C.ink} strokeWidth="7" strokeLinecap="round" /><circle cx="-6" cy="-6" r="5" fill={C.sun} opacity=".9" /></g>
      <g transform="translate(36 104)"><path d="M-14 22 L-8 -16 H8 L14 22Z" fill={C.accent} /><rect x="-16" y="22" width="32" height="6" rx="3" fill={C.ink} opacity=".8" /><rect x="-9" y="-2" width="18" height="6" fill="#fff" opacity=".9" /></g>
    </>
  ),
  comite: () => (
    <>
      <ellipse cx="100" cy="104" rx="64" ry="20" fill={C.surface} stroke={C.line} strokeWidth="2" />
      <ellipse cx="100" cy="100" rx="64" ry="20" fill={C.brand} opacity=".18" />
      <Obrero x={48} y={74} s={0.62} piel={PIELES[0]} chaleco={C.accent} />
      <Obrero x={152} y={74} s={0.62} piel={PIELES[2]} chaleco={C.brand} />
      <Obrero x={80} y={62} s={0.68} piel={PIELES[1]} />
      <Obrero x={120} y={62} s={0.68} piel={PIELES[3]} chaleco={C.brand} />
      <g transform="translate(100 98)"><rect x="-18" y="-8" width="36" height="22" rx="3" fill="#fff" stroke={C.line} /><Lineas x={-12} y={-2} n={3} w={24} gap={6} /></g>
    </>
  ),
  rrhh: () => (
    <>
      <Hoja x={34} y={30} w={92} h={92}>
        <rect width="92" height="24" rx="8" fill={C.accent} /><rect y="12" width="92" height="12" fill={C.accent} />
        <text x="46" y="18" textAnchor="middle" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="13" fill="#fff">15</text>
        <Lineas x={12} y={38} n={4} w={64} gap={12} />
      </Hoja>
      <g transform="translate(142 92)">{[0, 1, 2].map((i) => <ellipse key={i} cx="0" cy={-i * 9} rx="22" ry="8" fill={i === 2 ? C.sun : C.cascoBorde} stroke="#B07A12" strokeWidth="1.5" />)}<text y="-14" textAnchor="middle" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="12" fill="#7A4E00">S/</text></g>
    </>
  ),
  plantillas: () => (
    <>
      <Hoja x={32} y={40} w={70} h={86} rot={-8}><rect width="70" height="16" rx="6" fill={C.accentSoft} /><Lineas x={10} y={28} n={4} w={50} gap={11} /></Hoja>
      <Hoja x={64} y={26} w={74} h={92} rot={3}>
        <rect width="74" height="18" rx="6" fill={C.brand} /><rect y="10" width="74" height="8" fill={C.brand} />
        <rect x="10" y="6" width="34" height="5" rx="2.5" fill="#fff" opacity=".9" />
        <Lineas x={10} y={30} n={5} w={54} gap={11} />
        <rect x="10" y="80" width="30" height="2.5" rx="1.25" fill={C.ink} opacity=".5" />
      </Hoja>
      <g transform="translate(128 96) rotate(38)"><rect x="-5" y="-34" width="10" height="46" rx="3" fill={C.sun} stroke="#B07A12" strokeWidth="1.5" /><path d="M-5 12 L0 24 L5 12Z" fill="#F3D9B1" stroke="#B07A12" strokeWidth="1.5" /><rect x="-5" y="-34" width="10" height="9" rx="3" fill={C.accent} /></g>
      <g transform="translate(152 56)"><circle r="14" fill={C.okSoft} stroke={C.ok} strokeWidth="2" /><Check x={0} y={0} s={0.9} color={C.ok} /></g>
    </>
  ),
  actividad: () => (
    <>
      <rect x="60" y="24" width="4" height="100" rx="2" fill={C.line} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(0 ${32 + i * 28})`}>
          <circle cx="62" cy="0" r="8" fill={[C.brand, C.sun, C.accent, C.ok][i]} stroke={C.surface} strokeWidth="3" />
          <rect x="82" y="-13" width={96 - i * 6} height="26" rx="8" fill={C.surface} stroke={C.line} strokeWidth="1.5" />
          <rect x="92" y="-6" width={44 - i * 4} height="4.5" rx="2.25" fill={C.ink} opacity=".7" />
          <rect x="92" y="3" width={64 - i * 6} height="4" rx="2" fill={C.line} />
        </g>
      ))}
    </>
  ),
  cuenta: () => (
    <>
      <g transform="translate(30 34)">
        <rect width="104" height="84" rx="12" fill={C.surface} stroke={C.line} strokeWidth="1.5" />
        <rect width="104" height="26" rx="12" fill={C.brand} /><rect y="14" width="104" height="12" fill={C.brand} />
        <text x="14" y="18" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="12" fill="#fff">Plan Crece</text>
        <text x="14" y="52" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="22" fill={C.ink}>S/ 149</text>
        <rect x="14" y="62" width="76" height="8" rx="4" fill={C.surface2} /><rect x="14" y="62" width="46" height="8" rx="4" fill={C.sun} />
      </g>
      <g transform="translate(144 96)"><circle r="20" fill={C.brand} /><path d="M0 -10 L-9 -6 V0 C-9 6 -5 10 0 12 C5 10 9 6 9 0 V-6Z" fill="#fff" /></g>
    </>
  ),
  expediente: () => (
    <>
      <path d="M28 52 Q28 42 38 42 H76 L88 54 H164 Q174 54 174 64 V118 Q174 128 164 128 H38 Q28 128 28 118Z" fill={C.brand} />
      <Hoja x={44} y={34} w={80} h={74} rot={-5}><Lineas x={10} y={14} n={4} w={50} gap={12} /></Hoja>
      <Hoja x={70} y={40} w={80} h={74} rot={4}><Lineas x={10} y={14} n={4} w={50} gap={12} /></Hoja>
      <path d="M28 70 H174 V118 Q174 128 164 128 H38 Q28 128 28 118Z" fill={C.strong} opacity=".92" />
      <g transform="translate(142 96)"><circle r="19" fill={C.sun} /><circle r="14" fill="none" stroke="#7A4E00" strokeWidth="2" strokeDasharray="3 3" /><Check x={0} y={1} s={0.8} color="#7A4E00" w={5} /></g>
    </>
  ),
  cumplimiento: () => (
    <>
      <path d="M44 100 A56 56 0 0 1 156 100" fill="none" stroke={C.surface} strokeWidth="16" strokeLinecap="round" />
      <path d="M44 100 A56 56 0 0 1 134 56" fill="none" stroke={C.brand} strokeWidth="16" strokeLinecap="round" />
      <circle cx="134" cy="56" r="8" fill={C.accent} stroke={C.surface} strokeWidth="3" />
      <Escudo x={100} y={98} s={0.62} />
    </>
  ),
  sst: () => (
    <>
      <Escudo x={100} y={78} s={1.05} />
      <Casco x={150} y={46} s={0.5} giro={14} />
    </>
  ),
  inicio: () => (
    <>
      <Obrero x={100} y={78} s={1.1} piel={PIELES[1]} />
      <Destello x={58} y={50} s={1.4} /><Destello x={150} y={92} s={1} color="#fff" />
    </>
  ),
};

/** Ilustración pequeña de módulo (200×150). Decorativa: el título de la página ya dice de qué se trata. */
export function Spot({ tema, className = '' }: { tema: TemaArte; className?: string }) {
  return (
    <svg viewBox="0 0 200 150" className={className} aria-hidden focusable="false">
      <Base>{ESCENAS[tema]()}</Base>
    </svg>
  );
}
