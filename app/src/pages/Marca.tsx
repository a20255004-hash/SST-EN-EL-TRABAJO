const MARCA = `${import.meta.env.BASE_URL}brand/marca.html`;

export default function Marca() {
  return (
    <div className="grid gap-4">
      <h1 className="enter text-s4">Guía de marca</h1>
      <p className="max-w-prose text-muted">Paleta con contraste AA, tipografía, voz, logos y tokens. Se ve igual en claro y oscuro.</p>
      <iframe title="Guía de marca" src={MARCA} className="h-[78vh] w-full rounded-xl border border-line bg-surface shadow-md" />
      <p className="text-sm"><a className="font-semibold text-brand underline underline-offset-4" href={MARCA} target="_blank" rel="noreferrer">Abrir en pantalla completa</a></p>
    </div>
  );
}
