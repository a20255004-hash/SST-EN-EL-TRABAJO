import { Link } from 'react-router-dom';
import { Spot, type TemaArte } from '@/components/art/Spot';
import { Card } from '@/components/ui/Card';
import { PageHero } from '@/components/ui/PageHero';
import { IconArrowRight } from '@/components/ui/icons';
import { estadoComite } from '@/data/comite';
import { PLANTILLAS } from '@/data/plantillas';
import { useDatos } from '@/data/store';
import { daysUntil, semaforo, todayISO } from '@/lib/format';
import { nivelRiesgo, valorRiesgo } from '@/lib/riesgo';
import { eppRepone } from './epp-util';

const delay = (i: number) => ({ '--i': i } as React.CSSProperties);

export default function Sst() {
  const { estado } = useDatos();
  const anio = new Date().getFullYear();
  const criticos = estado.iperc.filter((p) => ['importante', 'intolerable'].includes(nivelRiesgo(valorRiesgo(p.probabilidad, p.severidad))) && p.estado !== 'controlado').length;
  const hechas = estado.plan.filter((a) => a.hechaEn).length;
  const caps = estado.capacitaciones.filter((c) => c.fecha.startsWith(String(anio))).length;
  const reponer = estado.epp.filter((e) => semaforo(daysUntil(eppRepone(e))) !== 'al-dia').length;
  const abiertos = estado.eventos.filter((e) => !e.cerradoEn).length;
  const vencidosEv = estado.eventos.filter((e) => !e.cerradoEn && e.plazo && e.plazo < todayISO()).length;

  const com = estadoComite(estado);
  const tarjetas: { to: string; titulo: string; dato: string; nota: string; alerta: boolean; span: string; tema: TemaArte }[] = [
    { to: '/sst/iperc', titulo: 'Matriz IPERC', dato: `${estado.iperc.length} peligros`, nota: criticos ? `${criticos} importantes sin controlar` : 'Sin riesgos importantes pendientes', alerta: criticos > 0, span: 'lg:col-span-3', tema: 'iperc' },
    { to: '/sst/plan', titulo: 'Plan anual y cronograma', dato: `${hechas} de ${estado.plan.length} actividades`, nota: `Año ${anio}`, alerta: false, span: 'lg:col-span-3', tema: 'plan' },
    { to: '/sst/capacitaciones', titulo: 'Capacitaciones', dato: `${caps} de 4 al año`, nota: caps >= 4 ? 'Cumples el mínimo' : `Faltan ${4 - caps} para el mínimo`, alerta: caps < 4, span: 'lg:col-span-2', tema: 'capacitaciones' },
    { to: '/sst/epp', titulo: 'Entrega de EPP', dato: `${estado.epp.length} entregas`, nota: reponer ? `${reponer} por reponer` : 'Reposiciones al día', alerta: reponer > 0, span: 'lg:col-span-2', tema: 'epp' },
    { to: '/sst/eventos', titulo: 'Accidentes e inspecciones', dato: `${abiertos} ${abiertos === 1 ? 'abierto' : 'abiertos'}`, nota: vencidosEv ? `${vencidosEv} con plazo vencido` : 'Acciones en plazo', alerta: vencidosEv > 0, span: 'lg:col-span-2', tema: 'eventos' },
    { to: '/sst/comite', titulo: com.organo === 'comite' ? 'Comité de SST y actas' : 'Supervisor de SST', dato: com.organo === 'comite' ? `${com.vigentes.length} miembros` : (com.vigentes.length ? 'Registrado' : 'Sin registrar'), nota: com.problemas[0] ?? (com.organo === 'comite' ? `${com.reunionesAnio} reuniones este año` : 'Elegido por los trabajadores'), alerta: com.problemas.length > 0, span: 'lg:col-span-3', tema: 'comite' },
    { to: '/plantillas', titulo: 'Plantillas referenciales', dato: `${PLANTILLAS.length} formatos`, nota: 'Política, actas y registros listos para llenar', alerta: false, span: 'lg:col-span-3', tema: 'plantillas' },
    { to: '/cumplimiento', titulo: 'Índice de orden y mapa de obligaciones', dato: 'Qué te falta ordenar', nota: 'Una guía, no una certificación', alerta: false, span: 'lg:col-span-3', tema: 'cumplimiento' },
  ];

  return (
    <div className="grid gap-5">
      <PageHero tema="sst" eyebrow="Ley 29783" title="Seguridad y salud en el trabajo">
        Todo lo que la ley te pide documentar, en un solo lugar. Los formatos son referenciales: que los revise tu especialista SST.
      </PageHero>
      <div className="grid gap-5 lg:grid-cols-6">
        {tarjetas.map((t, i) => (
          <Link key={t.to} to={t.to} className={`enter group ${t.span}`} style={delay(i + 1)}>
            <Card tone={i === 0 ? 'hero' : 'plain'} className="h-full transition-[transform,box-shadow] duration-[var(--ss-dur-base)] group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-s2">{t.titulo}</h2>
                  <p className="tnum mt-3 font-display text-s3 font-extrabold">{t.dato}</p>
                  <p className={`mt-1 text-sm font-medium ${i === 0 ? 'opacity-95' : t.alerta ? 'text-warn' : 'text-muted'}`}>{t.nota}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end justify-between self-stretch">
                  <IconArrowRight className="shrink-0 transition-transform duration-[var(--ss-dur-base)] group-hover:translate-x-1" />
                  <Spot tema={t.tema} className={`-mb-2 -mr-2 w-28 transition-transform duration-[var(--ss-dur-slow)] group-hover:scale-110 ${i === 0 ? 'opacity-95' : ''}`} />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
