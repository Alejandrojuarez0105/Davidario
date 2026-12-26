import api from '../core/api';

export type TipoAsignatura = 'OBLIGATORIA' | 'OPTATIVA';

// Vínculo de la asignatura con un grado
export interface Plan {
  gradoId: string;
  curso: number;
  semestre: number;
  tipo: TipoAsignatura;
  // Nombre en ese grado, si es distinto
  nombre: string | null;
}

export interface DatosAsignatura {
  codigo: string;
  nombre: string;
  creditos: number;
  planes: Plan[];
}

export interface Asignatura {
  id: string;
  codigo: string;
  nombre: string;
  creditos: number;
  anio: number;
  gradoId: string;
  grado: {
    codigo: string;
    nombre: string;
  };
  planes: (Plan & { grado: { codigo: string; nombre: string } })[];
  fechaCreacion: string;
}

export const asignaturasService = {
  async findAll(): Promise<Asignatura[]> {
    const response = await api.get('/asignaturas');
    return response.data;
  },

  async findOne(id: string): Promise<Asignatura> {
    const response = await api.get(`/asignaturas/${id}`);
    return response.data;
  },

  async create(data: DatosAsignatura): Promise<Asignatura> {
    const response = await api.post('/asignaturas', data);
    return response.data;
  },

  async update(id: string, data: Omit<DatosAsignatura, 'codigo'>): Promise<Asignatura> {
    const response = await api.put(`/asignaturas/${id}`, data);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/asignaturas/${id}`);
  },
};
