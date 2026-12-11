import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { EmptyState } from './components/ui/States';
import { useDatos } from './data/store';
const Componentes = lazy(() => import('./pages/Componentes'));
const Bienvenida = lazy(() => import('./pages/Bienvenida'));
const Inicio = lazy(() => import('./pages/Inicio'));
const PersonaDetalle = lazy(() => import('./pages/PersonaDetalle'));
const Personas = lazy(() => import('./pages/Personas'));
const Vencimientos = lazy(() => import('./pages/Vencimientos'));
const Marca = lazy(() => import('./pages/Marca'));
const Galeria = lazy(() => import('./pages/Galeria'));
const Cumplimiento = lazy(() => import('./pages/Cumplimiento'));
const Expediente = lazy(() => import('./pages/Expediente'));
const Portada = lazy(() => import('./pages/Portada'));
const Precios = lazy(() => import('./pages/Precios'));
const Plantillas = lazy(() => import('./pages/Plantillas'));
const PlantillaDetalle = lazy(() => import('./pages/PlantillaDetalle'));
const Actividad = lazy(() => import('./pages/Actividad'));
const Cuenta = lazy(() => import('./pages/Cuenta'));
const Rrhh = lazy(() => import('./pages/Rrhh'));
const Comite = lazy(() => import('./pages/sst/Comite'));
const Sst = lazy(() => import('./pages/sst/Sst'));
const Iperc = lazy(() => import('./pages/sst/Iperc'));
const Plan = lazy(() => import('./pages/sst/Plan'));
const Capacitaciones = lazy(() => import('./pages/sst/Capacitaciones'));
const Epp = lazy(() => import('./pages/sst/Epp'));
const Eventos = lazy(() => import('./pages/sst/Eventos'));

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
        <Route path="precios" element={<Precios />} />
        <Route path="plantillas" element={<Plantillas />} />
        <Route path="plantillas/:id" element={<PlantillaDetalle />} />
        <Route path="actividad" element={<Actividad />} />
        <Route path="cuenta" element={<Cuenta />} />
        <Route path="componentes" element={<Componentes />} />
        <Route path="marca" element={<Marca />} />
        <Route path="galeria" element={<Galeria />} />
        <Route path="*" element={<EmptyState title="No encontramos esta página">Revisa el enlace o vuelve al inicio.</EmptyState>} />
      </Route>
    </Routes>
  );
}
