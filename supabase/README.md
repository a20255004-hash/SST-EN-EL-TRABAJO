# Base de datos de Buen Pie (Supabase / Postgres)

Esquema multiempresa con **seguridad por fila (RLS)**, bitácora de auditoría, borrado lógico con retención y firmas inmutables.
Todo está probado contra un **Postgres 16 real** (182 comprobaciones) sin necesitar todavía un proyecto de Supabase.

```
supabase/
├─ migrations/                       ← lo que se aplica en Supabase (en orden)
│   ├─ …0001_base.sql                esquema privado `app`, funciones de rol, validación de RUC/DNI
│   ├─ …0002_core.sql                empresas, perfiles, membresías, invitaciones, suscripción, notificaciones, auditoría
│   ├─ …0003_personas.sql            sedes, puestos, trabajadores, legajo, contratos/vacaciones/eventos
│   ├─ …0004_sst.sql                 comité, IPERC, plan anual, capacitaciones, EPP, accidentes, inspecciones, simulacros…
│   ├─ …0005_security.sql            triggers (auditoría, retención, firmas), RLS, permisos, RPC, Storage
│   └─ …0006_reference_data.sql      catálogos referenciales (tipos de documento, reglas laborales, obligaciones)
├─ seed.sql                          datos 100 % ficticios (2 empresas) — SOLO desarrollo
└─ tests/
    ├─ run-local.sh                  levanta un Postgres temporal y corre todo
    ├─ 00_supabase_shim.sql          imita roles/auth/storage de Supabase (solo local)
    └─ 1x–5x *.sql                   pruebas de RLS, roles, auditoría, retención, firmas, storage
```

## Probar todo en local (sin Supabase)

Requiere Postgres 16 instalado (binarios en `/usr/lib/postgresql/16/bin`; se puede cambiar con `PGBIN`).

```bash
bash supabase/tests/run-local.sh
```

Crea un clúster temporal, aplica el shim → migraciones → seed → pruebas, y lo destruye al terminar. Cada archivo `*.test.sql` corre en una
transacción que **siempre se revierte**, así que parten del seed limpio. Con `KEEP=1` el clúster queda en marcha para inspeccionarlo con `psql`.

## Aplicarlo en Supabase (cuando exista el proyecto)

Cualquiera de las dos vías sirve; **no hace falta la clave `service_role`**.

1. **Panel web:** *SQL Editor* → pegar y ejecutar cada archivo de `migrations/` **en orden** (0001 → 0006).
2. **CLI de Supabase:** `supabase link --project-ref <ref>` y luego `supabase db push`.

Después, en *Authentication → URL Configuration* define la URL del sitio (Netlify) y activa el correo/contraseña. El frontend solo necesita
la **URL del proyecto** y la clave **publishable/anon** (nunca la `service_role`).

> ⚠️ **`seed.sql` es solo para desarrollo.** Crea usuarios con contraseña de demostración (`Demo1234!`) y se niega a correr si ya hay empresas.
> No lo ejecutes en producción.

## Usuarios de demostración (solo con el seed)

| Usuario | Taller Metálico Andes (34 trabajadores) | Panadería Dulce Hogar (12) |
|---|---|---|
| `ana.admin@example.test` | Administrador | — |
| `bruno.sst@example.test` | Supervisor SST | Solo lectura |
| `carla.lectura@example.test` | Solo lectura | — |
| `diego.admin@example.test` | — | Administrador |
| `elena.sst@example.test` | — | Supervisor SST |

## Modelo de seguridad (resumen)

| Capa | Qué hace |
|---|---|
| **RLS en todas las tablas** | Un usuario solo ve filas de empresas donde tiene una membresía activa. `anon` no tiene ningún permiso. |
| **Roles** | `admin` todo · `supervisor_sst` SST y legajo, sin RR. HH. · `lectura` solo consulta. |
| **Datos de salud** | EMO, accidentes e investigaciones: solo admin y supervisor SST. En el EMO solo se registra la **aptitud**, nunca diagnósticos. |
| **RR. HH.** | Contratos, vacaciones y eventos: solo admin. Sin cálculo de planilla. |
| **Sin borrado físico** | `authenticated` no tiene `DELETE`. Se usa `deleted_at`. Retención mínima referencial: accidentes e incidentes peligrosos 10 años, resto 5. Para el EMO la base usa 20 años como **criterio conservador de la plataforma** (no es un plazo legal: la ley fija 20 años para enfermedades ocupacionales y 5 para el resto de registros); se puede acortar con una migración si el abogado lo indica; un error recién cargado (< 24 h) puede anularse. |
| **Bitácora** | `audit_log` se llena por trigger (usuario, tabla, campos cambiados, valor anterior/nuevo). Nadie puede modificarla ni borrarla, ni siquiera con acceso total. Solo la ve el admin. |
| **Firmas** | Capacitaciones y entregas de EPP firmadas no se pueden alterar ni anular; se guarda hash de la firma. |
| **Último admin** | Cada empresa conserva siempre al menos un administrador activo; nadie puede cambiar su propio rol. |
| **Membresías** | Solo se crean con `create_company` o `accept_invitation`. Las invitaciones guardan **solo el hash** del token (el token se muestra una vez). |
| **Integridad entre empresas** | Claves foráneas compuestas `(id, company_id)`: un registro no puede apuntar a datos de otra empresa. |
| **Storage** | Bucket privado `documents`, ruta `{company_id}/{worker_id}/{carpeta}/{archivo}`. Carpeta `salud` solo admin/supervisor, `rrhh` solo admin, `firmas` no se sobrescribe. |
| **Plan** | El límite de trabajadores del plan es **informativo** (`company_usage`); nunca bloquea registros legales. |

### Notas para el frontend
- Las filas con `deleted_at` **no se ocultan por RLS** (para permitir restaurar y evitar errores al devolver filas actualizadas): la app debe filtrar `deleted_at is null`.
- Funciones expuestas como RPC: `create_company`, `invite_member`, `accept_invitation`. El esquema `app` no se expone por la API.
- Los catálogos (`document_types`, `labor_rules`, `obligations_catalog`) y los plazos de retención son **referenciales**: deben ser revisados por un abogado o especialista en SST.
