import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { ActualizarEquivalenciaDto } from './dto/actualizar-equivalencia.dto';
import { CrearEquivalenciaDto } from './dto/crear-equivalencia.dto';

const SELECT_ASIGNATURA = {
  id: true,
  codigo: true,
  nombre: true,
  grado: { select: { codigo: true } },
  planes: { select: { nombre: true, grado: { select: { codigo: true } } } },
} satisfies Prisma.AsignaturaSelect;

const INCLUDE_ASIGNATURAS = {
  asignaturas: { select: SELECT_ASIGNATURA, orderBy: { codigo: 'asc' } },
} satisfies Prisma.GrupoEquivalenciaInclude;

type AsignaturaConPlanes = Prisma.AsignaturaGetPayload<{ select: typeof SELECT_ASIGNATURA }>;
type GrupoConAsignaturas = Prisma.GrupoEquivalenciaGetPayload<{ include: typeof INCLUDE_ASIGNATURAS }>;

@Injectable()
export class EquivalenciasService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const grupos = await this.prisma.grupoEquivalencia.findMany({
      include: INCLUDE_ASIGNATURAS,
      orderBy: { nombre: 'asc' },
    });
    return grupos.map((grupo) => this.aGrupo(grupo));
  }

  async findAsignaturas() {
    const asignaturas = await this.prisma.asignatura.findMany({
      select: { ...SELECT_ASIGNATURA, grupoEquivalencia: { select: { id: true, nombre: true } } },
      orderBy: { codigo: 'asc' },
    });
    return asignaturas.map((asignatura) => ({
      ...this.aAsignatura(asignatura),
      grupo: asignatura.grupoEquivalencia,
    }));
  }

  async findOne(id: string) {
    return this.aGrupo(await this.obtenerGrupo(this.prisma, id));
  }

  async create(dto: CrearEquivalenciaDto) {
    return this.prisma.$transaction(async (tx) => {
      const { id } = await tx.grupoEquivalencia.create({ data: { nombre: dto.nombre } });
      await this.vincular(tx, id, dto.asignaturaIds);
      return this.aGrupo(await this.obtenerGrupo(tx, id));
    });
  }

  async update(id: string, dto: ActualizarEquivalenciaDto) {
    return this.prisma.$transaction(async (tx) => {
      await this.obtenerGrupo(tx, id);

      if (dto.nombre !== undefined) {
        await tx.grupoEquivalencia.update({ where: { id }, data: { nombre: dto.nombre } });
      }
      if (dto.asignaturaIds !== undefined) {
        await tx.asignatura.updateMany({
          where: { grupoEquivalenciaId: id, id: { notIn: dto.asignaturaIds } },
          data: { grupoEquivalenciaId: null },
        });
        await this.vincular(tx, id, dto.asignaturaIds);
      }
      return this.aGrupo(await this.obtenerGrupo(tx, id));
    });
  }

  // Las asignaturas se conservan: la relación es una agregación (onDelete: SetNull).
  async remove(id: string) {
    const { count } = await this.prisma.grupoEquivalencia.deleteMany({ where: { id } });
    if (count === 0) {
      throw new NotFoundException(`Grupo de equivalencia con ID ${id} no encontrado`);
    }
  }

  private async obtenerGrupo(tx: Prisma.TransactionClient, id: string) {
    const grupo = await tx.grupoEquivalencia.findUnique({ where: { id }, include: INCLUDE_ASIGNATURAS });
    if (!grupo) {
      throw new NotFoundException(`Grupo de equivalencia con ID ${id} no encontrado`);
    }
    return grupo;
  }

  // Une las asignaturas al grupo. La condición va en el propio UPDATE para que dos
  // peticiones simultáneas no puedan quitarse una asignatura; si alguna no se
  // actualiza, la excepción deshace la transacción.
  private async vincular(tx: Prisma.TransactionClient, grupoId: string, asignaturaIds: string[]) {
    const { count } = await tx.asignatura.updateMany({
      where: {
        id: { in: asignaturaIds },
        OR: [{ grupoEquivalenciaId: null }, { grupoEquivalenciaId: grupoId }],
      },
      data: { grupoEquivalenciaId: grupoId },
    });
    if (count === asignaturaIds.length) return;

    const ocupadas = await tx.asignatura.findMany({
      where: { id: { in: asignaturaIds }, grupoEquivalenciaId: { not: grupoId } },
      select: { codigo: true, grupoEquivalencia: { select: { nombre: true } } },
      orderBy: { codigo: 'asc' },
    });
    if (ocupadas.length === 0) {
      throw new BadRequestException('Alguna de las asignaturas seleccionadas ya no existe.');
    }
    const detalle = ocupadas.map((a) => `${a.codigo} («${a.grupoEquivalencia?.nombre}»)`).join(', ');
    throw new ConflictException(`Ya pertenecen a otro grupo de equivalencia: ${detalle}.`);
  }

  private aGrupo(grupo: GrupoConAsignaturas) {
    return {
      id: grupo.id,
      nombre: grupo.nombre,
      asignaturas: grupo.asignaturas.map((asignatura) => this.aAsignatura(asignatura)),
    };
  }

  // Fase 1: las asignaturas creadas desde la aplicación aún no tienen plan de
  // estudios, así que se usa su grado. En la fase 2 bastará con los planes.
  private aAsignatura(asignatura: AsignaturaConPlanes) {
    const codigos = asignatura.planes.map((plan) => plan.grado.codigo);
    return {
      id: asignatura.id,
      codigo: asignatura.codigo,
      nombre: asignatura.nombre,
      otrosNombres: [...new Set(asignatura.planes.map((plan) => plan.nombre).filter(Boolean))].sort(),
      titulaciones: codigos.length > 0 ? [...new Set(codigos)].sort() : [asignatura.grado.codigo],
    };
  }
}
