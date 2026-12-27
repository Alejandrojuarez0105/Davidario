import { Module } from '@nestjs/common';
import { AuthModule } from './modules/auth/auth.module';
import { GradosModule } from './modules/grados/grados.module';
import { AsignaturasModule } from './modules/asignaturas/asignaturas.module';
import { CalendarioModule } from './modules/calendario/calendario.module';
import { ConvocatoriasModule } from './modules/convocatorias/convocatorias.module';
import { EquivalenciasModule } from './modules/equivalencias/equivalencias.module';
import { ExamenesModule } from './modules/examenes/examenes.module';
import { AulasModule } from './modules/aulas/aulas.module';
import { AlumnosModule } from './modules/alumnos/alumnos.module';
import { ProfesoresModule } from './modules/profesores/profesores.module';
import { ProfesorModule } from './modules/profesor/profesor.module';
import { ImportacionModule } from './modules/importacion/importacion.module';
import { IncidenciasModule } from './modules/incidencias/incidencias.module';
import { AlumnoModule } from './modules/alumno/alumno.module';
import { PrismaService } from './common/prisma.service';

@Module({
  imports: [AuthModule, GradosModule, AsignaturasModule, EquivalenciasModule, ConvocatoriasModule, CalendarioModule, ImportacionModule, ExamenesModule, AulasModule, AlumnosModule, ProfesoresModule, ProfesorModule, IncidenciasModule, AlumnoModule],
  controllers: [],
  providers: [PrismaService],
})
export class AppModule {}
