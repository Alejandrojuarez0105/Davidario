import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { ImportacionController } from './importacion.controller';
import { ImportacionService } from './importacion.service';

@Module({
  controllers: [ImportacionController],
  providers: [ImportacionService, PrismaService],
})
export class ImportacionModule {}
