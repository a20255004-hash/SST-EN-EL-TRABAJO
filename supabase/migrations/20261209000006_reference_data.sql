-- 0006 · Datos de referencia (catálogos). REFERENCIALES: deben ser revisados por un abogado / especialista SST.
-- Retenciones tomadas como mínimo orientativo (R.M. 050-2013-TR y normas laborales); confirme antes de depender de ellas.

insert into public.document_types (code, label, category, requires_expiry, health_data, hr_only, retention_years, note) values
 ('dni',            'DNI / documento de identidad',               'identidad',    true,  false, false, 5,  null),
 ('contrato',       'Contrato de trabajo',                        'contrato',     false, false, true,  5,  'Solo administración (RR. HH.)'),
 ('cv',             'Hoja de vida',                               'otros',        false, false, false, 5,  null),
 ('antecedentes',   'Antecedentes policiales / penales',          'identidad',    true,  false, false, 5,  null),
 ('emo_ingreso',    'EMO de ingreso (aptitud)',                   'salud',        true,  true,  false, 20, 'Registrar solo aptitud; NUNCA diagnósticos'),
 ('emo_periodico',  'EMO periódico (aptitud)',                    'salud',        true,  true,  false, 20, 'Registrar solo aptitud; NUNCA diagnósticos'),
 ('emo_retiro',     'EMO de retiro (aptitud)',                    'salud',        true,  true,  false, 20, 'Registrar solo aptitud; NUNCA diagnósticos'),
 ('induccion',      'Constancia de inducción SST',                'capacitacion', false, false, false, 5,  null),
 ('capacitacion',   'Constancia de capacitación',                 'capacitacion', false, false, false, 5,  null),
 ('epp_entrega',    'Registro de entrega de EPP',                 'sst',          false, false, false, 5,  null),
 ('sctr',           'SCTR / póliza de riesgo',                    'sst',          true,  false, false, 5,  null),
 ('seguro_vida',    'Seguro de vida ley',                         'sst',          true,  false, false, 5,  null),
 ('licencia',       'Licencia de conducir / certificación de equipos', 'sst',     true,  false, false, 5,  null),
 ('certificado',    'Certificado técnico (trabajo en altura, espacios confinados, etc.)', 'sst', true, false, false, 5, null),
 ('otro',           'Otro documento',                             'otros',        false, false, false, 5,  null);

-- Reglas laborales para RECORDATORIOS (no se calcula planilla).
insert into public.labor_rules (regime, concept, months, days_entitled, applies, description) values
 ('general',         'cts',          '{5,11}', null, true,  'CTS: depósito en mayo (periodo nov–abr) y noviembre (periodo may–oct).'),
 ('general',         'gratificacion','{7,12}', null, true,  'Gratificaciones: julio (Fiestas Patrias) y diciembre (Navidad).'),
 ('general',         'vacaciones',   null,     30,   true,  'Vacaciones: 30 días calendario por año completo de servicios.'),
 ('general',         'utilidades',   '{3}',    null, true,  'Participación en utilidades según actividad y número de trabajadores; verificar con contador.'),
 ('pequena_empresa', 'cts',          '{5,11}', null, true,  'CTS medio sueldo por año (régimen laboral especial). Confirmar condiciones vigentes.'),
 ('pequena_empresa', 'gratificacion','{7,12}', null, true,  'Gratificaciones: media remuneración (régimen especial). Confirmar condiciones vigentes.'),
 ('pequena_empresa', 'vacaciones',   null,     15,   true,  'Vacaciones: 15 días calendario por año. Confirmar condiciones vigentes.'),
 ('pequena_empresa', 'utilidades',   '{3}',    null, true,  'Verificar con contador según actividad y número de trabajadores.'),
 ('microempresa',    'cts',          null,     null, false, 'La microempresa acogida al régimen especial no paga CTS. Confirmar acogimiento y vigencia.'),
 ('microempresa',    'gratificacion',null,     null, false, 'La microempresa acogida al régimen especial no paga gratificaciones. Confirmar acogimiento y vigencia.'),
 ('microempresa',    'vacaciones',   null,     15,   true,  'Vacaciones: 15 días calendario por año. Confirmar condiciones vigentes.'),
 ('microempresa',    'utilidades',   null,     null, false, 'Verificar con contador.');

-- Mapa de obligaciones (Ley 29783 y reglamento D.S. 005-2012-TR). Orientativo.
insert into public.obligations_catalog (code, title, description, category, min_workers, frequency, legal_basis, weight) values
 ('politica_sst',      'Política de seguridad y salud en el trabajo', 'Documento firmado por la alta dirección y comunicado a los trabajadores.', 'documentos', 1, 'Revisión anual', 'Ley 29783, art. 22–23', 4),
 ('rit',               'Reglamento Interno de Trabajo',               'Obligatorio desde 100 trabajadores; recomendable antes.', 'documentos', 100, 'Cuando cambie', 'D.S. 039-91-TR', 2),
 ('riesgos_iperc',     'Matriz IPERC vigente',                        'Identificación de peligros, evaluación de riesgos y controles por puesto o área.', 'riesgos', 1, 'Anual o ante cambios', 'Ley 29783, art. 57; D.S. 005-2012-TR', 5),
 ('plan_anual',        'Plan anual de SST aprobado',                  'Programa con actividades, responsables y cronograma.', 'gestion', 1, 'Anual', 'D.S. 005-2012-TR, art. 32', 5),
 ('supervisor_sst',    'Supervisor de SST (menos de 20 trabajadores)','Designación de un supervisor de seguridad y salud.', 'gestion', 1, 'Cada 2 años', 'Ley 29783, art. 30', 4),
 ('comite_sst',        'Comité de SST (20 o más trabajadores)',       'Constitución del comité paritario y actas de reunión mensuales.', 'gestion', 20, 'Reunión mensual', 'Ley 29783, art. 29', 5),
 ('capacitaciones',    'Mínimo 4 capacitaciones al año',              'Capacitaciones en SST con registro de asistencia.', 'capacitacion', 1, 'Trimestral (mín. 4/año)', 'Ley 29783, art. 35 (g)', 5),
 ('induccion',         'Inducción a trabajadores nuevos',             'Capacitación de ingreso antes de iniciar labores.', 'capacitacion', 1, 'Al ingreso', 'Ley 29783, art. 35', 3),
 ('emo',               'Exámenes médicos ocupacionales',              'EMO de ingreso, periódico y retiro según el puesto.', 'salud', 1, 'Según puesto (anual por defecto)', 'R.M. 312-2011/MINSA', 5),
 ('epp',               'Entrega de EPP con registro firmado',         'Dotación de equipos de protección personal y constancia de entrega.', 'riesgos', 1, 'Según vida útil', 'Ley 29783, art. 60', 4),
 ('registro_accidentes','Registro de accidentes e incidentes',        'Registro de accidentes de trabajo, incidentes y enfermedades ocupacionales.', 'registros', 1, 'Permanente', 'R.M. 050-2013-TR', 4),
 ('inspecciones',      'Inspecciones de seguridad',                   'Inspecciones internas programadas con seguimiento de hallazgos.', 'riesgos', 1, 'Según plan', 'R.M. 050-2013-TR', 3),
 ('simulacros',        'Simulacros de emergencia',                    'Al menos un simulacro de emergencia al año con registro.', 'emergencias', 1, 'Anual (mín. 1)', 'R.M. 050-2013-TR', 4),
 ('plan_emergencia',   'Plan de contingencia / emergencia',           'Procedimientos de respuesta ante sismo, incendio y evacuación.', 'emergencias', 1, 'Anual', 'D.S. 005-2012-TR', 4),
 ('mapa_riesgos',      'Mapa de riesgos y señalización',              'Mapa de riesgos expuesto y señalización de seguridad.', 'riesgos', 1, 'Anual', 'Ley 29783, art. 57', 3),
 ('sctr',              'SCTR (actividades de riesgo)',                'Seguro complementario de trabajo de riesgo cuando corresponda.', 'salud', 1, 'Vigencia continua', 'Ley 26790; D.S. 003-98-SA', 3),
 ('auditoria',         'Auditoría del sistema de gestión SST',        'Revisión periódica del sistema por la alta dirección.', 'gestion', 1, 'Anual', 'Ley 29783, art. 43', 2);
