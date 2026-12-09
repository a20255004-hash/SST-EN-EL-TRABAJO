# Marca Sin Sustos — activos y generadores

Fuente única: `tokens/tokens.json`. Todo lo demás se genera.

```bash
cd brand
npm install
npm run build              # tokens (CSS/Tailwind) + logos SVG
node scripts/build-marca.mjs   # guía marca.html (calcula contrastes)
node scripts/build-png.cjs     # PNG (requiere Playwright + Chromium)
```

Abrir `marca.html` en el navegador (o servir la carpeta: `python3 -m http.server 8765`).
Documento completo: `../docs/FASE-0-marca-sin-sustos.md`.
