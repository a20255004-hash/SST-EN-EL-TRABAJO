import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from './Button';
import { Input } from './Field';
import { IconClose, IconTrash } from './icons';

type DialogProps = { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode };

/** Diálogo nativo <dialog>: foco atrapado, Esc cierra y devuelve el foco a quien lo abrió. */
export function Dialog({ open, onClose, title, children, footer }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const tid = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={tid}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-line bg-surface p-0 text-ink shadow-lg backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="grid gap-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={tid} className="text-s2">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="hit grid place-items-center rounded-pill text-muted hover:bg-surface-2"><IconClose /></button>
        </div>
        <div>{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-3">{footer}</div>}
      </div>
    </dialog>
  );
}

type ConfirmProps = { open: boolean; onClose: () => void; onConfirm: () => void; title: string; message: ReactNode; /** Si se indica, hay que escribir este texto para confirmar (borrado grave). */ typeToConfirm?: string; confirmLabel?: string };

/** Confirmación de borrado. Para lo grave, exige escribir el nombre. */
export function ConfirmDelete({ open, onClose, onConfirm, title, message, typeToConfirm, confirmLabel = 'Eliminar' }: ConfirmProps) {
  const [texto, setTexto] = useState('');
  useEffect(() => { if (!open) setTexto(''); }, [open]);
  const ok = !typeToConfirm || texto.trim() === typeToConfirm;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      footer={<>
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
        <Button variant="danger" icon={<IconTrash />} disabled={!ok} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
      </>}
    >
      <div className="grid gap-4">
        <p>{message}</p>
        {typeToConfirm && <Input label={`Escribe «${typeToConfirm}» para confirmar`} value={texto} onChange={(e) => setTexto(e.target.value)} autoComplete="off" />}
      </div>
    </Dialog>
  );
}
