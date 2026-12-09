-- Escalada de privilegios, protección del último admin, invitaciones y creación de empresas.
do $$
declare tok text; tok2 text; tok3 text; v_new uuid := gen_random_uuid(); v_new2 uuid := gen_random_uuid(); cid uuid; ruc_ok text := app.ruc_complete('2099999990'); ruc_t text := (select ruc from public.companies where id = t.c('T'));
begin
  ---------------------------------------------------------------- escalada de privilegios
  perform t.as_user('bruno');
  perform t.assert(t.affected(format($q$update public.memberships set role = 'admin' where user_id = %L$q$, t.u('bruno'))) = 0, 'un supervisor no puede ascenderse a admin');
  perform t.throws(format($q$insert into public.memberships (company_id, user_id, role) values (%L, %L, 'admin')$q$, t.c('P'), t.u('bruno')),
                   'nadie puede crearse una membresía directamente', '42501');
  perform t.as_user('carla');
  perform t.assert(t.affected(format($q$update public.memberships set role = 'admin' where user_id = %L$q$, t.u('carla'))) = 0, 'un usuario de solo lectura no puede ascenderse');
  perform t.assert(t.affected(format($q$delete from public.memberships where company_id = %L$q$, t.c('T'))) = 0, 'un usuario de solo lectura no puede borrar membresías');
  perform t.as_user('ana');
  perform t.throws(format($q$insert into public.memberships (company_id, user_id, role) values (%L, %L, 'lectura')$q$, t.c('T'), t.u('diego')),
                   'ni siquiera un admin agrega usuarios sin invitación', '42501');

  ---------------------------------------------------------------- último admin
  perform t.throws(format($q$update public.memberships set role = 'lectura' where user_id = %L and company_id = %L$q$, t.u('ana'), t.c('T')),
                   'un admin no puede cambiarse su propio rol', '42501', 'No puede cambiar su propio rol');
  perform t.throws(format($q$delete from public.memberships where user_id = %L and company_id = %L$q$, t.u('ana'), t.c('T')),
                   'no se puede eliminar al último admin', '23514', 'al menos un administrador');
  perform t.as_super();
  perform t.throws(format($q$update public.memberships set status = 'suspendido' where user_id = %L and company_id = %L$q$, t.u('ana'), t.c('T')),
                   'no se puede suspender al último admin (ni siquiera con acceso total)', '23514', 'al menos un administrador');
  ---------------------------------------------------------------- invitaciones
  perform t.as_user('bruno');
  perform t.throws(format($q$select public.invite_member(%L, 'a@example.test', 'lectura')$q$, t.c('T')), 'un supervisor no puede invitar', '42501');
  perform t.as_user('ana');
  tok := public.invite_member(t.c('T'), 'Nueva.Persona@example.test', 'lectura');
  perform t.assert(length(tok) = 48, 'el token de invitación tiene 48 caracteres');
  perform t.assert_cnt(format($q$select count(*) from public.invitations where token_hash = %L$q$, tok), 0, 'el token en claro NO se guarda');
  perform t.assert_cnt(format($q$select count(*) from public.invitations where token_hash = encode(extensions.digest(%L, 'sha256'), 'hex')$q$, tok), 1, 'solo se guarda el hash SHA-256');
  perform t.throws(format($q$select public.invite_member(%L, 'z@example.test', 'superadmin')$q$, t.c('T')), 'rol de invitación inválido', '23514');
  perform t.as_user('bruno');
  perform t.assert_cnt('select count(*) from public.invitations', 0, 'un supervisor no ve invitaciones');

  perform t.as_super();
  insert into auth.users (id, email) values (v_new, 'nueva.persona@example.test');
  perform t.as_uid(v_new);
  perform t.assert_cnt('select count(*) from public.workers', 0, 'antes de aceptar no ve nada');
  perform t.assert(public.accept_invitation(tok) = t.c('T'), 'aceptar la invitación devuelve la empresa');
  perform t.assert((select role from public.memberships where user_id = v_new) = 'lectura', 'queda con el rol invitado');
  perform t.assert_cnt($q$select count(*) from public.workers where doc_number like '4%'$q$, 34, 'tras aceptar ve los datos de la empresa');
  perform t.throws(format($q$select public.accept_invitation(%L)$q$, tok), 'una invitación solo se acepta una vez', '22023', 'inválida o vencida');

  -- vencida
  perform t.as_user('ana');
  tok2 := public.invite_member(t.c('T'), 'nueva.persona@example.test', 'supervisor_sst');
  perform t.as_super();
  update public.invitations set expires_at = now() - interval '1 day' where token_hash = encode(extensions.digest(tok2, 'sha256'), 'hex');
  perform t.as_uid(v_new);
  perform t.throws(format($q$select public.accept_invitation(%L)$q$, tok2), 'una invitación vencida no se acepta', '22023', 'inválida o vencida');

  -- correo distinto
  perform t.as_user('ana');
  tok3 := public.invite_member(t.c('T'), 'otra.persona@example.test', 'admin');
  perform t.as_user('carla');
  perform t.throws(format($q$select public.accept_invitation(%L)$q$, tok3), 'otra persona no puede usar una invitación ajena', '22023', 'inválida o vencida');
  perform t.throws($q$select public.accept_invitation('token-inventado')$q$, 'un token inventado no sirve', '22023');

  ---------------------------------------------------------------- crear empresa
  perform t.as_super();
  insert into auth.users (id, email) values (v_new2, 'fundadora@example.test');
  perform t.as_uid(v_new2);
  perform t.throws($q$select public.create_company('Mi Empresa', '20123456789')$q$, 'RUC con dígito verificador incorrecto', '22023', 'RUC');
  perform t.throws(format($q$select public.create_company('Mi Empresa', %L, null, null, 5, 'regimen_raro')$q$, ruc_ok), 'régimen inválido', '23514');
  perform t.throws(format($q$select public.create_company('A', %L)$q$, ruc_ok), 'nombre demasiado corto', '23514');
  perform t.throws(format($q$select public.create_company('Duplicada SAC', %L)$q$, ruc_t), 'RUC repetido', '23505', 'Ya existe');
  cid := public.create_company('Mi Empresa de Prueba S.A.C.', ruc_ok, 'Mi Empresa', 'Comercio', 70, 'general');
  perform t.assert(cid is not null, 'se crea la empresa');
  perform t.assert_cnt('select count(*) from public.companies', 1, 'la fundadora ve solo su empresa');
  perform t.assert((select role from public.memberships where company_id = cid and user_id = v_new2) = 'admin', 'queda como admin');
  perform t.assert((select plan from public.subscriptions where company_id = cid) = 'empresa', 'plan sugerido según trabajadores declarados');
  perform t.assert((select worker_limit from public.subscriptions where company_id = cid) = 120, 'límite de trabajadores del plan');
  perform t.assert_cnt(format('select count(*) from public.alert_rules where company_id = %L', cid), 1, 'se crean las reglas de alerta 30/15/7');
  perform t.assert((select days_before from public.alert_rules where company_id = cid) = '{30,15,7}', 'alertas por defecto 30/15/7 días');
  perform t.assert(t.affected(format($q$insert into public.workers (company_id, doc_number, first_name, last_name) values (%L, '12312312', 'Primera', 'Persona')$q$, cid)) = 1, 'la fundadora registra trabajadores');
  perform t.assert_cnt(format('select count(*) from public.workers where company_id = %L', t.c('T')), 0, 'la nueva empresa no ve datos ajenos');

  -- con un segundo admin sí se puede relevar al primero
  perform t.as_user('ana');
  perform t.assert(t.affected(format($q$update public.memberships set role = 'admin' where user_id = %L and company_id = %L$q$, t.u('carla'), t.c('T'))) = 1, 'un admin puede nombrar a otro admin');
  perform t.as_user('carla');
  perform t.assert(t.affected(format($q$update public.memberships set role = 'supervisor_sst' where user_id = %L and company_id = %L$q$, t.u('ana'), t.c('T'))) = 1, 'con 2 admins se puede relevar a uno');
  perform t.throws(format($q$update public.memberships set role = 'lectura' where user_id = %L and company_id = %L$q$, t.u('carla'), t.c('T')),
                   'el nuevo admin tampoco puede degradarse a sí mismo', '42501');
  perform t.as_super();

end $$;
