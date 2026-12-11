import type { Semaforo } from '@/lib/format';
import { formatDate } from '@/lib/format';

/**
 * Biblioteca de plantillas referenciales. No son asesoría legal: deben ser revisadas por un abogado o un especialista en SST.
 * Los registros siguen la información mínima de la R.M. 050-2013-TR (formatos referenciales del MTPE); el procedimiento
 * de elección del Comité o Supervisor, la R.M. 245-2021-TR.
 *
 * Un texto puede llevar `[[campo]]`: se reemplaza por el dato de la empresa o por lo que escriba la persona.
 * Si falta, se deja una línea para completar a mano (nunca se inventa un dato).
 */
export type Bloque =
  | { t: 'h'; x: string }
  | { t: 'p'; x: string }
  | { t: 'li'; x: string[] }
  | { t: 'ol'; x: string[] }
  | { t: 'datos'; x: [string, string][] }
  | { t: 'tabla'; cols: string[]; filas: string[][] }
  | { t: 'firmas'; x: string[] }
  | { t: 'aviso'; x: string };

export type Campo = { id: string; label: string; ejemplo?: string; largo?: boolean };
export type CategoriaPlantilla = 'documentos' | 'actas' | 'registros' | 'comunicacion';
export type TipoPlantilla = 'Documento del sistema' | 'Registro obligatorio' | 'Acta' | 'Apoyo';

export type Vence = { trabajador: string; documento: string; fecha: string; dias: number; estado: Semaforo };
export type Contexto = { vencen: Vence[] };

export type Plantilla = {
  id: string;
  titulo: string;
  resumen: string;
  categoria: CategoriaPlantilla;
  tipo: TipoPlantilla;
  base: string;
  cuando: string;
  minutos: number;
  /** ¿Le corresponde a una empresa con esta cantidad de trabajadores? */
  aplica: (n: number) => boolean;
  aplicaTexto: string;
  campos: Campo[];
  cuerpo: (c: Contexto) => Bloque[];
};

export const CATEGORIAS_PLANTILLA: Record<CategoriaPlantilla, string> = {
  documentos: 'Documentos del sistema',
  actas: 'Comité y actas',
  registros: 'Registros',
  comunicacion: 'Comunicación interna',
};

const filasVacias = (cols: number, n: number) => Array.from({ length: n }, () => Array.from({ length: cols }, () => ''));
const todos = () => true;
const desde20 = (n: number) => n >= 20;
const menosDe20 = (n: number) => n < 20;

const FIRMA_EMPRESA = ['[[representante]]\n[[cargo]]\n[[empresa]]'];
const ciudadFecha = '[[ciudad]], [[fecha]]';

export const PLANTILLAS: Plantilla[] = [
  {
    id: 'politica-sst', titulo: 'Política de seguridad y salud en el trabajo', categoria: 'documentos', tipo: 'Documento del sistema', minutos: 15,
    resumen: 'El compromiso escrito de la empresa con la seguridad y la salud de su gente, con objetivos medibles.',
    base: 'Ley 29783 art. 22 · Reglamento art. 32 a)', cuando: 'Se redacta una vez y se revisa cada año. Debe estar a la vista en el centro de trabajo.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'representante', label: 'Representante legal', ejemplo: 'Nombre y apellidos' },
      { id: 'cargo', label: 'Cargo', ejemplo: 'Gerente general' },
      { id: 'ciudad', label: 'Ciudad', ejemplo: 'Lima' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'POLÍTICA DE SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'p', x: '[[empresa]] (RUC [[ruc]]), dedicada a [[rubro]], considera que la seguridad y la salud de todas las personas que trabajan con nosotros es un valor que está por encima de la producción y de los plazos. Por eso asumimos los siguientes compromisos:' },
      { t: 'ol', x: [
        'Proteger la vida, la integridad física y el bienestar de nuestros trabajadores y de toda persona que ingrese a nuestras instalaciones.',
        'Cumplir la Ley 29783, su reglamento y las demás normas aplicables a nuestra actividad, así como los compromisos que asumamos de manera voluntaria.',
        'Identificar los peligros, evaluar los riesgos y aplicar controles, manteniendo actualizada la matriz IPERC.',
        'Promover la consulta y la participación de los trabajadores y de sus representantes (Comité o Supervisor de SST) en las decisiones que afecten su seguridad y su salud.',
        'Brindar inducción, capacitación y entrenamiento, y entregar sin costo los equipos de protección personal que cada puesto necesita.',
        'Registrar e investigar los accidentes e incidentes y aplicar medidas correctivas para que no se repitan.',
        'Mejorar de manera continua nuestro sistema de gestión, fijando objetivos y revisándolos periódicamente.',
      ] },
      { t: 'h', x: 'Objetivos del año' },
      { t: 'tabla', cols: ['Objetivo', 'Meta', 'Responsable', 'Plazo'], filas: [
        ['Cumplir el programa anual de capacitación', 'Mínimo 4 capacitaciones al año', '', ''],
        ['Mantener actualizada la matriz IPERC', 'Revisión al menos una vez al año', '', ''],
        ['Cerrar las acciones correctivas de accidentes e incidentes', 'Todas dentro del plazo acordado', '', ''],
        ...filasVacias(4, 1),
      ] },
      { t: 'p', x: ciudadFecha },
      { t: 'firmas', x: FIRMA_EMPRESA },
      { t: 'aviso', x: 'Exhibe esta política en un lugar visible del centro de trabajo y difúndela a todo el personal. Los objetivos son ejemplos: ajústalos a tu realidad con tu especialista en SST.' },
    ],
  },
  {
    id: 'acta-comite', titulo: 'Acta de instalación del Comité de SST', categoria: 'actas', tipo: 'Acta', minutos: 10,
    resumen: 'Deja constancia de que el Comité paritario quedó instalado: quiénes lo integran, por cuánto tiempo y cómo sesiona.',
    base: 'Ley 29783 art. 29 · R.M. 245-2021-TR (elección de representantes)', cuando: 'Al constituir el comité y cada vez que se renueva el mandato (de 1 a 2 años).',
    aplica: desde20, aplicaTexto: 'Corresponde desde 20 trabajadores. Con menos, se elige un Supervisor de SST.',
    campos: [
      { id: 'ciudad', label: 'Ciudad', ejemplo: 'Lima' },
      { id: 'hora', label: 'Hora de inicio', ejemplo: '10:00' },
      { id: 'lugar', label: 'Lugar de la reunión', ejemplo: 'Sala de reuniones' },
      { id: 'desde', label: 'Mandato desde', ejemplo: '01/03/2027' },
      { id: 'hasta', label: 'Mandato hasta', ejemplo: '28/02/2029' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'ACTA DE INSTALACIÓN DEL COMITÉ DE SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'p', x: 'En [[ciudad]], el [[fecha]], a las [[hora]] horas, en [[lugar]], se reunieron los representantes del empleador y los representantes de los trabajadores de [[empresa]] (RUC [[ruc]]), con la finalidad de instalar el Comité de Seguridad y Salud en el Trabajo para el período comprendido entre el [[desde]] y el [[hasta]].' },
      { t: 'p', x: 'Los representantes de los trabajadores fueron elegidos mediante el proceso electoral realizado conforme al procedimiento aprobado por la R.M. 245-2021-TR, cuyo acta de resultados se adjunta. Los representantes del empleador fueron designados por la empresa.' },
      { t: 'h', x: 'Miembros del Comité' },
      { t: 'tabla', cols: ['N.º', 'Nombres y apellidos', 'DNI', 'Representa a', 'Cargo en el comité', 'Titular / suplente'], filas: [1, 2, 3, 4, 5, 6].map((n) => [String(n), '', '', '', '', '']) },
      { t: 'aviso', x: 'El comité es paritario: mismo número de representantes del empleador y de los trabajadores, entre 4 y 12 titulares. Agrega filas si hace falta.' },
      { t: 'h', x: 'Acuerdos' },
      { t: 'ol', x: [
        'Declarar instalado el Comité de Seguridad y Salud en el Trabajo.',
        'Realizar reuniones ordinarias una vez al mes y extraordinarias cuando ocurra un accidente grave o cuando lo solicite cualquiera de las partes. El quórum es la mitad más uno de los miembros.',
        'Encargar al secretario el registro y la custodia de las actas.',
        'Aprobar, en la siguiente sesión, el programa anual de seguridad y salud en el trabajo.',
      ] },
      { t: 'p', x: 'No habiendo más asuntos que tratar, se levantó la sesión y firman los presentes en señal de conformidad.' },
      { t: 'firmas', x: ['Presidente/a', 'Secretario/a', 'Representante del empleador', 'Representante de los trabajadores'] },
    ],
  },
  {
    id: 'acta-supervisor', titulo: 'Acta de elección del Supervisor de SST', categoria: 'actas', tipo: 'Acta', minutos: 10,
    resumen: 'Para empresas con menos de 20 trabajadores: registra la elección del Supervisor de SST por los propios trabajadores.',
    base: 'Ley 29783 art. 30 · R.M. 245-2021-TR', cuando: 'Al elegirlo y cuando termina su mandato (de 1 a 2 años).',
    aplica: menosDe20, aplicaTexto: 'Corresponde con menos de 20 trabajadores. Desde 20 se constituye un Comité.',
    campos: [
      { id: 'ciudad', label: 'Ciudad', ejemplo: 'Lima' },
      { id: 'hora', label: 'Hora', ejemplo: '10:00' },
      { id: 'lugar', label: 'Lugar', ejemplo: 'Almacén principal' },
      { id: 'supervisor', label: 'Supervisor elegido', ejemplo: 'Nombres y apellidos' },
      { id: 'dniSupervisor', label: 'DNI del supervisor', ejemplo: '12345678' },
      { id: 'desde', label: 'Mandato desde', ejemplo: '01/03/2027' },
      { id: 'hasta', label: 'Mandato hasta', ejemplo: '28/02/2029' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'ACTA DE ELECCIÓN DEL SUPERVISOR DE SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'p', x: 'En [[ciudad]], el [[fecha]], a las [[hora]] horas, en [[lugar]], los trabajadores de [[empresa]] (RUC [[ruc]]), que cuenta con [[trabajadores]] trabajadores, se reunieron para elegir a su Supervisor de Seguridad y Salud en el Trabajo, conforme al procedimiento aprobado por la R.M. 245-2021-TR.' },
      { t: 'datos', x: [['Total de trabajadores con derecho a voto', ''], ['Trabajadores que votaron', ''], ['Votos válidos', ''], ['Votos en blanco o nulos', '']] },
      { t: 'h', x: 'Candidatos y resultado' },
      { t: 'tabla', cols: ['Candidato/a', 'DNI', 'Cargo', 'Votos'], filas: filasVacias(4, 4) },
      { t: 'p', x: 'Resultó elegido/a como Supervisor de Seguridad y Salud en el Trabajo [[supervisor]], con DNI [[dniSupervisor]], por el período comprendido entre el [[desde]] y el [[hasta]].' },
      { t: 'p', x: 'Firman en señal de conformidad:' },
      { t: 'firmas', x: ['Supervisor/a elegido/a', 'Representante de los trabajadores (junta electoral)', 'Representante del empleador'] },
    ],
  },
  {
    id: 'acta-reunion', titulo: 'Acta de reunión mensual del Comité', categoria: 'actas', tipo: 'Acta', minutos: 10,
    resumen: 'Agenda estándar y cuadro de acuerdos para dejar constancia de cada sesión ordinaria.',
    base: 'Reglamento de la Ley 29783 (funcionamiento del Comité)', cuando: 'Una vez al mes. Las actas se conservan como registro.',
    aplica: desde20, aplicaTexto: 'Corresponde desde 20 trabajadores (Comité de SST).',
    campos: [
      { id: 'lugar', label: 'Lugar', ejemplo: 'Sala de reuniones' },
      { id: 'inicio', label: 'Hora de inicio', ejemplo: '10:00' },
      { id: 'fin', label: 'Hora de término', ejemplo: '11:00' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'ACTA DE REUNIÓN ORDINARIA DEL COMITÉ DE SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'datos', x: [['Empresa', '[[empresa]] (RUC [[ruc]])'], ['Fecha', '[[fecha]]'], ['Lugar', '[[lugar]]'], ['Hora de inicio y de término', '[[inicio]] a [[fin]]']] },
      { t: 'h', x: 'Asistentes' },
      { t: 'tabla', cols: ['Nombres y apellidos', 'Cargo en el comité', 'Representa a', 'Firma'], filas: filasVacias(4, 6) },
      { t: 'p', x: 'Quórum: mitad más uno de los miembros del comité. Se verificó el quórum:  Sí ☐   No ☐' },
      { t: 'h', x: 'Agenda' },
      { t: 'ol', x: [
        'Verificación de asistencia y quórum.',
        'Lectura y aprobación del acta anterior.',
        'Seguimiento de los acuerdos de reuniones anteriores.',
        'Accidentes e incidentes del mes y sus investigaciones.',
        'Resultado de las inspecciones internas.',
        'Avance del programa anual de seguridad y salud en el trabajo.',
        'Temas nuevos y propuestas.',
      ] },
      { t: 'h', x: 'Desarrollo y acuerdos' },
      { t: 'tabla', cols: ['Acuerdo', 'Responsable', 'Plazo'], filas: filasVacias(3, 5) },
      { t: 'firmas', x: ['Presidente/a', 'Secretario/a'] },
    ],
  },
  {
    id: 'registro-induccion', titulo: 'Registro de inducción en seguridad y salud', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 5,
    resumen: 'Constancia de la inducción que cada trabajador recibe antes de empezar a trabajar.',
    base: 'Ley 29783 art. 35 · Reglamento art. 33 g) · R.M. 050-2013-TR', cuando: 'Cada vez que ingresa alguien nuevo, antes de que empiece a trabajar. Se conserva como mínimo 5 años.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'capacitador', label: 'Quién da la inducción', ejemplo: 'Nombre y cargo' },
      { id: 'duracion', label: 'Duración', ejemplo: '2 horas' },
      { id: 'lugar', label: 'Lugar', ejemplo: 'Sala de capacitación' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'REGISTRO DE INDUCCIÓN EN SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'datos', x: [['Empresa', '[[empresa]] (RUC [[ruc]])'], ['Fecha', '[[fecha]]'], ['Lugar', '[[lugar]]'], ['Duración', '[[duracion]]'], ['Facilitador/a', '[[capacitador]]']] },
      { t: 'h', x: 'Temas de la inducción' },
      { t: 'li', x: [
        'Política de seguridad y salud en el trabajo de la empresa.',
        'Peligros y riesgos de su puesto y controles (matriz IPERC).',
        'Uso, cuidado y reposición de los equipos de protección personal.',
        'Plan de emergencia, rutas de evacuación y zonas seguras.',
        'Cómo reportar un incidente, un accidente o una condición insegura.',
        'Derechos y deberes de los trabajadores en seguridad y salud.',
      ] },
      { t: 'h', x: 'Participantes' },
      { t: 'tabla', cols: ['N.º', 'Nombres y apellidos', 'DNI', 'Cargo', 'Firma'], filas: Array.from({ length: 10 }, (_, i) => [String(i + 1), '', '', '', '']) },
      { t: 'firmas', x: ['Facilitador/a', 'Responsable de SST'] },
    ],
  },
  {
    id: 'charla-5min', titulo: 'Registro de charla de 5 minutos', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 3,
    resumen: 'Para dejar constancia de las charlas cortas al inicio del turno: tema, quién la dio y quiénes asistieron.',
    base: 'Reglamento art. 33 g) (registro de capacitación y entrenamiento)', cuando: 'Cada vez que se da una charla. Confirma con tu especialista si cuentan para las 4 capacitaciones anuales.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'tema', label: 'Tema', ejemplo: 'Uso correcto de la careta de soldar' },
      { id: 'expositor', label: 'Quién la dio', ejemplo: 'Nombre y cargo' },
      { id: 'area', label: 'Área o turno', ejemplo: 'Producción, turno mañana' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'REGISTRO DE CHARLA DE SEGURIDAD DE 5 MINUTOS' },
      { t: 'datos', x: [['Empresa', '[[empresa]]'], ['Fecha', '[[fecha]]'], ['Área o turno', '[[area]]'], ['Tema', '[[tema]]'], ['Expositor/a', '[[expositor]]']] },
      { t: 'h', x: 'Puntos tratados' },
      { t: 'tabla', cols: ['Punto clave'], filas: filasVacias(1, 3) },
      { t: 'h', x: 'Asistentes' },
      { t: 'tabla', cols: ['N.º', 'Nombres y apellidos', 'DNI', 'Firma'], filas: Array.from({ length: 12 }, (_, i) => [String(i + 1), '', '', '']) },
      { t: 'firmas', x: ['Expositor/a'] },
    ],
  },
  {
    id: 'entrega-epp', titulo: 'Cargo de entrega de EPP', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 3,
    resumen: 'Constancia individual de los equipos de protección personal que recibe un trabajador, con su fecha de reposición.',
    base: 'Ley 29783 art. 60 · Reglamento art. 33 f)', cuando: 'En cada entrega o reposición. La app ya lleva este registro en SST → Entrega de EPP; esta hoja es para imprimir y firmar.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'trabajador', label: 'Trabajador/a', ejemplo: 'Nombres y apellidos' },
      { id: 'dni', label: 'DNI', ejemplo: '12345678' },
      { id: 'puesto', label: 'Cargo', ejemplo: 'Operario de soldadura' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'CARGO DE ENTREGA DE EQUIPOS DE PROTECCIÓN PERSONAL (EPP)' },
      { t: 'datos', x: [['Empresa', '[[empresa]] (RUC [[ruc]])'], ['Trabajador/a', '[[trabajador]]'], ['DNI', '[[dni]]'], ['Cargo', '[[puesto]]']] },
      { t: 'tabla', cols: ['Fecha', 'Equipo entregado', 'Cant.', 'Marca, modelo o norma', 'Reposición prevista'], filas: filasVacias(5, 7) },
      { t: 'p', x: 'Declaro haber recibido los equipos indicados, sin costo para mí, y haber sido capacitado/a en su uso, conservación y limpieza. Me comprometo a usarlos durante mi trabajo y a avisar de inmediato si se deterioran o se pierden.' },
      { t: 'firmas', x: ['Trabajador/a', 'Quien entrega'] },
    ],
  },
  {
    id: 'cargo-risst', titulo: 'Cargo de recepción del RISST', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 3,
    resumen: 'Constancia de que cada trabajador recibió el Reglamento Interno de Seguridad y Salud en el Trabajo.',
    base: 'Ley 29783 · Reglamento (difusión y entrega del RISST)', cuando: 'Al aprobar o actualizar el RISST, y cuando ingresa personal nuevo.',
    aplica: desde20, aplicaTexto: 'El RISST es obligatorio desde 20 trabajadores.',
    campos: [{ id: 'version', label: 'Versión o fecha del RISST', ejemplo: 'Versión 1, 15/01/2027' }],
    cuerpo: () => [
      { t: 'h', x: 'CARGO DE RECEPCIÓN DEL REGLAMENTO INTERNO DE SEGURIDAD Y SALUD EN EL TRABAJO' },
      { t: 'p', x: 'Los trabajadores de [[empresa]] (RUC [[ruc]]) declaramos haber recibido una copia del Reglamento Interno de Seguridad y Salud en el Trabajo ([[version]]), haber sido informados de su contenido y comprometernos a cumplirlo.' },
      { t: 'tabla', cols: ['N.º', 'Nombres y apellidos', 'DNI', 'Fecha de recepción', 'Firma'], filas: Array.from({ length: 12 }, (_, i) => [String(i + 1), '', '', '', '']) },
      { t: 'firmas', x: ['Responsable de SST'] },
    ],
  },
  {
    id: 'investigacion', titulo: 'Informe de investigación de accidente o incidente', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 20,
    resumen: 'Orden para investigar: qué pasó, por qué pasó y qué se hará para que no se repita.',
    base: 'Reglamento art. 33 a) · R.M. 050-2013-TR', cuando: 'Después de cada accidente o incidente. Se conserva 10 años si es accidente o incidente peligroso; si no, 5 años.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'tipoEvento', label: 'Tipo de evento', ejemplo: 'Accidente leve / incidente' },
      { id: 'lugarEvento', label: 'Lugar del evento', ejemplo: 'Almacén, zona de carga' },
      { id: 'afectado', label: 'Persona afectada', ejemplo: 'Nombres y apellidos' },
      { id: 'dniAfectado', label: 'DNI de la persona afectada', ejemplo: '12345678' },
      { id: 'cargoAfectado', label: 'Cargo', ejemplo: 'Operario' },
      { id: 'hechos', label: 'Qué ocurrió', ejemplo: 'Describe los hechos en orden', largo: true },
      { id: 'lesion', label: 'Lesión o daño', ejemplo: 'Tipo de lesión, parte del cuerpo, daños materiales', largo: true },
    ],
    cuerpo: () => [
      { t: 'h', x: 'INFORME DE INVESTIGACIÓN DE ACCIDENTE / INCIDENTE' },
      { t: 'aviso', x: 'El accidente de trabajo mortal y el incidente peligroso se notifican al Ministerio de Trabajo dentro de las 24 horas. Los demás accidentes e incidentes se registran e investigan.' },
      { t: 'datos', x: [['Empresa', '[[empresa]] (RUC [[ruc]])'], ['Fecha del informe', '[[fecha]]'], ['Tipo de evento', '[[tipoEvento]]'], ['Lugar', '[[lugarEvento]]'], ['Fecha y hora del evento', '']] },
      { t: 'h', x: '1. Persona afectada' },
      { t: 'datos', x: [['Nombres y apellidos', '[[afectado]]'], ['DNI', '[[dniAfectado]]'], ['Cargo', '[[cargoAfectado]]'], ['Tiempo en el puesto', ''], ['Tarea que realizaba', '']] },
      { t: 'h', x: '2. Descripción de los hechos' },
      { t: 'p', x: '[[hechos]]' },
      { t: 'h', x: '3. Lesión o daño' },
      { t: 'p', x: '[[lesion]]' },
      { t: 'h', x: '4. Causas' },
      { t: 'tabla', cols: ['Causas inmediatas (actos o condiciones inseguras)', 'Causas básicas (factores personales o de trabajo)'], filas: filasVacias(2, 3) },
      { t: 'h', x: '5. Medidas correctivas' },
      { t: 'tabla', cols: ['Medida', 'Responsable', 'Plazo', 'Estado'], filas: filasVacias(4, 4) },
      { t: 'firmas', x: ['Responsable de la investigación', 'Representante del Comité o Supervisor', 'Representante del empleador'] },
    ],
  },
  {
    id: 'inspeccion', titulo: 'Lista de verificación de inspección interna', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 15,
    resumen: 'Recorrido por el centro de trabajo con los puntos que más se observan, para registrar y dar seguimiento.',
    base: 'Reglamento art. 33 d) · R.M. 050-2013-TR', cuando: 'Periódicamente (por ejemplo, una vez al mes) y después de cambios importantes.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'area', label: 'Área inspeccionada', ejemplo: 'Almacén' },
      { id: 'inspector', label: 'Quién inspecciona', ejemplo: 'Nombre y cargo' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'LISTA DE VERIFICACIÓN DE INSPECCIÓN INTERNA DE SEGURIDAD' },
      { t: 'datos', x: [['Empresa', '[[empresa]]'], ['Fecha', '[[fecha]]'], ['Área', '[[area]]'], ['Inspector/a', '[[inspector]]']] },
      { t: 'tabla', cols: ['Ítem a verificar', 'Sí / No / N.A.', 'Observación', 'Responsable', 'Plazo'], filas: [
        'Pasillos y zonas de trabajo ordenados y limpios',
        'Señalización de seguridad visible y en buen estado',
        'Salidas y rutas de evacuación libres de obstáculos',
        'Extintores vigentes, señalizados y accesibles',
        'Botiquín de primeros auxilios completo',
        'Instalaciones eléctricas en buen estado (tableros, cables, tomas)',
        'Herramientas y máquinas en buen estado y con sus protecciones',
        'Trabajadores usan los EPP que su puesto requiere',
        'Materiales almacenados de forma segura y estable',
        'Iluminación y ventilación adecuadas',
      ].map((x) => [x, '', '', '', '']) },
      { t: 'tabla', cols: ['Otras observaciones'], filas: filasVacias(1, 3) },
      { t: 'firmas', x: ['Inspector/a', 'Responsable del área'] },
    ],
  },
  {
    id: 'acta-simulacro', titulo: 'Acta de simulacro de emergencia', categoria: 'registros', tipo: 'Registro obligatorio', minutos: 10,
    resumen: 'Registra cómo salió un simulacro de sismo o incendio: tiempos, participantes y mejoras.',
    base: 'Reglamento art. 33 g) · R.M. 050-2013-TR', cuando: 'Después de cada simulacro. Se conserva como mínimo 5 años.',
    aplica: todos, aplicaTexto: 'Le corresponde a toda empresa.',
    campos: [
      { id: 'tipoSimulacro', label: 'Tipo de simulacro', ejemplo: 'Sismo y evacuación' },
      { id: 'inicio', label: 'Hora de inicio', ejemplo: '10:00' },
      { id: 'fin', label: 'Hora de término', ejemplo: '10:25' },
      { id: 'lugar', label: 'Lugar', ejemplo: 'Planta principal' },
    ],
    cuerpo: () => [
      { t: 'h', x: 'ACTA DE SIMULACRO DE EMERGENCIA' },
      { t: 'datos', x: [['Empresa', '[[empresa]] (RUC [[ruc]])'], ['Fecha', '[[fecha]]'], ['Tipo', '[[tipoSimulacro]]'], ['Lugar', '[[lugar]]'], ['Hora de inicio y de término', '[[inicio]] a [[fin]]']] },
      { t: 'tabla', cols: ['Indicador', 'Resultado'], filas: [['Tiempo total de evacuación', ''], ['Personas que participaron', ''], ['Brigadistas que participaron', ''], ['Se llegó al punto de reunión', ''], ['Se contó al personal en el punto de reunión', '']] },
      { t: 'h', x: 'Observaciones' },
      { t: 'tabla', cols: ['Lo que se observó'], filas: filasVacias(1, 3) },
      { t: 'h', x: 'Mejoras acordadas' },
      { t: 'tabla', cols: ['Mejora', 'Responsable', 'Plazo'], filas: filasVacias(3, 3) },
      { t: 'firmas', x: ['Coordinador/a del simulacro', 'Representante del Comité o Supervisor'] },
    ],
  },
  {
    id: 'aviso-vencimientos', titulo: 'Comunicado de documentos por vencer', categoria: 'comunicacion', tipo: 'Apoyo', minutos: 2,
    resumen: 'Un comunicado interno con los documentos que ya vencieron o vencen pronto, armado con los datos que cargaste.',
    base: 'Gestión interna (no es un formato legal)', cuando: 'Cuando quieras recordar al equipo que renueve sus documentos.',
    aplica: todos, aplicaTexto: 'Le sirve a toda empresa.',
    campos: [
      { id: 'destinatario', label: 'Dirigido a', ejemplo: 'Todo el personal' },
      { id: 'limite', label: 'Fecha límite para entregar', ejemplo: '15/01/2027' },
      { id: 'representante', label: 'Firma', ejemplo: 'Nombre de quien firma' },
      { id: 'cargo', label: 'Cargo', ejemplo: 'Administración' },
    ],
    cuerpo: ({ vencen }) => [
      { t: 'h', x: 'COMUNICADO INTERNO' },
      { t: 'datos', x: [['De', '[[empresa]]'], ['Para', '[[destinatario]]'], ['Fecha', '[[fecha]]'], ['Asunto', 'Documentos vencidos o por vencer']] },
      { t: 'p', x: 'Estimados colegas: para mantener nuestros legajos al día, les pedimos entregar copia vigente de los documentos que se indican a más tardar el [[limite]].' },
      vencen.length
        ? { t: 'tabla', cols: ['Trabajador/a', 'Documento', 'Vence', 'Situación'], filas: vencen.map((v) => [v.trabajador, v.documento, formatDate(v.fecha), v.dias < 0 ? `Venció hace ${-v.dias} ${-v.dias === 1 ? 'día' : 'días'}` : v.dias === 0 ? 'Vence hoy' : `Vence en ${v.dias} ${v.dias === 1 ? 'día' : 'días'}`]) }
        : { t: 'aviso', x: 'Hoy no hay documentos vencidos ni por vencer en los datos cargados. Puedes usar este comunicado cuando aparezcan.' },
      { t: 'p', x: 'Gracias por su colaboración.' },
      { t: 'firmas', x: FIRMA_EMPRESA },
    ],
  },
];

export const plantillaPorId = (id: string) => PLANTILLAS.find((p) => p.id === id);

// ───────────── Relleno de campos ─────────────
export type Trozo = { texto: string; vacio: boolean };
export const LINEA = '__________';

/** Reemplaza `[[campo]]` por su valor; si no hay valor, deja una línea para completar a mano. */
export function llenar(texto: string, valores: Record<string, string>): Trozo[] {
  const out: Trozo[] = [];
  const re = /\[\[([a-zA-Z0-9]+)\]\]/g;
  let i = 0;
  for (const m of texto.matchAll(re)) {
    if (m.index! > i) out.push({ texto: texto.slice(i, m.index), vacio: false });
    const v = (valores[m[1]] ?? '').trim();
    out.push(v ? { texto: v, vacio: false } : { texto: LINEA, vacio: true });
    i = m.index! + m[0].length;
  }
  if (i < texto.length) out.push({ texto: texto.slice(i), vacio: false });
  return out;
}

export const llenarATexto = (t: string, v: Record<string, string>) => llenar(t, v).map((x) => x.texto).join('');

/** Versión en texto plano para copiar y pegar en un procesador de texto. */
export function aTexto(bloques: Bloque[], v: Record<string, string>): string {
  const L = (s: string) => llenarATexto(s, v);
  return bloques.map((b) => {
    switch (b.t) {
      case 'h': return `\n${L(b.x)}\n`;
      case 'p': return L(b.x);
      case 'aviso': return `Nota: ${L(b.x)}`;
      case 'li': return b.x.map((x) => `• ${L(x)}`).join('\n');
      case 'ol': return b.x.map((x, i) => `${i + 1}. ${L(x)}`).join('\n');
      case 'datos': return b.x.map(([k, val]) => `${k}: ${L(val)}`).join('\n');
      case 'tabla': return [b.cols.join(' | '), ...b.filas.map((f) => f.map((c) => L(c)).join(' | '))].join('\n');
      case 'firmas': return b.x.map((x) => `______________________\n${L(x)}`).join('\n\n');
    }
  }).join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** Campos que una plantilla usa en su texto, para saber si quedó algún dato por completar. */
export function camposUsados(bloques: Bloque[]): string[] {
  const set = new Set<string>();
  const ver = (s: string) => { for (const m of s.matchAll(/\[\[([a-zA-Z0-9]+)\]\]/g)) set.add(m[1]); };
  for (const b of bloques) {
    if (b.t === 'h' || b.t === 'p' || b.t === 'aviso') ver(b.x);
    else if (b.t === 'li' || b.t === 'ol' || b.t === 'firmas') b.x.forEach(ver);
    else if (b.t === 'datos') b.x.forEach(([, v]) => ver(v));
    else if (b.t === 'tabla') b.filas.forEach((f) => f.forEach(ver));
  }
  return [...set];
}
