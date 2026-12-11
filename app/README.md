# App Buen Pie

React 19 + TypeScript + Vite 7 + Tailwind v4 + React Router 7 + PWA (vite-plugin-pwa).
Los tokens (colores AA claro/oscuro, tipografía, sombras, movimiento) vienen de `../brand/tokens/`.

```bash
cd app
npm install
npm run dev        # http://localhost:5173
npm run test       # formato, validadores, riesgo, EPP, selectores, Hito 5, ZIP
npm run build      # tsc + vite build (genera la PWA en dist/)
npm run preview    # sirve dist/ en http://localhost:4173
```

## Cómo funciona hoy
- **La plataforma arranca vacía.** La portada ofrece *Crear mi empresa* (onboarding) o, si solo quieres mirar, *Explorar con datos de ejemplo*. El ejemplo lleva un aviso permanente y se abandona con *Salir del ejemplo* o *Empezar con mi empresa*.
- Los datos viven en el navegador (`localStorage`, clave `buenpie.datos.v1`) hasta conectar Supabase. La capa `src/data/` está pensada para cambiarse por la API sin tocar las pantallas.

## Qué incluye
- **Personas** y legajo digital, **Vencimientos** (semáforo, avisos 30/15/7 y WhatsApp).
- **SST:** IPERC con mapa de calor, plan anual + cronograma, capacitaciones con firma en pantalla, EPP, accidentes/incidentes/inspecciones, comité y actas.
- **Índice de orden** (0–100), mapa de obligaciones y **Expediente de inspección** (imprimir como PDF o descargar ZIP con HTML, CSV y firmas).
- **RR. HH. ligero:** calendario de CTS y gratificaciones según régimen (sin cálculo de montos).
- **Sitio público:** portada con buscador «¿Qué te toca?», recorrido por módulos y preguntas frecuentes; `/precios` con planes (mensual/anual), comparativa y **calculadora de multas** (tabla oficial, solo referencia).
- **Plantillas** (`/plantillas`): 11 formatos referenciales que se llenan con los datos de tu empresa; se imprimen o se copian.
- **Actividad** (`/actividad`): bitácora con búsqueda, filtros y descarga CSV. **Mi empresa** (`/cuenta`): plan que corresponde, prueba, copia de seguridad y borrado.
- **Buscador** global con Ctrl/⌘ + K.
- Marca y sistema de diseño: `/marca`, `/componentes`, `/galeria` (ilustraciones y gráficos propios).
- Modo claro/oscuro, navegación flotante, PWA instalable con modo sin conexión.
- PDF = impresión del navegador (`window.print()` con estilos de impresión). PDF real en servidor queda para V2.

## Avisos
La plataforma ordena y avisa; **no certifica** cumplimiento. Las plantillas son referenciales. Revisión del contenido legal: `../docs/REVISION-CONTENIDO.md`.

## Nombre del producto
Vive solo en `src/brand.config.ts` (nombre: Buen Pie).

## Despliegue en Netlify
`netlify.toml` ya define base `app`, comando, carpeta `dist`, redirección SPA y cabeceras.
1. Netlify → *Add new site* → *Import from Git* → este repositorio.
2. Sin variables de entorno por ahora. Cuando exista el proyecto de Supabase solo harán falta la URL y la clave *publishable/anon* (nunca la `service_role`).
3. Deploy.

## Nota
`public/brand/marca.html` es una copia de `../brand/marca.html`; si regeneras la guía, vuelve a copiarla.
