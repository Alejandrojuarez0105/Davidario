import { normalizar } from '../../common/texto';

export const CORREO_VALIDO = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;

// Separa «Ana María López» cuando el fichero no trae la columna de apellidos: la
// primera palabra es el nombre. Devuelve null si no hay apellidos.
export function separarNombre(nombre: string, apellido: string): { nombre: string; apellido: string } | null {
  if (nombre && apellido) return { nombre, apellido };
  const [primero, ...resto] = nombre.split(' ');
  return primero && resto.length > 0 ? { nombre: primero, apellido: resto.join(' ') } : null;
}

export const nombreCompleto = (persona: { nombre: string; apellido: string }) =>
  normalizar(`${persona.nombre} ${persona.apellido}`);

// Códigos de asignatura en una sola celda: «IYA009, IYA011».
export const listaDeCodigos = (texto = '') => [...new Set(texto.toUpperCase().split(/[\s,;|/]+/).filter(Boolean))];
