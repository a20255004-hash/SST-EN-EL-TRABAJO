// Genera marca.html (guía de marca navegable) leyendo tokens.json. Los contrastes se calculan aquí.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8'));
const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = (h) => { h = h.replace('#', ''); const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const level = (r, large = false) => (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? (large ? 'AA grande' : 'solo gráficos') : 'No pasa');

// pares documentados: [token, sobre, uso, mínimo]
const PAIRS = [
  ['ink', 'canvas', 'Texto principal', 4.5], ['muted', 'canvas', 'Texto secundario', 4.5], ['muted', 'surface-2', 'Texto secundario sobre tarjeta', 4.5],
  ['brand', 'canvas', 'Enlaces y títulos de marca', 4.5], ['on-brand', 'brand', 'Texto de botón principal', 4.5],
  ['accent', 'canvas', 'Acento en texto', 4.5], ['on-accent', 'accent', 'Texto de botón de acento', 4.5],
  ['ok', 'ok-soft', 'Estado: al día', 4.5], ['warn', 'warn-soft', 'Estado: por vencer', 4.5], ['bad', 'bad-soft', 'Estado: vencido', 4.5], ['info', 'info-soft', 'Estado: información', 4.5],
  ['line-strong', 'canvas', 'Borde de campos y controles', 3], ['focus', 'canvas', 'Anillo de foco', 3],
];
const pairRows = (mode) => PAIRS.map(([a, b, use, min]) => {
  const r = ratio(T.color[mode][a], T.color[mode][b]);
  return `<tr><td>${use}</td><td><code>${a}</code> sobre <code>${b}</code></td><td class="num">${r.toFixed(2)}:1</td><td><span class="badge ${r >= min ? 'ok' : 'bad'}">${r >= min ? level(r) : 'No pasa'}</span></td></tr>`;
}).join('');

const swatch = (mode, k) => {
  const v = T.color[mode][k];
  const txt = ratio(v, '#FFFFFF') >= ratio(v, '#000000') ? '#FFFFFF' : '#000000';
  return `<li class="sw" style="--c:${v};--t:${txt}"><b>${k}</b><span>${v}</span></li>`;
};
const swGroup = (mode, title, keys) => `<div class="swg"><h4>${title}</h4><ul>${keys.map((k) => swatch(mode, k)).join('')}</ul></div>`;
const palette = (mode) => `<div class="pal" data-mode="${mode}">
 ${swGroup(mode, 'Superficies', ['canvas', 'surface', 'surface-2', 'line', 'line-strong'])}
 ${swGroup(mode, 'Texto', ['ink', 'muted'])}
 ${swGroup(mode, 'Marca', ['brand', 'brand-strong', 'brand-soft', 'on-brand'])}
 ${swGroup(mode, 'Acento', ['accent', 'accent-soft', 'on-accent'])}
 ${swGroup(mode, 'Estados', ['ok', 'ok-soft', 'warn', 'warn-soft', 'bad', 'bad-soft', 'info', 'info-soft'])}
</div>`;

const micro = [
  ['Pantalla vacía · Vencimientos', 'Todo al día por ahora.', 'Cuando algo esté por vencer, te avisamos con tiempo.'],
  ['Pantalla vacía · Trabajadores', 'Aún no hay trabajadores.', 'Agrega al primero y arma su legajo en 2 minutos.'],
  ['Error de conexión', 'No pudimos guardar los cambios.', 'Tu información sigue aquí. Revisa tu conexión y vuelve a intentarlo.'],
  ['Registro protegido', 'Este registro debe conservarse hasta el 12/03/2031.', 'Puedes archivarlo, pero no eliminarlo.'],
  ['Éxito · Firma', 'Listo. La constancia de Rosa Quispe quedó firmada y guardada.', 'Ya está en su legajo.'],
  ['Vence pronto', 'El EMO de Luis vence en 12 días (21/12/2026).', '¿Le escribes por WhatsApp para coordinar la cita?'],
  ['Vencido', 'El EMO de Luis venció el 28/11/2026.', 'Renuévalo cuanto antes. Te dejamos el mensaje listo.'],
  ['Onboarding · Paso 1 de 3', 'Cuéntanos de tu empresa.', 'Con tu RUC llenamos casi todo por ti.'],
  ['Índice de orden', 'Tu índice de orden es 72.', 'Subes a 80 si registras las 2 capacitaciones que faltan este año.'],
  ['Aviso legal (siempre visible)', 'Esta plantilla es referencial.', 'Pídele a un abogado o a un especialista en SST que la revise antes de usarla.'],
];

const scale = Object.entries(T.text).map(([k, v], i) => ({ k, v, label: ['Nota', 'Texto', 'Texto grande', 'Título 4', 'Título 3', 'Título 2', 'Título 1', 'Portada'][i] }));
const cssVar = (k) => `var(--ss-text-${k.replace('-', 'm')})`;

let html = `<!doctype html>
<html lang="es-PE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Marca · Buen Pie</title>
<meta name="description" content="Guía de marca de Buen Pie: logo, color, tipografía, voz, lenguaje visual y tokens.">
<link rel="icon" href="logo/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="tokens/tokens.css">
<style>
*,*::before,*::after{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
body{margin:0;background:var(--ss-canvas);color:var(--ss-ink);font:400 var(--ss-text-0)/1.6 var(--ss-font-body);font-feature-settings:"tnum" 1;-webkit-font-smoothing:antialiased}
body::before{content:"";position:fixed;inset:0;background:var(--ss-gradient-calidez);pointer-events:none;z-index:-1}
h1,h2,h3{font-family:var(--ss-font-display);font-weight:800;line-height:1.1;letter-spacing:-.025em;margin:0}
h2{font-size:var(--ss-text-4)}h3{font-size:var(--ss-text-2)}
h4{font-size:var(--ss-text-m1);letter-spacing:.06em;text-transform:uppercase;color:var(--ss-muted);margin:0 0 var(--ss-space-3);font-weight:650}
p{margin:0 0 var(--ss-space-4)}
a{color:var(--ss-brand);text-underline-offset:.2em}
code{font:500 .9em ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--ss-surface-2);padding:.1em .4em;border-radius:6px}
.skip{position:absolute;left:-999px;top:8px;background:var(--ss-brand);color:var(--ss-on-brand);padding:.75rem 1rem;border-radius:var(--ss-radius-md);z-index:99}
.skip:focus{left:8px}
.wrap{width:min(1180px,100% - 2rem);margin-inline:auto}
section{padding-block:clamp(3rem,8vw,6.5rem)}
.eyebrow{display:inline-flex;gap:.5rem;align-items:center;font-weight:650;font-size:var(--ss-text-m1);letter-spacing:.08em;text-transform:uppercase;color:var(--ss-brand);margin-bottom:var(--ss-space-4)}
.lead{font-size:var(--ss-text-1);color:var(--ss-muted);max-width:60ch}
/* logo por tema */
.logo-d{display:none}
:root[data-theme="dark"] .logo-l{display:none}:root[data-theme="dark"] .logo-d{display:block}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .logo-l{display:none}:root:not([data-theme="light"]) .logo-d{display:block}}
/* navegación flotante */
.nav{position:fixed;z-index:20;left:50%;bottom:max(1rem,env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:.25rem;align-items:center;padding:.375rem;border-radius:var(--ss-radius-pill);background:color-mix(in srgb,var(--ss-surface) 78%,transparent);backdrop-filter:blur(16px) saturate(1.3);-webkit-backdrop-filter:blur(16px) saturate(1.3);border:1px solid var(--ss-line);box-shadow:var(--ss-shadow-float);max-width:calc(100% - 1rem);overflow-x:auto;scrollbar-width:none}
.nav a,.nav button{min-height:var(--ss-hit);min-width:var(--ss-hit);display:inline-grid;place-items:center;padding:0 .9rem;border-radius:var(--ss-radius-pill);color:var(--ss-ink);text-decoration:none;font:600 var(--ss-text-m1)/1 var(--ss-font-body);background:none;border:0;cursor:pointer;white-space:nowrap;transition:background var(--ss-dur-fast) var(--ss-ease-out),color var(--ss-dur-fast) var(--ss-ease-out)}
.nav a:hover,.nav button:hover{background:var(--ss-brand-soft)}
.nav a[aria-current="true"]{background:var(--ss-brand);color:var(--ss-on-brand)}
.nav>*{flex:none}.nav .logo-btn{padding:0 .5rem}.nav img{width:28px;height:28px;display:block}
/* hero asimétrico */
.hero{padding-top:clamp(2.5rem,6vw,5rem)}
.hero-grid{display:grid;gap:var(--ss-space-6);grid-template-columns:1fr}
@media(min-width:64rem){.hero-grid{grid-template-columns:1.25fr .75fr;align-items:end}}
.hero h1{font-size:var(--ss-text-6);max-width:12ch}
.hero h1 em{font-style:normal;color:var(--ss-brand)}
.hero-card{background:var(--ss-gradient-amanecer);color:#fff;border-radius:var(--ss-radius-xl) 10rem var(--ss-radius-xl) var(--ss-radius-xl);padding:clamp(1.5rem,4vw,2.5rem);min-height:20rem;display:grid;align-content:space-between;box-shadow:var(--ss-shadow-lg);position:relative;overflow:hidden}
.hero-card::after{content:"";position:absolute;inset:0;background:var(--ss-gradient-brillo);pointer-events:none;opacity:.22}
.hero-card img{width:clamp(4.5rem,10vw,6.5rem);position:relative;z-index:1}
.hero-card p{font:600 var(--ss-text-2)/1.25 var(--ss-font-display);margin:0;position:relative;z-index:1;max-width:16ch}
/* bento */
.bento{display:grid;gap:var(--ss-space-4);grid-template-columns:repeat(6,1fr)}
.card{background:var(--ss-surface);border:1px solid var(--ss-line);border-radius:var(--ss-radius-lg);padding:clamp(1.25rem,3vw,2rem);box-shadow:var(--ss-shadow-md);min-width:0}
.card.soft{background:var(--ss-brand-soft);border-color:transparent;box-shadow:none}
.card.dark{background:#0B1A1C;border-color:#26434A;color:#EBF5F4}
.c2,.c3,.c4,.c6{grid-column:span 6}
@media(min-width:48rem){.c2{grid-column:span 2}.c3{grid-column:span 3}.c4{grid-column:span 4}.c6{grid-column:span 6}}
.stage{display:grid;place-items:center;min-height:11rem}
.stage img{max-width:100%;height:auto}
.cap{color:var(--ss-muted);font-size:var(--ss-text-m1);margin:var(--ss-space-3) 0 0}
.tag{display:inline-block;font:700 var(--ss-text-m1)/1 var(--ss-font-body);padding:.35rem .6rem;border-radius:var(--ss-radius-pill);background:var(--ss-brand-soft);color:var(--ss-brand)}
/* color */
.pal{display:grid;gap:var(--ss-space-5)}
.swg ul{list-style:none;margin:0;padding:0;display:grid;gap:.5rem;grid-template-columns:repeat(auto-fill,minmax(10.5rem,1fr))}
.sw{background:var(--c);color:var(--t);border-radius:var(--ss-radius-md);padding:.9rem 1rem;min-height:5.5rem;display:grid;align-content:end;border:1px solid color-mix(in srgb,var(--ss-ink) 14%,transparent)}
.sw b{font-size:var(--ss-text-m1);font-weight:650}.sw span{font:500 var(--ss-text-m1) ui-monospace,Menlo,monospace;opacity:.9}
.tbl{width:100%;border-collapse:collapse;font-size:var(--ss-text-m1)}
.tbl th,.tbl td{text-align:left;padding:.65rem .75rem;border-bottom:1px solid var(--ss-line);vertical-align:top}
.tbl th{color:var(--ss-muted);font-weight:650}.num{font-variant-numeric:tabular-nums;white-space:nowrap}
.badge{display:inline-block;padding:.2rem .55rem;border-radius:var(--ss-radius-pill);font-weight:700;font-size:.8rem}
.badge.ok{background:var(--ss-ok-soft);color:var(--ss-ok)}.badge.bad{background:var(--ss-bad-soft);color:var(--ss-bad)}
.scroll-x{overflow-x:auto}
.tabs{display:flex;gap:.5rem;margin-bottom:var(--ss-space-4)}
.tabs button{min-height:var(--ss-hit);padding:0 1rem;border-radius:var(--ss-radius-pill);border:1px solid var(--ss-line-strong);background:var(--ss-surface);color:var(--ss-ink);font:600 var(--ss-text-m1) var(--ss-font-body);cursor:pointer}
.tabs button[aria-pressed="true"]{background:var(--ss-brand);color:var(--ss-on-brand);border-color:var(--ss-brand)}
.pal[hidden]{display:none}
.grad{height:7rem;border-radius:var(--ss-radius-lg);display:grid;align-items:end;padding:1rem;font-weight:650}
/* tipografía */
.spec{display:grid;gap:.25rem;padding-block:var(--ss-space-4);border-bottom:1px solid var(--ss-line)}
.spec small{color:var(--ss-muted);font-size:var(--ss-text-m1)}
.disp{font-family:var(--ss-font-display);font-weight:800;line-height:1.1;letter-spacing:-.025em}
/* voz */
.micro{display:grid;gap:var(--ss-space-4);grid-template-columns:1fr}
@media(min-width:48rem){.micro{grid-template-columns:1fr 1fr}}
.m{background:var(--ss-surface);border:1px solid var(--ss-line);border-radius:var(--ss-radius-lg);padding:1.25rem 1.5rem;box-shadow:var(--ss-shadow-sm)}
.m small{display:block;color:var(--ss-muted);font-weight:650;font-size:var(--ss-text-m1);margin-bottom:.4rem}
.m strong{display:block;font:650 var(--ss-text-1)/1.3 var(--ss-font-display);margin-bottom:.25rem}
.m span{color:var(--ss-muted)}
.dd{display:grid;gap:var(--ss-space-4);grid-template-columns:1fr}@media(min-width:48rem){.dd{grid-template-columns:1fr 1fr}}
.dd ul{margin:0;padding-left:1.1rem}.dd li{margin-bottom:.4rem}
.yes{border-left:4px solid var(--ss-ok)}.no{border-left:4px solid var(--ss-bad)}
/* movimiento */
.demo{display:grid;gap:var(--ss-space-4);grid-template-columns:1fr}@media(min-width:48rem){.demo{grid-template-columns:repeat(3,1fr)}}
.track{height:3.25rem;border-radius:var(--ss-radius-pill);background:var(--ss-surface-2);position:relative;overflow:hidden}
.ball{position:absolute;top:.5rem;left:.5rem;width:2.25rem;height:2.25rem;border-radius:50%;background:var(--ss-accent);transition:transform 900ms var(--e,var(--ss-ease-out))}
.track.go .ball{transform:translateX(var(--run,10rem))}
.btn{min-height:var(--ss-hit);padding:0 1.25rem;border-radius:var(--ss-radius-pill);border:0;background:var(--ss-brand);color:var(--ss-on-brand);font:650 var(--ss-text-0) var(--ss-font-body);cursor:pointer;box-shadow:var(--ss-shadow-sm);transition:transform var(--ss-dur-fast) var(--ss-ease-out),box-shadow var(--ss-dur-fast) var(--ss-ease-out)}
.btn:hover{transform:translateY(-1px);box-shadow:var(--ss-shadow-md)}.btn:active{transform:translateY(0)}
.arch-gauge{width:min(100%,16rem);margin:auto;display:block}
.big-num{font:800 var(--ss-text-5)/1 var(--ss-font-display);font-variant-numeric:tabular-nums}
/* scroll storytelling */
@supports (animation-timeline:view()){
 .rv{animation:rv linear both;animation-timeline:view();animation-range:entry 0% cover 28%}
 @keyframes rv{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
}
@media(prefers-reduced-motion:reduce){.rv{animation:none}.ball,.btn{transition:none}}
footer{padding-block:3rem 7rem;color:var(--ss-muted);font-size:var(--ss-text-m1)}
.legal{background:var(--ss-warn-soft);color:var(--ss-warn);border-radius:var(--ss-radius-md);padding:.9rem 1.1rem;font-weight:600;font-size:var(--ss-text-m1)}
</style>
</head>
<body>
<a class="skip" href="#principal">Saltar al contenido</a>
<nav class="nav" aria-label="Secciones de la guía de marca">
 <a class="logo-btn" href="#inicio" aria-label="Inicio"><img src="logo/favicon.svg" alt=""></a>
 <a href="#logo">Logo</a><a href="#color">Color</a><a href="#tipografia">Tipografía</a><a href="#voz">Voz</a><a href="#lenguaje">Lenguaje visual</a><a href="#aplicaciones">Aplicaciones</a><a href="#tokens">Tokens</a>
 <button type="button" id="theme" aria-pressed="false" aria-label="Cambiar entre tema claro y oscuro">Tema</button>
</nav>
<main id="principal">
<section class="hero" id="inicio"><div class="wrap hero-grid">
 <div>
  <div class="eyebrow">Guía de marca · v1.0</div>
  <h1>Tu empresa en orden, <em>sin sustos.</em></h1>
  <p class="lead">Buen Pie ayuda a las mypes peruanas a tener su seguridad y salud en el trabajo, y su RR. HH. básico, al día. Esta guía reúne todo lo necesario para que la marca se vea y suene igual en cada pantalla, PDF y mensaje.</p>
  <p class="legal">Buen Pie ordena y avisa. No certifica cumplimiento: las plantillas son referenciales y deben ser revisadas por un abogado o un especialista SST.</p>
 </div>
 <div class="hero-card"><img class="logo-l" src="logo/buen-pie-isotipo-oscuro.svg" alt=""><img class="logo-d" src="logo/buen-pie-isotipo-oscuro.svg" alt=""><p>Orden de todos los días, para que una inspección sea un martes cualquiera.</p></div>
</div></section>

<section id="logo"><div class="wrap">
 <div class="eyebrow">01 · Logo</div>
 <h2 class="rv">Un casco con paso firme</h2>
 <p class="lead rv">El casco dice «seguridad y salud en el trabajo» sin leer una palabra. La huella estampada en su cresta dice el resto: empezar con buen pie. Amarillo de seguridad sobre verde profundo, una idea por forma y nada de escudos ni candados: la marca acompaña, no vigila.</p>
 <div class="bento" style="margin-top:2rem">
  <div class="card c4"><span class="tag">Principal · horizontal</span><div class="stage"><img class="logo-l" src="logo/buen-pie-horizontal.svg" alt="Buen Pie" width="420"><img class="logo-d" src="logo/buen-pie-horizontal-oscuro.svg" alt="Buen Pie" width="420"></div><p class="cap">Se adapta al tema. Con «Buen» en tinta y «Pie» en verde marca, ambos en ExtraBold. Desde 56 px de alto; por debajo, usar el compacto.</p></div>
  <div class="card c2 soft"><span class="tag">Isotipo</span><div class="stage"><img class="logo-l" src="logo/buen-pie-isotipo.svg" alt="" width="120"><img class="logo-d" src="logo/buen-pie-isotipo-oscuro.svg" alt="" width="120"></div><p class="cap">Casco con huella completa: desde 56 px de alto. Para avatares, portadas y la app instalada.</p></div>
  <div class="card c2"><span class="tag">Compacto</span><div class="stage" style="display:flex;gap:1rem;align-items:flex-end"><img class="logo-l" src="logo/buen-pie-isotipo-compacto.svg" alt="" width="48"><img class="logo-d" src="logo/buen-pie-isotipo-compacto-oscuro.svg" alt="" width="48"><img class="logo-l" src="logo/buen-pie-isotipo-compacto.svg" alt="" width="24"><img class="logo-d" src="logo/buen-pie-isotipo-compacto-oscuro.svg" alt="" width="24"></div><p class="cap">Sin huella, la cresta lisa. Para navegación, favicon y todo lo menor a 56 px: a ese tamaño la huella se empasta.</p></div>
  <div class="card c3"><span class="tag">Vertical</span><div class="stage"><img class="logo-l" src="logo/buen-pie-vertical.svg" alt="Buen Pie" height="170"><img class="logo-d" src="logo/buen-pie-vertical-oscuro.svg" alt="Buen Pie" height="170"></div></div>
  <div class="card c3 dark"><span class="tag">Sobre fondo oscuro</span><div class="stage"><img src="logo/buen-pie-horizontal-oscuro.svg" alt="Buen Pie" width="260"></div></div>
  <div class="card c3"><span class="tag">Una tinta</span><div class="stage" style="color:var(--ss-brand)"><img src="logo/buen-pie-horizontal-mono.svg" alt="Buen Pie" width="260" style="filter:none"></div><p class="cap">Para sellos, fax, impresión en blanco y negro. El SVG usa <code>currentColor</code>.</p></div>
  <div class="card c3"><span class="tag">Avatar y favicon</span><div class="stage" style="display:flex;gap:1rem;align-items:flex-end"><img src="logo/buen-pie-avatar.svg" alt="" width="96"><img src="logo/favicon.svg" alt="" width="40"><img src="logo/favicon.svg" alt="" width="20"><img src="logo/favicon.svg" alt="" width="16"></div><p class="cap">El favicon usa el casco compacto: legible hasta 16 px.</p></div>
  <div class="card c6"><span class="tag">Reglas de uso</span><ul style="margin:1rem 0 0;padding-left:1.1rem"><li>Espacio libre mínimo: <strong>el alto de la visera del casco</strong> (≈ ⅛ de la altura del isotipo) por cada lado.</li><li>Tamaño mínimo: horizontal completo 56 px de alto; por debajo, versión compacta (sin huella). Isotipo compacto desde 16 px.</li><li>No estirar, no rotar y no cambiar el amarillo del casco por otro color.</li><li>No usar el logo sobre fondos donde el verde del isotipo tenga menos de 3:1 de contraste; en esos casos, usar la versión oscura o de una tinta.</li><li>Siempre «Buen Pie», dos palabras con mayúscula inicial, en ExtraBold: «Buen» en tinta y «Pie» en verde marca.</li></ul></div>
 </div>
</div></section>

<section id="color"><div class="wrap">
 <div class="eyebrow">02 · Color</div>
 <h2 class="rv">Verde profundo, amarillo de seguridad y un toque de brasa</h2>
 <p class="lead rv">Sobria y de obra: un grafito cálido para confiar, un fondo piedra que se siente a papel y no a hospital, un amarillo de seguridad que vive en el casco y un acento brasa que se usa poco. Sin azules ni turquesas. Todo cumple WCAG AA en claro y oscuro; los valores de contraste de abajo se calculan con el código, no a ojo.</p>
 <div class="tabs" role="group" aria-label="Modo de color"><button type="button" data-mode="light" aria-pressed="true">Claro</button><button type="button" data-mode="dark" aria-pressed="false">Oscuro</button></div>
 ${palette('light').replace('class="pal"', 'class="pal" id="pal-light"')}
 ${palette('dark').replace('class="pal"', 'class="pal" id="pal-dark" hidden')}
 <div class="bento" style="margin-top:2rem">
  <div class="card c4"><h3 style="margin-bottom:1rem">Contraste de los pares que usa la interfaz</h3>
   <div class="scroll-x" id="tb-light" tabindex="0" role="region" aria-label="Contraste de pares de color en modo claro"><table class="tbl"><thead><tr><th>Uso</th><th>Par</th><th>Razón</th><th>Nivel</th></tr></thead><tbody>${pairRows('light')}</tbody></table></div>
   <div class="scroll-x" id="tb-dark" hidden tabindex="0" role="region" aria-label="Contraste de pares de color en modo oscuro"><table class="tbl"><thead><tr><th>Uso</th><th>Par</th><th>Razón</th><th>Nivel</th></tr></thead><tbody>${pairRows('dark')}</tbody></table></div>
   <p class="cap">Texto normal ≥ 4.5:1 (AA). Bordes de controles y foco ≥ 3:1 (WCAG 1.4.11). El anillo de foco se dibuja con separación, por eso se mide contra el fondo y no contra el botón.</p></div>
  <div class="card c2"><h3 style="margin-bottom:1rem">Degradados</h3>
   <div class="grad" style="background:var(--ss-gradient-amanecer);color:#fff">grafito · paneles y héroes</div><div style="height:.75rem"></div>
   <div class="grad" style="background:var(--ss-gradient-calidez),var(--ss-canvas)">calidez · sin uso (fondo plano)</div>
   <p class="cap">El texto sobre el panel grafito siempre es blanco (más de 14:1).</p></div>
 </div>
 <div class="card soft" style="margin-top:var(--ss-space-4)"><h3 style="margin-bottom:.5rem">Semáforo de vencimientos</h3><p style="margin:0">Verde = <strong>al día</strong> · ámbar = <strong>vence en 30 días o menos</strong> · rojo = <strong>vencido</strong>. Nunca se comunica solo con color: va siempre con ícono y texto («Al día», «Vence en 12 días», «Venció el 28/11/2026»).</p></div>
</div></section>

<section id="tipografia"><div class="wrap">
 <div class="eyebrow">03 · Tipografía</div>
 <h2 class="rv">Una sola familia: firme para titular, clara para trabajar</h2>
 <p class="lead rv"><strong>Plus Jakarta Sans</strong> para todo: una sola familia geométrica y amable, con carácter en los títulos (ExtraBold, tracking cerrado) y muy legible en celular para interfaz, formularios y tablas, con números tabulares para fechas y montos. Es libre (SIL OFL) y se sirve desde la propia app, sin Google Fonts.</p>
 <div class="bento" style="margin-top:2rem">
  <div class="card c2"><div class="disp" style="font-size:var(--ss-text-6)">Aa</div><h3>Títulos</h3><p class="cap">Plus Jakarta Sans · ExtraBold 800 · tracking −0.025em.</p></div>
  <div class="card c2"><div style="font:500 var(--ss-text-6)/1.1 var(--ss-font-body);letter-spacing:-.01em">Aa</div><h3>Interfaz y texto</h3><p class="cap">Plus Jakarta Sans · pesos 400–700 · números tabulares.</p></div>
  <div class="card c2 soft"><div class="big-num" style="font-size:var(--ss-text-4)">S/ 1,250.00</div><p class="cap">Fechas y montos en formato peruano: <strong>09/12/2026</strong> · <strong>S/ 5,500.00</strong>, con números tabulares.</p></div>
  <div class="card c6" style="grid-column:1/-1">${scale.map((s) => `<div class="spec"><small>${s.label} · <code>--ss-text-${s.k.replace('-', 'm')}</code></small><div class="${Number(s.k) >= 2 ? 'disp' : ''}" style="font-size:${cssVar(s.k)};${Number(s.k) < 2 ? 'font-family:var(--ss-font-body)' : ''}">Tu empresa en orden, sin sustos</div></div>`).join('')}</div>
 </div>
</div></section>

<section id="voz"><div class="wrap">
 <div class="eyebrow">04 · Voz y tono</div>
 <h2 class="rv">Un vecino que sabe de leyes y te lo explica sin apuro</h2>
 <p class="lead rv">Hablamos de tú, en castellano peruano neutro: claro, cálido y concreto. Decimos qué pasa, desde cuándo y qué hacer ahora. Nunca usamos el miedo como gancho: la marca es la antítesis del susto.</p>
 <div class="dd" style="margin-top:1.5rem">
  <div class="m yes"><small>Sí</small><ul><li>Frases cortas, verbos de acción: «Agrega», «Firma», «Renueva».</li><li>Fechas reales: «vence el 21/12/2026», no «pronto».</li><li>Explicar el término legal la primera vez: «EMO (examen médico ocupacional)».</li><li>Reconocer lo logrado: «Listo», «Ya está».</li><li>Ser honestos: «ordenamos y avisamos».</li></ul></div>
  <div class="m no"><small>No</small><ul><li>«Garantizamos / certificamos tu cumplimiento».</li><li>Alarmismo: «¡multazo!», «alerta roja», «te van a clausurar».</li><li>Jerga legal sin traducir ni citar norma por citar.</li><li>«Estimado usuario», «Proceda a…», signos de exclamación en serie.</li><li>Bromas con accidentes o con la gente trabajadora.</li></ul></div>
 </div>
 <h3 style="margin:2.5rem 0 1rem">Diez microtextos de referencia</h3>
 <div class="micro">${micro.map(([c, t, d]) => `<div class="m"><small>${c}</small><strong>${t}</strong><span>${d}</span></div>`).join('')}</div>
 <div class="bento" style="margin-top:1.5rem"><div class="card c2 soft"><h4>Palabras que sí</h4><p style="margin:0">en orden · al día · pendiente · te toca · listo · tu equipo · registro · constancia · avisamos · referencial</p></div><div class="card c2"><h4>Palabras que no</h4><p style="margin:0">certificado (de la plataforma) · garantizado · infractor · multazo · fiscalización «de terror» · usuario final · «pronto»</p></div><div class="card c2"><h4>Firma de la marca</h4><p class="disp" style="font-size:var(--ss-text-2);margin:0">Tu empresa en orden, sin sustos.</p></div></div>
</div></section>

<section id="lenguaje"><div class="wrap">
 <div class="eyebrow">05 · Lenguaje visual</div>
 <h2 class="rv">Formas de refugio, movimiento con propósito</h2>
 <div class="bento" style="margin-top:2rem">
  <div class="card c2"><h3 style="margin-bottom:.75rem">La curva como patrón</h3><p>Una esquina redondeada grande en tarjetas destacadas, portadas con corte en arco y el <strong>índice de orden como medidor en arco</strong>: el punto sube por el arco a medida que la empresa se ordena.</p>
   <svg class="arch-gauge" viewBox="0 0 200 120" role="img" aria-label="Medidor de ejemplo: índice de orden 72 de 100"><path d="M20 108a80 80 0 0 1 160 0" fill="none" stroke="var(--ss-line)" stroke-width="14" stroke-linecap="round"/><path id="arc" d="M20 108a80 80 0 0 1 160 0" fill="none" stroke="var(--ss-brand)" stroke-width="14" stroke-linecap="round" pathLength="100" stroke-dasharray="72 100"/><text x="100" y="100" text-anchor="middle" font-family="Plus Jakarta Sans Variable,sans-serif" font-weight="800" font-size="40" fill="var(--ss-ink)">72</text></svg></div>
  <div class="card c2"><h3 style="margin-bottom:.75rem">Profundidad en capas</h3><p>Sombras de varias capas, suaves, nunca negras duras. Tres niveles y uno flotante para la navegación.</p>
   <div style="display:grid;gap:1rem;grid-template-columns:repeat(2,1fr)"><div class="card" style="box-shadow:var(--ss-shadow-sm);padding:1rem">sm</div><div class="card" style="box-shadow:var(--ss-shadow-md);padding:1rem">md</div><div class="card" style="box-shadow:var(--ss-shadow-lg);padding:1rem">lg</div><div class="card" style="box-shadow:var(--ss-shadow-float);padding:1rem;border-radius:var(--ss-radius-pill)">float</div></div></div>
  <div class="card c2 soft"><h3 style="margin-bottom:.75rem">Ilustración</h3><p>Geométrica y mínima: arco, círculo, línea. Dos colores de marca más uno de estado. Estados vacíos con una escena corta y un botón claro.</p>
   <svg viewBox="0 0 200 130" role="img" aria-label="Ilustración de estado vacío: una puerta en arco entreabierta" style="width:100%;max-width:15rem;display:block;margin:auto"><rect x="10" y="112" width="180" height="6" rx="3" fill="var(--ss-line)"/><path d="M60 112V62a40 40 0 0 1 80 0v50z" fill="var(--ss-surface)" stroke="var(--ss-brand)" stroke-width="7" stroke-linejoin="round"/><path d="M100 22a40 40 0 0 1 40 40v50h-40z" fill="var(--ss-brand-soft)"/><circle cx="100" cy="84" r="9" fill="var(--ss-accent)"/><circle cx="30" cy="40" r="4" fill="var(--ss-accent)" opacity=".5"/><circle cx="172" cy="60" r="3" fill="var(--ss-brand)" opacity=".5"/></svg></div>
 </div>
 <h3 style="margin:2.5rem 0 1rem">Movimiento</h3>
 <p class="lead">Cada animación explica algo (aparece, cambió, se guardó). Si el sistema pide menos movimiento, todo se vuelve instantáneo y los contadores muestran su valor final.</p>
 <div class="demo" style="margin-top:1rem">
  ${[['out', 'Entrada · ease-out', '--ss-ease-out'], ['in-out', 'Transición · in-out', '--ss-ease-in-out'], ['spring', 'Confirmación · spring', '--ss-ease-spring']].map(([k, l, v]) => `<div class="card"><h4>${l}</h4><div class="track" data-ease="${k}"><span class="ball" style="--e:var(${v})"></span></div></div>`).join('')}
 </div>
 <div style="display:flex;gap:1rem;align-items:center;margin-top:1rem;flex-wrap:wrap"><button class="btn" id="play" type="button">Reproducir</button><span class="cap" style="margin:0">Duraciones: instantánea 90 ms · rápida 160 ms · base 240 ms · lenta 400 ms · contadores 900 ms.</span></div>
</div></section>

<section id="aplicaciones"><div class="wrap">
 <div class="eyebrow">06 · Aplicaciones</div>
 <h2 class="rv">Del avatar al PDF para SUNAFIL</h2>
 <div class="bento" style="margin-top:2rem">
  <div class="card c4"><span class="tag">Imagen para redes y enlaces (1200×630)</span><div class="stage"><img src="applications/og-image.png" alt="Imagen social: Tu empresa en orden, sin sustos" style="border-radius:var(--ss-radius-md);box-shadow:var(--ss-shadow-md)"></div></div>
  <div class="card c2"><span class="tag">Avatar</span><div class="stage"><img src="logo/buen-pie-avatar.svg" alt="" width="150"></div><p class="cap">Perfil de WhatsApp Business, Instagram, LinkedIn y app instalada (512×512).</p></div>
  <div class="card c4"><span class="tag">Encabezado de PDF</span><div class="stage"><img src="applications/pdf-header.svg" alt="Encabezado de PDF con logo, título y datos de la empresa" style="border:1px solid var(--ss-line);border-radius:8px;background:#fff"></div><p class="cap">Se usa en constancias, IPERC y el Expediente. Siempre al pie: «Documento referencial. Debe ser revisado por un abogado o especialista SST.»</p></div>
  <div class="card c2"><span class="tag">Firma de correo</span><div class="stage"><img src="applications/email-signature.png" alt="Firma de correo electrónico de ejemplo" style="border:1px solid var(--ss-line);border-radius:8px;background:#fff"></div><p class="cap">HTML en <code>applications/email-signature.html</code> (tablas, estilos en línea, PNG 2×).</p></div>
 </div>
</div></section>

<section id="tokens"><div class="wrap">
 <div class="eyebrow">07 · Tokens</div>
 <h2 class="rv">Un solo origen para el diseño y el código</h2>
 <p class="lead">Nada de colores sueltos en los componentes. <code>tokens/tokens.json</code> es la fuente; de ahí salen <code>tokens.css</code> (variables CSS con modo oscuro) y <code>tailwind-theme.css</code> (Tailwind v4). Cambiar un valor ahí lo cambia en toda la app.</p>
 <div class="card" style="margin-top:1.5rem"><pre tabindex="0" aria-label="Ejemplo de tokens en CSS y Tailwind" style="margin:0;overflow:auto;font:500 .85rem/1.6 ui-monospace,Menlo,monospace;white-space:pre">:root {
  --ss-brand: ${T.color.light.brand};   /* en oscuro: ${T.color.dark.brand} */
  --ss-canvas: ${T.color.light.canvas};
  --ss-radius-lg: ${T.radius.lg};
  --ss-dur-base: ${T.motion.duration.base};
  --ss-ease-out: ${T.motion.ease.out};
}

/* Tailwind v4 */
&lt;button class="bg-brand text-on-brand rounded-pill shadow-md hit"&gt;Guardar&lt;/button&gt;</pre></div>
</div></section>
</main>
<footer><div class="wrap"><p>Buen Pie · Guía de marca v1.0 · 09/12/2026. Tipografía Plus Jakarta Sans (SIL OFL). Este documento describe la identidad visual; no constituye asesoría legal.</p></div></footer>
<script>
(()=>{const r=document.documentElement,b=document.getElementById('theme');
 const isDark=()=>r.dataset.theme==='dark'||(!r.dataset.theme&&matchMedia('(prefers-color-scheme:dark)').matches);
 const setMode=m=>{document.querySelectorAll('.tabs button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===m)));
  for(const k of ['light','dark']){document.getElementById('pal-'+k).hidden=k!==m;document.getElementById('tb-'+k).hidden=k!==m;}};
 setMode(isDark()?'dark':'light');b.setAttribute('aria-pressed',String(isDark()));
 b.addEventListener('click',()=>{const d=isDark();r.dataset.theme=d?'light':'dark';b.setAttribute('aria-pressed',String(!d));setMode(d?'light':'dark');});
 document.querySelectorAll('.tabs button').forEach(t=>t.addEventListener('click',()=>setMode(t.dataset.mode)));
 const run=()=>document.querySelectorAll('.track').forEach(t=>{t.classList.remove('go');t.style.setProperty('--run',(t.clientWidth-3.5*16)+'px');void t.offsetWidth;t.classList.add('go');});
 document.getElementById('play').addEventListener('click',run);
 const links=[...document.querySelectorAll('.nav a[href^="#"]')];const secs=links.map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>a.setAttribute('aria-current',String(a.getAttribute('href')==='#'+e.target.id)))}),{rootMargin:'-40% 0px -55% 0px'});secs.forEach(s=>io.observe(s));
})();
</script>
</body>
</html>`;
// Autocontenida: CSS, fuentes e imágenes en línea, para que funcione en cualquier visor (sin archivos vecinos).
const MIME = { svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2' };
const dataUri = (file) => `data:${MIME[file.split('.').pop()]};base64,${readFileSync(join(root, file)).toString('base64')}`;
const inlineCss = (href) => readFileSync(join(root, href), 'utf8').replace(/url\('\.\/([^']+)'\)/g, (_, f) => `url('${dataUri(join(dirname(href), f))}')`);
html = html
  .replace(/<link rel="stylesheet" href="([^"]+\.css)">/g, (_, href) => `<style>${inlineCss(href)}</style>`)
  .replace(/<link rel="icon" href="([^"]+)"/g, (_, f) => `<link rel="icon" href="${dataUri(f)}"`)
  .replace(/(<img[^>]*?\ssrc=")((?:logo|applications)\/[^"]+)"/g, (_, a, f) => `${a}${dataUri(f)}"`);
writeFileSync(join(root, 'marca.html'), html);
console.log('✓ marca.html');
