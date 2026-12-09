-- 0003 · Personas: sedes, puestos, trabajadores, legajo digital, y tablas de RR. HH. ligero.
-- Cada tabla hija lleva company_id y una FK compuesta (id, company_id) hacia su padre:
-- así un registro NUNCA puede apuntar a un trabajador/sede de otra empresa (defensa en profundidad además de RLS).

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  address text, district text,
  is_main boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

create table public.positions (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  name text not null check (char_length(btrim(name)) > 0),
  risk_level text not null default 'medio' check (risk_level in ('bajo','medio','alto')),
  emo_months int not null default 12 check (emo_months between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id)
);

create table public.workers (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  site_id uuid,
  position_id uuid,
  doc_type text not null default 'dni' check (doc_type in ('dni','ce','pasaporte','ptp')),
  doc_number text not null check (char_length(btrim(doc_number)) between 6 and 20),
  first_name text not null check (char_length(btrim(first_name)) > 0),
  last_name text not null check (char_length(btrim(last_name)) > 0),
  second_last_name text,
  birth_date date check (birth_date is null or birth_date < current_date),
  sex text check (sex in ('F','M','X')),
  phone text,
  email text,
  address text,
  hire_date date,
  end_date date,
  status text not null default 'activo' check (status in ('activo','suspendido','cesado')),
  emergency_contact_name text,
  emergency_contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (site_id, company_id) references public.sites (id, company_id),
  foreign key (position_id, company_id) references public.positions (id, company_id),
  check (doc_type <> 'dni' or app.valid_dni(doc_number)),
  check (end_date is null or hire_date is null or end_date >= hire_date)
);
create unique index workers_doc_uq on public.workers (company_id, doc_type, doc_number) where deleted_at is null;
create index workers_company_status_idx on public.workers (company_id, status) where deleted_at is null;

-- Catálogo (referencia, solo lectura): tipos de documento del legajo.
create table public.document_types (
  code text primary key,
  label text not null,
  category text not null check (category in ('identidad','contrato','sst','salud','capacitacion','otros')),
  requires_expiry boolean not null default false,
  health_data boolean not null default false,         -- solo admin / supervisor SST pueden verlo
  hr_only boolean not null default false,             -- solo admin
  retention_years int not null default 5 check (retention_years > 0),
  note text
);

create table public.worker_documents (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  worker_id uuid not null,
  type_code text not null references public.document_types(code),
  title text,
  issued_on date,
  expires_on date,
  aptitude text check (aptitude in ('apto','apto_con_restricciones','no_apto')),  -- solo EMO; NUNCA diagnósticos
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint check (size_bytes is null or size_bytes >= 0),
  notes text,                                          -- no registrar diagnósticos ni datos clínicos
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  check (expires_on is null or issued_on is null or expires_on >= issued_on)
);
create index worker_documents_worker_idx on public.worker_documents (company_id, worker_id) where deleted_at is null;
create index worker_documents_expiry_idx on public.worker_documents (company_id, expires_on) where deleted_at is null and expires_on is not null;

-- ¿El tipo de documento contiene datos de salud / es solo RR. HH.? (usado en políticas de RLS y storage)
create or replace function app.doc_type_flags(p_code text)
returns table (health_data boolean, hr_only boolean) language plpgsql stable security definer set search_path = '' as $$
begin
  return query select dt.health_data, dt.hr_only from public.document_types dt where dt.code = p_code;
end $$;
revoke all on function app.doc_type_flags(text) from public;
grant execute on function app.doc_type_flags(text) to authenticated, service_role;

-- ───── RR. HH. ligero (solo admin; sin cálculo de planilla) ─────
create table public.contracts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  worker_id uuid not null,
  kind text not null check (kind in ('indeterminado','plazo_fijo','part_time','practicas','otro')),
  start_date date not null,
  end_date date,
  base_salary numeric(12,2) check (base_salary is null or base_salary >= 0),   -- referencial; no se calcula planilla
  weekly_hours numeric(5,2) check (weekly_hours is null or weekly_hours between 1 and 60),
  storage_path text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  check (end_date is null or end_date >= start_date)
);
create index contracts_worker_idx on public.contracts (company_id, worker_id) where deleted_at is null;
create index contracts_end_idx on public.contracts (company_id, end_date) where deleted_at is null and end_date is not null;

create table public.vacations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  worker_id uuid not null,
  period_start date not null,
  period_end date not null,
  days_entitled int not null default 30 check (days_entitled between 0 and 60),
  start_date date,
  end_date date,
  days_taken int not null default 0 check (days_taken >= 0),
  status text not null default 'pendiente' check (status in ('pendiente','programada','gozada','vendida')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id),
  check (period_end > period_start),
  check (end_date is null or start_date is null or end_date >= start_date)
);
create index vacations_worker_idx on public.vacations (company_id, worker_id) where deleted_at is null;

create table public.hr_events (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  worker_id uuid not null,
  kind text not null check (kind in ('falta','tardanza','licencia','permiso','amonestacion','otro')),
  occurred_on date not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (id, company_id),
  foreign key (worker_id, company_id) references public.workers (id, company_id)
);
create index hr_events_worker_idx on public.hr_events (company_id, worker_id, occurred_on desc) where deleted_at is null;

-- Catálogo (referencia): reglas laborales para recordatorios (CTS, gratificaciones, vacaciones). REFERENCIAL: confirmar con especialista.
create table public.labor_rules (
  id serial primary key,
  regime text not null check (regime in ('general','pequena_empresa','microempresa')),
  concept text not null check (concept in ('cts','gratificacion','vacaciones','utilidades')),
  months int[],                       -- meses de depósito/pago (1-12)
  days_entitled int,                  -- p. ej. vacaciones: 30 régimen general, 15 micro
  applies boolean not null default true,
  description text not null,
  note text not null default 'Referencial. Confirme con su abogado laboral o especialista antes de aplicar.',
  unique (regime, concept)
);
