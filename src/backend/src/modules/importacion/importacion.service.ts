import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { createHash } from 'crypto';
import { PrismaService } from '../../common/prisma.service';
import { Analisis, EstadoElemento, Importador } from './importador';
import { AlumnosImportador } from './importadores/alumnos.importador';
import { AsignaturasImportador } from './importadores/asignaturas.importador';
import { AulasImportador } from './importadores/aulas.importador';
import { EquivalenciasImportador } from './importadores/equivalencias.importador';
import { ExamenesImportador } from './importadores/examenes.importador';
import { GradosImportador } from './importadores/grados.importador';
import { ProfesoresImportador } from './importadores/profesores.importador';
import { Hoja, leerFichero } from './lector-de-ficheros';
import { buscarTabla, Tabla } from './tabla';

export enum TipoImportacion {
  grados = 'grados',
  asignaturas = 'asignaturas',
  aulas = 'aulas',
  profesores = 'profesores',
  alumnos = 'alumnos',
  equivalencias = 'equivalencias',
  examenes = 'examenes',
}

const OPCIONES_TRANSACCION = { maxWait: 10000, timeout: 120000 };

@Injectable()
export class ImportacionService {
  private readonly importadores: Record<TipoImportacion, Importador> = {
    grados: new GradosImportador(),
    asignaturas: new AsignaturasImportador(),
    aulas: new AulasImportador(),
    profesores: new ProfesoresImportador(),
    alumnos: new AlumnosImportador(),
    equivalencias: new EquivalenciasImportador(),
    examenes: new ExamenesImportador(),
  };

  constructor(private prisma: PrismaService) {}

  formato(tipo: TipoImportacion) {
    const { columnas, columnasCalendario } = this.importadores[tipo];
    return {
      columnas: columnas.map(({ titulo, obligatoria = false, descripcion, ejemplo }) => ({ titulo, obligatoria, descripcion, ejemplo })),
      admiteCalendario: tipo === TipoImportacion.asignaturas || !!columnasCalendario,
    };
  }

  async previsualizar(tipo: TipoImportacion, contenido: Buffer, actualizar: boolean) {
    const tabla = this.leer(tipo, await leerFichero(contenido));
    const analisis = await this.prisma.$transaction((tx) => this.analizar(tx, tipo, tabla, actualizar), OPCIONES_TRANSACCION);
    return {
      hoja: tabla.hoja,
      filas: tabla.registros.length + tabla.descuadradas.length,
      calendario: tabla.calendario,
      resumen: this.resumir(analisis),
      avisos: analisis.avisos,
      elementos: analisis.elementos.map(({ datos, ...visible }) => visible),
      huella: this.huella(analisis),
    };
  }

  // Repite el análisis con los datos actuales y guarda solo si coincide con lo que
  // el administrador revisó. O se guarda todo, o nada.
  async confirmar(tipo: TipoImportacion, contenido: Buffer, actualizar: boolean, huella: string) {
    const tabla = this.leer(tipo, await leerFichero(contenido));
    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('importacion'))`;
        const analisis = await this.analizar(tx, tipo, tabla, actualizar);
        if (this.huella(analisis) !== huella) {
          throw new ConflictException('Los datos han cambiado desde la vista previa. Revísela de nuevo antes de importar.');
        }
        const porGuardar = analisis.elementos.filter(({ estado }) =>
          [EstadoElemento.NUEVO, EstadoElemento.ACTUALIZADO].includes(estado),
        );
        if (porGuardar.length === 0) throw new BadRequestException('No hay nada que importar.');
        await this.importadores[tipo].guardar(tx, porGuardar);
        return this.resumir(analisis);
      }, OPCIONES_TRANSACCION);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && ['P2002', 'P2003', 'P2025'].includes(error.code)) {
        throw new ConflictException('Otra persona ha cambiado estos datos a la vez. No se ha guardado nada: vuelva a revisar el fichero.');
      }
      throw error;
    }
  }

  private leer(tipo: TipoImportacion, hojas: Hoja[]): Tabla {
    const { columnas, columnasCalendario } = this.importadores[tipo];
    return buscarTabla(hojas, columnas, columnasCalendario);
  }

  private async analizar(tx: Prisma.TransactionClient, tipo: TipoImportacion, tabla: Tabla, actualizar: boolean): Promise<Analisis> {
    const { elementos, avisos } = await this.importadores[tipo].analizar(tx, tabla);
    if (!actualizar) {
      for (const elemento of elementos) {
        if (elemento.estado === EstadoElemento.ACTUALIZADO) elemento.estado = EstadoElemento.OMITIDO;
      }
    }
    if (tabla.descuadradas.length > 0) {
      elementos.unshift({
        estado: EstadoElemento.ERROR,
        titulo: 'Columnas de más',
        detalle: ['La fila tiene más columnas que los títulos. Si un texto contiene el separador, escríbalo entre comillas.'],
        avisos: [],
        filas: tabla.descuadradas,
      });
    }
    return { elementos, avisos };
  }

  private resumir({ elementos }: Analisis) {
    const contar = (estado: EstadoElemento) => elementos.filter((e) => e.estado === estado).length;
    return {
      nuevos: contar(EstadoElemento.NUEVO),
      actualizados: contar(EstadoElemento.ACTUALIZADO),
      sinCambios: contar(EstadoElemento.SIN_CAMBIOS),
      omitidos: contar(EstadoElemento.OMITIDO),
      errores: contar(EstadoElemento.ERROR),
    };
  }

  private huella({ elementos }: Analisis): string {
    return createHash('sha256').update(JSON.stringify(elementos)).digest('hex');
  }
}
