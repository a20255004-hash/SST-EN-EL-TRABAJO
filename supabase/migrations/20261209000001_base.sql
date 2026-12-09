-- 0001 · Base: esquema privado `app`, funciones de apoyo (roles, fechas, RUC) y utilidades de triggers.
-- Convenciones: todas las tablas de negocio llevan company_id, created_at, updated_at, deleted_at (borrado lógico).
-- Las funciones SECURITY DEFINER fijan search_path vacío y califican todo (evita secuestro de search_path).

create schema if not exists app;
revoke all on schema app from public;
grant usage on schema app to authenticated, service_role;

-- ¿El usuario actual tiene alguno de estos roles en la empresa? (membresía activa)
create or replace function app.has_role(p_company uuid, p_roles text[])
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return exists (
    select 1 from public.memberships m
    where m.company_id = p_company
      and m.user_id = (select auth.uid())
      and m.status = 'activo'
      and m.role = any (p_roles)
  );
end $$;

create or replace function app.is_member(p_company uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  return app.has_role(p_company, array['admin','supervisor_sst','lectura']);
end $$;

revoke all on function app.has_role(uuid, text[]) from public;
revoke all on function app.is_member(uuid) from public;
grant execute on function app.has_role(uuid, text[]) to authenticated, service_role;
grant execute on function app.is_member(uuid) to authenticated, service_role;

-- Mantiene updated_at.
create or replace function app.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end $$;

-- RUC peruano: 11 dígitos, prefijo 10/15/16/17/20 y dígito verificador (módulo 11).
create or replace function app.valid_ruc(p_ruc text)
returns boolean language plpgsql immutable as $$
declare
  w int[] := array[5,4,3,2,7,6,5,4,3,2];
  s int := 0; i int; d int;
begin
  if p_ruc is null or p_ruc !~ '^(10|15|16|17|20)[0-9]{9}$' then return false; end if;
  for i in 1..10 loop s := s + substr(p_ruc, i, 1)::int * w[i]; end loop;
  d := 11 - (s % 11);
  if d = 10 then d := 0; elsif d = 11 then d := 1; end if;
  return d = substr(p_ruc, 11, 1)::int;
end $$;

-- Dígito verificador de un RUC de 10 dígitos (para generar RUC ficticios válidos en el seed).
create or replace function app.ruc_complete(p_base10 text)
returns text language plpgsql immutable as $$
declare
  w int[] := array[5,4,3,2,7,6,5,4,3,2];
  s int := 0; i int; d int;
begin
  for i in 1..10 loop s := s + substr(p_base10, i, 1)::int * w[i]; end loop;
  d := 11 - (s % 11);
  if d = 10 then d := 0; elsif d = 11 then d := 1; end if;
  return p_base10 || d::text;
end $$;

-- DNI peruano: 8 dígitos.
create or replace function app.valid_dni(p text) returns boolean language sql immutable as $$
  select p ~ '^[0-9]{8}$'
$$;
