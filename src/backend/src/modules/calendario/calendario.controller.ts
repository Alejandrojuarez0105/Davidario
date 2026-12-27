import { Controller, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Post, UseGuards } from '@nestjs/common';
import { JwtRolesGuard } from '../../common/jwt-roles.guard';
import { Roles } from '../../common/roles.decorator';
import { CalendarioService } from './calendario.service';

// Operaciones sobre los exámenes de una convocatoria completa.
@UseGuards(JwtRolesGuard)
@Roles('Admin')
@Controller('calendario/convocatorias/:id')
export class CalendarioController {
  constructor(private readonly calendarioService: CalendarioService) {}

  // Lo que se enseña antes de generar
  @Get('preparacion')
  preparacion(@Param('id', ParseUUIDPipe) id: string) {
    return this.calendarioService.preparacion(id);
  }

  @Post('generar')
  @HttpCode(HttpStatus.OK)
  generar(@Param('id', ParseUUIDPipe) id: string) {
    return this.calendarioService.generar(id);
  }
}
