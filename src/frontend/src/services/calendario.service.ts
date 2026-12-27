import api from '../core/api';

interface ExamenBreve {
  id: string;
  codigo: string;
  asignatura: string;
}

// Lo que se enseña antes de generar
export interface PreparacionCalendario {
  datos: { grados: number; asignaturas: number; profesores: number; aulas: number; examenes: number; alumnos: number };
  requisitos: { nombre: 'grados' | 'asignaturas' | 'profesores' | 'aulas' | 'examenes'; actual: number; minimo: number }[];
  // null: la convocatoria todavía no tiene calendario
  actual: { generadaEn: string | null; examenes: number; profesores: number; aulas: number; alumnos: number } | null;
}

export interface ResultadoGeneracion {
  total: number;
  // Exámenes creados a mano que no pertenecen a ninguna convocatoria
  sinConvocatoria: number;
  colocados: (ExamenBreve & {
    fecha: string;
    hora: string;
    numAlumnos: number;
    turnos: number;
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
  async preparacion(convocatoriaId: string): Promise<PreparacionCalendario> {
    const response = await api.get(`/calendario/convocatorias/${convocatoriaId}/preparacion`);
    return response.data;
  },

  async generar(convocatoriaId: string): Promise<ResultadoGeneracion> {
    const response = await api.post(`/calendario/convocatorias/${convocatoriaId}/generar`);
    return response.data;
  },
};
