// Une los espacios repetidos (también los «no separables» de Excel) y quita los de los extremos.
export const limpiar = (texto: string) => texto.replace(/\s+/g, ' ').trim();

// Forma con la que se comparan los nombres: sin acentos, sin mayúsculas y sin
// espacios sobrantes (RP-19).
export const normalizar = (texto: string) =>
  limpiar(
    texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase(),
  );
