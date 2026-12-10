# FASE 0 · Marca total — Parte 2: Sistema de marca **Buen Pie**

> Fecha: 09/12/2026 · Nombre elegido por el usuario: **Buen Pie** (tras descartar «Buen Pie» por parecerse a «Sinsusto»).
> Todo lo visual vive en `brand/` y se genera desde **`brand/tokens/tokens.json`** (una sola fuente). Abre `brand/marca.html` para ver la guía (es un solo archivo: funciona en cualquier visor).

## 1. Nombre y lo que hay que saber antes de comprarlo

**Buen Pie**, de «empezar con buen pie»: arrancar el año, una inspección o el primer día de un trabajador sin tropezar. Calza con la promesa de primer valor en 5 minutos. El eslogan se mantiene: *«Tu empresa en orden, sin sustos.»*

| Qué | Resultado de la verificación (09/12/2026) |
|---|---|
| Búsqueda web de empresas, software y marcas «Buen Pie» | No encontré software de SST, RR. HH. ni compliance con ese nombre. La búsqueda fue amplia y por frases, así que **no prueba que no exista**: «buen pie» es una expresión común y puede haber comercios de otros rubros. |
| `buenpie.com` | ❌ Ocupado |
| `buenpie.app`, `.net`, `.org`, `.io`, `.co` | ✅ Libres |
| `.pe` / `.com.pe` | ❓ Sin verificar (el registrador usado no soporta `.pe`) |
| INDECOPI (clases 9, 35, 42 y 45) | ❓ **Pendiente (tuyo)** |

**Riesgo principal:** al ser una frase hecha, una marca **solo denominativa** puede resultar débil. Registra también la **marca figurativa** (la «b» con el punto + el logotipo) y consulta a un abogado de propiedad intelectual.

**Plan de dominios sugerido:** `buenpie.pe` y `buenpie.com.pe` (principal, si NIC.pe los tiene libres) · `buenpie.app` (la app y la PWA) · `buenpie.net` (defensivo).

## 2. Logo

**Idea:** un **casco de seguridad** (dice «SST» sin leer una palabra) con una **huella estampada en la cresta** (el «buen pie»: paso firme, trabajo en orden). Amarillo de seguridad sobre verde profundo. *Revisión 10/12/2026: la primera versión (una «b» con un punto) no comunicaba SST; se reemplazó por el casco con huella, elegido entre 6 conceptos.*

| Archivo (`brand/logo/`) | Uso |
|---|---|
| `buen-pie-horizontal.svg` · `-oscuro.svg` · `-mono.svg` | Versión principal. Claro, sobre fondo oscuro y una tinta (`currentColor`). |
| `buen-pie-vertical.svg` · `-oscuro.svg` · `-mono.svg` | Portadas, constancias, pantalla de carga. |
| `buen-pie-horizontal-compacto.svg` · `-compacto-oscuro.svg` | Versión sin huella para alturas **menores a 56 px** (navegación, firma de correo, encabezado de PDF). |
| `buen-pie-isotipo.svg` · `-oscuro.svg` · `-mono.svg` | Casco con huella completa (≥ 56 px). La versión mono recorta la huella. |
| `buen-pie-isotipo-compacto.svg` · `-compacto-oscuro.svg` | Casco sin huella (cresta lisa) para 16–56 px: a ese tamaño la huella se empasta. |
| `buen-pie-avatar.svg` / `-avatar-512.png` / `-avatar-cuadrado.svg` | Perfiles (WhatsApp Business, Instagram, LinkedIn). Cuadrado para tiendas. |
| `favicon.svg` · `pwa-icon-192.png` · `pwa-icon-512.png` · `apple-touch-icon.png` | Pestaña del navegador y PWA. |

- El texto de los logos está **convertido a trazos** (no depende de fuentes instaladas).
- Wordmark en **Plus Jakarta Sans ExtraBold**: «Buen» en tinta y «Pie» en verde marca.
- **Reglas:** espacio libre = alto de la visera del casco por cada lado · horizontal completo desde 56 px de alto, por debajo el compacto; isotipo compacto desde 16 px (favicon) · no estirar ni rotar · el casco siempre es amarillo · escribir siempre «Buen Pie».

## 3. Color (WCAG AA, claro y oscuro)

Verde azulado profundo (confianza y calma), arena cálida (papel, no hospital), **naranja brasa** como único acento y un toque de **sol** para el resplandor decorativo. El verde azulado se aleja a propósito del verde del semáforo «al día», para que la marca nunca se confunda con un estado. El criterio es **4.5:1 para texto** y **3:1 para bordes de controles y foco** (WCAG 1.4.3 y 1.4.11); los pares se calculan con código (`scripts/build-marca.mjs`).

| Token | Claro | Oscuro |
|---|---|---|
| `canvas` | `#FAF7F0` | `#0B1A1C` |
| `surface` | `#FFFFFF` | `#122629` |
| `surface-2` | `#F0EADC` | `#1A3438` |
| `ink` | `#10231F` | `#EBF5F4` |
| `muted` | `#44554F` | `#A6BFC0` |
| `line` | `#E2D9C7` | `#26434A` |
| `line-strong` | `#738680` | `#6A8A8E` |
| `brand` | `#0A6E78` | `#46C6CF` |
| `brand-strong` | `#064F57` | `#7EDDE3` |
| `brand-soft` | `#D3EEEF` | `#123A40` |
| `on-brand` | `#FFFFFF` | `#04262A` |
| `accent` | `#B93C0A` | `#FF9A5C` |
| `accent-soft` | `#FFE4D1` | `#3A2113` |
| `on-accent` | `#FFFFFF` | `#2B1004` |
| `ok` | `#17693F` | `#6FD59B` |
| `ok-soft` | `#DDF1E4` | `#16352A` |
| `warn` | `#7A4E00` | `#F2C25B` |
| `warn-soft` | `#FFEFC9` | `#3A2F12` |
| `bad` | `#A4281C` | `#FF9087` |
| `bad-soft` | `#FCE2DE` | `#3D1C19` |
| `info` | `#1B568F` | `#8DBDF0` |
| `info-soft` | `#DDEBF8` | `#172E45` |
| `focus` | `#1558B0` | `#8DB8FF` |
| `sun` | `#F5B82E` | `#F7C548` |
| `sun-soft` | `#FFF1CC` | `#3A2F12` |

> `sun` y `sun-soft` son **solo decorativos** (resplandor de héroes, ilustraciones); nunca llevan texto.

### Contraste de los pares que usa la interfaz
| Uso | Par | Claro | Oscuro | Mínimo | |
|---|---|---|---|---|---|
| Texto principal | `ink` sobre `canvas` | 15.31:1 | 16.03:1 | ≥ 4.5:1 | ✅ |
| Texto secundario | `muted` sobre `canvas` | 7.38:1 | 9.19:1 | ≥ 4.5:1 | ✅ |
| Texto secundario sobre tarjeta | `muted` sobre `surface-2` | 6.59:1 | 6.80:1 | ≥ 4.5:1 | ✅ |
| Enlaces y títulos de marca | `brand` sobre `canvas` | 5.58:1 | 8.69:1 | ≥ 4.5:1 | ✅ |
| Etiquetas de marca | `brand` sobre `brand-soft` | 4.91:1 | 6.01:1 | ≥ 4.5:1 | ✅ |
| Texto de botón principal | `on-brand` sobre `brand` | 5.98:1 | 7.78:1 | ≥ 4.5:1 | ✅ |
| Acento en texto | `accent` sobre `canvas` | 5.29:1 | 8.51:1 | ≥ 4.5:1 | ✅ |
| Acento sobre fondo suave | `accent` sobre `accent-soft` | 4.65:1 | 7.13:1 | ≥ 4.5:1 | ✅ |
| Texto de botón de acento | `on-accent` sobre `accent` | 5.65:1 | 8.51:1 | ≥ 4.5:1 | ✅ |
| Estado: al día | `ok` sobre `ok-soft` | 5.68:1 | 7.40:1 | ≥ 4.5:1 | ✅ |
| Estado: por vencer | `warn` sobre `warn-soft` | 6.32:1 | 7.93:1 | ≥ 4.5:1 | ✅ |
| Estado: vencido | `bad` sobre `bad-soft` | 5.89:1 | 6.96:1 | ≥ 4.5:1 | ✅ |
| Estado: información | `info` sobre `info-soft` | 6.24:1 | 7.05:1 | ≥ 4.5:1 | ✅ |
| Borde de campos y controles | `line-strong` sobre `canvas` | 3.60:1 | 4.78:1 | ≥ 3:1 | ✅ |
| Anillo de foco | `focus` sobre `canvas` | 6.43:1 | 8.85:1 | ≥ 3:1 | ✅ |

- **Foco:** anillo de 3 px con 3 px de separación (se mide contra el fondo, no contra el botón).
- **Semáforo de vencimientos:** verde (al día) · ámbar (vence en 30 días o menos) · rojo (vencido). **Nunca solo con color**: siempre ícono + texto («Vence en 12 días»).
- **Degradado `amanecer`** (héroes): `#053F46 → #0A6E78 → #187F84`; el texto blanco mide ≥ 4.76:1 en su tramo más claro. `calidez` (fondos de página) y `brillo` (reflejo sutil).
- **Sombras de varias capas:** `sm`, `md`, `lg` y `float` (navegación flotante); en modo oscuro se recalculan con más opacidad y un reflejo interior.

## 4. Tipografía (libres, SIL OFL; autoalojadas)

| Rol | Fuente | Por qué |
|---|---|---|
| Títulos y cifras grandes | **Plus Jakarta Sans** (variable, ExtraBold 800, tracking −0.025em) | Geométrica y amable, con carácter al titular. |
| Interfaz y texto | **Plus Jakarta Sans** (variable, 400–700) | Una sola familia: legible en celular, números tabulares para fechas y montos. |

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

- **La curva como patrón:** esquina grande en tarjetas destacadas y el **índice de orden como medidor en arco** (el punto sube por el arco, como el punto de la «b» que sube a salvo).
- **Estilo:** minimalismo cálido premium con vidrio sutil (solo en navegación flotante y paneles superpuestos), composición **bento asimétrica**, navegación en **píldora flotante**.
- **Ilustración:** geométrica (arco, círculo, línea), dos colores de marca + uno de estado. Estados vacíos con escena corta y un botón claro.
- **Fotografía:** personas y lugares de trabajo peruanos reales (taller, oficina, almacén, restaurante), luz natural; sin poses de casco en el aire.
- **Movimiento con propósito:** entrada `out` (240 ms), transiciones `in-out`, confirmaciones con `spring`, contadores de 900 ms. Con `prefers-reduced-motion` todo pasa a 1 ms y los contadores muestran el valor final.
- **Accesibilidad de base:** objetivos táctiles ≥ 44 px (`--ss-hit`), foco visible, etiquetas en todos los campos, claro/oscuro, nada importante solo por color.

## 7. Aplicaciones (`brand/applications/`)

| Pieza | Archivo |
|---|---|
| Imagen para redes y enlaces (1200×630) | `og-image.svg` / `og-image.png` |
| Avatar de redes (512×512) | `../logo/buen-pie-avatar-512.png` |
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
