-- 0002 · Núcleo: empresas, perfiles, membresías (roles), invitaciones, suscripción, notificaciones, reglas de alerta.
-- Roles: admin (todo), supervisor_sst (SST + legajo, sin RR. HH. sensibles), lectura (solo consulta, sin datos de salud).

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 200),
  trade_name text,
  ruc text not null check (app.valid_ruc(ruc)),
  industry text,
  workers_declared int check (workers_declared is null or workers_declared >= 0),
  regime text not null default 'general' check (regime in ('general','pequena_empresa','microempresa')),
  address text, district text, province text, department text,
  phone text, email text,
  timezone text not null default 'America/Lima',
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create unique index companies_ruc_uq on public.companies (ruc) where deleted_at is null;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Crea el perfil automáticamente al registrarse un usuario.
create or replace function app.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function app.handle_new_user();

create table public.memberships (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','supervisor_sst','lectura')),
  status text not null default 'activo' check (status in ('activo','suspendido')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (company_id, user_id)
);
create index memberships_user_idx on public.memberships (user_id) where status = 'activo';

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  email text not null check (position('@' in email) > 1),
  role text not null check (role in ('admin','supervisor_sst','lectura')),
  token_hash text not null unique,           -- solo se guarda el hash; el token en claro se muestra una vez
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz,
  accepted_by uuid references auth.users(id) on delete set null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index invitations_company_idx on public.invitations (company_id);

create table public.subscriptions (
  company_id uuid primary key references public.companies(id) on delete cascade,
  plan text not null default 'inicio' check (plan in ('inicio','crece','empresa')),
  status text not null default 'trial' check (status in ('trial','active','past_due','canceled')),
  trial_ends_at timestamptz default now() + interval '14 days',
  worker_limit int not null default 25 check (worker_limit > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.alert_rules (
  company_id uuid primary key references public.companies(id) on delete cascade,
  days_before int[] not null default '{30,15,7}',
  channels jsonb not null default '{"app": true, "email": true, "whatsapp_link": true}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,   -- null = para todos los miembros
  kind text not null,
  title text not null,
  body text,
  link text,
  due_on date,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index notifications_company_idx on public.notifications (company_id, created_at desc);

-- Bitácora de auditoría: solo se inserta (vía trigger), nunca se modifica ni se borra.
create table public.audit_log (
  id bigint generated always as identity primary key,
  company_id uuid,
  user_id uuid,
  table_name text not null,
  record_id text,
  action text not null check (action in ('INSERT','UPDATE','DELETE')),
  old_data jsonb,
  new_data jsonb,
  changed_fields text[],
  created_at timestamptz not null default now()
);
create index audit_log_company_idx on public.audit_log (company_id, created_at desc);
create index audit_log_record_idx on public.audit_log (table_name, record_id);
