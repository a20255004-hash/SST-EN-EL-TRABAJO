# Plan del MVP — Plataforma SST + RR. HH. ligero para mypes peruanas

> Estado: **borrador para tu aprobación**. No hay código de la app todavía.
> Nombre: **Buen Pie** (elegido el 09/12/2026). Sistema de marca en `FASE-0-marca-buen-pie.md` y `brand/`. El nombre vive en un solo archivo: `app/src/brand.config.ts`.
> Fecha de referencia: 09/12/2026 · UIT 2026 = S/ 5,500 (DS 301-2025-EF).

---

## 1. Lo que encontré y cambia el plan

### 1.1 La multa de "hasta 52.53 UIT" no es lo que pagaría tu cliente típico
52.53 UIT (≈ S/ 288,915) es el **tope de la tabla** y aplica solo a empresas **no MYPE** con **1,000 o más trabajadores afectados** en una infracción **muy grave**. Para empresas de 10 a 100 trabajadores las cifras reales son bastante menores (DS 019-2006-TR art. 48, texto del DS 008-2020-TR; ya incluye la rebaja del 50 % para micro y pequeña empresa inscritas en REMYPE):

| Tipo de empresa / trabajadores afectados | Grave | Muy grave | Muy grave en soles (UIT 2026) |
|---|---|---|---|
| Micro, 1 afectado | 0.11 UIT | 0.23 UIT | S/ 1,265 |
| Micro, 10 o más | 0.45 UIT | 0.68 UIT | S/ 3,740 |
| Pequeña, 1 a 5 | 0.45 UIT | 0.77 UIT | S/ 4,235 |
| Pequeña, 100 o más | 4.50 UIT | 7.65 UIT | S/ 42,075 |
| No MYPE, 1 a 10 | 1.57 UIT | 2.63 UIT | S/ 14,465 |
| No MYPE, 1,000 o más | 26.12 UIT | 52.53 UIT | S/ 288,915 |

Además: las MYPE inscritas en REMYPE tienen un tope del 1 % de sus ingresos netos del año anterior por procedimiento. La **Ley 32353** eleva topes y la rebaja para microempresas al 70 %, pero según las fuentes revisadas **aún depende de su reglamento** (hay que confirmarlo con un abogado antes de publicar cifras).

**Decisión de comunicación (✅ aprobada el 09/12/2026, siempre basada en la realidad del día a día):** en la landing y en la app mostraré una **calculadora "¿cuánto podrías pagar?" por tamaño de empresa**, con la cifra real y el aviso de que es referencial, y pondré el peso del dolor en lo que la multa no cuenta: accidente sin registros (responsabilidad civil y penal agravada), clientes grandes que piden documentos SST para homologar proveedores, y persona clave que se va dejando carpetas. Es más creíble que gritar 52.53 UIT, y evita publicidad engañosa (INDECOPI).

### 1.2 Normativa que sí está confirmada
| Tema | Dato | Fuente |
|---|---|---|
| Comité vs. Supervisor | ≥ 20 trabajadores: **Comité paritario** (mín. 4, máx. 12 miembros). < 20: **Supervisor** elegido por los trabajadores. Mandato 1 a 2 años (RM 245-2021-TR). | SUNAFIL, Reglamento arts. 38-39 |
| Registros obligatorios | **8** (art. 33 DS 005-2012-TR): accidentes/enfermedades/incidentes; exámenes médicos; monitoreo de agentes; inspecciones internas; estadísticas; equipos de seguridad o emergencia; inducción, capacitación, entrenamiento y simulacros; auditorías. Las MIPYME pueden llevar **registros simplificados**. | DS 005-2012-TR |
| Conservación | Enfermedades ocupacionales **20 años**; accidentes e incidentes peligrosos **10 años**; demás registros **5 años**. Archivo activo últimos 12 meses. | Art. 35 DS 005-2012-TR |
| Capacitación | Mínimo **4 al año** por trabajador. | SUNAFIL (Mypes) |
| Documentos mype | Política, objetivos, RISST, programa y plan anual, IPERC, mapa de riesgos. | SUNAFIL |
| T-REGISTRO | El empleador declara la existencia del Comité o Supervisor. | RM 260-2016-TR |
| Formatos referenciales | RM 050-2013-TR (IPERC, programa anual, registros). | MTPE |

### 1.3 Puntos que debe validar un abogado o especialista (los dejo como configuración, no "quemados" en el código)
- Reglas del **régimen laboral MYPE** (micro: sin CTS ni gratificaciones; pequeña: media CTS y media gratificación; vacaciones de 15 días) y su vigencia tras la Ley 32353. → tabla `labor_rules` editable por régimen.
- Periodicidad de EMO por puesto (según riesgo y protocolo médico). → campo por puesto, por defecto 12 meses.
- Plazos de notificación de accidentes al MTPE (mortales/incidentes peligrosos en 24 h; otros mensual). → se muestra como recordatorio "referencial".
- Obligación de RISST desde 20 trabajadores y frecuencia de reuniones del Comité.
- Tratamiento de datos de salud (EMO) bajo la Ley 29733 y su reglamento vigente.

### 1.4 Competencia (para posicionar y fijar precio)
| Producto | Enfoque | Precio visible |
|---|---|---|
| ChambaSegura | SST para MYPE de Lima | S/ 59/mes (< 20) y S/ 149/mes (20+), + IGV |
| Myper | SST + RR. HH. + proveedores, empresas grandes | Demo |
| Laus | SST con firma en celular, 150+ formatos | Demo |
| Seleria / Gissat | SST y salud ocupacional para clínicas y contratistas | Demo |
| Buk | RR. HH. con módulo SST | Demo |

**Hueco que ocupamos:** mypes de 10–100 trabajadores que quieren *entender qué les falta y tenerlo listo*, con **autoservicio en minutos, expediente en un clic, índice explicado y RR. HH. ligero**, con una marca y una experiencia de otro nivel. El único competidor con precio público para este segmento es ChambaSegura: ahí nos diferenciamos en experiencia, alcance (RR. HH. + expediente) y confianza, no en ser el más barato.

---

## 2. Producto

### 2.1 Módulos del MVP (los 11 que pediste)
1. **Onboarding de empresa:** RUC (validación módulo 11), razón social, rubro, n.º de trabajadores, régimen MYPE → resultado inmediato "Te corresponde Comité / Supervisor" con explicación y pasos.
2. **Trabajadores y legajo digital:** ficha + documentos (DNI, contrato, EMO, SCTR, EPP, capacitaciones) con vigencias.
3. **Vencimientos:** semáforo (verde > 30 días, ámbar 8–30, naranja ≤ 7, rojo vencido), alertas 30/15/7, botón de WhatsApp (`wa.me/51…` con mensaje prellenado), vista calendario.
4. **IPERC** por puesto/área: probabilidad × severidad, nivel (trivial → intolerable), jerarquía de controles, riesgo residual; **exportable a PDF** (formato basado en RM 050-2013-TR).
5. **Plan anual de SST + cronograma** (diagrama mensual), con avance.
6. **Capacitaciones:** programación, asistencia con **firma en pantalla**, constancia PDF por trabajador, cupo de 4 al año por persona.
7. **Entrega de EPP** con firma, catálogo y reposición.
8. **Accidentes, incidentes e inspecciones:** registro, investigación, acciones correctivas con responsable y plazo.
9. **Mini RR. HH.:** alta, fin de contrato, vacaciones, recordatorios de **CTS (mayo/noviembre)** y **gratificaciones (julio/diciembre)** según régimen. **No calcula planilla.**
10. **Panel de cumplimiento 0–100** con criterios explicados (§5) y lista de pendientes ordenada por impacto.
11. **Expediente de inspección:** ZIP ordenado (índice PDF + carpetas por registro obligatorio + legajos vigentes), con progreso y registro en bitácora.

### 2.2 Secciones extra que sugiero (punto 12)
| Sección | Por qué | ¿MVP? |
|---|---|---|
| **Mapa de obligaciones** personalizado (qué te corresponde según trabajadores y rubro) | Es lo que más angustia: "¿qué me falta?". Alimenta el primer valor del onboarding. | ✅ Sí |
| **Comité / Supervisor:** elección, miembros, mandato y actas mensuales | Es la infracción grave más común y vence cada 1–2 años. | ✅ Versión ligera |
| **Biblioteca de plantillas referenciales** (política, RISST, actas, constancias) | Convierte "no sé por dónde empezar" en 3 clics. Siempre con aviso legal. | ✅ Sí |
| **Reporte rápido de peligro por QR** (el trabajador escanea y reporta desde su celular) | Participa a los trabajadores y genera evidencia viva. | ⏳ V1.5 |
| **Simulacros** | Forman parte del registro 7; se tratan como un tipo de capacitación. | ✅ Dentro de capacitaciones |
| **Contratistas y terceros** | Valioso pero amplía mucho el alcance. | ❌ V2 |

### 2.3 Roles
| Rol | Puede |
|---|---|
| **Admin** | Todo, incluido RR. HH., usuarios, plan y bitácora. |
| **Supervisor SST** | Leer todo; escribir módulos SST y legajos; **no** RR. HH. (contratos, ceses, vacaciones), usuarios ni plan. |
| **Solo lectura** | Ver paneles y documentos; descargar expediente; nada de edición. |

---

## 3. Arquitectura

### 3.1 Stack
- **Front:** React 19 + TypeScript + Vite + Tailwind (tokens CSS-first con `@theme`) · React Router · TanStack Query · React Hook Form + Zod · `motion` (animación de layouts/gestos) + CSS scroll-driven animations + View Transitions API (con fallback).
- **Back (Supabase):** Auth (correo + contraseña y enlace mágico), Postgres con **RLS multiempresa**, Storage privado, Edge Functions + `pg_cron` para alertas.
- **PDF/ZIP:** carga diferida (lazy) de `@react-pdf/renderer` y `fflate`; el expediente se arma en el navegador con progreso (en V2 pasa a un job en servidor).
- **Firma:** `signature_pad` (lienzo, PNG + hash SHA-256 + fecha/hora + usuario). Es evidencia simple; **no** es firma electrónica avanzada (Ley 27269) y la interfaz lo dice.
- **PWA:** `vite-plugin-pwa` (instalable, caché de shell, offline de lectura, cola de firmas offline en V2).
- **Despliegue:** Netlify (`netlify.toml`, redirección SPA, cabeceras de seguridad y CSP).
- **Calidad:** Vitest (motor de cumplimiento, validadores, fechas), pruebas SQL de RLS (dos empresas, tres roles), Playwright de humo, auditoría de accesibilidad y Lighthouse antes de cerrar.
- **Formatos:** fechas `dd/mm/aaaa` (zona `America/Lima`); moneda en el **formato estándar peruano** `S/ 5,500.00` (coma de miles, punto decimal), con `Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' })`. Un solo helper (`formatSoles`, `formatDate`) para toda la app, PDFs incluidos. *(Decisión confirmada el 09/12/2026.)*

### 3.2 Estructura del repositorio
```
/
├─ docs/                      planes, marca, decisiones
├─ supabase/
│  ├─ migrations/             esquema, RLS, triggers, vistas
│  ├─ seed.sql                datos ficticios (2 empresas)
│  └─ functions/              alertas diarias, resumen por correo
├─ src/
│  ├─ brand/                  brand.config.ts, logos SVG, ilustraciones
│  ├─ styles/                 tokens.css (@theme), base, utilidades
│  ├─ components/ui/          Button, Dialog, Sheet, Toast, Skeleton, EmptyState…
│  ├─ features/               personas, vencimientos, iperc, plan, capacitaciones, epp, eventos, rrhh, cumplimiento, expediente, config
│  ├─ marketing/              landing, precios, /marca
│  ├─ lib/                    supabase, fechas, moneda, RUC, wa.me, score
│  └─ routes/
├─ public/                    manifest, íconos, og-image
└─ netlify.toml, README.md
```

### 3.3 Seguridad y privacidad (diseño, no añadido)
- **RLS en todas las tablas** con `company_id`; función `app.has_role(company_id, roles[])`.
- **Bitácora de cambios** por triggers (`audit_log`, solo insertable; nadie la edita ni borra).
- **Borrado con confirmación** en UI (para lo grave, escribir el nombre) y **borrado lógico** en base de datos; los registros sujetos a conservación (accidentes, EMO, capacitaciones) tienen **bloqueo de retención** de 5/10/20 años.
- **Datos de salud (EMO):** se guarda **solo** aptitud (apto / apto con restricciones / no apto), fecha, clínica y archivo; **no** diagnósticos. Acceso solo admin y supervisor SST.
- **Storage** privado con ruta `{company_id}/{worker_id}/…`, políticas por prefijo y URLs firmadas de corta duración.
- Cabeceras CSP/HSTS en Netlify; sin claves de servicio en el front.

---

## 4. Modelo de datos (≈ 32 tablas, todas con `company_id`, `created_at`, `updated_at`, `deleted_at`)

**Cuenta y acceso**
`companies` · `profiles` · `memberships (user, company, role)` · `invitations` · `subscriptions (plan, estado, trial_ends_at, límite de trabajadores)` · `audit_log` · `notifications` · `alert_rules`

**Personas y RR. HH.**
`sites (sedes)` · `positions (puestos: riesgo, periodicidad EMO)` · `workers` · `worker_documents (tipo, archivo, emisión, vencimiento, estado)` · `contracts (tipo, inicio, fin, régimen)` · `vacations` · `hr_events (alta, cese, renovación)` · `labor_rules (régimen → CTS, gratificación, días de vacaciones)`

**Estructura SST y documentos**
`sst_bodies (comité/supervisor, mandato, T-REGISTRO)` · `sst_members` · `meetings (actas)` · `company_documents (política, RISST, mapa de riesgos… con versión y vigencia)` · `obligations_catalog` (qué aplica a cada empresa)

**Riesgos y plan**
`iperc_matrices` · `iperc_rows (peligro, riesgo, P, S, nivel, controles, residual)` · `annual_plans` · `plan_activities (mes, responsable, estado, evidencia)`

**Formación y EPP**
`trainings (tipo, tema, fecha, horas, expositor)` · `training_attendees (firma, hash)` · `epp_catalog` · `epp_deliveries` · `epp_delivery_items (firma, hash)`

**Eventos e inspecciones**
`incidents (accidente, incidente peligroso, incidente, enfermedad ocupacional)` · `investigations` · `corrective_actions` · `inspections` · `inspection_items` · `drills (simulacros)`

**Cumplimiento y expedientes**
`compliance_snapshots (fecha, puntaje, detalle por criterio)` · `inspection_dossiers (archivo, hash, quién, cuándo)`

Ejemplo del patrón de RLS que se repetirá:

```sql
create policy workers_select on workers for select
  using (app.has_role(company_id, array['admin','supervisor_sst','lectura']));
create policy workers_write on workers for all
  using (app.has_role(company_id, array['admin','supervisor_sst']))
  with check (app.has_role(company_id, array['admin','supervisor_sst']));
-- RR. HH. (contratos, ceses, vacaciones): solo admin
create policy contracts_write on contracts for all
  using (app.has_role(company_id, array['admin']))
  with check (app.has_role(company_id, array['admin']));
```

---

## 5. Panel de cumplimiento (0–100): criterios explicados

> Se llama **"Índice de orden"**, no "cumplimiento". Es una priorización del producto (los pesos son nuestros, no de la ley) y no certifica nada. Cada criterio muestra: qué mide, cómo se calculó, base legal referencial, puntos que ganarías al corregirlo y un botón para hacerlo.

| Bloque | Pts | Criterios (puntos) | Cómo se calcula |
|---|---|---|---|
| **A. Estructura y gobierno** | 20 | Comité o Supervisor vigente y declarado en T-REGISTRO (8) · Política SST (3) · RISST entregado (3, solo ≥ 20 trabajadores) · Mapa de riesgos (3) · Responsable SST designado (3) | Sí / No, o vigencia del mandato. |
| **B. Personas al día** | 25 | EMO vigente (8) · SCTR vigente donde aplica (6) · Contrato registrado y vigente (5) · Inducción registrada (6) | % de trabajadores en regla × puntos. |
| **C. Prevención de riesgos** | 25 | IPERC por puesto revisado en los últimos 12 meses o tras un accidente (10) · Plan y programa anual aprobados (6) · Avance del cronograma frente a lo programado a la fecha (6) · Medidas de control pendientes cerradas (3) | % de puestos con IPERC vigente; avance real / esperado. |
| **D. Formación** | 15 | Trabajadores con el cupo de capacitaciones acumulado a la fecha (mín. 4 al año) (15) | % de trabajadores que cumplen el cupo prorrateado. |
| **E. Registros y respuesta** | 15 | Inspecciones internas realizadas según programa (5) · EPP entregado con firma según IPERC (5) · Eventos investigados y acciones correctivas cerradas en plazo (5) | % cumplido. |

- Un criterio que **no aplica** (p. ej. RISST con menos de 20 trabajadores) se excluye y los puntos se reparten proporcionalmente, avisándolo en pantalla.
- Tramos de lectura: **0–49** "Hay bastante por ordenar" · **50–79** "Vas bien, faltan cosas clave" · **80–100** "Estás ordenado". Nunca "cumples" o "certificado".
- Se guarda un `compliance_snapshots` semanal para mostrar la evolución.
- El motor es una **función pura con pruebas unitarias** (mismo resultado en el panel, el PDF y el expediente).

---

## 6. Pantallas y flujos

### 6.1 Sitio público (comercial)
`/` landing narrativa · `/precios` · `/marca` (mini brand guide) · `/ingresar` · `/registro` · `/ayuda` · `/legal` (términos, privacidad, aviso de plantillas referenciales).

### 6.2 Onboarding guiado (3 pasos, primer valor < 5 min)
1. **Tu empresa** (RUC → razón social sugerida, rubro, trabajadores, régimen) → tarjeta inmediata: *"Tienes 34 trabajadores: te corresponde un Comité de SST de 4 a 12 miembros. Te llevo paso a paso."*
2. **Tu gente** (pegar desde Excel, subir CSV o añadir 3 a mano; omitir con datos de ejemplo) → primer semáforo de vencimientos.
3. **Tu primer panel** → índice de orden con 3 pendientes de mayor impacto y un botón para resolver el primero.

### 6.3 App (navegación flotante móvil abajo / lateral en escritorio)
| Ruta | Contenido |
|---|---|
| `/app` Inicio | Índice de orden (contador animado), bento de vencimientos, pendientes, próximos eventos, acceso rápido a "Firmar" y "Expediente". |
| `/app/personas` y `/app/personas/:id` | Lista con filtros y semáforo; legajo con pestañas: Datos · Documentos · Capacitaciones · EPP · Contrato y vacaciones. |
| `/app/vencimientos` | Tabla + calendario; filtros por tipo y días; botón WhatsApp. |
| `/app/riesgos` | Matrices IPERC por puesto/área; editor con matriz P×S visual; exportar PDF. |
| `/app/plan` | Plan anual y cronograma mensual; progreso. |
| `/app/capacitaciones` | Programar, tomar asistencia con firma (modo tablet), constancia PDF. |
| `/app/epp` | Catálogo, entrega con firma, reposiciones. |
| `/app/eventos` | Accidentes/incidentes, investigaciones, inspecciones, acciones correctivas. |
| `/app/rrhh` | Altas, ceses, vacaciones, calendario de CTS y gratificaciones (recordatorios). |
| `/app/comite` | Comité/Supervisor, miembros, mandato, actas. |
| `/app/expediente` | Generar y descargar el expediente; historial. |
| `/app/biblioteca` | Plantillas referenciales con aviso legal. |
| `/app/ajustes` | Empresa, sedes y puestos, usuarios y roles, plan, **bitácora de cambios**. |

### 6.4 Estados completos (obligatorios en cada vista)
- **Cargando:** skeletons con la forma real del contenido.
- **Vacío:** ilustración propia + una acción clara ("Añade a tu primer trabajador").
- **Error:** lenguaje humano + salida ("No pudimos guardar. Tu información sigue aquí. Reintentar").
- **Éxito:** confirmación breve con microanimación; sin modales innecesarios.
- Ayuda contextual: ícono "¿Qué es esto?" en cada término legal, con definición en dos líneas.

---

## 7. Dirección de diseño y movimiento

### 7.1 Estilo elegido: **minimalismo premium cálido + capas de vidrio sutil + bento asimétrico**
- **Por qué:** la marca es protectora y tranquilizante, así que superficies cálidas tipo "papel", mucho aire, tipografía grande y calma; el vidrio esmerilado se reserva para lo que flota (barra de navegación, sheets, tooltips) para dar profundidad sin cansar.
- **Descartados:** neubrutalismo (tono agresivo y juvenil, contrario a "tranquilizante"); neumorfismo (bajo contraste, falla accesibilidad).
- **Layout:** bento grid asimétrico en el Inicio; navegación flotante tipo píldora; jerarquía por escala tipográfica y espacio, no por cajas.
- **Sombras de varias capas** (3–4 sombras suaves apiladas) y **gradientes dinámicos sutiles** (malla que se desplaza muy lento según la hora del día / el índice de orden).

### 7.2 Movimiento (con propósito)
| Qué | Cómo | Duración / curva (se fijan como tokens) |
|---|---|---|
| Transición entre vistas | View Transitions + fundido/desplazamiento corto | 240 ms, `cubic-bezier(.2,.8,.2,1)` |
| Contadores (índice, trabajadores) | Cuenta animada al entrar en pantalla | 900 ms, ease-out |
| Microinteracciones (guardar, firmar, marcar) | Resorte pequeño y confirmación | 160–220 ms |
| Landing | Secciones fijadas (pinned) con *scroll-driven animations*, texto que se revela, mockup de celular que cambia de pantalla con el scroll, marquee de logos de rubros, cursor con halo | ligado al scroll |
| `prefers-reduced-motion` | Todo pasa a fundidos instantáneos; contadores sin animar | — |

### 7.3 Landing (referencias: Awwwards y Shopify Editions, sin sacrificar rendimiento)
Guion de scroll: **1** "La inspección llega un martes" (hero tipográfico, sin casco) → **2** El caos (carpetas, Excel, WhatsApp) que se ordena en un legajo → **3** Celular fijado: semáforo → firma → constancia → **4** Bento de módulos → **5** Calculadora honesta de multas por tamaño de empresa → **6** "Expediente en un clic" (ZIP que se arma ante tus ojos) → **7** Planes → **8** Preguntas y aviso legal → **9** Cierre. Sin 3D pesado: gradientes CSS, SVG y vídeo ligero; meta: LCP < 2,5 s en móvil de gama media.

### 7.4 Accesibilidad primero
Contraste AA (se valida en la Parte 2 de la marca), foco visible, teclado completo, etiquetas y mensajes de error asociados, objetivos táctiles ≥ 44 px, `prefers-reduced-motion`, modo claro/oscuro, `lang="es-PE"`, sin información solo por color (el semáforo siempre lleva texto e ícono).

---

## 8. Planes (ajustados el 09/12/2026; los precios siguen siendo hipótesis a validar con clientes reales)

**Cómo se fijaron (realidad de mercado, no de vitrina):**
- Competencia directa para mype: ChambaSegura cobra **S/ 59** (menos de 20 trabajadores) y **S/ 149** (20 o más), + IGV. Los sistemas "grandes" (Myper, Seleria, Laus) cotizan a medida. Para ganar sin competir solo por precio, mi diferencial es **SST + RR. HH. ligero + Expediente de inspección** en un solo lugar.
- El corte de **20 trabajadores** no es comercial sino legal: desde 20 hay Comité de SST (4–12 miembros, paritario); por debajo, Supervisor. Por eso **Inicio es "hasta 19"** (corrección de la versión anterior, que decía 20).
- Anclaje: un EMO cuesta desde S/ 60 + IGV → el plan de entrada cuesta lo que **un** examen médico al mes.

| | **Inicio** | **Crece** | **Empresa** |
|---|---|---|---|
| Trabajadores activos | hasta 19 | 20 a 49 | 50 a 100 |
| Precio mensual (+ IGV) | **S/ 59** | **S/ 149** | **S/ 299** |
| Precio anual (+ IGV, 2 meses gratis) | S/ 590 | S/ 1,490 | S/ 2,990 |
| Más de 100 trabajadores | — | — | S/ 299 + **S/ 2.50** por trabajador adicional al mes *(hipótesis)* |
| Supervisor SST / Comité | Supervisor | Comité y actas | Comité y actas |
| Usuarios | 3 | 8 | Ilimitados |
| Sedes | 1 | 2 | 5 |
| Almacenamiento | 2 GB | 10 GB | 40 GB |
| Expediente de inspección | ✅ | ✅ | ✅ + historial |
| Mini RR. HH. (vacaciones, CTS, gratificaciones) | ✅ | ✅ | ✅ |
| Soporte | Correo | Correo + WhatsApp | Prioritario + 1 sesión de arranque |

- **14 días de prueba, sin tarjeta.** Los precios se muestran con IGV aparte y en formato `S/ 59.00`.
- Si una empresa cruza el límite de su plan, la app **avisa y sugiere el cambio**; no bloquea el acceso a sus registros (son obligaciones legales y no deben quedar "secuestrados").
- El MVP **muestra** planes, controla el límite de trabajadores y la prueba; el **cobro** (Culqi, Izipay o Mercado Pago) queda para V2, con las tablas ya listas.

---

## 9. Entrega por hitos

| Hito | Contenido | Resultado |
|---|---|---|
| **0** | ✅ Sistema de marca **Buen Pie**: logos SVG, paleta con contraste AA, tipografía, voz, lenguaje visual, aplicaciones, guía `brand/marca.html` (se porta como ruta `/marca` en el Hito 1) | Tokens listos |
| **1** | ✅ Proyecto Vite, tokens, componentes base, estados, PWA, Netlify (`app/`) | Shell navegable |
| **2** | ✅ Esquema SQL (`supabase/migrations/`) + RLS + bitácora inmutable + retención + firmas inmutables + seed + 182 pruebas de RLS contra Postgres 16 real (`supabase/tests/run-local.sh`). Auth y roles (admin / supervisor SST / solo lectura), invitaciones y `create_company`. **Falta** (cuando exista el proyecto): aplicar migraciones y conectar el frontend | Base segura |
| **3** | ✅ Onboarding, personas/legajo, vencimientos + WhatsApp (datos en el navegador hasta conectar Supabase; capa de datos lista para cambiarse) | Primer valor |
| **4** | ✅ IPERC con mapa de calor (PDF por impresión), plan anual + cronograma, capacitaciones con firma en pantalla y constancia, EPP con firma y reposición, accidentes/incidentes/inspecciones con cierre de acciones. PDF real (librería) queda para V2 | Núcleo SST |
| **5** | ✅ Comité y actas (quórum, firma por asistente, acta imprimible), mini RR. HH. (calendario CTS/gratificaciones por régimen, sin cálculo de montos), **Índice de orden** 0–100 con 9 componentes, mapa de obligaciones y Expediente de inspección (impresión + ZIP con HTML, CSV y firmas). Rediseño visual completo: portada, panel con gráficos, ilustraciones propias (`/galeria`) | Producto completo |
| **6** | ✅ Sitio público elaborado (portada con buscador «¿Qué te toca?», recorrido por módulos, vista previa del panel, preguntas frecuentes, pie), página `/precios` con **calculadora de multas** basada en la tabla oficial, planes con ciclo mensual/anual y comparativa; **biblioteca de 11 plantillas** que se llenan con los datos de la empresa (imprimir/copiar), **Actividad** (bitácora con búsqueda y CSV), **Mi empresa** (plan que corresponde, prueba de 14 días, copia de seguridad/restauración, borrado de datos), paleta de comandos (Ctrl/⌘ K), carga por rutas (bundle inicial 595 → 351 kB), QA de accesibilidad (axe: 0 violaciones en 48 combinaciones ruta × tema × tamaño) y de desbordes | Listo para desplegar |

**Datos ficticios (solo bajo petición):** la plataforma **arranca vacía**; el ejemplo es opcional («Explorar con datos de ejemplo») y se identifica con un aviso permanente, con salida a «Empezar con mi empresa». Las fechas del ejemplo se generan relativas a hoy. Diseño original de dos empresas (una con 34 trabajadores y Comité; otra con 12 y Supervisor) para demostrar el aislamiento por RLS; las fechas se generan **relativas a hoy** para que el semáforo siempre muestre verdes, ámbar y rojos. RUC y DNI inventados (el RUC pasa el validador).

**Avisos visibles (en app, PDFs y landing):** "Las plantillas son referenciales y deben ser revisadas por un abogado o especialista SST." La plataforma ordena y avisa; **no certifica** cumplimiento.

### Lista preliminar para la V2
Cobro en línea (Culqi/Izipay) · registros simplificados para MYPE (R.M. 085-2013-TR) · PDF real de plantillas y expediente en servidor · firma electrónica avanzada · WhatsApp Business API (envío automático) · lectura de documentos con OCR (EMO, SCTR) · notificaciones al MTPE y casilla SUNAFIL · contratistas y terceros · reporte de peligro por QR · modo offline con cola de firmas · cálculo de planilla/PLAME · expediente generado en servidor · multi-rubro avanzado e ISO 45001 · app móvil nativa.

---

## 10. Registro de decisiones

| # | Tema | Estado |
|---|---|---|
| 1 | **Nombre** | ✅ **Buen Pie** (elegido 09/12/2026; «Sin Sustos» se descartó por parecerse a «Sinsusto»). `buenpie.com` ocupado; `.app` `.net` `.org` `.io` `.co` libres. Pendiente tuyo: INDECOPI (clases 9, 35, 42, 45) y NIC.pe (`.pe`, `.com.pe`); registrar también el logo. |
| 2 | **Calculadora honesta de multas** (en vez de "hasta 52.53 UIT"), basada en la realidad del día a día | ✅ Aprobada 09/12/2026 |
| 3 | **Planes y precios** | ✅ Ajustados (§8). Quedan como hipótesis a validar. |
| 4 | **Formato de moneda** | ✅ Estándar peruano `S/ 5,500.00` |
| 5 | **Supabase** | ✅ Aún no existe un proyecto. Se crea **cuando el desarrollo lo requiera** (Hito 2): te pediré solo la URL y la clave *publishable/anon*. Nunca la `service_role` ni otros secretos. No creo recursos de pago sin tu OK. |
| 6 | **Alcance del MVP** | ✅ Confirmado: 11 módulos + mapa de obligaciones, comité/actas y biblioteca de plantillas. |
| 7 | **Seguridad de datos (Hito 2)** | ✅ Decisiones de diseño: (a) **datos de salud** (EMO, accidentes, investigaciones) visibles solo para admin y supervisor SST; el rol *solo lectura* no los ve; (b) **RR. HH.** (contratos, vacaciones, eventos) solo admin; (c) en el EMO se guarda **solo la aptitud**, nunca diagnósticos; (d) **sin borrado físico**: borrado lógico con retención mínima referencial (accidentes e incidentes peligrosos 10 años, resto 5; el EMO se bloquea 20 años por **criterio conservador de la plataforma**, no por mandato legal: el plazo legal es 20 años para enfermedades ocupacionales y 5 para el resto; se puede anular un error dentro de las 24 h); (e) firmas inmutables y bitácora insert-only; (f) el límite del plan **nunca bloquea** registros legales; (g) las claves foráneas compuestas impiden que un registro apunte a otra empresa incluso con acceso total. Los plazos de retención son **referenciales: confirmar con abogado/especialista**. |
| 8 | **Identidad visual (revisión)** | ✅ 10/12/2026: se descartó la serifa Fraunces y el logo «b con punto». Tipografía única **Plus Jakarta Sans** (títulos ExtraBold). Logo: **casco de seguridad con huella** en la cresta; versión compacta sin huella para < 56 px. Los demás conceptos (escudo, bota, chaleco) quedaron descartados. |
| 9 | **Sin empresa ficticia por defecto** | ✅ 10/12/2026: la plataforma empieza vacía (Portada → «Crear mi empresa»). Los datos de ejemplo son una opción explícita y claramente rotulada. |
| 10 | **Revisión exhaustiva de contenido legal** | ✅ 10/12/2026: ver `docs/REVISION-CONTENIDO.md`. Se corrigieron el régimen MYPE (se define por ventas anuales, no por número de trabajadores), el aviso de 24 h al MTPE (solo accidente mortal e incidente peligroso) y la retención del EMO. |
| 11 | **Calculadora de multas** | ✅ 11/12/2026: usa la tabla oficial del art. 48.1 del D.S. 019-2006-TR (según D.S. 008-2020-TR) con UIT 2026 = S/ 5,500. Es una referencia: la autoridad califica y gradúa. Sin la constancia REMYPE aplica la tabla general. |
| 12 | **Copia de seguridad en el navegador** | ✅ 11/12/2026: mientras no exista Supabase, «Mi empresa» permite exportar/restaurar un `.json` (validado antes de reemplazar) y borrar todo con confirmación escribiendo el nombre. |
| 13 | **Sitio público menos «de IA»** | ✅ 11/12/2026: tras investigar qué delata a una web generada por IA (degradados en el titular, píldora sobre el título, tarjetas iguales con ilustración, vidrio y brillos, mayúsculas espaciadas, todo con el mismo radio y sombra, entrada «fade-up» en cada sección, paleta crema + terracota), se quitó de portada y precios. Ahora: paleta neutra y fondos planos, titular específico alineado a la izquierda, **fotografías reales** (Unsplash, con créditos en el pie; son imágenes de referencia, no de clientes), listas con filetes en vez de tarjetas y el **logo sin fondo ni marco** (casco con contorno; los íconos de instalación PWA conservan fondo porque el celular lo exige). La app interna conserva su estilo. |

### Decisión #14 — Paleta sin azules/turquesas y «producto a la vista» (dic. 2026)
- Se retiran turquesas y azules: marca = grafito cálido + amarillo casco; el foco usa tinta (oscuro) o amarillo (sobre paneles).
- Fondo vivo: malla de degradados cálidos (amarillo, naranja, durazno) con manchas desenfocadas y trama de puntos; en modo oscuro, brillos tenues. Respeta `prefers-reduced-motion`.
- Benchmark (Vanta, Rippling, Drata, SafetyCulture/Intelex y plataformas peruanas de SST como VitaLabor, Laus y Myper): muestran la interfaz real junto a cada promesa, baldosas de íconos, cintas de normas, comparación «antes / con el producto» y avisos por WhatsApp. Se aplicó con maquetas HTML (no capturas) en `components/sitio/Visuales.tsx`.
- Las fotos cargan sin diferir (`loading="eager"`) para evitar recuadros en blanco.
