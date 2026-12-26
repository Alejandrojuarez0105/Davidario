import api from '../core/api';
import { normalizar } from '../core/texto';

export interface AsignaturaEquivalente {
  id: string;
  codigo: string;
  nombre: string;
  // Los que recibe en algunas titulaciones
  otrosNombres: string[];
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

// Busca por código o nombre sin distinguir mayúsculas ni acentos.
export const coincide = (asignatura: AsignaturaEquivalente, criterio: string): boolean => {
  const buscado = normalizar(criterio);
  return [asignatura.codigo, asignatura.nombre, ...asignatura.otrosNombres].some((t) => normalizar(t).includes(buscado));
};
