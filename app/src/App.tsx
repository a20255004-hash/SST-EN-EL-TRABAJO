import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import Componentes from './pages/Componentes';
import Inicio from './pages/Inicio';
import Marca from './pages/Marca';
import Proximamente from './pages/Proximamente';
import { EmptyState } from './components/ui/States';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Inicio />} />
        <Route path="personas" element={<Proximamente titulo="Personas y legajo digital" hito={3} detalle="Aquí armarás el legajo de cada trabajador y subirás sus documentos." />} />
        <Route path="vencimientos" element={<Proximamente titulo="Vencimientos" hito={3} detalle="Un semáforo con todo lo que vence, y avisos a 30, 15 y 7 días." />} />
        <Route path="sst" element={<Proximamente titulo="Seguridad y salud" hito={4} detalle="IPERC, plan anual, capacitaciones, EPP, accidentes e inspecciones." />} />
        <Route path="rrhh" element={<Proximamente titulo="RR. HH. ligero" hito={5} detalle="Calendario de CTS y gratificaciones, ceses y más. Sin cálculo de planilla." />} />
        <Route path="componentes" element={<Componentes />} />
        <Route path="marca" element={<Marca />} />
        <Route path="*" element={<EmptyState title="No encontramos esta página">Revisa el enlace o vuelve al inicio.</EmptyState>} />
      </Route>
    </Routes>
  );
}
