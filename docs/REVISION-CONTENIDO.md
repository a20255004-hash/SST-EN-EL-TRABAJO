# Revisión de contenido legal y laboral

**Fecha:** 10/12/2026 · **Alcance:** todo texto de la app que afirme algo legal o laboral (catálogos, avisos, ayudas, plantillas, documentación).
**Método:** cada afirmación se contrastó con la norma o con fuentes oficiales (MTPE, SUNAFIL, El Peruano, gob.pe) y se clasificó.
**Aviso:** esta revisión la hizo un asistente, no un abogado. Todo lo de abajo debe validarlo un abogado laboral o un especialista SST antes de salir a producción. Buen Pie ordena y avisa; **no certifica cumplimiento**.

## 1. Errores que había y ya se corrigieron

| # | Qué decía antes | Qué dice la norma | Dónde se corrigió |
|---|---|---|---|
| 1 | Micro empresa «hasta 10 trabajadores»; pequeña «hasta 100». Se sugería el régimen según la cantidad de personas. | La categoría MYPE se define **solo por ventas anuales** (micro hasta 150 UIT; pequeña hasta 1,700 UIT) y exige estar inscrito en el REMYPE. Sin REMYPE corresponde el régimen general. UIT 2026 = S/ 5,500. | `data/catalogo.ts` (`REGIMENES`, `UIT`, `TOPE_MICRO`, `TOPE_PEQUENA`); se quitó `sugerirRegimen` de `Bienvenida.tsx`; el régimen por defecto es *general* y la ayuda explica el criterio por ventas. |
| 2 | Aviso de «notificar al MTPE en 24 horas» para **todo** accidente o incidente. | Solo el **accidente mortal** y el **incidente peligroso** se notifican al MTPE dentro de 24 h (vía SAT). Los accidentes no mortales los reporta el centro médico asistencial. | `data/modelo.ts` (`TipoEvento` ahora separa accidente, accidente mortal, incidente, incidente peligroso, inspección) y `pages/sst/Eventos.tsx` (aviso distinto por tipo). |
| 3 | «EMO se conserva 20 años» como si fuera plazo legal. | 20 años aplica a los registros de **enfermedades ocupacionales**; accidentes e incidentes peligrosos, 10 años; el resto de registros (incluido el examen médico), 5 años. | `docs/PLAN-MVP.md` y `supabase/README.md`. La base de datos conserva 20 años para el EMO como **criterio conservador de la plataforma**, rotulado así. No se migró el SQL para no invalidar las 182 pruebas de RLS; si el abogado lo pide, se acorta con una migración. |

## 2. Afirmaciones verificadas (se mantienen)

| Afirmación en la app | Base |
|---|---|
| Mínimo **4 capacitaciones al año**, dentro del horario de trabajo y sin costo para el trabajador; inducción previa a la labor, presencial. | Ley 29783 art. 35 b); art. 27-A del DS 005-2012-TR (modificado por DS 001-2021-TR). |
| **Comité de SST** desde 20 trabajadores; paritario; de 4 a 12 miembros titulares; mandato de 1 a 2 años; se reúne una vez al mes; quórum = mitad más uno. | Ley 29783 y su reglamento. |
| Con menos de 20 trabajadores: **Supervisor de SST** elegido por los trabajadores. | Ley 29783 art. 30. |
| **RISST** obligatorio desde 20 trabajadores (no aplica por debajo; la app lo marca «No aplica»). | Ley 29783 art. 34. |
| Registros obligatorios del art. 33 y documentos del art. 32 (mapa de obligaciones). | DS 005-2012-TR. |
| **EPP gratuito** y registro de entrega de equipos. | Ley 29783 art. 60; DS 005-2012-TR. |
| **Examen médico** a cargo del empleador; periodicidad mínima de 2 años como referencia. | R.M. 312-2011/MINSA y normas vigentes (la periodicidad exacta depende del protocolo del puesto; la app la deja editable por puesto). |
| **CTS:** depósitos al 15 de mayo y 15 de noviembre. **Gratificaciones:** 15 de julio y 15 de diciembre. | D.S. 001-97-TR; Ley 27735. |
| Gratificación: una remuneración (régimen general), media (pequeña empresa), no corresponde (micro). Micro tampoco tiene CTS. Bonificación extraordinaria 9 % (6.75 % si el trabajador está en EPS). | Ley 27735; Ley 29351 y Ley 30334 (bonificación extraordinaria); D.Leg. 1086 (MYPE). |
| Vacaciones: 30 días (general), 15 días (micro y pequeña). | D.Leg. 713; D.Leg. 1086. |
| Liquidación de beneficios sociales dentro de las **48 horas** del cese. | D.Leg. 650 y D.Leg. 728. |

## 3. Decisiones de redacción para no sobreprometer

- Ninguna pantalla dice «cumples» ni «certificado». El **Índice de orden** es una guía interna y lo dice cada vez que se muestra.
- Las plantillas y los PDFs llevan el aviso «referenciales; que los revise un abogado o especialista SST».
- Si una fecha de CTS o gratificación cae en sábado, domingo o feriado, la app **no la mueve**: avisa y pide confirmar con el contador. Mover el plazo por cuenta propia podría ser incorrecto.
- Los avisos de vencimiento (30, 15, 7, 0 días) son un criterio de la plataforma, no un plazo legal.

## 4. Lo que NO se pudo verificar al 100 % (revisar con abogado/especialista)

1. **Periodicidad del EMO** por tipo de puesto y riesgo: la app la deja editable, pero el valor por defecto (12 meses) es una convención, no una cifra normativa.
2. **UIT y topes MYPE** cambian si el MEF actualiza la UIT; se mantienen como constantes en `data/catalogo.ts` y hay que revisarlas cada enero.
3. **Montos de multas:** la calculadora de `/precios` usa la tabla del art. 48.1 del D.S. 019-2006-TR según el D.S. 008-2020-TR (El Peruano, 10/02/2020), contrastada con el texto oficial y fuentes que lo reproducen (micro, pequeña y no MYPE × leve/grave/muy grave × tramos de trabajadores). Incluye la reducción del 50 % de las tablas MYPE, que exige constancia REMYPE (si no, la tabla general), y un tope de 1 % de los ingresos netos del año anterior por procedimiento. Los casos especiales (art. 48.1-B/C, p. ej. accidente mortal) tienen reglas propias y **no** se calculan. **No se confirmó** si la Ley 32353 modificó estas tablas: validar con abogado antes de producción. Se revisa cada vez que cambie la UIT (`data/catalogo.ts`).
4. **Procedimiento electoral del comité**: la app registra miembros y actas, pero no sustituye el proceso de elección que exige la norma; la propia pantalla lo dice.
5. **Retención de documentos** en general: los plazos de 5/10/20 años son referenciales y su forma exacta de contarse debe confirmarla el abogado.
6. **Datos de salud (Ley 29733):** solo se guarda la aptitud (apto / apto con restricciones / no apto); falta el análisis jurídico formal del tratamiento (consentimiento, base legal, banco de datos personales) antes de producción.
7. **Firmas en pantalla:** valen como evidencia interna de recepción o asistencia; no son firma electrónica avanzada (queda para V2).

## 4 bis. Plantillas y planes (11/12/2026)

- Las 11 plantillas (`data/plantillas.ts`) siguen la información mínima de la R.M. 050-2013-TR (registros) y la R.M. 245-2021-TR (elección de representantes). Son **referenciales**; cada una muestra su base legal, cuándo se usa y a quién corresponde (Comité desde 20 trabajadores; Supervisor por debajo).
- Lo que queda vacío se imprime como línea para completar a mano: nunca se inventa un dato.
- **Pendiente:** la R.M. 085-2013-TR permite a las MYPE llevar registros simplificados (micro: accidentes, EMO, inspecciones internas; pequeña: accidentes, EMO, seguimiento, evaluación, estadísticas) en lugar de los 8 registros del art. 33. La app muestra los 8 completos; el buscador «¿Qué te toca?» lo menciona pero no lo implementa. Confirmar con especialista.
- **Planes y precios** (`data/planes.ts`) son hipótesis comerciales sin cobro en línea; el límite de plan nunca bloquea registros legales.
- **Copia de seguridad:** el `.json` contiene datos personales (DNI, celulares, aptitud médica); la pantalla lo advierte. Falta el análisis formal de la Ley 29733 antes de producción.

## 5. Pendiente para producción

- Validación jurídica de textos y plantillas (punto 4).
- Revisión anual del catálogo (UIT, topes MYPE, fechas de gratificación/CTS si cambia la norma).
- Política de privacidad y términos de uso redactados por abogado.
