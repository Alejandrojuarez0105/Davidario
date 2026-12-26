import { TipoAsignatura } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { limpiar } from '../../../common/texto';

const Limpio = () => Transform(({ value }) => (typeof value === 'string' ? limpiar(value) : value));

export class PlanDto {
  @IsUUID(undefined, { message: 'Seleccione el grado.' })
  gradoId: string;

  @IsInt({ message: 'El curso debe ser un número del 1 al 4.' })
  @Min(1, { message: 'El curso debe ser un número del 1 al 4.' })
  @Max(4, { message: 'El curso debe ser un número del 1 al 4.' })
  curso: number;

  @IsInt({ message: 'El semestre debe ser 1 o 2.' })
  @Min(1, { message: 'El semestre debe ser 1 o 2.' })
  @Max(2, { message: 'El semestre debe ser 1 o 2.' })
  semestre: number;

  @IsEnum(TipoAsignatura, { message: 'El tipo debe ser OBLIGATORIA u OPTATIVA.' })
  tipo: TipoAsignatura;

  // Nombre en este grado. Vacío: el de la asignatura.
  @IsOptional()
  @Limpio()
  @IsString({ message: 'El nombre en el grado debe ser un texto.' })
  @MaxLength(150, { message: 'El nombre en el grado no puede superar los 150 caracteres.' })
  nombre?: string | null;
}

// El código no se puede cambiar al editar.
export class ActualizarAsignaturaDto {
  @Limpio()
  @IsString({ message: 'El nombre es obligatorio.' })
  @MinLength(3, { message: 'El nombre debe tener al menos 3 caracteres.' })
  @MaxLength(150, { message: 'El nombre no puede superar los 150 caracteres.' })
  nombre: string;

  @IsInt({ message: 'Los créditos deben ser un número entero del 1 al 30.' })
  @Min(1, { message: 'Los créditos deben ser un número entero del 1 al 30.' })
  @Max(30, { message: 'Los créditos deben ser un número entero del 1 al 30.' })
  creditos: number;

  @IsArray({ message: 'Añada al menos un grado.' })
  @ArrayMinSize(1, { message: 'Añada al menos un grado.' })
  @ArrayUnique((plan: PlanDto) => `${plan?.gradoId}|${plan?.curso}`, { message: 'Hay un grado repetido en el mismo curso.' })
  @ValidateNested({ each: true, message: 'Hay un grado con datos no válidos.' })
  @Type(() => PlanDto)
  planes: PlanDto[];
}

export class CrearAsignaturaDto extends ActualizarAsignaturaDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toUpperCase() : value))
  @IsString({ message: 'El código es obligatorio.' })
  @Matches(/^[A-Z0-9-]{3,20}$/, { message: 'El código solo puede tener letras, números y guiones (de 3 a 20).' })
  codigo: string;
}
