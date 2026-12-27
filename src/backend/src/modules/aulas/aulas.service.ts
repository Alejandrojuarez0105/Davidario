import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma.service';

@Injectable()
export class AulasService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.aula.findMany({
      orderBy: {
        codigo: 'asc',
      },
    });
  }

  async create(data: any) {
    const existing = await this.prisma.aula.findUnique({
      where: { codigo: data.codigo },
    });

    if (existing) {
      throw new Error(`El código ${data.codigo} ya existe.`);
    }

    return this.prisma.aula.create({
      data: {
        codigo: data.codigo,
        nombre: data.nombre,
        capacidad: parseInt(data.capacidad) || 0,
        ubicacion: data.ubicacion || '',
        ordenadores: data.ordenadores === undefined ? undefined : data.ordenadores === true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.aula.findUnique({
      where: { id },
    });
  }

  async update(id: string, data: any) {
    const existing = await this.prisma.aula.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error(`Aula con ID ${id} no encontrada.`);
    }

    return this.prisma.aula.update({
      where: { id },
      data: {
        nombre: data.nombre,
        capacidad: parseInt(data.capacidad) || 0,
        ubicacion: data.ubicacion || '',
        ordenadores: data.ordenadores === undefined ? undefined : data.ordenadores === true,
      },
    });
  }

  async remove(id: string): Promise<void> {
    const aula = await this.prisma.aula.findUnique({ where: { id } });
    if (!aula) {
      throw new NotFoundException(`Aula con ID ${id} no encontrada.`);
    }

    await this.prisma.aula.delete({ where: { id } });
  }
}
