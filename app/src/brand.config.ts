/**
 * Único lugar donde vive el nombre del producto. El nombre comercial AÚN NO está definido
 * (ver docs/FASE-0-estrategia-y-naming.md): mientras tanto se usa un nombre de trabajo descriptivo.
 * Cuando se decida, cambiar `name` aquí (y regenerar logos con `brand/`).
 */
export const brand = {
  name: 'Plataforma SST',
  provisional: true,
  tagline: 'Tu empresa en orden, sin sustos.',
  locale: 'es-PE',
  currency: 'PEN',
  legalNotice:
    'Las plantillas son referenciales. Pide a un abogado o a un especialista en SST que las revise antes de usarlas. Esta plataforma ordena y avisa; no certifica cumplimiento.',
} as const;
