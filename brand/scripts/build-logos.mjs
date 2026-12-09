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
const frauncesRegular = loadFont('@fontsource/fraunces', 'fraunces-latin-400-normal.woff');
const frauncesBold = loadFont('@fontsource/fraunces', 'fraunces-latin-700-normal.woff');
const frauncesSemi = loadFont('@fontsource/fraunces', 'fraunces-latin-600-normal.woff');
const figtree = loadFont('@fontsource/figtree', 'figtree-latin-400-normal.woff');
const figtreeSemi = loadFont('@fontsource/figtree', 'figtree-latin-600-normal.woff');

const r = (n) => Math.round(n * 100) / 100;
const OPT = { kerning: true, letterSpacing: -0.012 };

// Devuelve { d, width, box } del texto colocado con su línea base en (x, y)
function text(font, str, x, y, size, opt = OPT) {
  const p = font.getPath(str, x, y, size, opt);
  const b = p.getBoundingBox();
  return { d: p.toPathData(2), width: font.getAdvanceWidth(str, size, opt), box: b };
}

// Isotipo: un arco abierto (puerta, techo, la "n" de "Sin") que abriga un punto (la persona).
// Caja de diseño 64×64, trazo 9.
const ISO = { w: 64, h: 64 };
const iso = ({ arch, dot, x = 0, y = 0, s = 1 }) =>
  `<g transform="translate(${r(x)} ${r(y)}) scale(${s})">` +
  `<path d="M14 56V32a18 18 0 0 1 36 0v24" fill="none" stroke="${arch}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<circle cx="32" cy="43" r="7.5" fill="${dot}"/></g>`;

const svg = (w, h, title, inner, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r(w)} ${r(h)}" width="${r(w)}" height="${r(h)}" role="img" aria-labelledby="t"${extra}>` +
  `<title id="t">${title}</title>${inner}</svg>\n`;

// Wordmark: "Sin" ligero + "Sustos" en negrita; centrado verticalmente en cy.
function wordmark({ x, cy, size, cSin, cSustos }) {
  const a = text(frauncesRegular, 'Sin', 0, 0, size);
  const space = size * 0.26;
  const b = text(frauncesBold, 'Sustos', 0, 0, size);
  const capH = -a.box.y1; // altura de mayúscula (y negativo hacia arriba)
  const baseline = cy + capH / 2;
  const A = text(frauncesRegular, 'Sin', x, baseline, size);
  const B = text(frauncesBold, 'Sustos', x + a.width + space, baseline, size);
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
out('logo/sin-sustos-isotipo.svg', svg(64, 64, 'Sin Sustos', iso({ arch: L.brand, dot: L.accent })));
out('logo/sin-sustos-isotipo-oscuro.svg', svg(64, 64, 'Sin Sustos', iso({ arch: D.brand, dot: D.accent })));
out('logo/sin-sustos-isotipo-mono.svg', svg(64, 64, 'Sin Sustos', iso({ arch: 'currentColor', dot: 'currentColor' })));

// ---------- Horizontal ----------
function horizontal({ arch, dot, cSin, cSustos, title }) {
  const size = 44;
  const pad = 0;
  const isoS = 1; // 64 px
  const wm = wordmark({ x: 64 + 14, cy: 35, size, cSin, cSustos });
  const W = 64 + 14 + wm.width + pad;
  return svg(W, 64, title, iso({ arch, dot, s: isoS }) + wm.svg);
}
out('logo/sin-sustos-horizontal.svg', horizontal({ arch: L.brand, dot: L.accent, cSin: L.brand, cSustos: L.ink, title: 'Sin Sustos' }));
out('logo/sin-sustos-horizontal-oscuro.svg', horizontal({ arch: D.brand, dot: D.accent, cSin: D.brand, cSustos: D.ink, title: 'Sin Sustos' }));
out('logo/sin-sustos-horizontal-mono.svg', horizontal({ arch: 'currentColor', dot: 'currentColor', cSin: 'currentColor', cSustos: 'currentColor', title: 'Sin Sustos' }));

// ---------- Vertical ----------
function vertical({ arch, dot, cSin, cSustos, title }) {
  const size = 52;
  const probe = wordmark({ x: 0, cy: 0, size, cSin, cSustos });
  const W = Math.max(probe.width, 96) + 16;
  const isoS = 1.5; // 96 px
  const wm = wordmark({ x: (W - probe.width) / 2, cy: 96 + 26 + probe.capH / 2, size, cSin, cSustos });
  const H = 96 + 26 + probe.capH + 8;
  return svg(W, H, title, iso({ arch, dot, x: (W - 96) / 2, y: 0, s: isoS }) + wm.svg);
}
out('logo/sin-sustos-vertical.svg', vertical({ arch: L.brand, dot: L.accent, cSin: L.brand, cSustos: L.ink, title: 'Sin Sustos' }));
out('logo/sin-sustos-vertical-oscuro.svg', vertical({ arch: D.brand, dot: D.accent, cSin: D.brand, cSustos: D.ink, title: 'Sin Sustos' }));
out('logo/sin-sustos-vertical-mono.svg', vertical({ arch: 'currentColor', dot: 'currentColor', cSin: 'currentColor', cSustos: 'currentColor', title: 'Sin Sustos' }));

// ---------- Avatar (redes) y favicon ----------
const avatar = (rx) =>
  svg(512, 512, 'Sin Sustos',
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0A4549"/><stop offset=".55" stop-color="#0E5A5F"/><stop offset="1" stop-color="#2C7A74"/></linearGradient></defs>` +
    `<rect width="512" height="512" rx="${rx}" fill="url(#g)"/>` +
    iso({ arch: '#FFFFFF', dot: '#FF9A78', x: 112, y: 104, s: 4 }));
out('logo/sin-sustos-avatar.svg', avatar(112));
out('logo/sin-sustos-avatar-cuadrado.svg', avatar(0));
out('logo/favicon.svg',
  svg(64, 64, 'Sin Sustos',
    `<rect width="64" height="64" rx="14" fill="${L.brand}"/>` +
    `<path d="M15 54V32a17 17 0 0 1 34 0v22" fill="none" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>` +
    `<circle cx="32" cy="42" r="8" fill="#FF9A78"/>`));

// ---------- Aplicaciones ----------
// OG image 1200×630
{
  const W = 1200, H = 630;
  const wm = wordmark({ x: 56 + 64 * 1.25 + 18, cy: 56 + 40, size: 55, cSin: L.brand, cSustos: L.ink });
  const l1 = text(frauncesSemi, 'Tu empresa en orden,', 72, 330, 78);
  const l2 = text(frauncesSemi, 'sin sustos.', 72, 330 + 94, 78);
  const sub = text(figtree, 'Seguridad y salud en el trabajo y RR. HH. ligero para mypes peruanas.', 72, 520, 30, { kerning: true });
  const chip = text(figtreeSemi, 'Ley 29783 · Expediente de inspección · Alertas por WhatsApp', 72 + 28, 580, 22, { kerning: true });
  const chipW = chip.width + 56;
  const inner =
    `<defs><radialGradient id="a" cx=".12" cy="0" r=".7"><stop offset="0" stop-color="${L['accent-soft']}"/><stop offset="1" stop-color="${L['accent-soft']}" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="b" cx=".95" cy=".05" r=".65"><stop offset="0" stop-color="${L['brand-soft']}"/><stop offset="1" stop-color="${L['brand-soft']}" stop-opacity="0"/></radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="${L.canvas}"/><rect width="${W}" height="${H}" fill="url(#a)"/><rect width="${W}" height="${H}" fill="url(#b)"/>` +
    iso({ arch: L.brand, dot: L.accent, x: 56 + 6, y: 56 - 8, s: 1.25 }) + wm.svg +
    `<path d="${l1.d}" fill="${L.ink}"/><path d="${l2.d}" fill="${L.brand}"/>` +
    `<path d="${sub.d}" fill="${L.muted}"/>` +
    `<rect x="72" y="${580 - 36}" width="${chipW}" height="52" rx="26" fill="${L['brand-soft']}"/><path d="${chip.d}" fill="${L.brand}"/>`;
  out('applications/og-image.svg', svg(W, H, 'Sin Sustos: tu empresa en orden, sin sustos', inner));
}

// Encabezado de PDF (A4 a 96 dpi = 794 px de ancho). El texto dinámico lo pone el componente de PDF.
{
  const W = 794, H = 92;
  const wm = wordmark({ x: 24 + 44 + 10, cy: 46, size: 30, cSin: L.brand, cSustos: L.ink });
  const t1 = text(figtreeSemi, 'Expediente de inspección', 0, 0, 14, { kerning: true });
  const x1 = W - 40 - t1.width;
  const T1 = text(figtreeSemi, 'Expediente de inspección', x1, 40, 14, { kerning: true });
  const T2 = text(figtree, 'Empresa Demo S.A.C. · RUC 20123456789', 0, 0, 12, { kerning: true });
  const T2p = text(figtree, 'Empresa Demo S.A.C. · RUC 20123456789', W - 40 - T2.width, 60, 12, { kerning: true });
  const inner =
    `<rect width="${W}" height="${H}" fill="#FFFFFF"/>` +
    iso({ arch: L.brand, dot: L.accent, x: 24, y: 24, s: 0.6875 }) + wm.svg +
    `<path d="${T1.d}" fill="${L.ink}"/><path d="${T2p.d}" fill="${L.muted}"/>` +
    `<rect x="24" y="${H - 6}" width="${W - 48}" height="2" rx="1" fill="${L.brand}"/>`;
  out('applications/pdf-header.svg', svg(W, H, 'Encabezado de PDF de Sin Sustos', inner));
}
console.log('listo');
