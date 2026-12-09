// Genera tokens.css y tailwind-theme.css a partir de tokens.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'tokens');
const t = JSON.parse(readFileSync(join(dir, 'tokens.json'), 'utf8'));
const P = '--ss-';

const block = (mode) => [
  ...Object.entries(t.color[mode]).map(([k, v]) => `  ${P}${k}: ${v};`),
  ...Object.entries(t.gradient[mode]).map(([k, v]) => `  ${P}gradient-${k}: ${v};`),
  ...Object.entries(t.shadow[mode]).map(([k, v]) => `  ${P}shadow-${k}: ${v};`),
].join('\n');

const common = [
  `  ${P}font-display: ${t.font.display};`,
  `  ${P}font-body: ${t.font.body};`,
  ...Object.entries(t.text).map(([k, v]) => `  ${P}text-${k.replace('-', 'm')}: ${v};`),
  ...Object.entries(t.space).map(([k, v]) => `  ${P}space-${k}: ${v};`),
  ...Object.entries(t.radius).map(([k, v]) => `  ${P}radius-${k}: ${v};`),
  `  ${P}hit: ${t.hit};`,
  ...Object.entries(t.motion.duration).map(([k, v]) => `  ${P}dur-${k}: ${v};`),
  ...Object.entries(t.motion.ease).map(([k, v]) => `  ${P}ease-${k}: ${v};`),
].join('\n');

const css = `/* GENERADO por scripts/build-tokens.mjs desde tokens.json — no editar a mano. */
/* Sin Sustos · tokens de marca. Modo claro por defecto; oscuro por preferencia del sistema o [data-theme="dark"]. */

:root {
${common}
${block('light')}
  color-scheme: light;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${block('dark').replace(/^/gm, '  ')}
    color-scheme: dark;
  }
}

:root[data-theme="dark"] {
${block('dark')}
  color-scheme: dark;
}

/* Movimiento reducido: sin desplazamientos ni contadores animados. */
@media (prefers-reduced-motion: reduce) {
  :root {
    ${Object.keys(t.motion.duration).map((k) => `${P}dur-${k}: 1ms;`).join('\n    ')}
  }
}

/* Foco visible y objetivos táctiles mínimos. */
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: 3px solid var(--ss-focus);
  outline-offset: 3px;
  border-radius: var(--ss-radius-sm);
}
`;
writeFileSync(join(dir, 'tokens.css'), css);

const colorNames = Object.keys(t.color.light);
const tw = `/* GENERADO por scripts/build-tokens.mjs — Tailwind v4 (CSS-first). Importar después de tokens.css. */
@theme inline {
  --color-*: initial;
${colorNames.map((k) => `  --color-${k}: var(${P}${k});`).join('\n')}
  --color-transparent: transparent;
  --color-current: currentColor;

  --font-display: var(${P}font-display);
  --font-sans: var(${P}font-body);

${Object.keys(t.text).map((k) => `  --text-s${k.replace('-', 'm')}: var(${P}text-${k.replace('-', 'm')});`).join('\n')}

${Object.keys(t.radius).map((k) => `  --radius-${k}: var(${P}radius-${k});`).join('\n')}

${Object.keys(t.shadow.light).map((k) => `  --shadow-${k}: var(${P}shadow-${k});`).join('\n')}

${Object.keys(t.motion.ease).map((k) => `  --ease-${k}: var(${P}ease-${k});`).join('\n')}

  --breakpoint-sm: ${t.breakpoint.sm};
  --breakpoint-md: ${t.breakpoint.md};
  --breakpoint-lg: ${t.breakpoint.lg};
  --breakpoint-xl: ${t.breakpoint.xl};
}

@utility bg-amanecer { background-image: var(${P}gradient-amanecer); }
@utility bg-calidez { background-image: var(${P}gradient-calidez); }
@utility bg-brillo { background-image: var(${P}gradient-brillo); }
@utility hit { min-height: var(${P}hit); min-width: var(${P}hit); }
`;
writeFileSync(join(dir, 'tailwind-theme.css'), tw);
console.log('tokens.css y tailwind-theme.css generados');
