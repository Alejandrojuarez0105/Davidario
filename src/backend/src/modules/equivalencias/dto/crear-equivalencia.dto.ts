import { Transform } from 'class-transformer';
import { ArrayMinSize, ArrayUnique, IsArray, IsNotEmpty, IsString, IsUUID, MaxLength } from 'class-validator';

export class CrearEquivalenciaDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'El nombre del grupo debe ser un texto.' })
  @IsNotEmpty({ message: 'El nombre del grupo es obligatorio.' })
  @MaxLength(150, { message: 'El nombre del grupo no puede superar los 150 caracteres.' })
  nombre: string;

  @IsArray({ message: 'Las asignaturas deben enviarse como una lista.' })
  @ArrayMinSize(2, { message: 'Un grupo de equivalencia necesita al menos dos asignaturas.' })
  @ArrayUnique({ message: 'Hay asignaturas repetidas en el grupo.' })
  @IsUUID(undefined, { each: true, message: 'Hay asignaturas con un identificador no válido.' })
  asignaturaIds: string[];
}
