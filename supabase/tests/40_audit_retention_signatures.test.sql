-- Auditoría inmutable, retención legal, borrado lógico, firmas inmutables e integridad entre empresas.
do $$
declare att uuid; att2 uuid; n bigint; w uuid; w_p uuid; doc uuid; n0 bigint; aid bigint;
begin
  ---------------------------------------------------------------- auditoría
  perform t.as_user('ana');
  perform t.assert(t.affected(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '77777771', 'Original', 'Prueba')$q$, t.c('T'))) = 1, 'ana registra un trabajador');
  perform t.assert((select count(*) from public.audit_log where table_name = 'workers' and action = 'INSERT' and user_id = t.u('ana') and new_data ->> 'doc_number' = '77777771') = 1, 'el INSERT queda auditado con usuario y datos');
  perform t.assert(t.affected($q$update public.workers set first_name = 'Cambiado' where doc_number = '77777771'$q$) = 1, 'ana edita el trabajador');
  perform t.assert((select changed_fields from public.audit_log where table_name = 'workers' and action = 'UPDATE' and old_data ->> 'first_name' = 'Original' order by id desc limit 1) = array['first_name'],
                   'el UPDATE audita solo los campos cambiados');
  perform t.assert((select new_data ->> 'first_name' from public.audit_log where table_name = 'workers' and action = 'UPDATE' and old_data ->> 'first_name' = 'Original' order by id desc limit 1) = 'Cambiado', 'valor anterior y nuevo registrados');
  n0 := (select count(*) from public.audit_log);
  perform t.affected($q$update public.workers set first_name = first_name where doc_number = '77777771'$q$);
  perform t.assert((select count(*) from public.audit_log) = n0, 'una actualización sin cambios reales no ensucia la bitácora');
  perform t.assert(t.affected($q$update public.workers set deleted_at = now() where doc_number = '77777771'$q$) = 1, 'borrado lógico de un trabajador');
  perform t.assert((select 'deleted_at' = any(changed_fields) from public.audit_log where table_name = 'workers' and action = 'UPDATE' order by id desc limit 1), 'el borrado lógico queda auditado');
  perform t.assert(t.affected($q$update public.workers set deleted_at = null where doc_number = '77777771'$q$) = 1, 'se puede restaurar');
  perform t.as_user('diego');
  perform t.assert_cnt(format('select count(*) from public.audit_log where company_id = %L', t.c('T')), 0, 'la bitácora de una empresa no es visible para otra');
  perform t.assert((select count(*) from public.audit_log where company_id = t.c('P')) > 0, 'cada admin ve su propia bitácora');

  perform t.as_user('ana');
  perform t.throws('update public.audit_log set action = ''INSERT''', 'authenticated no puede modificar la bitácora', '42501');
  perform t.throws('delete from public.audit_log', 'authenticated no puede borrar la bitácora', '42501');
  perform t.throws($q$insert into public.audit_log (table_name, action) values ('workers', 'INSERT')$q$, 'authenticated no puede escribir en la bitácora', '42501');
  perform t.as_super();
  perform t.throws('update public.audit_log set action = ''DELETE''', 'ni con acceso total se modifica la bitácora', '42501', 'no se puede modificar');
  perform t.throws('delete from public.audit_log', 'ni con acceso total se borra la bitácora', '42501', 'no se puede modificar');
  perform t.throws('truncate public.audit_log', 'ni se vacía', '42501', 'no se puede modificar');

  ---------------------------------------------------------------- sin borrado físico
  perform t.as_user('ana');
  perform t.throws('delete from public.workers', 'no hay borrado físico de trabajadores', '42501');
  perform t.throws('delete from public.incidents', 'no hay borrado físico de accidentes', '42501');

  ---------------------------------------------------------------- retención legal
  perform t.as_super();
  update public.incidents set created_at = created_at - interval '400 days' where company_id = t.c('T');
  update public.trainings set created_at = created_at - interval '400 days' where company_id = t.c('T');
  update public.worker_documents set created_at = created_at - interval '400 days' where company_id = t.c('T');
  perform t.as_user('ana');
  perform t.throws($q$update public.incidents set deleted_at = now() where kind = 'accidente_trabajo'$q$, 'un accidente no se puede eliminar antes de 10 años', '23514', 'conservarse al menos 10 años');
  perform t.throws($q$update public.trainings set deleted_at = now() where status = 'realizada'$q$, 'una capacitación realizada no se elimina antes de 5 años', '23514', 'conservarse al menos 5 años');
  perform t.throws($q$update public.worker_documents set deleted_at = now() where type_code = 'emo_periodico'$q$, 'un EMO no se elimina antes de 20 años', '23514', 'conservarse al menos 20 años');
  doc := (select id from public.worker_documents where type_code = 'dni' and company_id = t.c('T') limit 1);
  perform t.assert(t.affected(format($q$update public.worker_documents set deleted_at = now() where id = %L$q$, doc)) = 1, 'un DNI con más de 5 años de antigüedad sí puede retirarse');
  perform t.assert(t.affected(format($q$update public.worker_documents set deleted_at = null where id = %L$q$, doc)) = 1, 'y puede restaurarse');
  perform t.assert(t.affected($q$update public.workers set deleted_at = now() where doc_number = '77777771'$q$) = 1, 'un trabajador sin registros legales puede darse de baja lógica');
  -- ventana de 24 h para corregir errores de carga
  perform t.assert(t.affected(format($q$insert into public.trainings (company_id, topic, held_on) values (%L, 'Cargada por error', current_date)$q$, t.c('T'))) = 1, 'ana crea una capacitación por error');
  perform t.assert(t.affected($q$update public.trainings set deleted_at = now() where topic = 'Cargada por error'$q$) = 1, 'un error recién cargado (menos de 24 h) puede anularse');

  ---------------------------------------------------------------- firmas inmutables
  att := (select id from public.training_attendees where signed_at is not null and company_id = t.c('T') limit 1);
  perform t.throws(format($q$update public.training_attendees set signature_hash = 'otro' where id = %L$q$, att), 'no se puede cambiar el hash de una firma', '23514', 'firmado');
  perform t.throws(format($q$update public.training_attendees set signature_path = 'x.png' where id = %L$q$, att), 'no se puede cambiar la imagen de la firma', '23514', 'firmado');
  perform t.throws(format($q$update public.training_attendees set signed_at = null where id = %L$q$, att), 'no se puede retirar una firma', '23514', 'firmado');
  perform t.throws(format($q$update public.training_attendees set attended = false where id = %L$q$, att), 'no se puede alterar la asistencia firmada', '23514', 'firmado');
  perform t.throws(format($q$update public.training_attendees set deleted_at = now() where id = %L$q$, att), 'no se puede anular un registro firmado', '23514', 'firmado');

  att2 := (select a.id from public.training_attendees a join public.trainings tr on tr.id = a.training_id
            where tr.status = 'programada' and a.signed_at is null and a.company_id = t.c('T') limit 1);
  perform t.throws(format($q$update public.training_attendees set signed_at = now() where id = %L$q$, att2), 'firmar exige imagen y hash de la firma', '23514');
  perform t.as_user('bruno');
  perform t.assert(t.affected(format($q$update public.training_attendees set attended = true, signed_at = now(), signature_path = 'a/b/firmas/x.png', signature_hash = 'abc123' where id = %L$q$, att2)) = 1, 'un registro sin firma sí puede firmarse');
  perform t.throws(format($q$update public.training_attendees set signature_hash = 'zzz' where id = %L$q$, att2), 'y desde ese momento queda bloqueado', '23514', 'firmado');

  att := (select id from public.epp_deliveries where signed_at is not null and company_id = t.c('T') limit 1);
  perform t.throws(format($q$update public.epp_deliveries set delivered_on = current_date - 1 where id = %L$q$, att), 'no se puede cambiar la fecha de una entrega de EPP firmada', '23514', 'firmado');
  perform t.throws(format($q$update public.epp_deliveries set signature_hash = 'x' where id = %L$q$, att), 'no se puede alterar la firma de una entrega de EPP', '23514', 'firmado');

  ---------------------------------------------------------------- integridad entre empresas (FK compuestas; ni siquiera con acceso total)
  perform t.as_super();
  w := (select id from public.workers where company_id = t.c('T') limit 1);
  w_p := (select id from public.workers where company_id = t.c('P') limit 1);
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name, site_id) values (%L, '66666661', 'X', 'Y', (select id from public.sites where company_id = %L limit 1))$q$, t.c('T'), t.c('P')),
                   'un trabajador no puede apuntar a una sede de otra empresa', '23503');
  perform t.throws(format($q$insert into public.training_attendees (company_id, training_id, worker_id) values (%L, (select id from public.trainings where company_id = %L limit 1), %L)$q$, t.c('T'), t.c('T'), w_p),
                   'una asistencia no puede usar un trabajador de otra empresa', '23503');
  perform t.throws(format($q$insert into public.training_attendees (company_id, training_id, worker_id) values (%L, (select id from public.trainings where company_id = %L limit 1), %L)$q$, t.c('T'), t.c('P'), w),
                   'una asistencia no puede colgar de una capacitación de otra empresa', '23503');
  perform t.throws(format($q$insert into public.contracts (company_id, worker_id, kind, start_date) values (%L, %L, 'indeterminado', current_date)$q$, t.c('P'), w),
                   'un contrato no puede apuntar a un trabajador de otra empresa', '23503');

  ---------------------------------------------------------------- restricciones de datos
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '40000001', 'Duplicado', 'DNI')$q$, t.c('T')), 'DNI repetido en la misma empresa', '23505');
  perform t.assert(t.affected(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '40000001', 'Mismo', 'DNI en otra empresa')$q$, t.c('P'))) = 1, 'el mismo DNI sí puede existir en otra empresa');
  perform t.throws(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '1234', 'Corto', 'DNI')$q$, t.c('T')), 'DNI con formato inválido', '23514');
  perform t.throws(format($q$insert into public.iperc_rows (company_id, matrix_id, activity, hazard, risk, probability, severity) values (%L, (select id from public.iperc_matrices where company_id = %L limit 1), 'a', 'b', 'c', 6, 1)$q$, t.c('T'), t.c('T')), 'probabilidad fuera de 1–5', '23514');
  perform t.assert((select risk_score from public.iperc_rows where company_id = t.c('T') and probability = 4 and severity = 4 limit 1) = 16, 'el nivel de riesgo (P×S) se calcula solo');
  perform t.throws(format($q$insert into public.companies (name, ruc) values ('Sin RUC valido', '20000000000')$q$), 'RUC inválido en companies', '23514');

  ---------------------------------------------------------------- el plan NUNCA bloquea registros legales
  update public.subscriptions set worker_limit = 1, status = 'past_due' where company_id = t.c('T');
  perform t.as_user('ana');
  perform t.assert(t.affected(format($q$insert into public.incidents (company_id, kind, occurred_at, description) values (%L, 'incidente', now(), 'Registro con plan vencido')$q$, t.c('T'))) = 1, 'con plan vencido y límite superado igual se puede registrar un accidente');
  perform t.assert(t.affected(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '55555551', 'Más', 'Allá del límite')$q$, t.c('T'))) = 1, 'el límite del plan es solo informativo');
end $$;
