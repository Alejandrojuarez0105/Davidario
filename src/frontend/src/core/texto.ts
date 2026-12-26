// Para buscar sin distinguir mayúsculas ni acentos.
export const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

export const coincide = (busqueda: string, ...campos: (string | null | undefined)[]) => {
  const buscado = normalizar(busqueda);
  return campos.some((campo) => normalizar(campo ?? '').includes(buscado));
};

// El dominio es común a casi todos los correos (y «davidario» contiene «david»):
// solo se tiene en cuenta si se busca con la @.
export const correoParaBuscar = (email: string | undefined, busqueda: string) =>
  busqueda.includes('@') ? email : email?.split('@')[0];
