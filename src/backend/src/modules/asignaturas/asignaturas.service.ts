import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, TipoAsignatura } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { normalizar } from '../../common/texto';
import { ActualizarAsignaturaDto, CrearAsignaturaDto, PlanDto } from './dto/asignatura.dto';

const INCLUDE = {
  // Fase 1: grado y año antiguos, que todavía usan otras pantallas
  grado: { select: { codigo: true, nombre: true } },
  planes: {
    include: { grado: { select: { codigo: true, nombre: true } } },
    orderBy: [{ grado: { codigo: 'asc' } }, { curso: 'asc' }],
  },
} satisfies Prisma.AsignaturaInclude;

@Injectable()
export class AsignaturasService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.asignatura.findMany({ include: INCLUDE, orderBy: { codigo: 'asc' } });
  }

  async findOne(id: string) {
    const asignatura = await this.prisma.asignatura.findUnique({ where: { id }, include: INCLUDE });
    if (!asignatura) {
      throw new NotFoundException(`Asignatura con ID ${id} no encontrada`);
    }
    return asignatura;
  }

  async create(dto: CrearAsignaturaDto) {
    const { codigo, nombre, creditos } = dto;
    const iguales = await this.prisma.asignatura.findFirst({
      where: { OR: [{ codigo }, { nombreNormalizado: normalizar(nombre) }] },
    });
    if (iguales) {
      throw new ConflictException(
        iguales.codigo === codigo
          ? `El código ${codigo} ya existe.`
          : `Ya existe «${iguales.nombre}» con el código ${iguales.codigo}. Si es la misma, añádale el grado en Editar.`,
      );
    }
    return this.guardar(() =>
      this.prisma.asignatura.create({
        data: {
          codigo,
          creditos,
          ...this.datosComunes(dto),
          planes: { create: this.planes(dto) },
        },
        include: INCLUDE,
      }),
    );
  }

  async update(id: string, dto: ActualizarAsignaturaDto) {
    await this.findOne(id);
    return this.guardar(() =>
      this.prisma.asignatura.update({
        where: { id },
        data: {
          creditos: dto.creditos,
          ...this.datosComunes(dto),
          planes: { deleteMany: {}, create: this.planes(dto) },
        },
        include: INCLUDE,
      }),
    );
  }

  // Elimina también los exámenes que solo evalúan esta asignatura.
  async remove(id: string) {
    const { codigo, nombre } = await this.findOne(id);
    await this.prisma.$transaction(async (tx) => {
      const tocayas = await tx.asignatura.count({ where: { nombre, id: { not: id } } });
      await tx.examen.deleteMany({
        where: {
          OR: [
            { asignaturas: { some: { asignaturaId: id }, every: { asignaturaId: id } } },
            // Fase 1: los exámenes creados a mano solo guardan el texto
            { asignaturas: { none: {} }, asignatura: { in: tocayas === 0 ? [codigo, nombre] : [codigo] } },
          ],
        },
      });
      await tx.examenAsignatura.deleteMany({ where: { asignaturaId: id } });
      await tx.asignatura.delete({ where: { id } });
    });
  }

  private datosComunes(dto: ActualizarAsignaturaDto) {
    const principal = dto.planes.find((p) => p.tipo === TipoAsignatura.OBLIGATORIA) ?? dto.planes[0];
    return {
      nombre: dto.nombre,
      nombreNormalizado: normalizar(dto.nombre),
      gradoId: principal.gradoId,
      anio: principal.curso,
    };
  }

  private planes(dto: ActualizarAsignaturaDto) {
    return dto.planes.map(({ gradoId, curso, semestre, tipo, nombre }: PlanDto) => ({
      gradoId,
      curso,
      semestre,
      tipo,
      nombre: nombre && normalizar(nombre) !== normalizar(dto.nombre) ? nombre : null,
    }));
  }

  private async guardar<T>(operacion: () => Promise<T>) {
    try {
      return await operacion();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2002') throw new ConflictException('Ya existe una asignatura con ese código.');
        if (['P2003', 'P2025'].includes(error.code)) throw new BadRequestException('Alguno de los grados ya no existe.');
      }
      throw error;
    }
  }
}
