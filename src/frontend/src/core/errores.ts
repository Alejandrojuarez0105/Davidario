// La validación del servidor devuelve una lista de mensajes; el resto de errores, uno solo.
export const mensajeDeError = (err: any, porDefecto: string): string => {
  const mensaje = err.response?.data?.message;
  return Array.isArray(mensaje) ? mensaje.join('\n') : mensaje || porDefecto;
};
