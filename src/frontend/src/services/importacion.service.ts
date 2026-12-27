import api from '../core/api';

export type TipoImportacion = 'grados' | 'asignaturas' | 'aulas' | 'profesores' | 'alumnos' | 'equivalencias' | 'examenes';

export type EstadoElemento = 'NUEVO' | 'ACTUALIZADO' | 'SIN_CAMBIOS' | 'OMITIDO' | 'ERROR';

export interface FormatoImportacion {
  columnas: { titulo: string; obligatoria: boolean; descripcion: string; ejemplo: string }[];
  admiteCalendario: boolean;
}

export interface ResumenImportacion {
  nuevos: number;
  actualizados: number;
  sinCambios: number;
  omitidos: number;
  errores: number;
}

export interface VistaPrevia {
  hoja: string;
  filas: number;
  calendario: boolean;
  resumen: ResumenImportacion;
  avisos: string[];
  elementos: { estado: EstadoElemento; titulo: string; detalle: string[]; avisos: string[]; filas: number[] }[];
  // Identifica lo revisado: si los datos cambian antes de confirmar, no se guarda
  huella: string;
}

const formulario = (fichero: File, actualizar: boolean) => {
  const datos = new FormData();
  datos.append('fichero', fichero);
  datos.append('actualizar', String(actualizar));
  return datos;
};

export const importacionService = {
  async formato(tipo: TipoImportacion): Promise<FormatoImportacion> {
    const response = await api.get(`/${tipo}/importar/formato`);
    return response.data;
  },

  async previsualizar(tipo: TipoImportacion, fichero: File, actualizar: boolean): Promise<VistaPrevia> {
    const response = await api.postForm(`/${tipo}/importar/previsualizar`, formulario(fichero, actualizar));
    return response.data;
  },

  async confirmar(tipo: TipoImportacion, fichero: File, actualizar: boolean, huella: string): Promise<ResumenImportacion> {
    const datos = formulario(fichero, actualizar);
    datos.append('huella', huella);
    const response = await api.postForm(`/${tipo}/importar/confirmar`, datos);
    return response.data;
  },
};
