import api from '../core/api';

export interface AsignaturaEquivalente {
  id: string;
  codigo: string;
  nombre: string;
  titulaciones: string[];
}

export interface GrupoEquivalencia {
  id: string;
  nombre: string;
  asignaturas: AsignaturaEquivalente[];
}

export interface AsignaturaSeleccionable extends AsignaturaEquivalente {
  grupo: { id: string; nombre: string } | null;
}

export interface DatosEquivalencia {
  nombre: string;
  asignaturaIds: string[];
}

export const equivalenciasService = {
  async findAll(): Promise<GrupoEquivalencia[]> {
    const response = await api.get('/equivalencias');
    return response.data;
  },

  async findAsignaturas(): Promise<AsignaturaSeleccionable[]> {
    const response = await api.get('/equivalencias/asignaturas');
    return response.data;
  },

  async findOne(id: string): Promise<GrupoEquivalencia> {
    const response = await api.get(`/equivalencias/${id}`);
    return response.data;
  },

  async create(data: DatosEquivalencia): Promise<GrupoEquivalencia> {
    const response = await api.post('/equivalencias', data);
    return response.data;
  },

  async update(id: string, data: Partial<DatosEquivalencia>): Promise<GrupoEquivalencia> {
    const response = await api.patch(`/equivalencias/${id}`, data);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/equivalencias/${id}`);
  },
};

// La validación del servidor devuelve una lista de mensajes; el resto de errores, uno solo.
export const mensajeDeError = (err: any, porDefecto: string): string => {
  const mensaje = err.response?.data?.message;
  return Array.isArray(mensaje) ? mensaje.join('\n') : mensaje || porDefecto;
};

const normalizar = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// Busca por código o nombre sin distinguir mayúsculas ni acentos.
export const coincide = (asignatura: AsignaturaEquivalente, criterio: string): boolean => {
  const buscado = normalizar(criterio);
  return normalizar(asignatura.codigo).includes(buscado) || normalizar(asignatura.nombre).includes(buscado);
};
