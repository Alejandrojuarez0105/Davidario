import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtRolesGuard } from '../../common/jwt-roles.guard';
import { Roles } from '../../common/roles.decorator';
import { ConfirmarImportacionDto, PrevisualizarImportacionDto } from './dto/importar.dto';
import { ImportacionService, TipoImportacion } from './importacion.service';

const Tipo = () => Param('tipo', new ParseEnumPipe(TipoImportacion, { errorHttpStatusCode: HttpStatus.NOT_FOUND }));
const Fichero = () => FileInterceptor('fichero', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } });

const contenido = (fichero?: Express.Multer.File) => {
  if (!fichero?.buffer.length) throw new BadRequestException('El fichero está vacío o no se ha enviado.');
  return fichero.buffer;
};

// Importación de grados, asignaturas, aulas, profesores, alumnos, equivalencias y
// exámenes. Es la misma para todos: consultar el formato, previsualizar y confirmar.
@UseGuards(JwtRolesGuard)
@Roles('Admin')
@Controller(':tipo/importar')
export class ImportacionController {
  constructor(private readonly importacionService: ImportacionService) {}

  @Get('formato')
  formato(@Tipo() tipo: TipoImportacion) {
    return this.importacionService.formato(tipo);
  }

  @Post('previsualizar')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(Fichero())
  previsualizar(
    @Tipo() tipo: TipoImportacion,
    @UploadedFile() fichero: Express.Multer.File,
    @Body() dto: PrevisualizarImportacionDto,
  ) {
    return this.importacionService.previsualizar(tipo, contenido(fichero), dto.actualizar !== 'false');
  }

  @Post('confirmar')
  @HttpCode(HttpStatus.OK)
  @UseInterceptors(Fichero())
  confirmar(
    @Tipo() tipo: TipoImportacion,
    @UploadedFile() fichero: Express.Multer.File,
    @Body() dto: ConfirmarImportacionDto,
  ) {
    return this.importacionService.confirmar(tipo, contenido(fichero), dto.actualizar !== 'false', dto.huella);
  }
}
