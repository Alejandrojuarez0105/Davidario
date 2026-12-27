import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsISO8601,
  IsObject,
  IsOptional,
  Matches,
  ValidateNested,
} from 'class-validator';

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

export class VentanaCursoDto {
  @IsIn([1, 2, 3, 4], { message: 'El curso de una ventana debe estar entre 1 y 4.' })
  curso: number;

  @Matches(FECHA, { message: 'La fecha de inicio de la ventana no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de inicio de la ventana no es válida.' })
  fechaInicio: string;

  @Matches(FECHA, { message: 'La fecha de fin de la ventana no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de fin de la ventana no es válida.' })
  fechaFin: string;

  @IsBoolean({ message: 'Indique si la ventana exige día libre.' })
  exigeDiaLibre: boolean;
}

export class PeriodoMasterDto {
  @Matches(FECHA, { message: 'La fecha de inicio del máster no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de inicio del máster no es válida.' })
  fechaInicio: string;

  @Matches(FECHA, { message: 'La fecha de fin del máster no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de fin del máster no es válida.' })
  fechaFin: string;
}

// Valida el formato de cada campo. Las reglas que relacionan varios campos
// están en ConvocatoriasService.validar().
export class CrearConvocatoriaDto {
  @Matches(/^\d{4}-\d{4}$/, { message: 'El curso académico debe tener el formato 2026-2027.' })
  cursoAcademico: string;

  @IsIn([1, 2], { message: 'El semestre debe ser 1 o 2.' })
  semestre: number;

  @Matches(FECHA, { message: 'La fecha de inicio no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de inicio no es válida.' })
  fechaInicio: string;

  @Matches(FECHA, { message: 'La fecha de fin no es válida.' })
  @IsISO8601({ strict: true }, { message: 'La fecha de fin no es válida.' })
  fechaFin: string;

  @IsArray({ message: 'Las franjas deben enviarse como una lista.' })
  @ArrayMinSize(1, { message: 'La convocatoria necesita al menos una franja horaria.' })
  @ArrayUnique({ message: 'Hay franjas horarias repetidas.' })
  @Matches(HORA, { each: true, message: 'Las franjas deben tener el formato HH:mm.' })
  franjas: string[];

  @IsArray({ message: 'Los festivos deben enviarse como una lista.' })
  @ArrayUnique({ message: 'Hay festivos repetidos.' })
  @Matches(FECHA, { each: true, message: 'Hay festivos con una fecha no válida.' })
  @IsISO8601({ strict: true }, { each: true, message: 'Hay festivos con una fecha no válida.' })
  festivos: string[];

  @IsArray({ message: 'Las ventanas deben enviarse como una lista.' })
  @ArrayUnique((ventana: VentanaCursoDto) => ventana?.curso, { message: 'Hay más de una ventana para el mismo curso.' })
  @ValidateNested({ each: true })
  @Type(() => VentanaCursoDto)
  ventanas: VentanaCursoDto[];

  // null: el máster tiene las mismas fechas que los grados
  @IsOptional()
  @IsObject({ message: 'Las fechas del máster no son válidas.' })
  @ValidateNested()
  @Type(() => PeriodoMasterDto)
  master?: PeriodoMasterDto | null;
}
