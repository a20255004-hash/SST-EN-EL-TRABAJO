-- Storage: bucket privado "documents" con ruta {company_id}/{worker_id}/{carpeta}/{archivo}.
do $$
declare w1 uuid; w2 uuid; T text := t.c('T')::text; P text := t.c('P')::text;
begin
  w1 := (select id from public.workers where company_id = t.c('T') limit 1);
  w2 := (select id from public.workers where company_id = t.c('P') limit 1);
  perform t.as_super();
  insert into storage.objects (bucket_id, name) values
    ('documents', T || '/' || w1 || '/identidad/dni.pdf'),
    ('documents', T || '/' || w1 || '/salud/emo.pdf'),
    ('documents', T || '/' || w1 || '/rrhh/contrato.pdf'),
    ('documents', T || '/' || w1 || '/firmas/f1.png'),
    ('documents', P || '/' || w2 || '/identidad/dni.pdf'),
    ('documents', P || '/' || w2 || '/salud/emo.pdf'),
    ('documents', 'no-es-uuid/x/identidad/a.pdf');

  perform t.as_user('ana');
  perform t.assert_cnt('select count(*) from storage.objects', 4, 'admin de Taller ve sus 4 archivos y ninguno de Panadería');
  perform t.as_user('bruno');
  perform t.assert_cnt(format($q$select count(*) from storage.objects where name like %L$q$, T || '/%'), 3, 'supervisor ve identidad, salud y firmas de Taller (no RR. HH.)');
  perform t.assert_cnt(format($q$select count(*) from storage.objects where name like %L$q$, P || '/%'), 1, 'solo lectura en Panadería: ve identidad pero no salud');
  perform t.as_user('carla');
  perform t.assert_cnt('select count(*) from storage.objects', 2, 'solo lectura ve identidad y firmas, nunca salud ni RR. HH.');
  perform t.as_user('diego');
  perform t.assert_cnt('select count(*) from storage.objects', 2, 'admin de Panadería ve solo los de Panadería');
  perform t.as_user('elena');
  perform t.assert_cnt(format($q$select count(*) from storage.objects where name like %L$q$, T || '/%'), 0, 'supervisora de Panadería no ve Taller');
  perform t.assert_cnt($q$select count(*) from storage.objects where name like 'no-es-uuid%'$q$, 0, 'rutas que no empiezan por un id de empresa son invisibles');

  -- escritura
  perform t.as_user('bruno');
  perform t.assert(t.affected(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, T || '/' || w1 || '/identidad/nuevo.pdf')) = 1, 'supervisor sube documentos de legajo');
  perform t.assert(t.affected(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, T || '/' || w1 || '/salud/emo2.pdf')) = 1, 'supervisor sube EMO');
  perform t.throws(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, T || '/' || w1 || '/rrhh/c2.pdf'), 'supervisor NO sube documentos de RR. HH.', '42501');
  perform t.throws(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, P || '/' || w2 || '/identidad/x.pdf'), 'solo lectura no sube nada', '42501');
  perform t.as_user('carla');
  perform t.throws(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, T || '/' || w1 || '/identidad/x.pdf'), 'lectura no sube archivos', '42501');
  perform t.as_user('ana');
  perform t.assert(t.affected(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, T || '/' || w1 || '/rrhh/c3.pdf')) = 1, 'admin sube documentos de RR. HH.');
  perform t.throws(format($q$insert into storage.objects (bucket_id, name) values ('documents', %L)$q$, P || '/' || w2 || '/identidad/intruso.pdf'), 'admin de Taller no sube a Panadería', '42501');
  perform t.throws($q$insert into storage.objects (bucket_id, name) values ('documents', 'cualquier/ruta/identidad/x.pdf')$q$, 'rutas sin empresa válida no se aceptan', '42501');

  -- las firmas no se sobrescriben; nada se borra desde la app
  perform t.assert(t.affected($q$update storage.objects set name = name where name like '%/firmas/%'$q$) = 0, 'una firma subida no puede sobrescribirse');
  perform t.assert(t.affected($q$update storage.objects set name = name where name like '%/identidad/dni.pdf'$q$) = 1, 'un documento normal sí puede reemplazarse');
  perform t.assert(t.affected($q$delete from storage.objects$q$) = 0, 'no hay borrado de archivos desde la app');
end $$;
