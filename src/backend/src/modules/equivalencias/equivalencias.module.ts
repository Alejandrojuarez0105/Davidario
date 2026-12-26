import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { EquivalenciasController } from './equivalencias.controller';
import { EquivalenciasService } from './equivalencias.service';

@Module({
  providers: [EquivalenciasService, PrismaService],
  controllers: [EquivalenciasController],
})
export class EquivalenciasModule {}
