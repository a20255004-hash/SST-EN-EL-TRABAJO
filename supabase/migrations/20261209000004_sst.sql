-- 0004 · SST: comité/supervisor, documentos, obligaciones, IPERC, plan anual, capacitaciones, EPP,
-- accidentes/incidentes, inspecciones, simulacros y acciones correctivas.

-- ───── Comité / Supervisor de SST ─────
create table public.sst_bodies (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  kind text not null check (kind in ('comite','supervisor')),
  constituted_on date,
  period_start date,
  period_end date,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  check (period_end is null or period_start is null or period_end >= period_start)
);

create table public.sst_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  body_id uuid not null,
  worker_id uuid,
  full_name text not null check (char_length(btrim(full_name)) > 0),
  role text not null check (role in ('presidente','secretario','miembro_titular','miembro_suplente','supervisor')),
  representing text not null check (representing in ('empleador','trabajadores')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (body_id, company_id) references public.sst_bodies (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id)
);

create table public.sst_meetings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  body_id uuid not null,
  held_on date not null,
  kind text not null default 'ordinaria' check (kind in ('ordinaria','extraordinaria')),
  agenda text,
  agreements text,
  minutes_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (body_id, company_id) references public.sst_bodies (id, company_id)
);

-- ───── Documentos de gestión ─────
create table public.company_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  kind text not null check (kind in ('politica_sst','rit','mof','plan_emergencia','mapa_riesgos','procedimiento','otro')),
  title text not null,
  version text,
  approved_on date,
  valid_until date,
  storage_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

-- Catálogo (referencia): mapa de obligaciones. REFERENCIAL; base legal a confirmar con especialista.
create table public.obligations_catalog (
  code text primary key,
  title text not null,
  description text,
  category text not null check (category in ('gestion','documentos','capacitacion','salud','riesgos','emergencias','registros')),
  min_workers int not null default 1,       -- aplica desde este nº de trabajadores
  frequency text,
  legal_basis text,
  weight int not null default 1 check (weight between 1 and 5)
);

create table public.company_obligations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  obligation_code text not null references public.obligations_catalog(code),
  status text not null default 'pendiente' check (status in ('pendiente','en_curso','cumplido','no_aplica')),
  due_on date,
  evidence_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);
create unique index company_obligations_uq on public.company_obligations (company_id, obligation_code) where deleted_at is null;

-- ───── IPERC ─────
create table public.iperc_matrices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_id uuid,
  area text not null,
  process text,
  version int not null default 1,
  status text not null default 'borrador' check (status in ('borrador','vigente','archivado')),
  elaborated_on date not null default current_date,
  review_due_on date,
  approved_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (site_id, company_id) references public.sites (id, company_id)
);

create table public.iperc_rows (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  matrix_id uuid not null,
  activity text not null,
  hazard text not null,
  risk text not null,
  consequence text,
  probability int not null check (probability between 1 and 5),
  severity int not null check (severity between 1 and 5),
  risk_score int generated always as (probability * severity) stored,
  control_measures text,
  residual_probability int check (residual_probability between 1 and 5),
  residual_severity int check (residual_severity between 1 and 5),
  responsible text,
  due_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (matrix_id, company_id) references public.iperc_matrices (id, company_id)
);
create index iperc_rows_matrix_idx on public.iperc_rows (company_id, matrix_id) where deleted_at is null;

-- ───── Plan anual de SST + cronograma ─────
create table public.annual_plans (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  year int not null check (year between 2020 and 2100),
  status text not null default 'borrador' check (status in ('borrador','aprobado')),
  approved_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);
create unique index annual_plans_uq on public.annual_plans (company_id, year) where deleted_at is null;

create table public.plan_activities (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  plan_id uuid not null,
  title text not null,
  category text not null default 'otro' check (category in ('capacitacion','simulacro','inspeccion','salud','epp','documentos','comite','otro')),
  month int not null check (month between 1 and 12),
  responsible text,
  status text not null default 'pendiente' check (status in ('pendiente','en_curso','hecha','reprogramada')),
  done_on date,
  evidence_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (plan_id, company_id) references public.annual_plans (id, company_id)
);
create index plan_activities_plan_idx on public.plan_activities (company_id, plan_id) where deleted_at is null;

-- ───── Capacitaciones (mínimo 4 al año) con firma en pantalla ─────
create table public.trainings (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  plan_activity_id uuid,
  topic text not null,
  kind text not null default 'capacitacion' check (kind in ('induccion','capacitacion','charla','simulacro_teorico','otro')),
  held_on date not null,
  duration_minutes int check (duration_minutes is null or duration_minutes > 0),
  trainer text,
  location text,
  status text not null default 'programada' check (status in ('programada','realizada','cancelada')),
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (plan_activity_id, company_id) references public.plan_activities (id, company_id)
);
create index trainings_company_date_idx on public.trainings (company_id, held_on desc) where deleted_at is null;

create table public.training_attendees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  training_id uuid not null,
  worker_id uuid not null,
  attended boolean not null default false,
  signed_at timestamptz,
  signature_path text,          -- imagen de la firma en Storage (carpeta firmas/)
  signature_hash text,          -- SHA-256 de la firma + datos para detectar alteraciones
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (training_id, company_id) references public.trainings (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  check (signed_at is null or (signature_hash is not null and signature_path is not null))
);
create unique index training_attendees_uq on public.training_attendees (training_id, worker_id) where deleted_at is null;

-- ───── EPP ─────
create table public.epp_catalog (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null,
  standard text,
  useful_life_months int check (useful_life_months is null or useful_life_months > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

create table public.epp_deliveries (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  worker_id uuid not null,
  delivered_on date not null default current_date,
  delivered_by text,
  signed_at timestamptz,
  signature_path text,
  signature_hash text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  check (signed_at is null or (signature_hash is not null and signature_path is not null))
);
create index epp_deliveries_worker_idx on public.epp_deliveries (company_id, worker_id, delivered_on desc) where deleted_at is null;

create table public.epp_delivery_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  delivery_id uuid not null,
  epp_id uuid not null,
  quantity int not null default 1 check (quantity > 0),
  size text,
  replace_on date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (delivery_id, company_id) references public.epp_deliveries (id, company_id),
  foreign key (epp_id, company_id) references public.epp_catalog (id, company_id)
);

-- ───── Accidentes e incidentes (datos de salud: solo admin y supervisor SST) ─────
create table public.incidents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  kind text not null check (kind in ('accidente_trabajo','incidente','incidente_peligroso','enfermedad_ocupacional')),
  occurred_at timestamptz not null,
  worker_id uuid,
  site_id uuid,
  description text not null,
  severity text not null default 'leve' check (severity in ('leve','incapacitante','mortal','sin_lesion')),
  lost_days int not null default 0 check (lost_days >= 0),
  reported_to_mtpe_at timestamptz,      -- registro de la notificación al MTPE cuando corresponda
  status text not null default 'abierto' check (status in ('abierto','en_investigacion','cerrado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  foreign key (site_id, company_id) references public.sites (id, company_id)
);
create index incidents_company_date_idx on public.incidents (company_id, occurred_at desc) where deleted_at is null;

create table public.investigations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  incident_id uuid not null,
  conducted_on date not null default current_date,
  conducted_by text,
  root_causes text,
  conclusions text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (incident_id, company_id) references public.incidents (id, company_id)
);

create table public.corrective_actions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  source_kind text not null default 'otro' check (source_kind in ('incidente','inspeccion','iperc','simulacro','otro')),
  source_id uuid,                              -- referencia polimórfica (sin FK); la app valida el origen
  description text not null,
  responsible text,
  due_on date,
  status text not null default 'pendiente' check (status in ('pendiente','en_curso','cerrada')),
  closed_on date,
  evidence_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);
create index corrective_actions_due_idx on public.corrective_actions (company_id, due_on) where deleted_at is null and status <> 'cerrada';

-- ───── Inspecciones y simulacros ─────
create table public.inspections (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_id uuid,
  kind text not null default 'interna' check (kind in ('interna','externa')),
  done_on date not null default current_date,
  inspector text,
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (site_id, company_id) references public.sites (id, company_id)
);

create table public.inspection_items (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  inspection_id uuid not null,
  item text not null,
  ok boolean not null default true,
  observation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (inspection_id, company_id) references public.inspections (id, company_id)
);

create table public.drills (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  kind text not null check (kind in ('sismo','incendio','evacuacion','otro')),
  held_on date not null,
  participants_count int check (participants_count is null or participants_count >= 0),
  duration_minutes int check (duration_minutes is null or duration_minutes > 0),
  observations text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

-- ───── Panel de cumplimiento y expediente ─────
create table public.compliance_snapshots (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  computed_on date not null default current_date,
  score int not null check (score between 0 and 100),
  breakdown jsonb not null default '[]',        -- criterios explicados: [{codigo, nombre, puntos, maximo, motivo}]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);
create unique index compliance_snapshots_uq on public.compliance_snapshots (company_id, computed_on) where deleted_at is null;

create table public.inspection_dossiers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  generated_at timestamptz not null default now(),
  generated_by uuid references auth.users(id) on delete set null,
  storage_path text,
  includes jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

-- Uso por empresa (informativo): el límite del plan sugiere ampliar, NUNCA bloquea el acceso a registros legales.
create view public.company_usage with (security_invoker = true) as
select c.id as company_id,
       c.name,
       s.plan, s.status, s.worker_limit, s.trial_ends_at,
       (select count(*) from public.workers w
         where w.company_id = c.id and w.deleted_at is null and w.status = 'activo') as active_workers
from public.companies c
left join public.subscriptions s on s.company_id = c.id
where c.deleted_at is null;
