// Datos que necesita la planificación. No depende de la base de datos: así se puede
// probar con datos ficticios. Las fechas son AAAA-MM-DD y las horas HH:mm.

export interface Hueco {
  fecha: string;
  hora: string;
}

// Alumnos de un grado y curso que hacen el examen.
export interface GrupoAfectado {
  nombre: string;
  curso: number;
  optativa: boolean;
  // Quien estudia francés no estudia alemán: son alumnos distintos del mismo grupo
  idioma?: 'francés' | 'alemán';
}

export interface AulaAsignada {
  aulaId: string;
  // Los de todos los turnos
  numAlumnos: number;
  // null: pendiente de cuidador
  profesorId: string | null;
}

export interface ExamenPlanificable {
  id: string;
  codigo: string;
  asignaturaIds: string[];
  numAlumnos: number;
  grupos: GrupoAfectado[];
  // Los únicos que puede tener el examen (RP-15). El primero es el responsable.
  profesorIds: string[];
  // Necesita aulas con ordenadores
  ordenadores?: boolean;
  // Grupos que pasan uno detrás de otro por las mismas aulas
  turnos?: number;
  // De un máster: a las 17:30 y con el aula entera solo para él. En otras aulas puede
  // haber exámenes de grado a la vez
  master?: boolean;
  // Los de Inglés los comparten muchos grados: no siguen las fechas propias de un curso
  sinFechasDeCurso?: boolean;
  // Aula virtual, si es un examen en línea
  aulaVirtualId?: string;
  // Fijado a mano o confirmado: el motor no lo mueve
  fijo?: Hueco & { aulas: AulaAsignada[] };
}

export interface AulaPlanificable {
  id: string;
  codigo: string;
  capacidad: number;
  ordenadores?: boolean;
}

export interface ConvocatoriaPlanificable {
  fechaInicio: string;
  fechaFin: string;
  festivos: string[];
  // Fechas propias de los exámenes de máster. Sin ellas, las mismas que los grados
  master?: { fechaInicio: string; fechaFin: string };
  franjas: string[];
  ventanas: { curso: number; fechaInicio: string; fechaFin: string; exigeDiaLibre: boolean }[];
}

export interface ExamenColocado extends Hueco {
  examen: ExamenPlanificable;
  aulas: AulaAsignada[];
}

export interface SinDiaLibre {
  grupo: string;
  examenes: [ExamenColocado, ExamenColocado];
}

export interface ResultadoGeneracion {
  colocados: ExamenColocado[];
  sinAsignar: { examen: ExamenPlanificable; motivo: string }[];
  sinDiaLibre: SinDiaLibre[];
}
