# App (Hito 1: shell navegable)

React 19 + TypeScript + Vite 7 + Tailwind v4 + React Router 7 + PWA (vite-plugin-pwa).
Los tokens (colores AA claro/oscuro, tipografía, sombras, movimiento) vienen de `../brand/tokens/`.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm run test       # formato peruano: S/ 5,500.00 y dd/mm/aaaa
npm run build      # tsc + vite build (genera la PWA en dist/)
npm run preview    # sirve dist/ en http://localhost:4173
```

## Qué incluye
- Navegación flotante (píldora), modo claro/oscuro, enlace "Saltar al contenido".
- Componentes: Button, Card, Estado (semáforo con ícono + texto), Field (Input/Select/Textarea), Dialog y ConfirmDelete (con "escribe el nombre"), Toast, Skeleton, EmptyState, ErrorState, ArcGauge, Disclaimer.
- Páginas: Inicio (panel de demostración con datos ficticios), `/componentes` (catálogo de estados), `/marca` (guía de marca), y módulos "Próximamente".
- PWA instalable con aviso de actualización y modo sin conexión.

## Nombre del producto
Vive solo en `src/brand.config.ts` (hoy: «Plataforma SST», nombre de trabajo).

## Despliegue en Netlify
`netlify.toml` ya define base `app`, comando, carpeta `dist`, redirección SPA y cabeceras.
1. Netlify → *Add new site* → *Import from Git* → este repositorio.
2. No hay variables de entorno en este hito (Supabase llega en el Hito 2).
3. Deploy.

## Nota
`public/brand/marca.html` es una copia de `../brand/marca.html`; si regeneras la guía, vuelve a copiarla.
