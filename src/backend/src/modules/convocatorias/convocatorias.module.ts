import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ConvocatoriasController } from './convocatorias.controller';
import { ConvocatoriasService } from './convocatorias.service';

@Module({
  providers: [ConvocatoriasService, PrismaService],
  controllers: [ConvocatoriasController],
})
export class ConvocatoriasModule {}
