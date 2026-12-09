import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../ui/Button';

/** Avisa cuando hay una versión nueva o la app ya funciona sin conexión. */
export function UpdatePrompt() {
  const { needRefresh: [needRefresh, setNeedRefresh], offlineReady: [offlineReady, setOfflineReady], updateServiceWorker } = useRegisterSW();
  useEffect(() => {
    if (!offlineReady) return;
    const t = setTimeout(() => setOfflineReady(false), 6000);
    return () => clearTimeout(t);
  }, [offlineReady, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  const close = () => { setNeedRefresh(false); setOfflineReady(false); };
  return (
    <div role="status" className="enter fixed inset-x-3 bottom-24 z-50 mx-auto flex max-w-md flex-wrap items-center gap-3 rounded-xl border border-line bg-surface p-4 shadow-float">
      <p className="flex-1 font-medium">{needRefresh ? 'Hay una versión nueva disponible.' : 'Lista para usarse sin conexión.'}</p>
      {needRefresh && <Button onClick={() => updateServiceWorker(true)}>Actualizar</Button>}
      <Button variant="ghost" onClick={close}>Cerrar</Button>
    </div>
  );
}
