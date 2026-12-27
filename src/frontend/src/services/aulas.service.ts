import api from '../core/api';

export interface Aula {
  id: string;
  codigo: string;
  nombre: string;
  capacidad: number;
  // Sin límite de aforo (exámenes en línea)
  virtual?: boolean;
  // Se llena entera; solo para los exámenes que los necesitan
  ordenadores: boolean;
  ubicacion: string;
}

export const aulasService = {
  async create(data: Omit<Aula, 'id'>): Promise<Aula> {
    const response = await api.post('/aulas', data);
    return response.data;
  },

  async findOne(id: string): Promise<Aula> {
    const response = await api.get(`/aulas/${id}`);
    return response.data;
  },

  async update(id: string, data: Partial<Aula>): Promise<Aula> {
    const response = await api.put(`/aulas/${id}`, data);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/aulas/${id}`);
  },
};

export const getAulas = async (): Promise<Aula[]> => {
  const response = await api.get('/aulas');
  return response.data;
};
