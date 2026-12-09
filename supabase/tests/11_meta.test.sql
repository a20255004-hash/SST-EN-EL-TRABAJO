-- Pruebas estructurales: RLS activo en todas las tablas, sin privilegios para anon, funciones definer endurecidas.
do $$
declare r record; n int;
begin
  -- 1) RLS activado en TODAS las tablas del esquema public
  for r in select c.relname from pg_class c join pg_namespace ns on ns.oid = c.relnamespace
            where ns.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity loop
    raise exception 'FALLÓ: la tabla public.% no tiene RLS activado', r.relname;
  end loop;
  perform t.ok('RLS activado en todas las tablas de public');

  -- 2) Toda tabla con company_id tiene al menos una política SELECT
  for r in select c.table_name from information_schema.columns c
            where c.table_schema = 'public' and c.column_name = 'company_id'
              and c.table_name in (select relname from pg_class where relkind = 'r')
              and not exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = c.table_name and p.cmd in ('SELECT','ALL')) loop
    raise exception 'FALLÓ: la tabla % tiene company_id pero ninguna política SELECT', r.table_name;
  end loop;
  perform t.ok('Toda tabla con company_id tiene política SELECT');

  -- 3) anon no tiene ningún privilegio sobre tablas de public
  select count(*) into n from information_schema.role_table_grants where grantee = 'anon' and table_schema = 'public';
  perform t.assert(n = 0, 'anon no tiene privilegios sobre tablas de public');

  -- 4) authenticated no tiene DELETE (borrado lógico) salvo en membresías
  select count(*) into n from information_schema.role_table_grants
   where grantee = 'authenticated' and table_schema = 'public' and privilege_type = 'DELETE' and table_name <> 'memberships';
  perform t.assert(n = 0, 'authenticated no puede borrar físicamente (solo memberships, protegido por trigger de último admin)');

  -- 5) Funciones SECURITY DEFINER con search_path fijo
  for r in select p.proname from pg_proc p join pg_namespace ns on ns.oid = p.pronamespace
            where ns.nspname in ('public','app') and p.prosecdef
              and not exists (select 1 from unnest(coalesce(p.proconfig, '{}')) cfg where cfg like 'search_path=%') loop
    raise exception 'FALLÓ: la función SECURITY DEFINER % no fija search_path', r.proname;
  end loop;
  perform t.ok('Todas las funciones SECURITY DEFINER fijan search_path');

  -- 6) anon sin EXECUTE sobre funciones públicas de negocio
  perform t.assert(not has_function_privilege('anon', 'public.create_company(text,text,text,text,int,text)', 'execute'), 'anon no puede ejecutar create_company');
  perform t.assert(not has_function_privilege('anon', 'public.invite_member(uuid,text,text)', 'execute'), 'anon no puede ejecutar invite_member');
  perform t.assert(not has_function_privilege('anon', 'public.accept_invitation(text)', 'execute'), 'anon no puede ejecutar accept_invitation');

  -- 7) Bucket privado
  perform t.assert((select public = false from storage.buckets where id = 'documents'), 'el bucket documents es privado');

  -- 8) Validaciones de documentos
  perform t.assert(app.valid_ruc(app.ruc_complete('2051234567')), 'RUC con dígito verificador correcto es válido');
  perform t.assert(not app.valid_ruc('2051234567' || ((right(app.ruc_complete('2051234567'), 1)::int + 1) % 10)::text), 'RUC con dígito verificador incorrecto es inválido');
  perform t.assert(not app.valid_ruc('30512345678'), 'RUC con prefijo inválido es inválido');
  perform t.assert(not app.valid_ruc('2051234'), 'RUC corto es inválido');
  perform t.assert(app.valid_dni('12345678') and not app.valid_dni('1234567') and not app.valid_dni('1234567a'), 'DNI = 8 dígitos');
end $$;
