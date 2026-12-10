import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import Componentes from './pages/Componentes';
import Bienvenida from './pages/Bienvenida';
import Inicio from './pages/Inicio';
import PersonaDetalle from './pages/PersonaDetalle';
import Personas from './pages/Personas';
import Vencimientos from './pages/Vencimientos';
import Marca from './pages/Marca';
import Proximamente from './pages/Proximamente';
import Sst from './pages/sst/Sst';
import Iperc from './pages/sst/Iperc';
import Plan from './pages/sst/Plan';
import Capacitaciones from './pages/sst/Capacitaciones';
import Epp from './pages/sst/Epp';
import Eventos from './pages/sst/Eventos';
import { EmptyState } from './components/ui/States';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Inicio />} />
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
        <Route path="rrhh" element={<Proximamente titulo="RR. HH. ligero" hito={5} detalle="Calendario de CTS y gratificaciones, ceses y más. Sin cálculo de planilla." />} />
        <Route path="componentes" element={<Componentes />} />
        <Route path="marca" element={<Marca />} />
        <Route path="*" element={<EmptyState title="No encontramos esta página">Revisa el enlace o vuelve al inicio.</EmptyState>} />
      </Route>
    </Routes>
  );
}
