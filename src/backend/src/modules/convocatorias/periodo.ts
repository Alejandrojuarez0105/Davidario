import { Convocatoria } from '@prisma/client';

type Fechas = Pick<Convocatoria, 'fechaInicio' | 'fechaFin' | 'masterInicio' | 'masterFin'>;

// Las columnas son DATE: se convierte siempre en UTC para no cambiar de día.
export const aTexto = (fecha: Date) => fecha.toISOString().slice(0, 10);

// Primer y último día de la convocatoria, contando los exámenes de máster (AAAA-MM-DD).
export function periodoCompleto({ fechaInicio, fechaFin, masterInicio, masterFin }: Fechas) {
  const [inicio, fin] = [aTexto(fechaInicio), aTexto(fechaFin)];
  if (!masterInicio || !masterFin) return { inicio, fin };
  const [desde, hasta] = [aTexto(masterInicio), aTexto(masterFin)];
  return { inicio: desde < inicio ? desde : inicio, fin: hasta > fin ? hasta : fin };
}
