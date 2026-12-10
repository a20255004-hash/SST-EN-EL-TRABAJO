import { C, Check, Destello, Escudo, Luces, Obrero, PIELES, Tarjeta } from './piezas';

/**
 * Ilustración principal: un taller al amanecer, un trabajador con casco que revisa su lista y un escudo de «todo en orden».
 * Es decorativa (aria-hidden): el mensaje va en el texto de la página.
 */
export function EscenaTaller({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 460" className={className} aria-hidden focusable="false">
      <defs>
        <radialGradient id="et-sol" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor={C.sun} stopOpacity=".95" /><stop offset=".62" stopColor={C.sun} stopOpacity=".35" /><stop offset="1" stopColor={C.sun} stopOpacity="0" /></radialGradient>
        <linearGradient id="et-cielo" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.soft} /><stop offset="1" stopColor={C.sunSoft} /></linearGradient>
        <linearGradient id="et-escudo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#12909A" /><stop offset="1" stopColor={C.strong} /></linearGradient>
        <clipPath id="et-marco"><rect width="560" height="460" rx="40" /></clipPath>
      </defs>
      <g clipPath="url(#et-marco)">
        <rect width="560" height="460" fill="url(#et-cielo)" />
        <circle cx="345" cy="205" r="210" fill="url(#et-sol)" />
        <circle cx="345" cy="205" r="108" fill={C.sun} opacity=".9" />
        <circle cx="345" cy="205" r="148" fill="none" stroke={C.sun} strokeOpacity=".5" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
        {/* colinas */}
        <path d="M0 360 Q120 310 250 345 T560 330 V460 H0Z" fill={C.brand} opacity=".18" />
        <path d="M0 392 Q150 352 300 382 T560 372 V460 H0Z" fill={C.brand} opacity=".32" />
        {/* taller */}
        <g>
          <rect x="30" y="250" width="270" height="150" fill={C.strong} />
          <path d="M30 250 L30 205 L92 250 L92 205 L154 250 L154 205 L216 250 L216 205 L278 250 L300 250 V258 H30Z" fill={C.brand} />
          <rect x="248" y="150" width="26" height="100" fill={C.strong} /><rect x="244" y="144" width="34" height="12" rx="3" fill={C.brand} />
          <circle cx="262" cy="128" r="9" fill="#fff" opacity=".55" /><circle cx="276" cy="106" r="12" fill="#fff" opacity=".35" /><circle cx="296" cy="82" r="14" fill="#fff" opacity=".2" />
          {[0, 1, 2, 3].map((i) => <rect key={i} x={50 + i * 56} y="282" width="38" height="30" rx="4" fill={C.sunSoft} opacity={i === 1 ? 1 : .85} />)}
          <rect x="118" y="332" width="64" height="68" rx="6" fill="#0a3f46" />
          <rect x="126" y="340" width="48" height="60" rx="3" fill={C.brand} opacity=".8" />
          <path d="M30 258 H300" stroke="#fff" strokeOpacity=".18" strokeWidth="3" />
        </g>
        {/* suelo */}
        <rect x="0" y="400" width="560" height="60" fill={C.strong} opacity=".92" />
        <path d="M0 412 H560" stroke={C.sun} strokeWidth="3" strokeDasharray="22 18" opacity=".8" />
        {/* escudo */}
        <g transform="translate(402 205)">
          <ellipse cx="0" cy="70" rx="62" ry="10" fill="#0a3f46" opacity=".25" />
          <Escudo x={0} y={0} s={1.55} relleno="url(#et-escudo)" borde="#06484f" />
        </g>
        {/* trabajador */}
        <Obrero x={268} y={352} s={1.75} piel={PIELES[1]} />
        <g transform="translate(300 380) rotate(-8)">
          <rect x="0" y="0" width="64" height="82" rx="8" fill="#fff" stroke={C.line} strokeWidth="2" /><rect x="20" y="-6" width="24" height="12" rx="4" fill={C.accent} />
          {[0, 1, 2].map((i) => <g key={i}><rect x="9" y={18 + i * 19} width="9" height="9" rx="2" fill={C.ok} /><path d={`M11 ${22.5 + i * 19} l2 2.5 l4 -5`} stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" /><rect x="24" y={20 + i * 19} width="30" height="5" rx="2.5" fill={C.line} /></g>)}
        </g>
        {/* tarjetas flotantes */}
        <g className="art-flota">
          <Tarjeta id="cal" x={36} y={52} w={142} h={104}>
            <rect width="142" height="30" rx="14" fill={C.brand} /><rect y="16" width="142" height="14" fill={C.brand} />
            <circle cx="30" cy="4" r="4" fill={C.sun} /><circle cx="112" cy="4" r="4" fill={C.sun} />
            <rect x="16" y="44" width="70" height="8" rx="4" fill={C.ink} opacity=".75" /><rect x="16" y="58" width="46" height="6" rx="3" fill={C.line} />
            <Luces x={24} y={86} r={6} gap={18} />
            <rect x="82" y="78" width="44" height="16" rx="8" fill={C.warnSoft} /><rect x="90" y="84" width="28" height="4" rx="2" fill={C.warn} />
          </Tarjeta>
        </g>
        <g className="art-flota art-flota-2">
          <Tarjeta id="idx" x={422} y={36} w={116} h={92}>
            <circle cx="40" cy="48" r="26" fill="none" stroke={C.line} strokeWidth="9" />
            <circle cx="40" cy="48" r="26" fill="none" stroke={C.ok} strokeWidth="9" strokeLinecap="round" strokeDasharray="130 164" transform="rotate(-90 40 48)" />
            <text x="40" y="54" textAnchor="middle" fontFamily="var(--ss-font-display)" fontWeight="800" fontSize="19" fill={C.ink}>82</text>
            <rect x="76" y="34" width="28" height="6" rx="3" fill={C.ink} opacity=".7" /><rect x="76" y="48" width="20" height="6" rx="3" fill={C.line} /><rect x="76" y="62" width="26" height="6" rx="3" fill={C.line} />
          </Tarjeta>
        </g>
        <g className="art-flota art-flota-3">
          <Tarjeta id="chk" x={196} y={22} w={118} h={58} r={29}>
            <circle cx="29" cy="29" r="17" fill={C.ok} /><Check x={29} y={30} s={.95} w={4.5} />
            <rect x="56" y="19" width="48" height="7" rx="3.5" fill={C.ink} opacity=".75" /><rect x="56" y="33" width="34" height="6" rx="3" fill={C.line} />
          </Tarjeta>
        </g>
        <Destello x={190} y={170} s={1.6} /><Destello x={520} y={200} s={1.3} color="#fff" /><Destello x={70} y={210} s={1} color="#fff" /><Destello x={470} y={300} s={1.1} />
      </g>
    </svg>
  );
}
