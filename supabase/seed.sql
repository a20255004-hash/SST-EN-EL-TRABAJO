-- ═══════════════════════════════════════════════════════════════════════════
--  SEED · DATOS 100 % FICTICIOS · SOLO PARA DESARROLLO Y PRUEBAS
--  NUNCA ejecutar en producción: crea usuarios con contraseñas de demostración.
--  Dos empresas: "Taller Metálico Andes S.A.C." (34 trabajadores) y "Panadería Dulce Hogar E.I.R.L." (12).
--  Todas las fechas son relativas a la fecha de hoy para que el semáforo de vencimientos siempre tenga variedad.
--  RUC generados con dígito verificador válido pero inexistentes; correos @example.test (dominio reservado).
-- ═══════════════════════════════════════════════════════════════════════════

do $$ begin
  if exists (select 1 from public.companies) then
    raise exception 'El seed solo se ejecuta sobre una base vacía (protección contra uso accidental).';
  end if;
end $$;

-- ───── Usuarios de demostración (contraseña: Demo1234!) ─────
-- UUID fijos para poder escribir pruebas deterministas.
insert into auth.users (id, email, encrypted_password, raw_user_meta_data, email_confirmed_at, aud, role)
select u.id, u.email, extensions.crypt('Demo1234!', extensions.gen_salt('bf')),
       jsonb_build_object('full_name', u.full_name), now(), 'authenticated', 'authenticated'
from (values
  ('00000000-0000-4000-8000-000000000001'::uuid, 'ana.admin@example.test',       'Ana Rojas Salazar'),
  ('00000000-0000-4000-8000-000000000002'::uuid, 'bruno.sst@example.test',       'Bruno Cárdenas Paredes'),
  ('00000000-0000-4000-8000-000000000003'::uuid, 'carla.lectura@example.test',   'Carla Mendoza Vargas'),
  ('00000000-0000-4000-8000-000000000004'::uuid, 'diego.admin@example.test',     'Diego Flores Quispe'),
  ('00000000-0000-4000-8000-000000000005'::uuid, 'elena.sst@example.test',       'Elena Huamán Torres')
) as u(id, email, full_name);

insert into auth.identities (user_id, provider_id, identity_data, provider)
select id, id::text, jsonb_build_object('sub', id::text, 'email', email), 'email' from auth.users;

-- ───── Empresas ─────
insert into public.companies (id, name, trade_name, ruc, industry, workers_declared, regime, address, district, province, department, phone, email, created_by) values
 ('a0000000-0000-4000-8000-000000000001', 'Taller Metálico Andes S.A.C.', 'Metálica Andes', app.ruc_complete('2051234567'),
  'Metalmecánica', 34, 'pequena_empresa', 'Av. Los Talleres 450', 'Ate', 'Lima', 'Lima', '01 555 0101', 'contacto@metalicaandes.example.test', '00000000-0000-4000-8000-000000000001'),
 ('a0000000-0000-4000-8000-000000000002', 'Panadería Dulce Hogar E.I.R.L.', 'Dulce Hogar', app.ruc_complete('2067654321'),
  'Panadería y pastelería', 12, 'microempresa', 'Jr. Las Flores 120', 'Villa El Salvador', 'Lima', 'Lima', '01 555 0202', 'hola@dulcehogar.example.test', '00000000-0000-4000-8000-000000000004');

insert into public.memberships (company_id, user_id, role) values
 ('a0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000001', 'admin'),
 ('a0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000002', 'supervisor_sst'),
 ('a0000000-0000-4000-8000-000000000001', '00000000-0000-4000-8000-000000000003', 'lectura'),
 ('a0000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000004', 'admin'),
 ('a0000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000005', 'supervisor_sst'),
 ('a0000000-0000-4000-8000-000000000002', '00000000-0000-4000-8000-000000000002', 'lectura');   -- Bruno: supervisor en una empresa, solo lectura en otra

insert into public.subscriptions (company_id, plan, status, worker_limit, trial_ends_at) values
 ('a0000000-0000-4000-8000-000000000001', 'crece',  'active', 60, null),
 ('a0000000-0000-4000-8000-000000000002', 'inicio', 'trial',  25, now() + interval '9 days');
insert into public.alert_rules (company_id) values
 ('a0000000-0000-4000-8000-000000000001'), ('a0000000-0000-4000-8000-000000000002');

-- ───── Sedes y puestos ─────
insert into public.sites (id, company_id, name, address, district, is_main) values
 ('b0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Planta Ate', 'Av. Los Talleres 450', 'Ate', true),
 ('b0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'Oficina San Isidro', 'Av. Canaval y Moreyra 300', 'San Isidro', false),
 ('b0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000002', 'Local principal', 'Jr. Las Flores 120', 'Villa El Salvador', true);

insert into public.positions (id, company_id, name, risk_level, emo_months) values
 ('c0000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Soldador', 'alto', 12),
 ('c0000000-0000-4000-8000-000000000002', 'a0000000-0000-4000-8000-000000000001', 'Tornero', 'alto', 12),
 ('c0000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'Operario de almacén', 'medio', 12),
 ('c0000000-0000-4000-8000-000000000004', 'a0000000-0000-4000-8000-000000000001', 'Administrativo', 'bajo', 24),
 ('c0000000-0000-4000-8000-000000000005', 'a0000000-0000-4000-8000-000000000001', 'Chofer', 'alto', 12),
 ('c0000000-0000-4000-8000-000000000006', 'a0000000-0000-4000-8000-000000000002', 'Panadero', 'medio', 12),
 ('c0000000-0000-4000-8000-000000000007', 'a0000000-0000-4000-8000-000000000002', 'Atención al cliente', 'bajo', 24),
 ('c0000000-0000-4000-8000-000000000008', 'a0000000-0000-4000-8000-000000000002', 'Repartidor', 'alto', 12);

-- ───── Trabajadores, legajo y contratos (función auxiliar temporal) ─────
create function pg_temp.seed_people(p_company uuid, p_n int, p_dni_prefix text, p_sites uuid[], p_positions uuid[], p_regime text)
returns void language plpgsql as $$
declare
  fn text[] := array['Luis','María','Carlos','Rosa','Jorge','Carmen','Juan','Ana','Pedro','Lucía','Miguel','Sofía','José','Elena','Víctor','Patricia','Raúl','Gladys','César','Milagros','Hugo','Yesenia','Walter','Karina','Óscar','Daniela','Edwin','Fiorella','Percy','Nataly','Manuel','Jhoana','Alberto','Rocío'];
  ln text[] := array['Quispe','Huamán','Flores','Rojas','Mamani','Chávez','Condori','Torres','Vargas','Castillo','Ramos','Gutiérrez','Paredes','Salazar','Ccori','Cárdenas','Mendoza','Espinoza'];
  n int; w uuid; pos uuid; off int; risk text; st text; hire date; hn int;
begin
  for n in 1..p_n loop
    w := gen_random_uuid();
    pos := p_positions[1 + (n % array_length(p_positions, 1))];
    st := case when n > p_n - 2 then 'cesado' else 'activo' end;
    hire := current_date - ((n * 37) % 1500 + 30);
    insert into public.workers (id, company_id, site_id, position_id, doc_type, doc_number, first_name, last_name, second_last_name,
                                birth_date, sex, phone, email, hire_date, end_date, status, emergency_contact_name, emergency_contact_phone)
    values (w, p_company, p_sites[1 + (n % array_length(p_sites, 1))], pos, 'dni', p_dni_prefix || lpad(n::text, 7, '0'),
            fn[1 + (n % array_length(fn, 1))], ln[1 + (n % array_length(ln, 1))], ln[1 + ((n * 7) % array_length(ln, 1))],
            current_date - (365 * (22 + n % 30)) - n, case when n % 3 = 0 then 'F' else 'M' end,
            '9' || lpad((10000000 + n * 7919)::text, 8, '0'), 'trabajador' || n || '@example.test', hire,
            case when st = 'cesado' then current_date - (n % 40) - 5 end, st,
            'Contacto de ' || fn[1 + (n % array_length(fn, 1))], '9' || lpad((20000000 + n * 104729)::text, 8, '0'));

    if st = 'activo' then
      select risk_level into risk from public.positions where id = pos;
      -- DNI (vigente; no vence en la práctica, se registra para el legajo)
      insert into public.worker_documents (company_id, worker_id, type_code, title, issued_on, expires_on, file_name, mime_type, size_bytes, storage_path)
      values (p_company, w, 'dni', 'DNI', current_date - 3000, current_date + 1500 - n, 'dni.pdf', 'application/pdf', 120000, p_company || '/' || w || '/identidad/dni.pdf');
      -- EMO periódico: vencimientos escalonados para mostrar el semáforo
      off := case n % 8 when 0 then -20 when 1 then 5 when 2 then 12 when 3 then 25 else 60 + n * 5 end;
      insert into public.worker_documents (company_id, worker_id, type_code, title, issued_on, expires_on, aptitude, file_name, mime_type, size_bytes, storage_path)
      values (p_company, w, 'emo_periodico', 'EMO periódico', current_date + off - 365, current_date + off,
              case when n % 11 = 0 then 'apto_con_restricciones' else 'apto' end,
              'emo.pdf', 'application/pdf', 340000, p_company || '/' || w || '/salud/emo.pdf');
      -- Inducción (faltante en algunos para mostrar "documento faltante")
      if n % 9 <> 0 then
        insert into public.worker_documents (company_id, worker_id, type_code, title, issued_on, file_name, mime_type, size_bytes, storage_path)
        values (p_company, w, 'induccion', 'Constancia de inducción SST', hire + 1, 'induccion.pdf', 'application/pdf', 90000, p_company || '/' || w || '/sst/induccion.pdf');
      end if;
      -- SCTR en puestos de riesgo alto
      if risk = 'alto' then
        insert into public.worker_documents (company_id, worker_id, type_code, title, issued_on, expires_on)
        values (p_company, w, 'sctr', 'SCTR', current_date - 100, current_date + 265 - (n % 5) * 60);
      end if;
      -- Contrato (solo admin): algunos a plazo fijo próximos a vencer
      insert into public.contracts (company_id, worker_id, kind, start_date, end_date, base_salary, weekly_hours, notes)
      values (p_company, w, case when n % 6 = 0 then 'plazo_fijo' else 'indeterminado' end, hire,
              case when n % 6 = 0 then current_date + (n % 4) * 20 + 10 end,
              1130 + (n % 9) * 350, 48, 'Dato ficticio de demostración');
      -- Vacaciones pendientes / programadas
      if n % 4 = 0 then
        insert into public.vacations (company_id, worker_id, period_start, period_end, days_entitled, status, start_date, end_date, days_taken)
        values (p_company, w, hire, hire + 364, case when p_regime = 'general' then 30 else 15 end,
                case when n % 8 = 0 then 'programada' else 'pendiente' end,
                case when n % 8 = 0 then current_date + 45 end, case when n % 8 = 0 then current_date + 59 end, 0);
      end if;
      if n % 10 = 0 then
        insert into public.hr_events (company_id, worker_id, kind, occurred_on, description)
        values (p_company, w, case when n % 20 = 0 then 'falta' else 'tardanza' end, current_date - (n % 25), 'Registro de demostración');
      end if;
    end if;
  end loop;
end $$;

select pg_temp.seed_people('a0000000-0000-4000-8000-000000000001', 34, '4',
  array['b0000000-0000-4000-8000-000000000001'::uuid, 'b0000000-0000-4000-8000-000000000002'::uuid],
  array['c0000000-0000-4000-8000-000000000001'::uuid,'c0000000-0000-4000-8000-000000000002'::uuid,'c0000000-0000-4000-8000-000000000003'::uuid,'c0000000-0000-4000-8000-000000000004'::uuid,'c0000000-0000-4000-8000-000000000005'::uuid],
  'pequena_empresa');
select pg_temp.seed_people('a0000000-0000-4000-8000-000000000002', 12, '7',
  array['b0000000-0000-4000-8000-000000000003'::uuid],
  array['c0000000-0000-4000-8000-000000000006'::uuid,'c0000000-0000-4000-8000-000000000007'::uuid,'c0000000-0000-4000-8000-000000000008'::uuid],
  'microempresa');

-- ═════════ SST · Taller Metálico Andes (bastante ordenada, con algunos pendientes) ═════════
do $$
declare
  c uuid := 'a0000000-0000-4000-8000-000000000001';
  body uuid := gen_random_uuid(); plan uuid := gen_random_uuid(); mx uuid; tr uuid; dl uuid; inc uuid; ins uuid;
  w uuid; i int; yr int := extract(year from current_date)::int;
  epp_casco uuid := gen_random_uuid(); epp_lentes uuid := gen_random_uuid(); epp_guantes uuid := gen_random_uuid();
  epp_botas uuid := gen_random_uuid(); epp_careta uuid := gen_random_uuid();
  topics text[] := array['Uso correcto de EPP','Riesgos eléctricos y bloqueo (LOTO)','Prevención de incendios y uso de extintores','Ergonomía y manipulación manual de cargas'];
begin
  -- Comité de SST (34 trabajadores ≥ 20) y sus miembros
  insert into public.sst_bodies (id, company_id, kind, constituted_on, period_start, period_end, notes)
  values (body, c, 'comite', current_date - 240, current_date - 240, current_date + 490, 'Comité paritario constituido por elección (ficticio)');
  i := 0;
  for w in select id from public.workers where company_id = c and status = 'activo' order by doc_number limit 6 loop
    i := i + 1;
    insert into public.sst_members (company_id, body_id, worker_id, full_name, role, representing)
    select c, body, w, first_name || ' ' || last_name,
           (array['presidente','secretario','miembro_titular','miembro_titular','miembro_suplente','miembro_suplente'])[i],
           case when i % 2 = 0 then 'empleador' else 'trabajadores' end
    from public.workers where id = w;
  end loop;
  for i in 0..4 loop
    insert into public.sst_meetings (company_id, body_id, held_on, kind, agenda, agreements)
    values (c, body, current_date - 30 * i - 5, 'ordinaria', 'Revisión de accidentes, inspecciones y avance del plan anual.', 'Acuerdos de demostración.');
  end loop;

  -- Documentos de gestión
  insert into public.company_documents (company_id, kind, title, version, approved_on, valid_until) values
   (c, 'politica_sst',    'Política de SST',                    '2',  current_date - 200, current_date + 165),
   (c, 'plan_emergencia', 'Plan de contingencia y evacuación',  '1',  current_date - 330, current_date + 35),
   (c, 'mapa_riesgos',    'Mapa de riesgos – Planta Ate',       '1',  current_date - 120, current_date + 245);

  -- Mapa de obligaciones (estado por empresa)
  insert into public.company_obligations (company_id, obligation_code, status, due_on)
  select c, o.code,
         case when o.code in ('politica_sst','riesgos_iperc','plan_anual','comite_sst','epp','registro_accidentes','induccion') then 'cumplido'
              when o.code in ('capacitaciones','emo','inspecciones','simulacros') then 'en_curso'
              when o.code = 'rit' then 'no_aplica'
              else 'pendiente' end,
         case when o.code in ('simulacros','sctr') then current_date + 40 end
  from public.obligations_catalog o where o.min_workers <= 34 or o.code = 'rit';

  -- IPERC: 2 matrices
  mx := gen_random_uuid();
  insert into public.iperc_matrices (id, company_id, site_id, area, process, version, status, elaborated_on, review_due_on, approved_by_name)
  values (mx, c, 'b0000000-0000-4000-8000-000000000001', 'Taller de soldadura', 'Corte y soldadura de estructuras', 2, 'vigente', current_date - 150, current_date + 215, 'Ana Rojas Salazar');
  insert into public.iperc_rows (company_id, matrix_id, activity, hazard, risk, consequence, probability, severity, control_measures, residual_probability, residual_severity, responsible, due_on) values
   (c, mx, 'Soldadura al arco', 'Radiación UV y proyección de chispas', 'Quemaduras y daño ocular', 'Lesión incapacitante', 4, 4, 'Careta con filtro, mandil de cuero, biombos', 2, 3, 'Supervisor de planta', current_date + 20),
   (c, mx, 'Corte con amoladora', 'Disco en rotación', 'Cortes y proyección de partículas', 'Lesión grave', 3, 4, 'Guarda de disco, lentes y guantes anticorte', 2, 3, 'Supervisor de planta', null),
   (c, mx, 'Izaje de planchas', 'Carga suspendida', 'Atrapamiento y golpes', 'Lesión grave o fatal', 2, 5, 'Eslingas certificadas, señalero, área restringida', 1, 5, 'Jefe de planta', current_date - 10),
   (c, mx, 'Trabajo en turno extendido', 'Fatiga', 'Errores y accidentes', 'Lesión leve a moderada', 3, 3, 'Pausas activas y rotación de turnos', 2, 2, 'RR. HH.', current_date + 60);
  mx := gen_random_uuid();
  insert into public.iperc_matrices (id, company_id, site_id, area, process, version, status, elaborated_on, review_due_on)
  values (mx, c, 'b0000000-0000-4000-8000-000000000001', 'Almacén', 'Recepción y despacho', 1, 'borrador', current_date - 20, current_date + 345);
  insert into public.iperc_rows (company_id, matrix_id, activity, hazard, risk, consequence, probability, severity, control_measures, responsible) values
   (c, mx, 'Apilado manual', 'Carga excesiva', 'Lesión lumbar', 'Incapacidad temporal', 4, 3, 'Capacitación en levantamiento, ayudas mecánicas', 'Jefe de almacén'),
   (c, mx, 'Tránsito de montacargas', 'Colisión', 'Atropello', 'Lesión grave', 2, 5, 'Rutas demarcadas y velocidad limitada', 'Jefe de almacén');

  -- Plan anual + cronograma
  insert into public.annual_plans (id, company_id, year, status, approved_on) values (plan, c, yr, 'aprobado', date_trunc('year', current_date)::date + 14);
  insert into public.plan_activities (company_id, plan_id, title, category, month, responsible, status, done_on) values
   (c, plan, 'Capacitación: uso correcto de EPP',            'capacitacion', 2,  'Supervisor SST', 'hecha', date_trunc('year', current_date)::date + 50),
   (c, plan, 'Inspección de seguridad – planta',             'inspeccion',   3,  'Comité SST',     'hecha', date_trunc('year', current_date)::date + 80),
   (c, plan, 'Capacitación: bloqueo y etiquetado (LOTO)',    'capacitacion', 5,  'Supervisor SST', 'hecha', date_trunc('year', current_date)::date + 140),
   (c, plan, 'Simulacro de sismo',                            'simulacro',    6,  'Comité SST',     'pendiente', null),
   (c, plan, 'Exámenes médicos ocupacionales (EMO)',          'salud',        7,  'RR. HH.',        'en_curso', null),
   (c, plan, 'Capacitación: prevención de incendios',         'capacitacion', 9,  'Supervisor SST', 'hecha', null),
   (c, plan, 'Renovación de EPP',                             'epp',          10, 'Almacén',        'pendiente', null),
   (c, plan, 'Capacitación: ergonomía',                       'capacitacion', 11, 'Supervisor SST', 'pendiente', null),
   (c, plan, 'Revisión del plan anual y balance',             'documentos',   12, 'Gerencia',       'pendiente', null);

  -- Capacitaciones con firmas (3 realizadas, 1 programada)
  for i in 1..4 loop
    tr := gen_random_uuid();
    insert into public.trainings (id, company_id, topic, kind, held_on, duration_minutes, trainer, location, status, summary)
    values (tr, c, topics[i], 'capacitacion', case when i < 4 then current_date - (100 - i * 30) else current_date + 20 end,
            60, 'Bruno Cárdenas Paredes', 'Planta Ate', case when i < 4 then 'realizada' else 'programada' end, 'Capacitación de demostración');
    for w in select id from public.workers where company_id = c and status = 'activo' order by doc_number limit 18 loop
      insert into public.training_attendees (company_id, training_id, worker_id, attended, signed_at, signature_path, signature_hash)
      values (c, tr, w, i < 4,
              case when i < 4 then now() - make_interval(days => 100 - i * 30) end,
              case when i < 4 then c || '/' || w || '/firmas/capacitacion-' || tr || '.png' end,
              case when i < 4 then encode(extensions.digest(w::text || tr::text || 'demo', 'sha256'), 'hex') end);
    end loop;
  end loop;

  -- EPP
  insert into public.epp_catalog (id, company_id, name, standard, useful_life_months) values
   (epp_casco, c, 'Casco de seguridad', 'ANSI Z89.1', 36), (epp_lentes, c, 'Lentes de seguridad', 'ANSI Z87.1', 12),
   (epp_guantes, c, 'Guantes anticorte', 'EN 388', 6), (epp_botas, c, 'Botas con punta de acero', 'ASTM F2413', 12),
   (epp_careta, c, 'Careta de soldador', 'ANSI Z87.1', 24);
  for w in select id from public.workers where company_id = c and status = 'activo' order by doc_number limit 12 loop
    dl := gen_random_uuid();
    insert into public.epp_deliveries (id, company_id, worker_id, delivered_on, delivered_by, signed_at, signature_path, signature_hash)
    values (dl, c, w, current_date - 60, 'Almacén', now() - interval '60 days', c || '/' || w || '/firmas/epp-' || dl || '.png',
            encode(extensions.digest(w::text || dl::text || 'demo', 'sha256'), 'hex'));
    insert into public.epp_delivery_items (company_id, delivery_id, epp_id, quantity, size, replace_on) values
     (c, dl, epp_casco, 1, null, current_date + 1035), (c, dl, epp_lentes, 1, null, current_date + 305),
     (c, dl, epp_guantes, 2, 'M', current_date + 120), (c, dl, epp_botas, 1, '42', current_date + 305);
  end loop;

  -- Accidentes / incidentes
  select id into w from public.workers where company_id = c and status = 'activo' order by doc_number offset 3 limit 1;
  inc := gen_random_uuid();
  insert into public.incidents (id, company_id, kind, occurred_at, worker_id, site_id, description, severity, lost_days, status)
  values (inc, c, 'accidente_trabajo', now() - interval '75 days', w, 'b0000000-0000-4000-8000-000000000001',
          'Corte superficial en mano durante uso de amoladora (demostración).', 'leve', 2, 'cerrado');
  insert into public.investigations (company_id, incident_id, conducted_on, conducted_by, root_causes, conclusions)
  values (c, inc, current_date - 70, 'Comité SST', 'Guantes inadecuados para la tarea.', 'Se reemplazaron los guantes y se reforzó la capacitación.');
  insert into public.corrective_actions (company_id, source_kind, source_id, description, responsible, due_on, status, closed_on)
  values (c, 'incidente', inc, 'Reemplazar guantes por modelo anticorte nivel 5', 'Almacén', current_date - 50, 'cerrada', current_date - 55);
  inc := gen_random_uuid();
  insert into public.incidents (id, company_id, kind, occurred_at, site_id, description, severity, status)
  values (inc, c, 'incidente_peligroso', now() - interval '20 days', 'b0000000-0000-4000-8000-000000000001',
          'Caída de plancha durante izaje sin lesionados (demostración).', 'sin_lesion', 'en_investigacion');
  insert into public.corrective_actions (company_id, source_kind, source_id, description, responsible, due_on, status) values
   (c, 'incidente', inc, 'Reemplazar eslingas y certificar el equipo de izaje', 'Jefe de planta', current_date - 5, 'en_curso'),
   (c, 'inspeccion', null, 'Señalizar ruta de evacuación del segundo piso', 'Comité SST', current_date + 12, 'pendiente'),
   (c, 'iperc', null, 'Instalar biombos en estación de soldadura 2', 'Supervisor de planta', current_date + 30, 'pendiente');
  insert into public.incidents (company_id, kind, occurred_at, description, severity, status)
  values (c, 'incidente', now() - interval '140 days', 'Derrame de aceite en pasillo, sin lesiones (demostración).', 'sin_lesion', 'cerrado');

  -- Inspecciones y simulacro
  ins := gen_random_uuid();
  insert into public.inspections (id, company_id, site_id, kind, done_on, inspector, summary)
  values (ins, c, 'b0000000-0000-4000-8000-000000000001', 'interna', current_date - 45, 'Comité SST', 'Inspección general de planta (demostración).');
  insert into public.inspection_items (company_id, inspection_id, item, ok, observation) values
   (c, ins, 'Extintores vigentes y señalizados', true, null), (c, ins, 'Salidas de emergencia libres', false, 'Cajas bloqueando salida lateral'),
   (c, ins, 'Botiquín completo', true, null), (c, ins, 'Orden y limpieza', true, null);
  insert into public.drills (company_id, kind, held_on, participants_count, duration_minutes, observations)
  values (c, 'sismo', current_date - 200, 31, 12, 'Evacuación en 4 min 20 s (demostración).');

  insert into public.compliance_snapshots (company_id, computed_on, score, breakdown)
  values (c, current_date - 7, 71, '[{"codigo":"capacitaciones","nombre":"Capacitaciones del año","puntos":15,"maximo":20,"motivo":"3 de 4 realizadas"}]');
end $$;

-- ═════════ SST · Panadería Dulce Hogar (microempresa, mucho por mejorar) ═════════
do $$
declare
  c uuid := 'a0000000-0000-4000-8000-000000000002';
  body uuid := gen_random_uuid(); tr uuid := gen_random_uuid(); w uuid; yr int := extract(year from current_date)::int;
begin
  insert into public.sst_bodies (id, company_id, kind, constituted_on, period_start, period_end)
  values (body, c, 'supervisor', current_date - 400, current_date - 400, current_date + 330);
  select id into w from public.workers where company_id = c and status = 'activo' order by doc_number limit 1;
  insert into public.sst_members (company_id, body_id, worker_id, full_name, role, representing)
  select c, body, w, first_name || ' ' || last_name, 'supervisor', 'trabajadores' from public.workers where id = w;

  insert into public.company_obligations (company_id, obligation_code, status)
  select c, o.code, case when o.code in ('supervisor_sst','induccion') then 'cumplido' else 'pendiente' end
  from public.obligations_catalog o where o.min_workers <= 12;

  insert into public.company_documents (company_id, kind, title, version, approved_on, valid_until)
  values (c, 'politica_sst', 'Política de SST', '1', current_date - 500, current_date - 135);   -- vencida

  insert into public.trainings (id, company_id, topic, kind, held_on, duration_minutes, trainer, status)
  values (tr, c, 'Manipulación segura de hornos y prevención de quemaduras', 'capacitacion', current_date - 40, 45, 'Elena Huamán Torres', 'realizada');
  for w in select id from public.workers where company_id = c and status = 'activo' order by doc_number limit 8 loop
    insert into public.training_attendees (company_id, training_id, worker_id, attended, signed_at, signature_path, signature_hash)
    values (c, tr, w, true, now() - interval '40 days', c || '/' || w || '/firmas/capacitacion-' || tr || '.png',
            encode(extensions.digest(w::text || tr::text || 'demo', 'sha256'), 'hex'));
  end loop;

  insert into public.incidents (company_id, kind, occurred_at, description, severity, lost_days, status)
  values (c, 'accidente_trabajo', now() - interval '30 days', 'Quemadura leve en antebrazo al sacar bandeja (demostración).', 'leve', 1, 'abierto');
  insert into public.corrective_actions (company_id, source_kind, description, responsible, due_on, status)
  values (c, 'incidente', 'Comprar guantes térmicos largos para el horno', 'Diego Flores Quispe', current_date - 12, 'pendiente');

  insert into public.compliance_snapshots (company_id, computed_on, score, breakdown)
  values (c, current_date - 7, 32, '[{"codigo":"riesgos_iperc","nombre":"Matriz IPERC vigente","puntos":0,"maximo":25,"motivo":"No se ha registrado una matriz IPERC"}]');
end $$;
