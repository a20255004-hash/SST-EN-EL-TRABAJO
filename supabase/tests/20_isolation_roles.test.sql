-- Aislamiento entre empresas (multi-tenant) y matriz de roles.
do $$
declare r record; n bigint; tabs text[]; tb text;
begin
  ---------------------------------------------------------------- anon
  perform t.as_anon();
  perform t.throws('select * from public.companies', 'anon no puede leer companies', '42501');
  perform t.throws('select * from public.workers', 'anon no puede leer workers', '42501');
  perform t.throws($q$select public.create_company('X S.A.C.', '20512345678')$q$, 'anon no puede crear empresa', '42501');
  perform t.denied_or_empty('select * from storage.objects', 'anon no ve archivos de storage');

  ---------------------------------------------------------------- aislamiento en TODAS las tablas con company_id
  perform t.as_super();   -- (information_schema solo lista lo que el rol puede ver: se calcula la lista como superusuario)
  select array_agg(c.relname order by c.relname) into tabs
    from pg_class c join pg_attribute a on a.attrelid = c.oid and a.attname = 'company_id' and not a.attisdropped
   where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';
  perform t.assert(array_length(tabs, 1) >= 30, format('se verifican %s tablas con company_id', array_length(tabs, 1)));
  foreach tb in array tabs loop
    perform t.as_user('ana');     -- admin solo de Taller
    n := t.cnt(format('select count(*) from public.%I where company_id = %L', tb, t.c('P')));
    if n <> 0 then raise exception 'FALLÓ: ana ve % filas de Panadería en %', n, tb; end if;
    perform t.as_user('diego');   -- admin solo de Panadería
    n := t.cnt(format('select count(*) from public.%I where company_id = %L', tb, t.c('T')));
    if n <> 0 then raise exception 'FALLÓ: diego ve % filas de Taller en %', n, tb; end if;
    perform t.as_user('elena');   -- supervisora solo de Panadería
    n := t.cnt(format('select count(*) from public.%I where company_id = %L', tb, t.c('T')));
    if n <> 0 then raise exception 'FALLÓ: elena ve % filas de Taller en %', n, tb; end if;
  end loop;
  perform t.ok('Ningún usuario ve filas de otra empresa en ninguna tabla con company_id');

  perform t.as_user('ana');
  perform t.assert_cnt('select count(*) from public.companies', 1, 'ana ve solo su empresa');
  perform t.assert_cnt('select count(*) from public.workers', 34, 'ana ve los 34 trabajadores de Taller');
  perform t.as_user('diego');
  perform t.assert_cnt('select count(*) from public.workers', 12, 'diego ve los 12 trabajadores de Panadería');
  perform t.as_user('bruno');
  perform t.assert_cnt('select count(*) from public.companies', 2, 'bruno (miembro de dos empresas) ve ambas');
  perform t.assert_cnt('select count(*) from public.workers', 46, 'bruno ve trabajadores de sus dos empresas');

  ---------------------------------------------------------------- escrituras cruzadas
  perform t.as_user('ana');
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '99999991', 'Intruso', 'Prueba')$q$, t.c('P')),
                   'ana no puede insertar trabajadores en Panadería', '42501');
  perform t.assert(t.affected(format($q$update public.workers set first_name = 'X' where company_id = %L$q$, t.c('P'))) = 0, 'ana no puede actualizar trabajadores de Panadería (0 filas)');
  perform t.assert(t.affected(format($q$update public.companies set name = 'Hackeada' where id = %L$q$, t.c('P'))) = 0, 'ana no puede renombrar la empresa de Panadería');
  perform t.throws(format($q$update public.workers set company_id = %L where company_id = %L$q$, t.c('P'), t.c('T')),
                   'ana no puede mover trabajadores a otra empresa', '42501');

  ---------------------------------------------------------------- matriz de roles · Taller
  -- Admin
  perform t.as_user('ana');
  perform t.assert_cnt('select count(*) from public.contracts', 32, 'admin ve los contratos');
  perform t.assert((select count(*) from public.audit_log) > 0, 'admin ve la bitácora de auditoría');
  perform t.assert_cnt('select count(*) from public.subscriptions', 1, 'admin ve la suscripción');
  perform t.assert_cnt('select count(*) from public.memberships', 3, 'admin ve las 3 membresías de su empresa');
  perform t.assert((select count(*) from public.worker_documents where type_code = 'emo_periodico') = 32, 'admin ve los EMO (aptitud)');
  perform t.assert((select count(*) from public.incidents) = 3, 'admin ve accidentes e incidentes');

  -- Supervisor SST (Bruno en Taller)
  perform t.as_user('bruno');
  perform t.assert_cnt(format('select count(*) from public.contracts where company_id = %L', t.c('T')), 0, 'supervisor SST NO ve contratos');
  perform t.assert_cnt(format('select count(*) from public.vacations where company_id = %L', t.c('T')), 0, 'supervisor SST NO ve vacaciones');
  perform t.assert_cnt(format('select count(*) from public.hr_events where company_id = %L', t.c('T')), 0, 'supervisor SST NO ve eventos de RR. HH.');
  perform t.assert_cnt('select count(*) from public.audit_log', 0, 'supervisor SST NO ve la bitácora');
  perform t.assert_cnt('select count(*) from public.subscriptions', 0, 'supervisor SST NO ve la suscripción');
  perform t.assert_cnt(format('select count(*) from public.memberships where company_id = %L', t.c('T')), 1, 'supervisor SST ve solo su propia membresía');
  perform t.assert((select count(*) from public.worker_documents where company_id = t.c('T') and type_code = 'emo_periodico') = 32, 'supervisor SST ve EMO');
  perform t.assert((select count(*) from public.incidents where company_id = t.c('T')) = 3, 'supervisor SST ve accidentes');
  perform t.assert(t.affected(format($q$insert into public.trainings (company_id, topic, held_on) values (%L, 'Charla de prueba', current_date)$q$, t.c('T'))) = 1, 'supervisor SST puede crear capacitaciones');
  perform t.assert(t.affected(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '88888881', 'Nuevo', 'Trabajador')$q$, t.c('T'))) = 1, 'supervisor SST puede registrar trabajadores');
  perform t.throws(format($q$insert into public.contracts (company_id, worker_id, kind, start_date) select company_id, id, 'indeterminado', current_date from public.workers where company_id = %L limit 1$q$, t.c('T')),
                   'supervisor SST no puede crear contratos', '42501');
  perform t.throws(format($q$insert into public.worker_documents (company_id, worker_id, type_code) select company_id, id, 'contrato' from public.workers where company_id = %L limit 1$q$, t.c('T')),
                   'supervisor SST no puede subir contratos al legajo', '42501');
  -- Bruno es solo lectura en Panadería
  perform t.assert_cnt(format('select count(*) from public.workers where company_id = %L', t.c('P')), 12, 'bruno ve trabajadores de Panadería (lectura)');
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '88888882', 'No', 'Debe')$q$, t.c('P')),
                   'bruno (lectura en Panadería) no puede insertar allí', '42501');
  perform t.assert(t.affected(format($q$update public.workers set first_name = 'X' where company_id = %L$q$, t.c('P'))) = 0, 'bruno (lectura en Panadería) no puede actualizar');
  perform t.assert_cnt(format('select count(*) from public.incidents where company_id = %L', t.c('P')), 0, 'lectura NO ve accidentes (datos de salud)');
  perform t.assert_cnt(format($q$select count(*) from public.worker_documents where company_id = %L and type_code like 'emo%%'$q$, t.c('P')), 0, 'lectura NO ve EMO');

  -- Solo lectura (Carla)
  perform t.as_user('carla');
  perform t.assert_cnt($q$select count(*) from public.workers where doc_number like '4%'$q$, 34, 'lectura ve trabajadores');
  perform t.assert((select count(*) from public.trainings) >= 4, 'lectura ve capacitaciones');
  perform t.assert((select count(*) from public.iperc_rows) = 6, 'lectura ve IPERC');
  perform t.assert_cnt($q$select count(*) from public.worker_documents where type_code like 'emo%'$q$, 0, 'lectura NO ve EMO (salud)');
  perform t.assert((select count(*) from public.worker_documents where type_code = 'dni') > 0, 'lectura sí ve documentos no sensibles');
  perform t.assert_cnt('select count(*) from public.incidents', 0, 'lectura NO ve accidentes');
  perform t.assert_cnt('select count(*) from public.investigations', 0, 'lectura NO ve investigaciones');
  perform t.assert_cnt('select count(*) from public.contracts', 0, 'lectura NO ve contratos');
  perform t.assert_cnt('select count(*) from public.audit_log', 0, 'lectura NO ve bitácora');
  perform t.assert((select count(*) from public.compliance_snapshots) = 1, 'lectura ve el índice de orden');
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '88888883', 'No', 'Debe')$q$, t.c('T')),
                   'lectura no puede insertar', '42501');
  perform t.assert(t.affected($q$update public.workers set first_name = 'X'$q$) = 0, 'lectura no puede actualizar');
  perform t.assert(t.affected($q$update public.trainings set topic = 'X'$q$) = 0, 'lectura no puede actualizar capacitaciones');

  ---------------------------------------------------------------- catálogos y vista
  perform t.as_user('carla');
  perform t.assert_cnt('select count(*) from public.document_types', 15, 'catálogo de tipos de documento legible');
  perform t.throws($q$insert into public.document_types (code, label, category) values ('x','x','otros')$q$, 'catálogos no se pueden escribir', '42501');
  perform t.assert((select active_workers from public.company_usage where company_id = t.c('T')) = (select count(*) from public.workers where company_id = t.c('T') and status = 'activo' and deleted_at is null), 'company_usage cuenta trabajadores activos');
  perform t.assert_cnt('select count(*) from public.company_usage', 1, 'company_usage respeta RLS');
  perform t.as_anon();
  perform t.throws('select * from public.document_types', 'anon no lee catálogos', '42501');

  ---------------------------------------------------------------- perfiles
  perform t.as_user('carla');
  perform t.assert_cnt(format('select count(*) from public.profiles where id = %L', t.u('diego')), 0, 'carla no ve el perfil de alguien de otra empresa');
  perform t.assert_cnt(format('select count(*) from public.profiles where id = %L', t.u('ana')), 1, 'carla ve el perfil de un compañero');
  perform t.assert(t.affected(format($q$update public.profiles set full_name = 'Hackeo' where id = %L$q$, t.u('ana'))) = 0, 'carla no edita perfiles ajenos');
  perform t.assert(t.affected(format($q$update public.profiles set phone = '999' where id = %L$q$, t.u('carla'))) = 1, 'carla edita su propio perfil');

  ---------------------------------------------------------------- notificaciones dirigidas
  perform t.as_user('ana');
  perform t.assert(t.affected(format($q$insert into public.notifications (company_id, user_id, kind, title) values (%L, %L, 'prueba', 'Solo para Carla')$q$, t.c('T'), t.u('carla'))) = 1, 'admin crea notificación dirigida');
  perform t.as_user('carla');
  perform t.assert_cnt($q$select count(*) from public.notifications where title = 'Solo para Carla'$q$, 1, 'la destinataria ve su notificación');
  perform t.as_user('bruno');
  perform t.assert_cnt($q$select count(*) from public.notifications where title = 'Solo para Carla'$q$, 0, 'otro miembro no ve la notificación ajena');
  perform t.as_super();
  delete from public.notifications where title = 'Solo para Carla';
end $$;
