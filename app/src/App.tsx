import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import Componentes from './pages/Componentes';
import Bienvenida from './pages/Bienvenida';
import Inicio from './pages/Inicio';
import PersonaDetalle from './pages/PersonaDetalle';
import Personas from './pages/Personas';
import Vencimientos from './pages/Vencimientos';
import Marca from './pages/Marca';
import Galeria from './pages/Galeria';
import Cumplimiento from './pages/Cumplimiento';
import Expediente from './pages/Expediente';
import Portada from './pages/Portada';
import Rrhh from './pages/Rrhh';
import Comite from './pages/sst/Comite';
import { useDatos } from './data/store';
import Sst from './pages/sst/Sst';
import Iperc from './pages/sst/Iperc';
import Plan from './pages/sst/Plan';
import Capacitaciones from './pages/sst/Capacitaciones';
import Epp from './pages/sst/Epp';
import Eventos from './pages/sst/Eventos';
import { EmptyState } from './components/ui/States';

function Home() {
  const { estado } = useDatos();
  return estado.empresa ? <Inicio /> : <Portada />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        <Route path="bienvenida" element={<Bienvenida />} />
        <Route path="personas" element={<Personas />} />
        <Route path="personas/:id" element={<PersonaDetalle />} />
        <Route path="vencimientos" element={<Vencimientos />} />
        <Route path="sst" element={<Sst />} />
        <Route path="sst/iperc" element={<Iperc />} />
        <Route path="sst/plan" element={<Plan />} />
        <Route path="sst/capacitaciones" element={<Capacitaciones />} />
        <Route path="sst/epp" element={<Epp />} />
        <Route path="sst/eventos" element={<Eventos />} />
        <Route path="sst/comite" element={<Comite />} />
        <Route path="cumplimiento" element={<Cumplimiento />} />
        <Route path="cumplimiento/expediente" element={<Expediente />} />
        <Route path="rrhh" element={<Rrhh />} />
        <Route path="componentes" element={<Componentes />} />
        <Route path="marca" element={<Marca />} />
        <Route path="galeria" element={<Galeria />} />
        <Route path="*" element={<EmptyState title="No encontramos esta página">Revisa el enlace o vuelve al inicio.</EmptyState>} />
      </Route>
    </Routes>
  );
}
