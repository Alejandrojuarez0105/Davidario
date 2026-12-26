import { Prisma } from '@prisma/client';
import { Columna, Tabla } from './tabla';

export enum EstadoElemento {
  NUEVO = 'NUEVO',
  ACTUALIZADO = 'ACTUALIZADO',
  SIN_CAMBIOS = 'SIN_CAMBIOS',
  // Tiene cambios, pero se pidió no tocar lo que ya existe
  OMITIDO = 'OMITIDO',
  ERROR = 'ERROR',
}

// Resultado de analizar una o varias filas del fichero que hablan de lo mismo.
export interface Elemento<T = unknown> {
  estado: EstadoElemento;
  titulo: string;
  detalle: string[];
  avisos: string[];
  filas: number[];
  // Lo que se guardará al confirmar; no se envía al navegador
  datos?: T;
}

export interface Analisis<T = unknown> {
  elementos: Elemento<T>[];
  // Avisos que afectan a todo el fichero
  avisos: string[];
}

export interface Importador<T = any> {
  columnas: Columna[];
  // Columnas que se aprovechan si el fichero es el calendario de exámenes
  columnasCalendario?: Columna[];
  analizar(tx: Prisma.TransactionClient, tabla: Tabla): Promise<Analisis<T>>;
  guardar(tx: Prisma.TransactionClient, elementos: Elemento<T>[]): Promise<void>;
}

// Reúne los errores iguales en un solo elemento con todas sus filas.
export class Errores {
  private readonly porMensaje = new Map<string, Elemento<never>>();

  anotar(titulo: string, mensaje: string, ...filas: number[]) {
    const clave = `${titulo}|${mensaje}`;
    const elemento = this.porMensaje.get(clave) ?? {
      estado: EstadoElemento.ERROR,
      titulo,
      detalle: [mensaje],
      avisos: [],
      filas: [],
    };
    elemento.filas.push(...filas);
    this.porMensaje.set(clave, elemento);
  }

  get elementos(): Elemento<never>[] {
    return [...this.porMensaje.values()];
  }
}

export function agrupar<T>(lista: T[], clave: (elemento: T) => string): Map<string, T[]> {
  const grupos = new Map<string, T[]>();
  for (const elemento of lista) {
    const k = clave(elemento);
    const grupo = grupos.get(k);
    if (grupo) grupo.push(elemento);
    else grupos.set(k, [elemento]);
  }
  return grupos;
}

// Cambio visible de un campo: «nombre: antes → después».
export function cambio(campo: string, antes: unknown, despues: unknown): string | null {
  const vacio = (valor: unknown) => (valor === null || valor === undefined || valor === '' ? 'vacío' : String(valor));
  return vacio(antes) === vacio(despues) ? null : `${campo}: ${vacio(antes)} → ${vacio(despues)}`;
}

// Quita los campos sin valor: una celda vacía no borra lo que ya había.
export function conValor<T extends object>(campos: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(campos).filter(([, valor]) => valor !== undefined && valor !== null && valor !== ''),
  ) as Partial<T>;
}

// Primer texto que supera el máximo de su columna, o null.
export function demasiadoLargo(limites: [campo: string, valor: string | undefined, maximo: number][]): string | null {
  const largo = limites.find(([, valor, maximo]) => (valor ?? '').length > maximo);
  return largo ? `El campo ${largo[0]} no puede superar los ${largo[2]} caracteres.` : null;
}
