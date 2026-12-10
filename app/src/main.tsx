import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import App from './App';
import { DatosProvider } from './data/store';
import './index.css';

// En el enlace de vista previa la página vive dentro de un marco sin rutas propias: se navega en memoria.
const Router = import.meta.env.VITE_PREVIEW ? MemoryRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <DatosProvider>
        <App />
      </DatosProvider>
    </Router>
  </StrictMode>,
);
