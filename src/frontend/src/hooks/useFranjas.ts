import { useConvocatorias } from './useConvocatorias';

const HABITUALES = ['08:30', '11:30', '14:30', '17:30'];

// Horas que se pueden elegir en una fecha: las franjas de la convocatoria que la
// incluye o, si no hay ninguna, las habituales.
export const useFranjas = (fecha: string) => {
  const { convocatorias } = useConvocatorias();
  const franjas = convocatorias
    .filter((c) => fecha >= c.fechaInicio && fecha <= c.fechaFin)
    .flatMap((c) => c.franjas);
  return franjas.length > 0 ? [...new Set(franjas)].sort() : HABITUALES;
};
