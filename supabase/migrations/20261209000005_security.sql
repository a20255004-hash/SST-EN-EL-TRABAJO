-- 0005 · Seguridad: auditoría, borrado lógico con retención, firmas inmutables, último admin, RLS y permisos.

-- ───────── Triggers genéricos ─────────

-- company_id no se puede cambiar (evita mover registros entre empresas).
create or replace function app.lock_company_id()
returns trigger language plpgsql as $$
begin
  if new.company_id is distinct from old.company_id then
    raise exception 'No se puede cambiar la empresa de un registro' using errcode = '42501';
  end if;
  return new;
end $$;

-- Auditoría: inserta en audit_log (solo diferencias en UPDATE; fila completa en INSERT/DELETE).
create or replace function app.audit_row()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_old jsonb; v_new jsonb; v_row jsonb; v_diff_old jsonb; v_diff_new jsonb; v_fields text[]; v_company uuid; v_id text;
begin
  if tg_op = 'INSERT' then v_new := to_jsonb(new); v_row := v_new;
  elsif tg_op = 'DELETE' then v_old := to_jsonb(old); v_row := v_old;
  else v_old := to_jsonb(old); v_new := to_jsonb(new); v_row := v_new;
  end if;

  if tg_op = 'UPDATE' then
    select coalesce(array_agg(n.key order by n.key), '{}'),
           coalesce(jsonb_object_agg(n.key, v_old -> n.key), '{}'::jsonb),
           coalesce(jsonb_object_agg(n.key, n.value), '{}'::jsonb)
      into v_fields, v_diff_old, v_diff_new
      from jsonb_each(v_new) n
     where n.key <> 'updated_at' and (v_old -> n.key) is distinct from n.value;
    if coalesce(array_length(v_fields, 1), 0) = 0 then return new; end if;   -- solo cambió updated_at
    v_old := v_diff_old; v_new := v_diff_new;
  end if;

  if tg_table_name = 'companies' then
    v_company := (v_row ->> 'id')::uuid;
  else
    v_company := (v_row ->> 'company_id')::uuid;
  end if;
  v_id := coalesce(v_row ->> 'id', v_row ->> 'company_id');

  insert into public.audit_log (company_id, user_id, table_name, record_id, action, old_data, new_data, changed_fields)
  values (v_company, (select auth.uid()), tg_table_name, v_id, tg_op, v_old, v_new, v_fields);
  if tg_op = 'DELETE' then return old; end if;
  return new;
end $$;

-- La bitácora es inmutable.
create or replace function app.audit_immutable()
returns trigger language plpgsql as $$
begin
  raise exception 'La bitácora de auditoría no se puede modificar ni borrar' using errcode = '42501';
end $$;
create trigger audit_log_no_update before update or delete on public.audit_log
  for each row execute function app.audit_immutable();
create trigger audit_log_no_truncate before truncate on public.audit_log
  for each statement execute function app.audit_immutable();

-- Retención mínima antes de borrado lógico (referencial, R.M. 050-2013-TR; confirmar con especialista).
-- TG_ARGV[0] = columna de fecha base, TG_ARGV[1] = años. Se permite corregir un error dentro de las 24 h de creado.
create or replace function app.retention_guard()
returns trigger language plpgsql as $$
declare
  v_base timestamptz; v_years int := tg_argv[1]::int;
begin
  if old.deleted_at is null and new.deleted_at is not null then
    if old.created_at > now() - interval '24 hours' then return new; end if;
    v_base := coalesce((to_jsonb(old) ->> tg_argv[0])::timestamptz, old.created_at);
    if now() < v_base + make_interval(years => v_years) then
      raise exception 'Este registro debe conservarse al menos % años (hasta el %). No puede eliminarse todavía.',
        v_years, to_char(v_base + make_interval(years => v_years), 'DD/MM/YYYY') using errcode = '23514';
    end if;
  end if;
  if old.deleted_at is not null and new.deleted_at is null then
    -- restaurar es válido
    null;
  end if;
  return new;
end $$;

-- Retención de documentos del legajo según su tipo.
create or replace function app.worker_doc_retention()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_years int; v_base timestamptz;
begin
  if old.deleted_at is null and new.deleted_at is not null and old.created_at <= now() - interval '24 hours' then
    select retention_years into v_years from public.document_types where code = old.type_code;
    v_base := coalesce(old.issued_on::timestamptz, old.created_at);
    if v_years is not null and now() < v_base + make_interval(years => v_years) then
      raise exception 'Este documento debe conservarse al menos % años (hasta el %).',
        v_years, to_char(v_base + make_interval(years => v_years), 'DD/MM/YYYY') using errcode = '23514';
    end if;
  end if;
  return new;
end $$;

-- Una firma registrada no se puede alterar ni retirar.
create or replace function app.signature_immutable()
returns trigger language plpgsql as $$
declare v_old jsonb := to_jsonb(old); v_new jsonb := to_jsonb(new); v_key text; v_locked text[];
begin
  if old.signed_at is not null then
    -- Campos que no pueden cambiar una vez firmado el registro (según la tabla)
    v_locked := case tg_table_name
      when 'training_attendees' then array['signed_at','signature_path','signature_hash','worker_id','training_id','attended','deleted_at']
      else array['signed_at','signature_path','signature_hash','worker_id','delivered_on','deleted_at'] end;
    foreach v_key in array v_locked loop
      if (v_new -> v_key) is distinct from (v_old -> v_key) then
        raise exception 'Un registro firmado no se puede modificar ni anular. Cree un registro de corrección.' using errcode = '23514';
      end if;
    end loop;
  end if;
  return new;
end $$;

-- Siempre debe quedar al menos un admin activo por empresa.
create or replace function app.protect_last_admin()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.role = 'admin' and old.status = 'activo'
     and (tg_op = 'DELETE' or new.role <> 'admin' or new.status <> 'activo' or new.company_id <> old.company_id) then
    if not exists (select 1 from public.memberships m
                    where m.company_id = old.company_id and m.id <> old.id and m.role = 'admin' and m.status = 'activo') then
      raise exception 'La empresa debe conservar al menos un administrador activo' using errcode = '23514';
    end if;
  end if;
  return coalesce(new, old);
end $$;
create trigger memberships_protect_last_admin before update or delete on public.memberships
  for each row execute function app.protect_last_admin();

-- Un usuario no puede ascenderse ni cambiarse a sí mismo vía membresía (solo otro admin).
create or replace function app.no_self_escalation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.user_id = (select auth.uid()) and (new.role is distinct from old.role or new.status is distinct from old.status) then
    raise exception 'No puede cambiar su propio rol o estado' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger memberships_no_self_escalation before update on public.memberships
  for each row execute function app.no_self_escalation();

-- ───────── Aplicar triggers estándar a todas las tablas con company_id ─────────
do $$
declare t text;
  business text[] := array[
    'sites','positions','workers','worker_documents','contracts','vacations','hr_events',
    'sst_bodies','sst_members','sst_meetings','company_documents','company_obligations',
    'iperc_matrices','iperc_rows','annual_plans','plan_activities','trainings','training_attendees',
    'epp_catalog','epp_deliveries','epp_delivery_items','incidents','investigations','corrective_actions',
    'inspections','inspection_items','drills','compliance_snapshots','inspection_dossiers'];
  other text[] := array['companies','memberships','invitations','subscriptions','alert_rules','notifications'];
begin
  foreach t in array business loop
    execute format('create trigger %I before update on public.%I for each row execute function app.touch_updated_at()', t||'_touch', t);
    execute format('create trigger %I before update on public.%I for each row execute function app.lock_company_id()', t||'_lock_company', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function app.audit_row()', t||'_audit', t);
  end loop;
  foreach t in array other loop
    execute format('create trigger %I before update on public.%I for each row execute function app.touch_updated_at()', t||'_touch', t);
    execute format('create trigger %I after insert or update or delete on public.%I for each row execute function app.audit_row()', t||'_audit', t);
  end loop;
  foreach t in array array['memberships','invitations','subscriptions','alert_rules','notifications'] loop
    execute format('create trigger %I before update on public.%I for each row execute function app.lock_company_id()', t||'_lock_company', t);
  end loop;
  create trigger profiles_touch before update on public.profiles for each row execute function app.touch_updated_at();
end $$;

-- Retención por tabla (fecha base, años)
create trigger incidents_retention before update on public.incidents
  for each row execute function app.retention_guard('occurred_at', '10');
create trigger investigations_retention before update on public.investigations
  for each row execute function app.retention_guard('conducted_on', '10');
create trigger trainings_retention before update on public.trainings
  for each row execute function app.retention_guard('held_on', '5');
create trigger epp_deliveries_retention before update on public.epp_deliveries
  for each row execute function app.retention_guard('delivered_on', '5');
create trigger inspections_retention before update on public.inspections
  for each row execute function app.retention_guard('done_on', '5');
create trigger drills_retention before update on public.drills
  for each row execute function app.retention_guard('held_on', '5');
create trigger sst_meetings_retention before update on public.sst_meetings
  for each row execute function app.retention_guard('held_on', '5');
create trigger iperc_matrices_retention before update on public.iperc_matrices
  for each row execute function app.retention_guard('elaborated_on', '5');
create trigger worker_documents_retention before update on public.worker_documents
  for each row execute function app.worker_doc_retention();

create trigger training_attendees_signature before update on public.training_attendees
  for each row execute function app.signature_immutable();
create trigger epp_deliveries_signature before update on public.epp_deliveries
  for each row execute function app.signature_immutable();

-- ───────── Permisos y RLS ─────────
-- Base: nadie por defecto; anon sin acceso; authenticated con select/insert/update (sin delete: borrado lógico).
revoke all on all tables in schema public from public, anon;
revoke all on all sequences in schema public from public, anon;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on functions from anon, public;

do $$
declare t text;
  all_tables text[];
begin
  select array_agg(c.relname) into all_tables
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r';
  foreach t in array all_tables loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from authenticated', t);
  end loop;
end $$;

-- Catálogos de referencia: lectura para cualquier usuario autenticado, sin escritura.
do $$
declare t text;
begin
  foreach t in array array['document_types','labor_rules','obligations_catalog'] loop
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t||'_read', t);
  end loop;
end $$;

-- Categoría A: todos los miembros leen; admin y supervisor SST escriben.
-- Categoría B: solo admin (RR. HH.). Categoría C: admin y supervisor SST (datos de salud).
do $$
declare t text; cat text;
  cat_a text[] := array['sites','positions','workers','sst_bodies','sst_members','sst_meetings','company_documents',
    'company_obligations','iperc_matrices','iperc_rows','annual_plans','plan_activities','trainings','training_attendees',
    'epp_catalog','epp_deliveries','epp_delivery_items','inspections','inspection_items','drills','corrective_actions',
    'compliance_snapshots','inspection_dossiers'];
  cat_b text[] := array['contracts','vacations','hr_events'];
  cat_c text[] := array['incidents','investigations'];
  rd text; wr text;
begin
  foreach cat in array array['a','b','c'] loop
    foreach t in array (case cat when 'a' then cat_a when 'b' then cat_b else cat_c end) loop
      rd := case cat when 'a' then 'app.is_member(company_id)'
                     when 'b' then 'app.has_role(company_id, array[''admin''])'
                     else 'app.has_role(company_id, array[''admin'',''supervisor_sst''])' end;
      wr := case cat when 'b' then 'app.has_role(company_id, array[''admin''])'
                     else 'app.has_role(company_id, array[''admin'',''supervisor_sst''])' end;
      execute format('grant select, insert, update on public.%I to authenticated', t);
      execute format('create policy %I on public.%I for select to authenticated using (%s)', t||'_sel', t, rd);
      execute format('create policy %I on public.%I for insert to authenticated with check (%s)', t||'_ins', t, wr);
      execute format('create policy %I on public.%I for update to authenticated using (%s) with check (%s)', t||'_upd', t, wr, wr);
    end loop;
  end loop;
end $$;

-- Legajo: documentos de salud solo admin/supervisor; documentos de RR. HH. solo admin; el resto, todos los miembros.
grant select, insert, update on public.worker_documents to authenticated;
create policy worker_documents_sel on public.worker_documents for select to authenticated using (
  app.is_member(company_id) and (
    select case when f.hr_only then app.has_role(company_id, array['admin'])
                when f.health_data then app.has_role(company_id, array['admin','supervisor_sst'])
                else true end
    from app.doc_type_flags(type_code) f)
);
create policy worker_documents_ins on public.worker_documents for insert to authenticated with check (
  app.has_role(company_id, array['admin','supervisor_sst']) and (
    select case when f.hr_only then app.has_role(company_id, array['admin']) else true end
    from app.doc_type_flags(type_code) f)
);
create policy worker_documents_upd on public.worker_documents for update to authenticated using (
  app.has_role(company_id, array['admin','supervisor_sst']) and (
    select case when f.hr_only then app.has_role(company_id, array['admin']) else true end
    from app.doc_type_flags(type_code) f)
) with check (
  app.has_role(company_id, array['admin','supervisor_sst']) and (
    select case when f.hr_only then app.has_role(company_id, array['admin']) else true end
    from app.doc_type_flags(type_code) f)
);

-- Cuenta
grant select, update on public.companies to authenticated;
create policy companies_sel on public.companies for select to authenticated using (app.is_member(id));
create policy companies_upd on public.companies for update to authenticated
  using (app.has_role(id, array['admin'])) with check (app.has_role(id, array['admin']));
-- (sin INSERT directo: las empresas se crean con la función create_company)

create or replace function app.shares_company(p_user uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return exists (select 1 from public.memberships m1 join public.memberships m2 on m2.company_id = m1.company_id
                  where m1.user_id = (select auth.uid()) and m1.status = 'activo' and m2.user_id = p_user);
end $$;
revoke all on function app.shares_company(uuid) from public;
grant execute on function app.shares_company(uuid) to authenticated, service_role;

grant select, update on public.profiles to authenticated;
create policy profiles_sel on public.profiles for select to authenticated using (
  id = (select auth.uid()) or app.shares_company(id));
create policy profiles_upd on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

grant select, update, delete on public.memberships to authenticated;
create policy memberships_sel on public.memberships for select to authenticated using (
  user_id = (select auth.uid()) or app.has_role(company_id, array['admin']));
-- (sin INSERT directo: las membresías se crean con create_company / accept_invitation)
create policy memberships_upd on public.memberships for update to authenticated
  using (app.has_role(company_id, array['admin'])) with check (app.has_role(company_id, array['admin']));
create policy memberships_del on public.memberships for delete to authenticated using (app.has_role(company_id, array['admin']));

grant select, update on public.invitations to authenticated;
create policy invitations_sel on public.invitations for select to authenticated using (app.has_role(company_id, array['admin']));
create policy invitations_upd on public.invitations for update to authenticated
  using (app.has_role(company_id, array['admin'])) with check (app.has_role(company_id, array['admin']));
-- (las invitaciones se crean con invite_member y se aceptan con accept_invitation)

grant select on public.subscriptions to authenticated;
create policy subscriptions_sel on public.subscriptions for select to authenticated using (app.has_role(company_id, array['admin']));

grant select, update on public.alert_rules to authenticated;
create policy alert_rules_sel on public.alert_rules for select to authenticated using (app.is_member(company_id));
create policy alert_rules_upd on public.alert_rules for update to authenticated
  using (app.has_role(company_id, array['admin'])) with check (app.has_role(company_id, array['admin']));

grant select, insert, update on public.notifications to authenticated;
create policy notifications_sel on public.notifications for select to authenticated using (
  app.is_member(company_id) and (user_id is null or user_id = (select auth.uid())));
create policy notifications_ins on public.notifications for insert to authenticated
  with check (app.has_role(company_id, array['admin','supervisor_sst']));
create policy notifications_upd on public.notifications for update to authenticated
  using (app.is_member(company_id) and (user_id is null or user_id = (select auth.uid())))
  with check (app.is_member(company_id) and (user_id is null or user_id = (select auth.uid())));

grant select on public.audit_log to authenticated;
create policy audit_log_sel on public.audit_log for select to authenticated using (app.has_role(company_id, array['admin']));

grant select on public.company_usage to authenticated;
grant usage on all sequences in schema public to authenticated;

-- ───────── Funciones expuestas (RPC) ─────────
create or replace function public.create_company(
  p_name text, p_ruc text, p_trade_name text default null, p_industry text default null,
  p_workers_declared int default null, p_regime text default 'general')
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_id uuid; v_limit int;
begin
  if v_uid is null then raise exception 'Debe iniciar sesión' using errcode = '28000'; end if;
  if not app.valid_ruc(p_ruc) then raise exception 'El RUC no es válido (11 dígitos, verifique el número)' using errcode = '22023'; end if;
  insert into public.companies (name, ruc, trade_name, industry, workers_declared, regime, created_by)
  values (btrim(p_name), p_ruc, p_trade_name, p_industry, p_workers_declared, p_regime, v_uid)
  returning id into v_id;
  insert into public.memberships (company_id, user_id, role) values (v_id, v_uid, 'admin');
  v_limit := case when coalesce(p_workers_declared, 0) <= 25 then 25 when p_workers_declared <= 60 then 60 else 120 end;
  insert into public.subscriptions (company_id, plan, worker_limit)
  values (v_id, case when v_limit = 25 then 'inicio' when v_limit = 60 then 'crece' else 'empresa' end, v_limit);
  insert into public.alert_rules (company_id) values (v_id);
  return v_id;
exception when unique_violation then
  raise exception 'Ya existe una empresa registrada con ese RUC' using errcode = '23505';
end $$;

create or replace function public.invite_member(p_company uuid, p_email text, p_role text)
returns text language plpgsql security definer set search_path = '' as $$
declare v_token text;
begin
  if not app.has_role(p_company, array['admin']) then
    raise exception 'Solo un administrador puede invitar' using errcode = '42501';
  end if;
  v_token := encode(extensions.gen_random_bytes(24), 'hex');
  insert into public.invitations (company_id, email, role, token_hash, created_by)
  values (p_company, lower(btrim(p_email)), p_role, encode(extensions.digest(v_token, 'sha256'), 'hex'), (select auth.uid()));
  return v_token;   -- se muestra una sola vez; en base de datos solo queda el hash
end $$;

create or replace function public.accept_invitation(p_token text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := (select auth.uid()); v_inv public.invitations; v_email text;
begin
  if v_uid is null then raise exception 'Debe iniciar sesión' using errcode = '28000'; end if;
  select email into v_email from auth.users where id = v_uid;
  select * into v_inv from public.invitations
   where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex')
     and accepted_at is null and expires_at > now()
   for update;
  if not found or lower(v_inv.email) <> lower(v_email) then
    raise exception 'Invitación inválida o vencida' using errcode = '22023';
  end if;
  if exists (select 1 from public.memberships where company_id = v_inv.company_id and user_id = v_uid) then
    raise exception 'Ya forma parte de esta empresa' using errcode = '23505';
  end if;
  insert into public.memberships (company_id, user_id, role) values (v_inv.company_id, v_uid, v_inv.role);
  update public.invitations set accepted_at = now(), accepted_by = v_uid where id = v_inv.id;
  return v_inv.company_id;
end $$;

revoke all on function public.create_company(text, text, text, text, int, text) from public, anon;
revoke all on function public.invite_member(uuid, text, text) from public, anon;
revoke all on function public.accept_invitation(text) from public, anon;
grant execute on function public.create_company(text, text, text, text, int, text) to authenticated;
grant execute on function public.invite_member(uuid, text, text) to authenticated;
grant execute on function public.accept_invitation(text) to authenticated;

-- ───────── Storage: bucket privado "documents" ─────────
-- Ruta: {company_id}/{worker_id}/{carpeta}/{archivo}. Carpeta 'salud' = solo admin/supervisor; 'rrhh' = solo admin;
-- 'firmas' = solo se crea (no se sobreescribe). El resto lo ve cualquier miembro de la empresa.
create or replace function app.storage_company(p_name text)
returns uuid language plpgsql immutable as $$
declare v text := split_part(p_name, '/', 1);
begin
  if v ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then return v::uuid; end if;
  return null;
end $$;

create or replace function app.storage_can(p_name text, p_write boolean)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v_company uuid := app.storage_company(p_name); v_folder text := split_part(p_name, '/', 3);
begin
  if v_company is null then return false; end if;
  if v_folder = 'rrhh' then return app.has_role(v_company, array['admin']); end if;
  if v_folder = 'salud' then return app.has_role(v_company, array['admin','supervisor_sst']); end if;
  if p_write then return app.has_role(v_company, array['admin','supervisor_sst']); end if;
  return app.is_member(v_company);
end $$;
revoke all on function app.storage_can(text, boolean) from public;
grant execute on function app.storage_can(text, boolean) to authenticated, service_role;
grant execute on function app.storage_company(text) to authenticated, service_role;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('documents', 'documents', false, 10485760,
        array['application/pdf','image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy documents_select on storage.objects for select to authenticated
  using (bucket_id = 'documents' and app.storage_can(name, false));
create policy documents_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and app.storage_can(name, true));
create policy documents_update on storage.objects for update to authenticated
  using (bucket_id = 'documents' and app.storage_can(name, true) and split_part(name, '/', 3) <> 'firmas')
  with check (bucket_id = 'documents' and app.storage_can(name, true) and split_part(name, '/', 3) <> 'firmas');
-- Sin política DELETE: los archivos no se borran desde la app (borrado lógico del registro).
