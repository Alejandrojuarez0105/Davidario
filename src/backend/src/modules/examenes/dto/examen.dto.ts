import { ArrayMaxSize, ArrayUnique, IsArray, IsBoolean, IsInt, IsISO8601, IsNotEmpty, IsOptional, IsString, IsUUID, Matches, Max, MaxLength, Min } from 'class-validator';

// Vacías mientras el examen no está colocado: las dos o ninguna.
export class ActualizarExamenDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'Seleccione la asignatura.' })
  @MaxLength(100, { message: 'La asignatura no puede superar los 100 caracteres.' })
  asignatura?: string;

  @IsOptional()
  @IsISO8601({ strict: true }, { message: 'La fecha no es válida.' })
  fecha?: string | null;

  @IsOptional()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'La hora no es válida.' })
  hora?: string | null;

  @IsOptional()
  @IsUUID(undefined, { message: 'El aula no es válida.' })
  aulaId?: string | null;

  @IsOptional()
  @IsInt({ message: 'El número de alumnos debe ser un número entero.' })
  @Min(0, { message: 'El número de alumnos no puede ser negativo.' })
  @Max(99999, { message: 'El número de alumnos es demasiado alto.' })
  numAlumnos?: number;

  @IsOptional()
  @IsBoolean({ message: 'Indique si el examen necesita ordenadores.' })
  ordenadores?: boolean;

  @IsOptional()
  @IsInt({ message: 'El número de turnos debe ser un número entero.' })
  @Min(1, { message: 'Tiene que haber al menos un turno.' })
  @Max(3, { message: 'No puede haber más de 3 turnos.' })
  turnos?: number;

  // Sustituye a la lista guardada. El primero es el responsable.
  @IsOptional()
  @IsArray({ message: 'La lista de profesores no es válida.' })
  @ArrayMaxSize(50, { message: 'Un examen no puede tener más de 50 profesores.' })
  @ArrayUnique({ message: 'Hay un profesor repetido.' })
  @IsUUID(undefined, { each: true, message: 'Hay un profesor que no es válido.' })
  profesorIds?: string[];
}

export class CrearExamenDto extends ActualizarExamenDto {
  @IsString({ message: 'Escriba el código.' })
  @Matches(/^[A-Z0-9-]{3,30}$/i, { message: 'El código solo puede tener letras, números y guiones (de 3 a 30).' })
  codigo: string;

  @IsString({ message: 'Seleccione la asignatura.' })
  @IsNotEmpty({ message: 'Seleccione la asignatura.' })
  @MaxLength(100, { message: 'La asignatura no puede superar los 100 caracteres.' })
  asignatura: string;
}
