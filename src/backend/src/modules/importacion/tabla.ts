import { BadRequestException } from '@nestjs/common';
import { normalizar } from '../../common/texto';
import { Fila, Hoja } from './lector-de-ficheros';

export interface Columna {
  clave: string;
  titulo: string;
  // Otros títulos admitidos, por orden de preferencia
  alias?: string[];
  obligatoria?: boolean;
  descripcion: string;
  ejemplo: string;
}

export interface Registro {
  fila: number;
  valores: Record<string, string>;
}

export interface Tabla {
  hoja: string;
  // Columnas que trae el fichero
  presentes: Set<string>;
  registros: Registro[];
  // Filas con más celdas que la cabecera
  descuadradas: number[];
  // Es el calendario de exámenes de Ordenación Académica
  calendario: boolean;
}

const FILAS_DE_CABECERA = 20;
const MAXIMO_FILAS = 20000;

const titulo = (texto: string) => normalizar(texto).replace(/[^a-z0-9]+/g, ' ').trim();

const COLUMNAS_CALENDARIO = ['grado', 'curso', 'codigo', 'asignatura', 'fecha'];

// Busca la fila de títulos (puede no ser la primera ni estar en la primera hoja) y
// devuelve los datos que hay debajo. El orden de las columnas no importa.
export function buscarTabla(hojas: Hoja[], columnas: Columna[], columnasCalendario?: Columna[]): Tabla {
  let faltan: string[] | null = null;

  for (const hoja of hojas) {
    const candidatas = hoja.filas.filter(({ celdas }) => celdas.some((c) => c !== '')).slice(0, FILAS_DE_CABECERA);
    for (const cabecera of candidatas) {
      const titulos = cabecera.celdas.map(titulo);
      const calendario = COLUMNAS_CALENDARIO.every((c) => titulos.includes(c));
      const buscadas = calendario && columnasCalendario ? columnasCalendario : columnas;

      const posiciones = new Map<string, number>();
      for (const columna of buscadas) {
        const nombre = [columna.titulo, ...(columna.alias ?? [])].map(titulo).find((t) => titulos.includes(t));
        if (nombre !== undefined) posiciones.set(columna.clave, titulos.indexOf(nombre));
      }
      const ausentes = buscadas.filter((c) => c.obligatoria && !posiciones.has(c.clave)).map((c) => c.titulo);
      if (ausentes.length === 0 && posiciones.size > 0) {
        return extraer(hoja, cabecera, posiciones, calendario);
      }
      if (posiciones.size > 0 && (faltan === null || ausentes.length < faltan.length)) faltan = ausentes;
    }
  }

  const obligatorias = columnas.filter((c) => c.obligatoria).map((c) => c.titulo).join(', ');
  throw new BadRequestException(
    faltan === null
      ? `No se encuentra la fila con los títulos de las columnas. Debe incluir: ${obligatorias}.`
      : `Faltan columnas en el fichero: ${faltan.join(', ')}.`,
  );
}

function extraer(hoja: Hoja, cabecera: Fila, posiciones: Map<string, number>, calendario: boolean): Tabla {
  const debajo = hoja.filas.filter((f) => f.numero > cabecera.numero && f.celdas.some((c) => c !== ''));
  if (debajo.length === 0) {
    throw new BadRequestException('El fichero solo tiene los títulos: no hay datos debajo.');
  }
  if (debajo.length > MAXIMO_FILAS) {
    throw new BadRequestException(`El fichero tiene ${debajo.length} filas y el máximo es ${MAXIMO_FILAS}.`);
  }
  const ancho = cabecera.celdas.length;
  const descuadrada = (f: Fila) => f.celdas.slice(ancho).some((c) => c !== '');
  return {
    hoja: hoja.nombre,
    calendario,
    presentes: new Set(posiciones.keys()),
    descuadradas: debajo.filter(descuadrada).map((f) => f.numero),
    registros: debajo
      .filter((f) => !descuadrada(f))
      .map((f) => ({
        fila: f.numero,
        valores: Object.fromEntries([...posiciones].map(([clave, i]) => [clave, f.celdas[i] ?? ''])),
      })),
  };
}
