import { Module } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';
import { CalendarioController } from './calendario.controller';
import { CalendarioService } from './calendario.service';

@Module({
  controllers: [CalendarioController],
  providers: [CalendarioService, PrismaService],
})
export class CalendarioModule {}
