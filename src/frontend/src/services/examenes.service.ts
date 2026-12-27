import api from '../core/api';

export interface ExamenProfesorRel {
  id: string;
  codigo: string;
  departamento: string | null;
  usuario: {
    id: string;
    nombre: string;
    apellido: string;
    email: string;
  };
}

export interface ExamenAulaRel {
  id: string;
  codigo: string;
  nombre: string;
  ubicacion: string;
  capacidad: number;
}

// Sin profesor propio. Con cubiertaPor, basta con el del examen que comparte el aula;
// sin él, falta un profesor.
export interface AulaSinProfesor {
  aula: string;
  cubiertaPor: string | null;
}

export interface Examen {
  id: string;
  codigo: string;
  asignatura: string;
  // Vacías mientras el examen no está colocado
  fecha: string | null;
  hora: string | null;
  profesorId: string | null;
  aulaId: string | null;
  profesor: ExamenProfesorRel | null;
  aula: ExamenAulaRel | null;
  // Aulas repartidas por el generador. Vacío en los exámenes creados a mano
  aulas: { aulaId: string; numAlumnos: number; aula: { codigo: string } }[];
  numAlumnos: number;
  // Solo en el listado
  aulasSinProfesor?: AulaSinProfesor[];
  // Solo si no se llama como su asignatura
  nombre: string | null;
  ordenadores: boolean;
  turnos: number;
  // Todos los del examen, incluido el responsable (profesor)
  profesores: { profesor: { id: string; usuario: { nombre: string; apellido: string } } }[];
  // Vacío en los exámenes creados a mano
  asignaturas: { asignatura: { id: string; codigo: string }; titulaciones: { curso: number; grado: { codigo: string } }[] }[];
}

export interface ExamenInput {
  codigo?: string;
  asignatura?: string;
  fecha?: string | null;
  hora?: string | null;
  aulaId?: string | null;
  numAlumnos?: number;
  ordenadores?: boolean;
  turnos?: number;
  profesorIds?: string[];
}

export const examenesService = {
  async findAll(): Promise<Examen[]> {
    const response = await api.get('/examenes');
    return response.data;
  },

  async findOne(id: string): Promise<Examen> {
    const response = await api.get(`/examenes/${id}`);
    return response.data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/examenes/${id}`);
  },

  async create(data: ExamenInput): Promise<Examen> {
    const response = await api.post('/examenes', data);
    return response.data;
  },

  async update(id: string, data: ExamenInput): Promise<Examen> {
    const response = await api.put(`/examenes/${id}`, data);
    return response.data;
  },

  async asignarProfesor(examenId: string, profesorId: string | null): Promise<Examen> {
    const response = await api.post(`/examenes/${examenId}/asignar-profesor`, { profesorId });
    return response.data;
  },

  async findConflictos(): Promise<ConflictoExamen[]> {
    const response = await api.get('/examenes/conflictos');
    return response.data;
  },

  async consultarCalendario(): Promise<CalendarioConsulta> {
    const response = await api.get('/examenes/calendario');
    return response.data;
  },

  async descargarCalendario(opts: DescargaOpciones = {}): Promise<Blob> {
    const params: Record<string, string> = {};
    if (opts.incluirAula === false) params.incluirAula = 'false';
    if (opts.incluirProfesor === false) params.incluirProfesor = 'false';
    if (opts.incluirEstudiantes === false) params.incluirEstudiantes = 'false';
    if (opts.fechaInicio) params.fechaInicio = opts.fechaInicio;
    if (opts.fechaFin) params.fechaFin = opts.fechaFin;
    if (opts.formato) params.formato = opts.formato;
    const response = await api.get('/examenes/calendario/descargar', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};

export interface ConflictoExamen {
  id: number;
  tipo: 'Profesor' | 'Aula' | 'Estudiante';
  detalle: string;
  estado: 'Pendiente' | 'Resuelto' | 'En revisión';
  fecha: string;
  hora: string;
  estudiantesAfectados: number;
  examenes: {
    id: string;
    codigo: string;
    asignatura: string;
    fecha: string;
    hora: string;
    aula: string;
    aulaId: string | null;
    profesor: string;
    profesorId: string | null;
  }[];
}

export interface CalendarioExamen {
  id: string;
  codigo: string;
  asignatura: string;
  fecha: string;
  hora: string;
  aula: string;
  aulaId: string | null;
  profesor: string;
  profesorId: string | null;
  aulasSinProfesor: AulaSinProfesor[];
  tieneConflicto: boolean;
  tiposConflicto: string[];
}

export interface CalendarioConsulta {
  generadoEn: string;
  resumen: {
    totalExamenes: number;
    profesoresAsignados: number;
    aulasUtilizadas: number;
    estudiantesAfectados: number;
  };
  examenes: CalendarioExamen[];
  conflictos: ConflictoExamen[];
}

export interface DescargaOpciones {
  incluirAula?: boolean;
  incluirProfesor?: boolean;
  incluirEstudiantes?: boolean;
  fechaInicio?: string;
  fechaFin?: string;
  formato?: 'csv' | 'pdf';
}
