import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/Card';
import { IconArrowRight } from '@/components/ui/icons';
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

  const tarjetas = [
    { to: '/sst/iperc', titulo: 'Matriz IPERC', dato: `${estado.iperc.length} peligros`, nota: criticos ? `${criticos} importantes sin controlar` : 'Sin riesgos importantes pendientes', alerta: criticos > 0, span: 'lg:col-span-3' },
    { to: '/sst/plan', titulo: 'Plan anual y cronograma', dato: `${hechas} de ${estado.plan.length} actividades`, nota: `Año ${anio}`, alerta: false, span: 'lg:col-span-3' },
    { to: '/sst/capacitaciones', titulo: 'Capacitaciones', dato: `${caps} de 4 al año`, nota: caps >= 4 ? 'Cumples el mínimo' : `Faltan ${4 - caps} para el mínimo`, alerta: caps < 4, span: 'lg:col-span-2' },
    { to: '/sst/epp', titulo: 'Entrega de EPP', dato: `${estado.epp.length} entregas`, nota: reponer ? `${reponer} por reponer` : 'Reposiciones al día', alerta: reponer > 0, span: 'lg:col-span-2' },
    { to: '/sst/eventos', titulo: 'Accidentes e inspecciones', dato: `${abiertos} ${abiertos === 1 ? 'abierto' : 'abiertos'}`, nota: vencidosEv ? `${vencidosEv} con plazo vencido` : 'Acciones en plazo', alerta: vencidosEv > 0, span: 'lg:col-span-2' },
  ];

  return (
    <div className="grid gap-5">
      <div className="enter grid gap-1" style={delay(0)}>
        <h1 className="text-s4">Seguridad y salud en el trabajo</h1>
        <p className="max-w-prose text-muted">Todo lo que la Ley 29783 te pide documentar, en un solo lugar. Los formatos son referenciales: que los revise tu especialista SST.</p>
      </div>
      <div className="grid gap-5 lg:grid-cols-6">
        {tarjetas.map((t, i) => (
          <Link key={t.to} to={t.to} className={`enter group ${t.span}`} style={delay(i + 1)}>
            <Card tone={i === 0 ? 'hero' : 'plain'} className="h-full transition-[transform,box-shadow] duration-[var(--ss-dur-base)] group-hover:-translate-y-0.5 group-hover:shadow-lg">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-s2">{t.titulo}</h2>
                <IconArrowRight className="mt-1 shrink-0 transition-transform duration-[var(--ss-dur-base)] group-hover:translate-x-1" />
              </div>
              <p className="tnum mt-3 font-display text-s3 font-extrabold">{t.dato}</p>
              <p className={`mt-1 text-sm font-medium ${i === 0 ? 'opacity-95' : t.alerta ? 'text-warn' : 'text-muted'}`}>{t.nota}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
