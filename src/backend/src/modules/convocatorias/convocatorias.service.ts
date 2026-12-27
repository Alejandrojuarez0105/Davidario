import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoConvocatoria, Prisma } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { ActualizarConvocatoriaDto } from './dto/actualizar-convocatoria.dto';
import { CrearConvocatoriaDto } from './dto/crear-convocatoria.dto';
import { aTexto, periodoCompleto } from './periodo';

const INCLUDE = {
  cursoAcademico: { select: { nombre: true } },
  franjas: { select: { hora: true }, orderBy: { orden: 'asc' } },
  ventanas: { orderBy: { curso: 'asc' } },
  _count: { select: { examenes: true } },
} satisfies Prisma.ConvocatoriaInclude;

type ConvocatoriaCompleta = Prisma.ConvocatoriaGetPayload<{ include: typeof INCLUDE }>;

// Las columnas son DATE: se convierte siempre en UTC para no cambiar de día.
const aFecha = (texto: string) => new Date(`${texto}T00:00:00Z`);

@Injectable()
export class ConvocatoriasService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const convocatorias = await this.prisma.convocatoria.findMany({
      include: INCLUDE,
      orderBy: { fechaInicio: 'desc' },
    });
    return convocatorias.map((convocatoria) => this.aRespuesta(convocatoria));
  }

  async findOne(id: string) {
    return this.aRespuesta(await this.obtener(this.prisma, id));
  }

  async create(dto: CrearConvocatoriaDto) {
    this.validar(dto);
    return this.enTransaccion(async (tx) => {
      await this.comprobarSolape(tx, dto);
      const convocatoria = await tx.convocatoria.create({
        data: {
          ...(await this.datosPropios(tx, dto)),
          franjas: { create: this.franjas(dto) },
          ventanas: { create: this.ventanas(dto) },
        },
        include: INCLUDE,
      });
      return this.aRespuesta(convocatoria);
    });
  }

  async update(id: string, dto: ActualizarConvocatoriaDto) {
    return this.enTransaccion(async (tx) => {
      // Bloquea la fila para que dos ediciones simultáneas no mezclen sus listas.
      await tx.$queryRaw`SELECT 1 FROM "Convocatoria" WHERE id = ${id}::uuid FOR UPDATE`;
      const actual = this.aRespuesta(await this.obtener(tx, id));
      const datos: CrearConvocatoriaDto = {
        cursoAcademico: dto.cursoAcademico ?? actual.cursoAcademico,
        semestre: dto.semestre ?? actual.semestre,
        fechaInicio: dto.fechaInicio ?? actual.fechaInicio,
        fechaFin: dto.fechaFin ?? actual.fechaFin,
        franjas: dto.franjas ?? actual.franjas,
        festivos: dto.festivos ?? actual.festivos,
        ventanas: dto.ventanas ?? actual.ventanas,
        // null quita las fechas propias del máster
        master: dto.master === undefined ? actual.master : dto.master,
      };
      this.validar(datos);
      await this.comprobarSolape(tx, datos, id);

      const convocatoria = await tx.convocatoria.update({
        where: { id },
        data: {
          ...(await this.datosPropios(tx, datos)),
          // Si ya tenía calendario, queda pendiente de regenerar.
          estado: EstadoConvocatoria.BORRADOR,
          franjas: { deleteMany: {}, create: this.franjas(datos) },
          ventanas: { deleteMany: {}, create: this.ventanas(datos) },
        },
        include: INCLUDE,
      });
      return this.aRespuesta(convocatoria);
    });
  }

  // Sus exámenes se eliminan con ella (onDelete: Cascade).
  async remove(id: string) {
    const { count } = await this.prisma.convocatoria.deleteMany({
      where: { id, estado: { not: EstadoConvocatoria.CONFIRMADA } },
    });
    if (count === 0) {
      await this.obtener(this.prisma, id);
      throw new ConflictException('No se puede eliminar una convocatoria confirmada.');
    }
  }

  // Reglas que relacionan varios campos (RP-01, RP-02 y RP-04). Las fechas
  // AAAA-MM-DD se comparan como texto.
  private validar(datos: CrearConvocatoriaDto) {
    const { fechaInicio, fechaFin, master } = datos;
    const fechas = [fechaInicio, fechaFin, ...(master ? [master.fechaInicio, master.fechaFin] : [])];
    const [primerAnio, segundoAnio] = datos.cursoAcademico.split('-').map(Number);
    const errores: string[] = [];

    if (segundoAnio !== primerAnio + 1) {
      errores.push('El curso académico debe abarcar dos años seguidos, por ejemplo 2026-2027.');
    } else if (fechas.some((f) => ![primerAnio, segundoAnio].includes(Number(f.slice(0, 4))))) {
      errores.push(`Las fechas no corresponden al curso académico ${datos.cursoAcademico}.`);
    }
    if (master && master.fechaFin < master.fechaInicio) {
      errores.push('Las fechas del máster terminan antes de empezar.');
    }
    if (fechaFin <= fechaInicio) {
      errores.push('La fecha de fin debe ser posterior a la de inicio.');
    } else {
      const dentro = (fecha: string) => fecha >= fechaInicio && fecha <= fechaFin;
      const fuera = datos.festivos.filter(
        (f) => !dentro(f) && !(master && f >= master.fechaInicio && f <= master.fechaFin),
      );
      if (fuera.length > 0) {
        errores.push(`Hay festivos fuera de la convocatoria: ${fuera.join(', ')}.`);
      }
      for (const ventana of datos.ventanas) {
        if (ventana.fechaFin < ventana.fechaInicio) {
          errores.push(`La ventana de ${ventana.curso}.º termina antes de empezar.`);
        } else if (!dentro(ventana.fechaInicio) || !dentro(ventana.fechaFin)) {
          errores.push(`La ventana de ${ventana.curso}.º queda fuera de la convocatoria.`);
        }
      }
    }
    if (errores.length > 0) throw new BadRequestException(errores);
  }

  // Dos convocatorias no pueden coincidir en el tiempo. La del mismo curso y
  // semestre se deja a la clave única, que da un mensaje más claro.
  private async comprobarSolape(tx: Prisma.TransactionClient, datos: CrearConvocatoriaDto, id?: string) {
    // Hasta el fin de la transacción, para que dos altas simultáneas no se solapen.
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('convocatorias'))`;
    const otras = await tx.convocatoria.findMany({
      where: {
        id: { not: id },
        NOT: { semestre: datos.semestre, cursoAcademico: { nombre: datos.cursoAcademico } },
      },
      include: INCLUDE,
    });
    const nueva = periodoCompleto(this.fechas(datos));
    const otra = otras.find((o) => {
      const { inicio, fin } = periodoCompleto(o);
      return inicio <= nueva.fin && fin >= nueva.inicio;
    });
    if (otra) {
      const { inicio, fin } = periodoCompleto(otra);
      const legible = (fecha: string) => fecha.split('-').reverse().join('/');
      throw new ConflictException(
        `Las fechas coinciden con la convocatoria ${otra.cursoAcademico.nombre}, ${otra.semestre}.º semestre ` +
          `(del ${legible(inicio)} al ${legible(fin)}).`,
      );
    }
  }

  private async enTransaccion<T>(operacion: (tx: Prisma.TransactionClient) => Promise<T>) {
    try {
      return await this.prisma.$transaction(operacion);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        throw new ConflictException('Ya existe una convocatoria para ese curso académico y semestre.');
      }
      throw error;
    }
  }

  private async obtener(tx: Prisma.TransactionClient, id: string) {
    const convocatoria = await tx.convocatoria.findUnique({ where: { id }, include: INCLUDE });
    if (!convocatoria) {
      throw new NotFoundException(`Convocatoria con ID ${id} no encontrada`);
    }
    return convocatoria;
  }

  // El curso académico se crea la primera vez que se usa.
  private async datosPropios(tx: Prisma.TransactionClient, datos: CrearConvocatoriaDto) {
    const nombre = datos.cursoAcademico;
    const curso = await tx.cursoAcademico.upsert({ where: { nombre }, create: { nombre }, update: { nombre } });
    return {
      cursoAcademicoId: curso.id,
      semestre: datos.semestre,
      ...this.fechas(datos),
      festivos: [...datos.festivos].sort().map(aFecha),
    };
  }

  private fechas({ fechaInicio, fechaFin, master }: CrearConvocatoriaDto) {
    return {
      fechaInicio: aFecha(fechaInicio),
      fechaFin: aFecha(fechaFin),
      masterInicio: master ? aFecha(master.fechaInicio) : null,
      masterFin: master ? aFecha(master.fechaFin) : null,
    };
  }

  private franjas(datos: CrearConvocatoriaDto) {
    return [...datos.franjas].sort().map((hora, i) => ({ hora, orden: i + 1 }));
  }

  private ventanas(datos: CrearConvocatoriaDto) {
    return datos.ventanas.map((ventana) => ({
      curso: ventana.curso,
      fechaInicio: aFecha(ventana.fechaInicio),
      fechaFin: aFecha(ventana.fechaFin),
      exigeDiaLibre: ventana.exigeDiaLibre,
    }));
  }

  private aRespuesta(convocatoria: ConvocatoriaCompleta) {
    return {
      id: convocatoria.id,
      cursoAcademico: convocatoria.cursoAcademico.nombre,
      semestre: convocatoria.semestre,
      fechaInicio: aTexto(convocatoria.fechaInicio),
      fechaFin: aTexto(convocatoria.fechaFin),
      festivos: convocatoria.festivos.map(aTexto),
      franjas: convocatoria.franjas.map((franja) => franja.hora),
      ventanas: convocatoria.ventanas.map((ventana) => ({
        curso: ventana.curso,
        fechaInicio: aTexto(ventana.fechaInicio),
        fechaFin: aTexto(ventana.fechaFin),
        exigeDiaLibre: ventana.exigeDiaLibre,
      })),
      master:
        convocatoria.masterInicio && convocatoria.masterFin
          ? { fechaInicio: aTexto(convocatoria.masterInicio), fechaFin: aTexto(convocatoria.masterFin) }
          : null,
      estado: convocatoria.estado,
      numExamenes: convocatoria._count.examenes,
    };
  }
}
