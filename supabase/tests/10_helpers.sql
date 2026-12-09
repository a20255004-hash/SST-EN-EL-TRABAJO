-- Ayudas para las pruebas (solo local). Cada DO de pruebas puede cambiar de usuario con t.as_user(...).
create schema if not exists t;
grant usage on schema t to anon, authenticated;

create function t.u(p_name text) returns uuid language sql immutable as $$
  select case p_name
    when 'ana'   then '00000000-0000-4000-8000-000000000001'
    when 'bruno' then '00000000-0000-4000-8000-000000000002'
    when 'carla' then '00000000-0000-4000-8000-000000000003'
    when 'diego' then '00000000-0000-4000-8000-000000000004'
    when 'elena' then '00000000-0000-4000-8000-000000000005' end::uuid $$;
create function t.c(p_name text) returns uuid language sql immutable as $$
  select case p_name when 'T' then 'a0000000-0000-4000-8000-000000000001' when 'P' then 'a0000000-0000-4000-8000-000000000002' end::uuid $$;

create function t.as_super() returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', '', true);
  reset role;
end $$;
create function t.as_user(p_name text) returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', t.u(p_name), 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
create function t.as_uid(p_uid uuid) returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', p_uid, 'role', 'authenticated')::text, true);
  set local role authenticated;
end $$;
create function t.as_anon() returns void language plpgsql as $$
begin
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
end $$;

create function t.ok(p_msg text) returns void language plpgsql as $$
begin raise notice 'ok - %', p_msg; end $$;

create function t.assert(p_cond boolean, p_msg text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'FALLÓ: %', p_msg using errcode = 'P0001'; end if;
  raise notice 'ok - %', p_msg;
end $$;

create function t.cnt(p_sql text) returns bigint language plpgsql as $$
declare v bigint; begin execute p_sql into v; return v; end $$;

create function t.assert_cnt(p_sql text, p_expected bigint, p_msg text) returns void language plpgsql as $$
declare v bigint := t.cnt(p_sql);
begin
  if v is distinct from p_expected then raise exception 'FALLÓ: % (esperado %, obtenido %)', p_msg, p_expected, v using errcode = 'P0001'; end if;
  raise notice 'ok - %', p_msg;
end $$;

-- Ejecuta p_sql y devuelve cuántas filas afectó (INSERT/UPDATE/DELETE).
create function t.affected(p_sql text) returns bigint language plpgsql as $$
declare v bigint; begin execute p_sql; get diagnostics v = row_count; return v; end $$;

-- Debe fallar. p_state opcional: SQLSTATE esperado; p_like opcional: fragmento del mensaje.
create function t.throws(p_sql text, p_msg text, p_state text default null, p_like text default null) returns void language plpgsql as $$
begin
  begin
    execute p_sql;
  exception when others then
    if p_state is not null and sqlstate <> p_state then
      raise exception 'FALLÓ: % (se esperaba SQLSTATE %, llegó % — %)', p_msg, p_state, sqlstate, sqlerrm using errcode = 'P0001';
    end if;
    if p_like is not null and position(p_like in sqlerrm) = 0 then
      raise exception 'FALLÓ: % (mensaje inesperado: %)', p_msg, sqlerrm using errcode = 'P0001';
    end if;
    raise notice 'ok - %', p_msg;
    return;
  end;
  raise exception 'FALLÓ: % (debía fallar y no falló)', p_msg using errcode = 'P0001';
end $$;

-- Acepta "permiso denegado" o "0 filas" (según tenga o no privilegios el rol en esa instalación).
create function t.denied_or_empty(p_sql text, p_msg text) returns void language plpgsql as $$
declare v bigint;
begin
  begin
    execute 'select count(*) from (' || p_sql || ') q' into v;
  exception when insufficient_privilege then
    raise notice 'ok - % (permiso denegado)', p_msg; return;
  end;
  if v <> 0 then raise exception 'FALLÓ: % (devolvió % filas)', p_msg, v using errcode = 'P0001'; end if;
  raise notice 'ok - % (0 filas)', p_msg;
end $$;
