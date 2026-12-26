// Para buscar sin distinguir mayúsculas ni acentos.
export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
