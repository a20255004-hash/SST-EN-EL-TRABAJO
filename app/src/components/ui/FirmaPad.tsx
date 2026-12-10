import { useRef, useState } from 'react';
import { Button } from './Button';
import { Input } from './Field';

/** Convierte un nombre escrito en una firma SVG (alternativa a dibujar, para quien no puede o no quiere usar el dedo). */
export function firmaDesdeTexto(nombre: string): string {
  const t = nombre.replace(/[<>&]/g, '');
  return `data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 70"><text x="10" y="46" font-family="cursive, 'Segoe Script', 'Brush Script MT'" font-size="34" font-style="italic" fill="#10231F">${t}</text></svg>`)}`;
}

/**
 * Firma en pantalla: se dibuja con el dedo o el mouse, o se escribe el nombre.
 * Devuelve una imagen (data URL) o null si está vacía. La firma, una vez guardada, no se edita.
 */
export function FirmaPad({ onChange, nombre }: { onChange: (firma: string | null) => void; nombre?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const dibujando = useRef(false);
  const [vacia, setVacia] = useState(true);
  const [escrita, setEscrita] = useState(false);
  const [texto, setTexto] = useState(nombre ?? '');

  /** Ajusta el tamaño real del lienzo. Se hace al tocar (no al montar): dentro de un diálogo cerrado el ancho aún es 0. */
  const preparar = (c: HTMLCanvasElement) => {
    const ratio = window.devicePixelRatio || 1;
    const w = Math.round(c.clientWidth * ratio), h = Math.round(c.clientHeight * ratio);
    if (c.width === w && c.height === h) return;
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    if (ctx) { ctx.scale(ratio, ratio); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#10231F'; }
  };

  const punto = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const ini = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    preparar(e.currentTarget);
    dibujando.current = true;
    const ctx = e.currentTarget.getContext('2d')!;
    const { x, y } = punto(e);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke();
  };
  const mover = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dibujando.current) return;
    const ctx = e.currentTarget.getContext('2d')!;
    const { x, y } = punto(e);
    ctx.lineTo(x, y); ctx.stroke();
    if (vacia) setVacia(false);
  };
  const fin = () => {
    if (!dibujando.current) return;
    dibujando.current = false;
    if (ref.current && !vacia) onChange(ref.current.toDataURL('image/png'));
  };
  const limpiar = () => {
    const c = ref.current;
    if (c) c.getContext('2d')!.clearRect(0, 0, c.width, c.height);
    setVacia(true);
    onChange(null);
  };

  return (
    <div className="grid gap-2">
      {escrita ? (
        <>
          <Input label="Escribe tu nombre completo" value={texto} onChange={(e) => { setTexto(e.target.value); onChange(e.target.value.trim().length >= 3 ? firmaDesdeTexto(e.target.value.trim()) : null); }} />
          <p className="text-sm text-muted">Tu nombre escrito cuenta como firma. Se guarda con la fecha.</p>
        </>
      ) : (
        <>
          <p id="firma-ayuda" className="font-semibold">Firma aquí</p>
          <canvas ref={ref} role="img" aria-label="Recuadro para firmar con el dedo o el mouse" aria-describedby="firma-ayuda"
            onPointerDown={ini} onPointerMove={mover} onPointerUp={fin} onPointerCancel={fin}
            className="h-36 w-full touch-none rounded-lg border-2 border-dashed border-line-strong bg-[#ffffff] cursor-crosshair" />
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm text-muted">{vacia ? 'Dibuja tu firma con el dedo o el mouse.' : 'Listo. Puedes borrar y repetir.'}</span>
            <Button variant="ghost" className="text-sm" onClick={limpiar} disabled={vacia}>Borrar</Button>
          </div>
        </>
      )}
      <button type="button" onClick={() => { setEscrita((x) => !x); onChange(null); setVacia(true); }} className="hit w-fit rounded-pill px-3 text-sm font-semibold text-brand underline-offset-2 hover:underline">
        {escrita ? 'Prefiero dibujar mi firma' : 'No puedo dibujar: escribir mi nombre'}
      </button>
    </div>
  );
}
