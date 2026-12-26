import { IsIn, IsOptional, IsString } from 'class-validator';

// Los campos de un formulario con fichero (multipart) llegan como texto.
export class PrevisualizarImportacionDto {
  @IsOptional()
  @IsIn(['true', 'false'], { message: 'La opción de actualizar debe ser true o false.' })
  actualizar?: string;
}

export class ConfirmarImportacionDto extends PrevisualizarImportacionDto {
  @IsString({ message: 'Falta la vista previa que se confirma.' })
  huella: string;
}
