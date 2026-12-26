import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtRolesGuard } from '../../common/jwt-roles.guard';
import { Roles } from '../../common/roles.decorator';
import { ActualizarEquivalenciaDto } from './dto/actualizar-equivalencia.dto';
import { CrearEquivalenciaDto } from './dto/crear-equivalencia.dto';
import { EquivalenciasService } from './equivalencias.service';

@UseGuards(JwtRolesGuard)
@Roles('Admin')
@Controller('equivalencias')
export class EquivalenciasController {
  constructor(private readonly equivalenciasService: EquivalenciasService) {}

  @Get()
  findAll() {
    return this.equivalenciasService.findAll();
  }

  // Asignaturas que se pueden elegir, con el grupo al que ya pertenecen.
  // Va antes de ':id' para que 'asignaturas' no se interprete como un id.
  @Get('asignaturas')
  findAsignaturas() {
    return this.equivalenciasService.findAsignaturas();
  }

  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.equivalenciasService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CrearEquivalenciaDto) {
    return this.equivalenciasService.create(dto);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: ActualizarEquivalenciaDto) {
    return this.equivalenciasService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.equivalenciasService.remove(id);
  }
}
