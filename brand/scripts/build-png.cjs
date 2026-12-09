// Exporta PNG (OG, avatares, íconos PWA, logo de correo y vista previa de la firma) desde los SVG.
// Requiere Playwright con Chromium instalado:  node scripts/build-png.cjs
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const url = (f) => 'file://' + path.join(root, f);

async function shot(browser, { src, out, w, h, scale = 1 }) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  const tmp = path.join(root, '.tmp-shot.html');
  fs.writeFileSync(tmp, `<body style="margin:0;background:transparent"><img src="${url(src)}" width="${w}" height="${h}" style="display:block"></body>`);
  await page.goto('file://' + tmp);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(root, out), omitBackground: true });
  await page.close();
  console.log('✓', out);
}

(async () => {
  const browser = await chromium.launch();
  await shot(browser, { src: 'applications/og-image.svg', out: 'applications/og-image.png', w: 1200, h: 630 });
  await shot(browser, { src: 'logo/sin-sustos-avatar.svg', out: 'logo/sin-sustos-avatar-512.png', w: 512, h: 512 });
  await shot(browser, { src: 'logo/sin-sustos-avatar-cuadrado.svg', out: 'logo/pwa-icon-512.png', w: 512, h: 512 });
  await shot(browser, { src: 'logo/sin-sustos-avatar-cuadrado.svg', out: 'logo/pwa-icon-192.png', w: 192, h: 192 });
  await shot(browser, { src: 'logo/sin-sustos-avatar-cuadrado.svg', out: 'logo/apple-touch-icon.png', w: 180, h: 180 });
  await shot(browser, { src: 'logo/sin-sustos-avatar.svg', out: 'applications/email-logo.png', w: 128, h: 128 });

  // Vista previa de la firma de correo
  const sig = fs.readFileSync(path.join(root, 'applications/email-signature.html'), 'utf8')
    .replace('https://TU-DOMINIO/brand/applications/email-logo.png', url('applications/email-logo.png'));
  const tmp = path.join(root, '.tmp-sig.html');
  fs.writeFileSync(tmp, sig);
  const page = await browser.newPage({ viewport: { width: 520, height: 140 }, deviceScaleFactor: 2 });
  await page.goto('file://' + tmp);
  await page.waitForLoadState('networkidle');
  await page.screenshot({ path: path.join(root, 'applications/email-signature.png'), clip: { x: 0, y: 0, width: 520, height: 140 } });
  console.log('✓ applications/email-signature.png');
  await browser.close();
  for (const f of ['.tmp-shot.html', '.tmp-sig.html']) fs.rmSync(path.join(root, f), { force: true });
})();
