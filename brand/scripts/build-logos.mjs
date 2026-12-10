// Genera los logos y piezas de aplicación en SVG con el texto convertido en trazos
// (no dependen de fuentes instaladas). Colores tomados de tokens/tokens.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const tokens = JSON.parse(readFileSync(join(root, 'tokens/tokens.json'), 'utf8'));
const L = tokens.color.light, D = tokens.color.dark;

const loadFont = (pkg, file) => {
  const buf = readFileSync(join(dirname(require.resolve(`${pkg}/package.json`)), 'files', file));
  return opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
};
const PKG = '@fontsource/plus-jakarta-sans';
const jakarta = (w) => loadFont(PKG, `plus-jakarta-sans-latin-${w}-normal.woff`);
const extra = jakarta(800); // wordmark y titulares
const medium = jakarta(500); // texto corrido
const semi = jakarta(600); // etiquetas

const r = (n) => Math.round(n * 100) / 100;
const OPT = { kerning: true, letterSpacing: -0.012 };

// Devuelve { d, width, box } del texto colocado con su línea base en (x, y)
function text(font, str, x, y, size, opt = OPT) {
  const p = font.getPath(str, x, y, size, opt);
  const b = p.getBoundingBox();
  return { d: p.toPathData(2), width: font.getAdvanceWidth(str, size, opt), box: b };
}

// ---------------------------------------------------------------------------
// Isotipo: un casco de seguridad (lo que dice «SST» sin leer nada) con una huella
// estampada en su cresta (el «buen pie»: paso firme, trabajo en orden).
// Caja de diseño 64×64. Versión completa (con huella) para ≥ 32 px y versión compacta
// (sin huella, la cresta lisa) para favicon y usos de 16–28 px, donde la huella se empasta.
// ---------------------------------------------------------------------------
const ISO = { w: 64, h: 64 };
const DOME = 'M8 40C8 23.5 18.5 12 32 12s24 11.5 24 28z';
const FOOT =
  'M32 25c-7.5 0-12 5.5-12 12.5 0 6 3 9 3 13 0 3.5 2.2 6.5 7 6.5s7-3 7-6.5c0-4 3-7 3-13C44 30.5 39.5 25 32 25z';
const TOES = [[40.5, 15.5, 5.6], [30, 13, 4.2], [21.5, 17, 3.6], [15.5, 24.5, 3.1]];
const footprint = (fill) =>
  `<g fill="${fill}" transform="translate(20.95 12.52) rotate(-6 29.8 32) scale(0.39)">` +
  `<path d="${FOOT}"/>` + TOES.map(([cx, cy, rr]) => `<circle cx="${cx}" cy="${cy}" r="${rr}"/>`).join('') + `</g>`;

// c = { tile, tileStroke, dome, ridge, brim, cut }  ·  compact = sin huella
function hat(c, compact) {
  return (
    `<g transform="translate(0 3)">` +
    `<path d="${DOME}" fill="${c.dome}"/>` +
    `<rect x="23.5" y="8.5" width="17" height="31.5" rx="7" fill="${c.ridge}"/>` +
    (compact ? '' : footprint(c.cut)) +
    `<rect x="5" y="39" width="54" height="9" rx="4.5" fill="${c.brim}"/></g>`
  );
}
const iso = ({ c, compact = false, tile = true, x = 0, y = 0, s = 1 }) =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">` +
  (tile
    ? `<rect width="64" height="64" rx="16" fill="${c.tile}"${c.tileStroke ? ` stroke="${c.tileStroke}" stroke-width="1.5"` : ''}/>`
    : '') +
  hat(c, compact) + `</g>`;

// Silueta de una sola tinta (hereda color con currentColor): casco con la huella recortada.
function isoMono({ x = 0, y = 0, s = 1, id = 'bp-m' }) {
  return (
    `<g transform="translate(${r(x)} ${r(y)}) scale(${s})"><defs><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">` +
    `<rect width="64" height="64" fill="#fff"/><rect x="0" y="40.6" width="64" height="1.8" fill="#000"/><g transform="translate(0 3)">${footprint('#000')}</g></mask></defs>` +
    `<g mask="url(#${id})" fill="currentColor"><g transform="translate(0 3)"><path d="${DOME}"/>` +
    `<rect x="23.5" y="8.5" width="17" height="31.5" rx="7"/><rect x="5" y="39" width="54" height="9" rx="4.5"/></g></g></g>`
  );
}

const LIGHT = { tile: L.brand, dome: L.sun, ridge: '#FFE08A', brim: '#E2A21B', cut: L.sun };
const DARK = { tile: D.surface, tileStroke: D.line, dome: D.sun, ridge: '#FFE08A', brim: '#DDA828', cut: D.sun };

const svg = (w, h, title, inner, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(w)} ${r(h)}" width="${r(w)}" height="${r(h)}" role="img" aria-labelledby="t"${extra}>` +
  `<title id="t">${title}</title>${inner}</svg>\n`;

// Wordmark: «Buen» + «Pie», ambos en ExtraBold; centrado verticalmente en cy.
const WM = { kerning: true, letterSpacing: -0.025 };
function wordmark({ x, cy, size, cSin, cSustos }) {
  const a = text(extra, 'Buen', 0, 0, size, WM);
  const space = size * 0.27;
  const b = text(extra, 'Pie', 0, 0, size, WM);
  const capH = -a.box.y1; // altura de mayúscula (y negativo hacia arriba)
  const baseline = cy + capH / 2;
  const A = text(extra, 'Buen', x, baseline, size, WM);
  const B = text(extra, 'Pie', x + a.width + space, baseline, size, WM);
  return {
    svg: `<path d="${A.d}" fill="${cSin}"/><path d="${B.d}" fill="${cSustos}"/>`,
    width: a.width + space + b.width,
    capH,
  };
}

const out = (rel, content) => {
  const f = join(root, rel);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, content);
  console.log('✓', rel);
};

// ---------- Isotipo ----------
out('logo/buen-pie-isotipo.svg', svg(64, 64, 'Buen Pie', iso({ c: LIGHT })));
out('logo/buen-pie-isotipo-oscuro.svg', svg(64, 64, 'Buen Pie', iso({ c: DARK })));
out('logo/buen-pie-isotipo-mono.svg', svg(64, 64, 'Buen Pie', isoMono({})));
out('logo/buen-pie-isotipo-compacto.svg', svg(64, 64, 'Buen Pie', iso({ c: LIGHT, compact: true })));
out('logo/buen-pie-isotipo-compacto-oscuro.svg', svg(64, 64, 'Buen Pie', iso({ c: DARK, compact: true })));

// ---------- Horizontal ----------
function horizontal({ c, mono, compact, cSin, cSustos, title }) {
  const size = 46;
  const wm = wordmark({ x: 64 + 16, cy: 32, size, cSin, cSustos });
  const W = 64 + 16 + wm.width;
  return svg(W, 64, title, (mono ? isoMono({ id: 'bp-mh' }) : iso({ c, compact })) + wm.svg);
}
out('logo/buen-pie-horizontal.svg', horizontal({ c: LIGHT, cSin: L.ink, cSustos: L.brand, title: 'Buen Pie' }));
out('logo/buen-pie-horizontal-oscuro.svg', horizontal({ c: DARK, cSin: D.ink, cSustos: D.brand, title: 'Buen Pie' }));
out('logo/buen-pie-horizontal-compacto.svg', horizontal({ c: LIGHT, compact: true, cSin: L.ink, cSustos: L.brand, title: 'Buen Pie' }));
out('logo/buen-pie-horizontal-compacto-oscuro.svg', horizontal({ c: DARK, compact: true, cSin: D.ink, cSustos: D.brand, title: 'Buen Pie' }));
out('logo/buen-pie-horizontal-mono.svg', horizontal({ mono: true, cSin: 'currentColor', cSustos: 'currentColor', title: 'Buen Pie' }));

// ---------- Vertical ----------
function vertical({ c, mono, cSin, cSustos, title }) {
  const size = 54;
  const probe = wordmark({ x: 0, cy: 0, size, cSin, cSustos });
  const W = Math.max(probe.width, 96) + 16;
  const wm = wordmark({ x: (W - probe.width) / 2, cy: 96 + 28 + probe.capH / 2, size, cSin, cSustos });
  const H = 96 + 28 + probe.capH + 10;
  const mark = mono ? isoMono({ x: (W - 96) / 2, s: 1.5, id: 'bp-mv' }) : iso({ c, x: (W - 96) / 2, s: 1.5 });
  return svg(W, H, title, mark + wm.svg);
}
out('logo/buen-pie-vertical.svg', vertical({ c: LIGHT, cSin: L.ink, cSustos: L.brand, title: 'Buen Pie' }));
out('logo/buen-pie-vertical-oscuro.svg', vertical({ c: DARK, cSin: D.ink, cSustos: D.brand, title: 'Buen Pie' }));
out('logo/buen-pie-vertical-mono.svg', vertical({ mono: true, cSin: 'currentColor', cSustos: 'currentColor', title: 'Buen Pie' }));

// ---------- Avatar (redes) y favicon ----------
// El avatar lleva el casco directamente sobre el degradado «amanecer» (sin segunda caja).
const avatar = (rx) =>
  svg(512, 512, 'Buen Pie',
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#053F46"/><stop offset=".55" stop-color="#0A6E78"/><stop offset="1" stop-color="#187F84"/></linearGradient></defs>` +
    `<rect width="512" height="512" rx="${rx}" fill="url(#g)"/>` +
    iso({ c: LIGHT, tile: false, x: 256 - 32 * 6.4, y: 256 - 31.25 * 6.4, s: 6.4 }));
out('logo/buen-pie-avatar.svg', avatar(112));
out('logo/buen-pie-avatar-cuadrado.svg', avatar(0));
// Favicon: versión compacta (sin huella), casco más grande dentro de la caja.
out('logo/favicon.svg',
  svg(64, 64, 'Buen Pie',
    `<rect width="64" height="64" rx="14" fill="${L.brand}"/>` +
    iso({ c: LIGHT, tile: false, compact: true, x: 3.2, y: 3.9, s: 0.9 })));

// ---------- Aplicaciones ----------
// OG image 1200×630
{
  const W = 1200, H = 630;
  const wm = wordmark({ x: 72 + 80 + 18, cy: 56 + 40, size: 56, cSin: L.ink, cSustos: L.brand });
  const l1 = text(extra, 'Tu empresa en orden,', 72, 330, 78);
  const l2 = text(extra, 'sin sustos.', 72, 330 + 94, 78);
  const sub = text(medium, 'Seguridad y salud en el trabajo y RR. HH. ligero para mypes peruanas.', 72, 520, 30, { kerning: true });
  const chip = text(semi, 'Ley 29783 · Expediente de inspección · Alertas por WhatsApp', 72 + 28, 580, 22, { kerning: true });
  const chipW = chip.width + 56;
  const inner =
    `<defs><radialGradient id="a" cx=".12" cy="0" r=".7"><stop offset="0" stop-color="${L['accent-soft']}"/><stop offset="1" stop-color="${L['accent-soft']}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="b" cx=".95" cy=".05" r=".65"><stop offset="0" stop-color="${L['brand-soft']}"/><stop offset="1" stop-color="${L['brand-soft']}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="${L.canvas}"/><rect width="${W}" height="${H}" fill="url(#a)"/><rect width="${W}" height="${H}" fill="url(#b)"/>` +
    iso({ c: LIGHT, x: 72, y: 56, s: 1.25 }) + wm.svg +
    `<path d="${l1.d}" fill="${L.ink}"/><path d="${l2.d}" fill="${L.brand}"/>` +
    `<path d="${sub.d}" fill="${L.muted}"/>` +
    `<rect x="72" y="${580 - 36}" width="${chipW}" height="52" rx="26" fill="${L['brand-soft']}"/><path d="${chip.d}" fill="${L.brand}"/>`;
  out('applications/og-image.svg', svg(W, H, 'Buen Pie: tu empresa en orden, sin sustos', inner));
}

// Encabezado de PDF (A4 a 96 dpi = 794 px de ancho). El texto dinámico lo pone el componente de PDF.
{
  const W = 794, H = 92;
  const wm = wordmark({ x: 24 + 44 + 10, cy: 46, size: 30, cSin: L.ink, cSustos: L.brand });
  const t1 = text(semi, 'Expediente de inspección', 0, 0, 14, { kerning: true });
  const x1 = W - 40 - t1.width;
  const T1 = text(semi, 'Expediente de inspección', x1, 40, 14, { kerning: true });
  const T2 = text(medium, 'Empresa Demo S.A.C. · RUC 20123456789', 0, 0, 12, { kerning: true });
  const T2p = text(medium, 'Empresa Demo S.A.C. · RUC 20123456789', W - 40 - T2.width, 60, 12, { kerning: true });
  const inner =
    `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` +
    iso({ c: LIGHT, compact: true, x: 24, y: 24, s: 0.6875 }) + wm.svg +
    `<path d="${T1.d}" fill="${L.ink}"/><path d="${T2p.d}" fill="${L.muted}"/>` +
    `<rect x="24" y="${H - 6}" width="${W - 48}" height="2" rx="1" fill="${L.brand}"/>`;
  out('applications/pdf-header.svg', svg(W, H, 'Encabezado de PDF de Buen Pie', inner));
}
console.log('listo');
