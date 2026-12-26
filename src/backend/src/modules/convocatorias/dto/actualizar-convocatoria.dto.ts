import { ValidateIf } from 'class-validator';
import { CrearConvocatoriaDto, VentanaCursoDto } from './crear-convocatoria.dto';

const siSeEnvia = (campo: keyof CrearConvocatoriaDto) => ValidateIf((dto) => dto[campo] !== undefined);

// Mismas reglas que al crear, pero cada campo solo se valida si se envía.
// Las listas sustituyen por completo a las guardadas.
export class ActualizarConvocatoriaDto extends CrearConvocatoriaDto {
  @siSeEnvia('cursoAcademico')
  cursoAcademico: string;

  @siSeEnvia('semestre')
  semestre: number;

  @siSeEnvia('fechaInicio')
  fechaInicio: string;

  @siSeEnvia('fechaFin')
  fechaFin: string;

  @siSeEnvia('franjas')
  franjas: string[];

  @siSeEnvia('festivos')
  festivos: string[];

  @siSeEnvia('ventanas')
  ventanas: VentanaCursoDto[];
}
