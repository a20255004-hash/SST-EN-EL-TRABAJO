import almacen from '@/assets/fotos/almacen.webp';
import dialogo from '@/assets/fotos/dialogo.webp';
import documentos from '@/assets/fotos/documentos.webp';
import obra from '@/assets/fotos/obra.webp';
import taller from '@/assets/fotos/taller.webp';

/**
 * Fotografías de Unsplash (licencia Unsplash: uso libre, sin atribución obligatoria; la damos por cortesía).
 * Son imágenes de referencia, no de clientes de Buen Pie: por eso nunca llevan pie de foto que lo sugiera.
 * Anchos y altos reales de los archivos, para reservar el espacio y evitar saltos de diseño.
 */
export interface Foto { src: string; w: number; h: number; alt: string; autor: string; enlace: string }

export const FOTOS = {
  almacen: { src: almacen, w: 1400, h: 932, alt: 'Una supervisora con chaleco reflectante y otra persona con una tablilla recorren un pasillo de almacén durante una inspección de rutina.', autor: 'Centre for Ageing Better', enlace: 'https://unsplash.com/photos/ZlOlRnWk8zU' },
  documentos: { src: documentos, w: 1100, h: 733, alt: 'Cuatro personas revisan documentos impresos alrededor de una mesa de madera.', autor: 'Andreea Avramescu', enlace: 'https://unsplash.com/photos/wR56AUlEsE4' },
  taller: { src: taller, w: 1000, h: 668, alt: 'Un trabajador con chaleco reflectante amarillo revisa una plancha de vidrio en un taller; al fondo, otro trabajador con chaleco.', autor: 'Desmond Charles Mushi', enlace: 'https://unsplash.com/photos/36sT8qsdm7U' },
  dialogo: { src: dialogo, w: 1100, h: 734, alt: 'Dos trabajadores con casco y chaleco naranja conversan bajo una estructura de vidrio.', autor: 'Kai Muro', enlace: 'https://unsplash.com/photos/SNSFgYR7EpU' },
  obra: { src: obra, w: 1300, h: 867, alt: 'Un obrero con casco amarillo camina sobre la estructura de madera de una casa en construcción, con el cielo azul detrás.', autor: 'Josh Olalde', enlace: 'https://unsplash.com/photos/X1P1_EDNnok' },
} satisfies Record<string, Foto>;

export type FotoId = keyof typeof FOTOS;
