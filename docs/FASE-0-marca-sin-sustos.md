# FASE 0 · Marca total — Parte 2: Sistema de marca **Sin Sustos**

> Fecha: 09/12/2026 · Nombre elegido por el usuario: **Sin Sustos** (dos palabras, plural). Esta parte reemplaza a las propuestas de la ronda 1 y 2 de `FASE-0-estrategia-y-naming.md`.
> Todo lo visual vive en `brand/` y se genera desde **`brand/tokens/tokens.json`** (una sola fuente). Abre `brand/marca.html` para ver la guía navegable (claro/oscuro, adaptable a celular).

## 1. Decisión de nombre y lo que hay que saber antes de comprarlo

**Sin Sustos** (antes «Sinsusto»). El plural suena más natural en peruano («sin sustos»), refuerza el eslogan *«Tu empresa en orden, sin sustos»* y se lee como promesa, no como diagnóstico.

| Qué | Resultado de la verificación |
|---|---|
| Búsqueda web de empresas, software y marcas «Sin Sustos / Sinsustos» | Sin empresa ni software con ese nombre en Perú. Hay **usos de la frase**, no del nombre: un curso colombiano de SG-SST «Sin Multas, Sin Sustos» (Hotmart, abril 2026) y el eslogan «Tu dinero, sin sustos» de un proyecto de finanzas personales en `sinsusto.app`. |
| `sinsustos.com` | ❌ **Ocupado** (no pude ver quién lo tiene). |
| `sinsustos.app`, `.net`, `.org`, `.io`, `.co` | ✅ Libres |
| `sinsusto.com` (singular) | ✅ Libre → conviene comprarlo **defensivamente** y redirigirlo |
| `.pe` / `.com.pe` | ❓ **Sin verificar**: el registrador usado no soporta `.pe`; solo vi que `sinsustos.pe` y `sinsustos.com.pe` no muestran un sitio activo (no prueba que estén libres). |
| INDECOPI | ❓ **Pendiente (tuyo)**: búsqueda fonética en <https://pi.indecopi.gob.pe/buscatumarca>, clases 9, 35, 42 y 45. |

**Riesgo principal (dilo a un abogado de PI):** «sin sustos» es una expresión de uso común y la usan otros en el mismo rubro, así que una marca **solo denominativa** puede resultar débil (descriptiva o laudatoria). Recomiendo registrar **la marca figurativa** (el logo completo: arco + punto + «Sin Sustos») además del nombre, y no depender de la exclusividad de la frase.

**Plan de dominios sugerido:** `sinsustos.pe` y `sinsustos.com.pe` (principal, si NIC.pe los tiene libres) · `sinsustos.app` (la app y la PWA) · `sinsusto.com` (defensivo, redirige) · `sinsustos.net` / `.org` solo si quieres blindaje extra.

**Aviso de tono:** «sustos» evoca miedo. La marca lo usa para **negarlo**, y por eso el copy nunca usa el miedo como gancho (ver §6).

## 2. Logo

**Idea:** un **arco** abierto —puerta, techo, y la «n» de *Sin*— que abriga un **punto**, la persona. Es refugio, no vigilancia: ni casco amarillo ni escudo.

| Archivo (`brand/logo/`) | Uso |
|---|---|
| `sin-sustos-horizontal.svg` · `-oscuro.svg` · `-mono.svg` | Versión principal. Claro, sobre fondo oscuro y una tinta (`currentColor`). |
| `sin-sustos-vertical.svg` · `-oscuro.svg` · `-mono.svg` | Portadas, constancias, pantalla de carga. |
| `sin-sustos-isotipo.svg` · `-oscuro.svg` · `-mono.svg` | Íconos y espacios menores a 120 px. |
| `sin-sustos-avatar.svg` / `-avatar-512.png` / `-avatar-cuadrado.svg` | Perfiles (WhatsApp Business, Instagram, LinkedIn). Cuadrado para tiendas. |
| `favicon.svg` · `pwa-icon-192.png` · `pwa-icon-512.png` · `apple-touch-icon.png` | Pestaña del navegador y PWA. |

- El texto de los logos está **convertido a trazos** (no depende de fuentes instaladas).
- «Sin» va en Fraunces ligero y «Sustos» en negrita: lo primero que dice la marca es lo que niega.
- **Reglas:** espacio libre = diámetro del punto por cada lado · tamaño mínimo horizontal 96 px, isotipo 16 px · no estirar ni rotar · el punto siempre es el color de acento · escribir siempre «Sin Sustos».

## 3. Color (WCAG AA, claro y oscuro)

Verde azulado profundo (confianza), arena cálida (papel, no hospital) y un punto de **brasa** que se usa poco. Todos los pares de abajo se calculan con el código (`scripts/build-marca.mjs`); el criterio es **4.5:1 para texto** y **3:1 para bordes de controles y foco** (WCAG 1.4.3 y 1.4.11).

| Token | Claro | Oscuro |
|---|---|---|
| `canvas` | `#FBF8F3` | `#0F1B1E` |
| `surface` | `#FFFFFF` | `#162529` |
| `surface-2` | `#F3EEE5` | `#1D3035` |
| `ink` | `#17262B` | `#EEF3F1` |
| `muted` | `#4A5B60` | `#A9BCC0` |
| `line` | `#E3DBCF` | `#2B4247` |
| `line-strong` | `#76878A` | `#6B8085` |
| `brand` | `#0E5A5F` | `#62C5BA` |
| `brand-strong` | `#0A4549` | `#8ADBD1` |
| `brand-soft` | `#DCEEE9` | `#1B3A3C` |
| `on-brand` | `#FFFFFF` | `#08282B` |
| `accent` | `#B3411B` | `#FF9A78` |
| `accent-soft` | `#FBE3D9` | `#3B2119` |
| `on-accent` | `#FFFFFF` | `#2B0F05` |
| `ok` | `#17693F` | `#6FD59B` |
| `ok-soft` | `#DDF1E4` | `#16352A` |
| `warn` | `#7A4E00` | `#F2C25B` |
| `warn-soft` | `#FFEFC9` | `#3A2F12` |
| `bad` | `#A4281C` | `#FF9087` |
| `bad-soft` | `#FCE2DE` | `#3D1C19` |
| `info` | `#1B568F` | `#8DBDF0` |
| `info-soft` | `#DDEBF8` | `#172E45` |
| `focus` | `#1558B0` | `#8DB8FF` |

### Contraste de los pares que usa la interfaz
| Uso | Par | Claro | Oscuro | Mínimo | |
|---|---|---|---|---|---|
| Texto principal | `ink` sobre `canvas` | 14.70:1 | 15.66:1 | ≥ 4.5:1 | ✅ |
| Texto secundario | `muted` sobre `canvas` | 6.70:1 | 8.90:1 | ≥ 4.5:1 | ✅ |
| Texto secundario sobre tarjeta | `muted` sobre `surface-2` | 6.15:1 | 6.97:1 | ≥ 4.5:1 | ✅ |
| Enlaces y títulos de marca | `brand` sobre `canvas` | 7.49:1 | 8.54:1 | ≥ 4.5:1 | ✅ |
| Texto de botón principal | `on-brand` sobre `brand` | 7.94:1 | 7.57:1 | ≥ 4.5:1 | ✅ |
| Acento en texto | `accent` sobre `canvas` | 5.37:1 | 8.48:1 | ≥ 4.5:1 | ✅ |
| Texto de botón de acento | `on-accent` sobre `accent` | 5.69:1 | 8.65:1 | ≥ 4.5:1 | ✅ |
| Estado: al día | `ok` sobre `ok-soft` | 5.68:1 | 7.40:1 | ≥ 4.5:1 | ✅ |
| Estado: por vencer | `warn` sobre `warn-soft` | 6.32:1 | 7.93:1 | ≥ 4.5:1 | ✅ |
| Estado: vencido | `bad` sobre `bad-soft` | 5.89:1 | 6.96:1 | ≥ 4.5:1 | ✅ |
| Estado: información | `info` sobre `info-soft` | 6.24:1 | 7.05:1 | ≥ 4.5:1 | ✅ |
| Borde de campos y controles | `line-strong` sobre `canvas` | 3.54:1 | 4.22:1 | ≥ 3:1 | ✅ |
| Anillo de foco | `focus` sobre `canvas` | 6.49:1 | 8.72:1 | ≥ 3:1 | ✅ |

- **Foco:** anillo de 3 px con 3 px de separación (se mide contra el fondo, no contra el botón).
- **Semáforo de vencimientos:** verde (al día) · ámbar (vence en 30 días o menos) · rojo (vencido). **Nunca solo con color**: siempre ícono + texto («Vence en 12 días»).
- **Degradados:** `amanecer` (botones y héroes, texto siempre blanco; mín. 5.07:1 en su tramo más claro), `calidez` (fondos de página), `brillo` (reflejo sutil).
- **Sombras de varias capas:** `sm`, `md`, `lg` y `float` (navegación flotante); en modo oscuro se recalculan con más opacidad y un reflejo interior.

## 4. Tipografía (libres, SIL OFL; autoalojadas)

| Rol | Fuente | Por qué |
|---|---|---|
| Títulos y cifras grandes | **Fraunces** (variable, 600–700) | Serifa suave con carácter, humana, no corporativa. |
| Interfaz y texto | **Figtree** (variable, 400–700) | Redonda, muy legible en celular, números tabulares para fechas y montos. |

Se sirven desde `brand/fonts/` (sin Google Fonts: funciona offline en la PWA y no filtra IP de los usuarios). Subconjunto latino: cubre á é í ó ú ñ ü ¿ ¡. Escala fluida de 8 pasos (`--ss-text-m1` a `--ss-text-6`) con `clamp()`. **Formatos:** fechas `dd/mm/aaaa`, montos `S/ 5,500.00` (estándar peruano).

## 5. Voz y tono

**Un vecino que sabe de leyes y te lo explica sin apuro.** Hablamos de **tú**, en castellano peruano neutro: claro, cálido, concreto. Decimos qué pasa, desde cuándo y qué hacer ahora.

**Principios:** 1) Qué pasa y qué hacer. 2) Fechas reales, no «pronto». 3) Traducir el término legal la primera vez. 4) Reconocer lo logrado. 5) Honestidad: **ordenamos y avisamos; no certificamos**.

**Palabras que sí:** en orden · al día · pendiente · te toca · listo · tu equipo · registro · constancia · avisamos · referencial.
**Palabras que no:** certificado (de la plataforma) · garantizado · multazo · alerta roja · infractor · «Estimado usuario» · «pronto».

### 10 microtextos de referencia
| # | Dónde | Texto |
|---|---|---|
| 1 | Pantalla vacía · vencimientos | **Todo al día por ahora.** Cuando algo esté por vencer, te avisamos con tiempo. |
| 2 | Pantalla vacía · trabajadores | **Aún no hay trabajadores.** Agrega al primero y arma su legajo en 2 minutos. |
| 3 | Error de conexión | **No pudimos guardar los cambios.** Tu información sigue aquí. Revisa tu conexión y vuelve a intentarlo. |
| 4 | Registro protegido | **Este registro debe conservarse hasta el 12/03/2031.** Puedes archivarlo, pero no eliminarlo. |
| 5 | Éxito · firma | **Listo. La constancia de Rosa Quispe quedó firmada y guardada.** Ya está en su legajo. |
| 6 | Vence pronto | **El EMO de Luis vence en 12 días (21/12/2026).** ¿Le escribes por WhatsApp para coordinar la cita? |
| 7 | Vencido | **El EMO de Luis venció el 28/11/2026.** Renuévalo cuanto antes. Te dejamos el mensaje listo. |
| 8 | Onboarding · paso 1 de 3 | **Cuéntanos de tu empresa.** Con tu RUC llenamos casi todo por ti. |
| 9 | Índice de orden | **Tu índice de orden es 72.** Subes a 80 si registras las 2 capacitaciones que faltan este año. |
| 10 | Aviso legal (siempre visible) | **Esta plantilla es referencial.** Pídele a un abogado o a un especialista en SST que la revise antes de usarla. |

## 6. Lenguaje visual

- **El arco como patrón:** esquina grande en tarjetas destacadas, portadas con corte en arco y el **índice de orden como medidor en arco** (el punto sube por el arco).
- **Estilo:** minimalismo cálido premium con vidrio sutil (solo en navegación flotante y paneles superpuestos), composición **bento asimétrica**, navegación en **píldora flotante**.
- **Ilustración:** geométrica (arco, círculo, línea), dos colores de marca + uno de estado. Estados vacíos con escena corta y un botón claro.
- **Fotografía:** personas y lugares de trabajo peruanos reales (taller, oficina, almacén, restaurante), luz natural; sin poses de casco en el aire.
- **Movimiento con propósito:** entrada `out` (240 ms), transiciones `in-out`, confirmaciones con `spring`, contadores de 900 ms. Con `prefers-reduced-motion` todo pasa a 1 ms y los contadores muestran el valor final.
- **Accesibilidad de base:** objetivos táctiles ≥ 44 px (`--ss-hit`), foco visible, etiquetas en todos los campos, claro/oscuro, nada importante solo por color.

## 7. Aplicaciones (`brand/applications/`)

| Pieza | Archivo |
|---|---|
| Imagen para redes y enlaces (1200×630) | `og-image.svg` / `og-image.png` |
| Avatar de redes (512×512) | `../logo/sin-sustos-avatar-512.png` |
| Encabezado de PDF (A4, 794 px) | `pdf-header.svg` — el componente de PDF pondrá empresa y RUC reales; pie fijo: «Documento referencial. Debe ser revisado por un abogado o especialista SST.» |
| Firma de correo | `email-signature.html` (tablas y estilos en línea) + `email-logo.png` + `email-signature.png` (vista previa) |

## 8. Tokens y cómo usarlos

```
brand/tokens/tokens.json         ← fuente única
brand/tokens/tokens.css          ← variables CSS (--ss-*), modo oscuro por sistema o [data-theme="dark"]
brand/tokens/tailwind-theme.css  ← Tailwind v4 (@theme inline); desactiva los colores por defecto
brand/fonts/fonts.css            ← @font-face autoalojado
```

En componentes solo se usan utilidades de marca: `bg-brand text-on-brand rounded-pill shadow-md hit`. **No se escriben colores sueltos.**

Regenerar todo: `cd brand && npm install && npm run build` (tokens + logos) y `node scripts/build-marca.mjs` (guía) y `node scripts/build-png.cjs` (PNG; requiere Playwright con Chromium).

## 9. Verificación realizada

- `marca.html` revisada en claro, oscuro y celular (390 px) con **axe-core (WCAG 2.0/2.1/2.2 A y AA): 0 violaciones**; 0 errores de consola. Se corrigió una región con scroll horizontal sin foco por teclado.
- Contrastes de §3 calculados por código; todos cumplen su mínimo en claro y oscuro.
- **No verificado:** lectura con lector de pantalla real, ni Lighthouse sobre la app (aún no existe), ni el sitio en un dispositivo físico.
