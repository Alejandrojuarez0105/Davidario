import { ValidateIf } from 'class-validator';
import { CrearEquivalenciaDto } from './crear-equivalencia.dto';

// Mismas reglas que al crear, pero cada campo solo se valida si se envía.
export class ActualizarEquivalenciaDto extends CrearEquivalenciaDto {
  @ValidateIf((dto) => dto.nombre !== undefined)
  nombre: string;

  // Lista completa de asignaturas del grupo: las que falten dejan de pertenecer a él.
  @ValidateIf((dto) => dto.asignaturaIds !== undefined)
  asignaturaIds: string[];
}
