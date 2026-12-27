import api from '../core/api';

interface ExamenBreve {
  id: string;
  codigo: string;
  asignatura: string;
}

export interface ResultadoGeneracion {
  total: number;
  // Exámenes creados a mano que no pertenecen a ninguna convocatoria
  sinConvocatoria: number;
  colocados: (ExamenBreve & {
    fecha: string;
    hora: string;
    numAlumnos: number;
    grupos: string[];
    // profesor null: el examen no tiene más profesores para esa aula. Puede estar
    // cubierta por el profesor del otro examen que la comparte
    aulas: { aula: string; numAlumnos: number; profesor: string | null; cubierta: boolean }[];
  })[];
  sinAsignar: (ExamenBreve & { motivo: string })[];
  // Aulas sin ningún profesor
  sinCuidador: { fecha: string; hora: string; aula: string; examenes: string[] }[];
  sinDiaLibre: { grupo: string; examenes: (ExamenBreve & { fecha: string })[] }[];
}

export const calendarioService = {
  async generar(convocatoriaId: string): Promise<ResultadoGeneracion> {
    const response = await api.post(`/calendario/convocatorias/${convocatoriaId}/generar`);
    return response.data;
  },
};
