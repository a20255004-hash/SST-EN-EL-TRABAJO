import { Link } from 'react-router-dom';
import { brand } from '@/brand.config';
import { Isotipo } from './Isotipo';
import { irA } from './SitioHeader';

const Col = ({ titulo, children }: { titulo: string; children: React.ReactNode }) => (
  <div className="grid content-start gap-2"><h2 className="text-sm font-bold uppercase tracking-widest text-muted">{titulo}</h2><ul className="m-0 grid list-none gap-1 p-0">{children}</ul></div>
);
const li = 'hit inline-flex items-center rounded-pill text-left font-medium hover:text-brand hover:underline underline-offset-2';

/** Pie del sitio público: columnas de navegación, aviso legal y la nota de honestidad. */
export function SitioFooter() {
  return (
    <footer className="no-print mt-4 border-t border-line bg-surface-2/60">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <p className="flex items-center gap-2.5 font-display text-s1 font-bold"><Isotipo size={34} />{brand.name}</p>
          <p className="max-w-xs text-muted">{brand.tagline} Orden en seguridad y salud en el trabajo y en los papeles de tu equipo, hecho para empresas peruanas.</p>
        </div>
        <Col titulo="Producto">
          <li><button type="button" className={li} onClick={() => irA('que-te-toca')}>Qué te toca</button></li>
          <li><button type="button" className={li} onClick={() => irA('modulos')}>Módulos</button></li>
          <li><Link to="/precios" className={li}>Precios</Link></li>
        </Col>
        <Col titulo="Para empezar">
          <li><Link to="/bienvenida" className={li}>Crear mi empresa</Link></li>
          <li><button type="button" className={li} onClick={() => irA('preguntas')}>Preguntas frecuentes</button></li>
          <li><Link to="/precios" className={li}>Calculadora de multas</Link></li>
        </Col>
        <Col titulo="Diseño">
          <li><Link to="/marca" className={li}>Marca</Link></li>
          <li><Link to="/componentes" className={li}>Componentes</Link></li>
          <li><Link to="/galeria" className={li}>Ilustraciones</Link></li>
        </Col>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-2 px-4 py-6 text-sm text-muted sm:px-6">
          <p>{brand.legalNotice}</p>
          <p>© {new Date().getFullYear()} {brand.name}. Hecho en el Perú.</p>
        </div>
      </div>
    </footer>
  );
}
