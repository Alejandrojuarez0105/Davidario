import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class GradosService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.grado.findMany({
      orderBy: {
        nombre: 'asc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.grado.findUnique({
      where: { id },
    });
  }

  async create(data: any) {
    const existing = await this.prisma.grado.findUnique({
      where: { codigo: data.codigo },
    });

    if (existing) {
      throw new Error(`El código ${data.codigo} ya existe.`);
    }

    return this.prisma.grado.create({
      data: {
        codigo: data.codigo,
        nombre: data.nombre,
        descripcion: data.descripcion,
      },
    });
  }

  async update(id: string, data: any) {
    // Check if exists
    const existing = await this.prisma.grado.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error(`Grado con ID ${id} no encontrado`);
    }

    // Check code uniqueness if changing
    if (data.codigo && data.codigo !== existing.codigo) {
      const codeDuplicate = await this.prisma.grado.findUnique({
        where: { codigo: data.codigo },
      });
      if (codeDuplicate) {
        throw new Error(`El código ${data.codigo} ya está en uso por otro grado`);
      }
    }

    return this.prisma.grado.update({
      where: { id },
      data: {
        codigo: data.codigo,
        nombre: data.nombre,
        descripcion: data.descripcion,
      },
    });
  }

  async remove(id: string) {
    // Check if degree exists
    const grado = await this.prisma.grado.findUnique({
      where: { id },
    });

    if (!grado) {
      return null;
    }

    const alumnos = await this.prisma.alumno.count({ where: { gradoId: id } });
    if (alumnos > 0) {
      throw new ConflictException(`No se puede eliminar ${grado.codigo}: tiene ${alumnos} alumno(s).`);
    }

    const examenes = await this.prisma.examenTitulacion.count({ where: { gradoId: id } });
    if (examenes > 0) {
      throw new ConflictException(`No se puede eliminar ${grado.codigo}: tiene exámenes asignados.`);
    }

    // Fase 1: borrar el grado arrastra las asignaturas que lo tienen como principal.
    // Las que también se imparten en otro grado pasan antes a ese.
    return this.prisma.$transaction(async (tx) => {
      const compartidas = await tx.asignatura.findMany({
        where: { gradoId: id, planes: { some: { gradoId: { not: id } } } },
        select: { id: true, planes: { where: { gradoId: { not: id } }, orderBy: { tipo: 'asc' }, take: 1 } },
      });
      for (const { id: asignaturaId, planes } of compartidas) {
        const [{ gradoId, curso }] = planes;
        await tx.asignatura.update({ where: { id: asignaturaId }, data: { gradoId, anio: curso } });
      }
      return tx.grado.delete({ where: { id } });
    });
  }
}
