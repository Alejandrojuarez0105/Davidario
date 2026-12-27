import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoExamen, Prisma, TipoTitulacion } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { construirPdfCalendario } from '../../common/calendario-pdf';
import { coinciden } from '../planificacion/validador-de-reglas';
import { ActualizarExamenDto, CrearExamenDto } from './dto/examen.dto';

const examenInclude = {
  profesor: {
    include: {
      usuario: {
        select: { id: true, nombre: true, apellido: true, email: true },
      },
    },
  },
  aula: {
    select: { id: true, codigo: true, nombre: true, ubicacion: true, capacidad: true },
  },
  profesores: {
    select: { profesor: { select: { id: true, usuario: { select: { nombre: true, apellido: true } } } } },
  },
  aulas: {
    select: { id: true, aulaId: true, numAlumnos: true, profesorId: true, cuidador: true, aula: { select: { codigo: true } } },
    orderBy: { numAlumnos: 'desc' },
  },
  asignaturas: {
    select: {
      asignatura: { select: { id: true, codigo: true } },
      titulaciones: { select: { curso: true, grado: { select: { codigo: true, tipo: true } } } },
    },
  },
} as const;

// Dos exámenes distintos pueden compartir aula, intercalados (RP-06).
const EXAMENES_POR_AULA = 2;

// Todas sus aulas. Los exámenes creados a mano solo tienen la columna antigua.
const codigoAula = (ex: any): string =>
  ex.aulas?.length ? ex.aulas.map((a: any) => a.aula.codigo).join(', ') : ex.aula?.codigo || '';

const esDeMaster = (e: { asignaturas: { titulaciones: { grado: { tipo: TipoTitulacion } }[] }[] }) =>
  e.asignaturas.some((a) => a.titulaciones.some((t) => t.grado.tipo === TipoTitulacion.MASTER));

type ExamenConAulas = Prisma.ExamenGetPayload<{ include: typeof examenInclude }>;

// Sus aulas, también si solo tiene la columna antigua.
const aulasDe = (e: ExamenConAulas) =>
  e.aulas.length ? e.aulas.map((a) => ({ id: a.aulaId, codigo: a.aula.codigo })) : e.aula ? [e.aula] : [];

// Aulas del examen sin profesor propio. Si otro examen comparte el aula y tiene a
// alguien allí, basta con él; si no, falta un profesor.
const aulasSinProfesor = (examenes: ExamenConAulas[]) => {
  const clave = (e: ExamenConAulas, aulaId: string) => `${e.fecha?.toISOString()}|${e.hora}|${aulaId}`;
  const cubiertas = new Map<string, string>();
  for (const e of examenes) {
    for (const a of e.aulas) if (e.fecha && (a.profesorId || a.cuidador)) cubiertas.set(clave(e, a.aulaId), e.codigo);
  }
  return (e: ExamenConAulas) =>
    e.fecha
      ? e.aulas
          .filter((a) => !a.profesorId && !a.cuidador)
          .map((a) => ({ aula: a.aula.codigo, cubiertaPor: cubiertas.get(clave(e, a.aulaId)) ?? null }))
      : [];
};

@Injectable()
export class ExamenesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const examenes = await this.prisma.examen.findMany({
      orderBy: [{ fecha: 'asc' }, { hora: 'asc' }],
      include: examenInclude,
    });
    const sinProfesor = aulasSinProfesor(examenes);
    return examenes.map((e) => ({ ...e, aulasSinProfesor: sinProfesor(e) }));
  }

  async findOne(id: string) {
    return this.prisma.examen.findUnique({
      where: { id },
      include: examenInclude,
    });
  }

  async create(data: CrearExamenDto) {
    const existing = await this.prisma.examen.findUnique({
      where: { codigo: data.codigo },
    });

    if (existing) {
      throw new ConflictException(`El código ${data.codigo} ya existe.`);
    }
    this.comprobarFechaYHora(data.fecha ?? null, data.hora ?? null);

    const { profesorIds = [] } = data;
    return this.guardar(() =>
      this.prisma.$transaction(async (tx) => {
        const examen = await tx.examen.create({
          data: {
            codigo: data.codigo,
            asignatura: data.asignatura,
            fecha: data.fecha ? new Date(data.fecha) : null,
            hora: data.hora ?? null,
            aulaId: data.aulaId ?? null,
            numAlumnos: data.numAlumnos,
            ordenadores: data.ordenadores,
            turnos: data.turnos,
            profesorId: profesorIds[0] ?? null,
            profesores: { create: profesorIds.map((profesorId) => ({ profesorId })) },
          },
          include: examenInclude,
        });
        await this.comprobarAulaDeMaster(tx, examen);
        return examen;
      }),
    );
  }

  async update(id: string, data: ActualizarExamenDto) {
    const existing = await this.prisma.examen.findUnique({
      where: { id },
      include: { asignaturas: true },
    });

    if (!existing) {
      throw new NotFoundException(`Examen con ID ${id} no encontrado`);
    }
    if (data.asignatura && data.asignatura !== existing.asignatura && existing.asignaturas.length > 0) {
      throw new ConflictException('Este examen se cargó con sus titulaciones: no se puede cambiar de asignatura. Elimínelo y cree otro.');
    }
    const fecha = data.fecha === undefined ? existing.fecha : data.fecha ? new Date(data.fecha) : null;
    const hora = data.hora === undefined ? existing.hora : data.hora;
    this.comprobarFechaYHora(fecha, hora);
    if (!fecha && existing.estado !== EstadoExamen.SIN_ASIGNAR) {
      throw new ConflictException('El examen ya está colocado: necesita fecha y hora.');
    }

    const { profesorIds } = data;
    return this.guardar(() =>
      this.prisma.$transaction(async (tx) => {
        if (profesorIds) {
          await tx.examenProfesor.deleteMany({ where: { examenId: id } });
          // Un aula no puede quedarse con un profesor que ya no es del examen
          await tx.asignacionAula.updateMany({
            where: { examenId: id, profesorId: { not: null, notIn: profesorIds } },
            data: { profesorId: null },
          });
        }
        // Elegir otra aula a mano sustituye al reparto que tuviera
        if (data.aulaId !== undefined && data.aulaId !== existing.aulaId) {
          await tx.asignacionAula.deleteMany({ where: { examenId: id } });
          if (data.aulaId) {
            const responsable = profesorIds ? (profesorIds[0] ?? null) : existing.profesorId;
            const numAlumnos = data.numAlumnos ?? existing.numAlumnos;
            await tx.asignacionAula.create({ data: { examenId: id, aulaId: data.aulaId, numAlumnos, profesorId: responsable } });
          }
        }
        if (profesorIds) await this.ocuparAulas(tx, id, profesorIds);
        const examen = await tx.examen.update({
          where: { id },
          data: {
            asignatura: data.asignatura ?? undefined,
            fecha,
            hora,
            aulaId: data.aulaId,
            numAlumnos: data.numAlumnos,
            ordenadores: data.ordenadores,
            turnos: data.turnos,
            ...(profesorIds && {
              profesorId: profesorIds[0] ?? null,
              profesores: { create: profesorIds.map((profesorId) => ({ profesorId })) },
            }),
          },
          include: examenInclude,
        });
        await this.comprobarAulaDeMaster(tx, examen);
        return examen;
      }),
    );
  }

  // Un examen de máster no comparte aula con ningún otro (RP-24).
  private async comprobarAulaDeMaster(tx: Prisma.TransactionClient, examen: ExamenConAulas) {
    const { id, fecha, hora } = examen;
    const suyas = aulasDe(examen);
    if (!fecha || !hora || suyas.length === 0) return;
    const delDia = await tx.examen.findMany({ where: { id: { not: id }, fecha, hora: { not: null } }, include: examenInclude });
    for (const otro of delDia) {
      if (!coinciden({ fecha: '', hora }, { fecha: '', hora: otro.hora })) continue;
      const comun = aulasDe(otro).find((a) => suyas.some((s) => s.id === a.id));
      if (!comun || !(esDeMaster(examen) || esDeMaster(otro))) continue;
      throw new ConflictException(
        esDeMaster(examen)
          ? `Un examen de máster necesita un aula solo para él, y a esa hora el aula ${comun.codigo} la usa ${otro.codigo}.`
          : `El aula ${comun.codigo} está reservada a esa hora para el examen de máster ${otro.codigo}.`,
      );
    }
  }

  // Los profesores recién añadidos van a las aulas del examen que no tienen a nadie,
  // empezando por las que tampoco cubre otro examen.
  private async ocuparAulas(tx: Prisma.TransactionClient, examenId: string, profesorIds: string[]) {
    const { fecha, hora, aulas } = await tx.examen.findUniqueOrThrow({
      where: { id: examenId },
      include: { aulas: { orderBy: { numAlumnos: 'desc' } } },
    });
    const vacias = aulas.filter((a) => !a.profesorId && !a.cuidador);
    const sinAula = profesorIds.filter((id) => !aulas.some((a) => a.profesorId === id));
    if (vacias.length === 0 || sinAula.length === 0) return;
    const cubiertas = await tx.asignacionAula.findMany({
      where: {
        aulaId: { in: vacias.map((a) => a.aulaId) },
        examen: { fecha, hora, id: { not: examenId } },
        OR: [{ profesorId: { not: null } }, { cuidador: { not: null } }],
      },
    });
    const cubierta = (aulaId: string) => Number(cubiertas.some((c) => c.aulaId === aulaId));
    vacias.sort((a, b) => cubierta(a.aulaId) - cubierta(b.aulaId));
    for (const [i, { id }] of vacias.slice(0, sinAula.length).entries()) {
      await tx.asignacionAula.update({ where: { id }, data: { profesorId: sinAula[i] } });
    }
  }

  private comprobarFechaYHora(fecha: unknown, hora: unknown) {
    if (!fecha !== !hora) throw new BadRequestException('Indique la fecha y la hora, o deje vacías las dos.');
  }

  private async guardar<T>(accion: () => Promise<T>): Promise<T> {
    try {
      return await accion();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2003') {
        throw new BadRequestException('Alguno de los profesores o el aula ya no existe. Recargue la página.');
      }
      throw error;
    }
  }

  async remove(id: string) {
    const existing = await this.prisma.examen.findUnique({
      where: { id },
    });

    if (!existing) {
      return null;
    }

    return this.prisma.examen.delete({
      where: { id },
    });
  }

  async asignarProfesor(examenId: string, profesorId: string | null) {
    const examen = await this.prisma.examen.findUnique({
      where: { id: examenId },
    });

    if (!examen) {
      throw new Error(`Examen con ID ${examenId} no encontrado`);
    }

    if (profesorId) {
      const profesor = await this.prisma.profesor.findUnique({
        where: { id: profesorId },
      });
      if (!profesor) {
        throw new Error(`Profesor con ID ${profesorId} no encontrado`);
      }
    }

    // Cambia al responsable. Los demás profesores del examen se conservan.
    return this.prisma.$transaction(async (tx) => {
      const anterior = examen.profesorId;
      if (anterior && anterior !== profesorId) {
        await tx.examenProfesor.deleteMany({ where: { examenId, profesorId: anterior } });
        await tx.asignacionAula.updateMany({ where: { examenId, profesorId: anterior }, data: { profesorId } });
      }
      if (profesorId) {
        const clave = { examenId, profesorId };
        await tx.examenProfesor.upsert({ where: { examenId_profesorId: clave }, create: clave, update: {} });
      }
      return tx.examen.update({ where: { id: examenId }, data: { profesorId }, include: examenInclude });
    });
  }

  async findConflictos() {
    const examenes = await this.prisma.examen.findMany({
      where: { fecha: { not: null } },
      orderBy: [{ fecha: 'asc' }, { hora: 'asc' }],
      include: examenInclude,
    });

    const formatFecha = (d: Date) => {
      const day = String(d.getUTCDate()).padStart(2, '0');
      const month = String(d.getUTCMonth() + 1).padStart(2, '0');
      const year = d.getUTCFullYear();
      return `${year}-${month}-${day}`;
    };

    const nombreProfesor = (ex: any) =>
      ex.profesor?.usuario
        ? `${ex.profesor.usuario.nombre} ${ex.profesor.usuario.apellido}`.trim()
        : '';

    const serializeExamen = (e: any) => ({
      id: e.id,
      codigo: e.codigo,
      asignatura: e.nombre ?? e.asignatura,
      fecha: formatFecha(new Date(e.fecha)),
      hora: e.hora,
      aula: codigoAula(e),
      aulaId: e.aulaId,
      profesor: nombreProfesor(e),
      profesorId: e.profesorId,
    });

    const conflictos: any[] = [];
    let nextId = 1;

    // 1) Conflicto de PROFESOR — mismo profesorId, misma fecha, misma hora
    const groupsProfesor = new Map<string, any[]>();
    for (const ex of examenes) {
      if (!ex.profesorId) continue;
      const key = `${ex.profesorId}|${formatFecha(new Date(ex.fecha))}|${ex.hora}`;
      if (!groupsProfesor.has(key)) groupsProfesor.set(key, []);
      groupsProfesor.get(key)!.push(ex);
    }
    for (const [, group] of groupsProfesor) {
      if (group.length >= 2) {
        const fecha = formatFecha(new Date(group[0].fecha));
        const profesor = nombreProfesor(group[0]);
        conflictos.push({
          id: nextId++,
          tipo: 'Profesor',
          detalle: `${profesor || 'Profesor'} - ${group.length} exámenes a las ${group[0].hora}`,
          estado: 'Pendiente',
          examenes: group.map(serializeExamen),
          fecha,
          hora: group[0].hora,
          estudiantesAfectados: 0,
        });
      }
    }

    // 2) Conflicto de AULA — más de dos exámenes en un aula, a la misma fecha y hora (RP-06),
    //    o dos si alguno es de máster (RP-24)
    const groupsAula = new Map<string, any[]>();
    for (const ex of examenes) {
      for (const { id, codigo } of aulasDe(ex)) {
        const key = `${codigo}|${id}|${formatFecha(new Date(ex.fecha))}|${ex.hora}`;
        if (!groupsAula.has(key)) groupsAula.set(key, []);
        groupsAula.get(key)!.push(ex);
      }
    }
    for (const [key, group] of groupsAula) {
      const deMaster = group.length > 1 && group.some(esDeMaster);
      if (group.length > EXAMENES_POR_AULA || deMaster) {
        const fecha = formatFecha(new Date(group[0].fecha));
        conflictos.push({
          id: nextId++,
          tipo: 'Aula',
          detalle: `Aula ${key.split('|')[0]} usada por ${group.length} exámenes${deMaster ? ', uno de ellos de máster' : ''}`,
          estado: 'Pendiente',
          examenes: group.map(serializeExamen),
          fecha,
          hora: group[0].hora,
          estudiantesAfectados: 0,
        });
      }
    }

    // 3) Conflicto de ESTUDIANTE — alumnos matriculados en asignaturas con exámenes simultáneos
    const slotMap = new Map<string, any[]>();
    for (const ex of examenes) {
      const key = `${formatFecha(new Date(ex.fecha))}|${ex.hora}`;
      if (!slotMap.has(key)) slotMap.set(key, []);
      slotMap.get(key)!.push(ex);
    }

    const asignaturasCache = await this.prisma.asignatura.findMany({
      select: { id: true, nombre: true, codigo: true },
    });
    const resolveAsignaturaId = (nombreOcodigo: string) => {
      const target = (nombreOcodigo || '').trim().toLowerCase();
      const match = asignaturasCache.find(
        a => a.nombre.toLowerCase() === target || a.codigo.toLowerCase() === target
      );
      return match?.id || null;
    };

    for (const [, slotExamenes] of slotMap) {
      if (slotExamenes.length < 2) continue;

      const asignaturaIds = slotExamenes
        .map(e => resolveAsignaturaId(e.asignatura))
        .filter((x): x is string => !!x);
      if (asignaturaIds.length < 2) continue;

      const matriculas = await this.prisma.matricula.findMany({
        where: { asignaturaId: { in: asignaturaIds } },
        select: { alumnoId: true, asignaturaId: true },
      });

      const alumnoToAsigs = new Map<string, Set<string>>();
      for (const m of matriculas) {
        if (!alumnoToAsigs.has(m.alumnoId)) alumnoToAsigs.set(m.alumnoId, new Set());
        alumnoToAsigs.get(m.alumnoId)!.add(m.asignaturaId);
      }

      const afectados = Array.from(alumnoToAsigs.values()).filter(s => s.size >= 2).length;
      if (afectados >= 1) {
        conflictos.push({
          id: nextId++,
          tipo: 'Estudiante',
          detalle: `${afectados} estudiante(s) con ${slotExamenes.length} exámenes simultáneos`,
          estado: 'Pendiente',
          examenes: slotExamenes.map(serializeExamen),
          fecha: formatFecha(new Date(slotExamenes[0].fecha)),
          hora: slotExamenes[0].hora,
          estudiantesAfectados: afectados,
        });
      }
    }

    return conflictos;
  }

  // Consolida el calendario actual (exámenes ordenados cronológicamente con sus
  // relaciones reales de profesor/aula) y marca los implicados en conflictos.
  // Reutilizado por consultarCalendario() y descargarCalendario().
  private async buildCalendarioConsolidado() {
    const examenes = await this.prisma.examen.findMany({
      where: { fecha: { not: null } },
      orderBy: [{ fecha: 'asc' }, { hora: 'asc' }],
      include: examenInclude,
    });
    const conflictos = await this.findConflictos();

    const formatFecha = (d: Date) => {
      const day = String(d.getUTCDate()).padStart(2, '0');
      const month = String(d.getUTCMonth() + 1).padStart(2, '0');
      const year = d.getUTCFullYear();
      return `${year}-${month}-${day}`;
    };
    const nombreProfesor = (ex: any) =>
      ex.profesor?.usuario
        ? `${ex.profesor.usuario.nombre} ${ex.profesor.usuario.apellido}`.trim()
        : '';

    const tiposPorExamen = new Map<string, Set<string>>();
    for (const c of conflictos) {
      for (const ex of c.examenes) {
        if (!tiposPorExamen.has(ex.id)) tiposPorExamen.set(ex.id, new Set());
        tiposPorExamen.get(ex.id)!.add(c.tipo);
      }
    }

    const sinProfesor = aulasSinProfesor(examenes);
    const examenesCalendario = examenes.map((e) => {
      const tipos = Array.from(tiposPorExamen.get(e.id) || []);
      return {
        id: e.id,
        codigo: e.codigo,
        asignatura: e.nombre ?? e.asignatura,
        fecha: formatFecha(new Date(e.fecha)),
        hora: e.hora,
        aula: codigoAula(e),
        aulaId: e.aulaId,
        profesor: nombreProfesor(e),
        profesorId: e.profesorId,
        aulasSinProfesor: sinProfesor(e),
        tieneConflicto: tipos.length > 0,
        tiposConflicto: tipos,
      };
    });

    return { examenesCalendario, conflictos };
  }

  // Resuelve los nombres/códigos libres de asignatura contra el catálogo y
  // devuelve un Map asignaturaId -> número de alumnos matriculados.
  private async matriculasPorAsignatura(asignaturas: string[]) {
    const catalogo = await this.prisma.asignatura.findMany({
      select: { id: true, nombre: true, codigo: true },
    });
    const resolver = (valor: string) => {
      const target = (valor || '').trim().toLowerCase();
      const match = catalogo.find(
        (a) => a.nombre.toLowerCase() === target || a.codigo.toLowerCase() === target,
      );
      return match?.id || null;
    };

    const ids = Array.from(
      new Set(asignaturas.map(resolver).filter((x): x is string => !!x)),
    );

    const countById = new Map<string, number>();
    if (ids.length > 0) {
      const grouped = await this.prisma.matricula.groupBy({
        by: ['asignaturaId'],
        where: { asignaturaId: { in: ids } },
        _count: { _all: true },
      });
      for (const g of grouped) countById.set(g.asignaturaId, g._count._all);
    }

    return { resolver, countById };
  }

  async consultarCalendario() {
    const { examenesCalendario, conflictos } = await this.buildCalendarioConsolidado();

    const profesoresAsignados = new Set(
      examenesCalendario.filter((e) => e.profesorId).map((e) => e.profesorId),
    ).size;
    const aulasUtilizadas = new Set(
      examenesCalendario.filter((e) => e.aulaId).map((e) => e.aulaId),
    ).size;

    // Estudiantes afectados: alumnos distintos matriculados en alguna asignatura con examen.
    const { resolver, countById } = await this.matriculasPorAsignatura(
      examenesCalendario.map((e) => e.asignatura),
    );
    const idsConExamen = new Set(
      examenesCalendario.map((e) => resolver(e.asignatura)).filter((x): x is string => !!x),
    );
    let estudiantesAfectados = 0;
    for (const id of idsConExamen) estudiantesAfectados += countById.get(id) || 0;

    return {
      generadoEn: new Date().toISOString(),
      resumen: {
        totalExamenes: examenesCalendario.length,
        profesoresAsignados,
        aulasUtilizadas,
        estudiantesAfectados,
      },
      examenes: examenesCalendario,
      conflictos,
    };
  }

  async descargarCalendario(opts: {
    incluirAula?: boolean;
    incluirProfesor?: boolean;
    incluirEstudiantes?: boolean;
    fechaInicio?: string;
    fechaFin?: string;
    formato?: 'csv' | 'pdf';
  }) {
    const { examenesCalendario } = await this.buildCalendarioConsolidado();

    let examenesFiltrados = examenesCalendario;
    if (opts.fechaInicio) examenesFiltrados = examenesFiltrados.filter((e) => e.fecha >= opts.fechaInicio!);
    if (opts.fechaFin) examenesFiltrados = examenesFiltrados.filter((e) => e.fecha <= opts.fechaFin!);

    // Conteo de estudiantes por examen (solo si se solicita la columna).
    let estudiantesDe: (asignatura: string) => number = () => 0;
    if (opts.incluirEstudiantes) {
      const { resolver, countById } = await this.matriculasPorAsignatura(
        examenesFiltrados.map((e) => e.asignatura),
      );
      estudiantesDe = (asignatura: string) => {
        const id = resolver(asignatura);
        return id ? countById.get(id) || 0 : 0;
      };
    }

    const columnas = ['Fecha', 'Hora', 'Código', 'Asignatura'];
    if (opts.incluirAula) columnas.push('Aula');
    if (opts.incluirProfesor) columnas.push('Profesor');
    if (opts.incluirEstudiantes) columnas.push('Estudiantes');
    columnas.push('Estado');

    const filas: string[][] = examenesFiltrados.map((e) => {
      const fila: string[] = [e.fecha, e.hora, e.codigo, e.asignatura];
      if (opts.incluirAula) fila.push(e.aula || '');
      if (opts.incluirProfesor) fila.push(e.profesor || '');
      if (opts.incluirEstudiantes) fila.push(String(estudiantesDe(e.asignatura)));
      fila.push(e.tieneConflicto ? `Conflicto: ${e.tiposConflicto.join('/')}` : 'OK');
      return fila;
    });

    if (opts.formato === 'pdf') {
      const buffer = await construirPdfCalendario({
        titulo: 'Calendario de Exámenes',
        subtitulo: `Total: ${filas.length} examen(es)`,
        columnas,
        filas,
      });
      return {
        content: buffer,
        filename: 'calendario-examenes.pdf',
        contentType: 'application/pdf',
      };
    }

    // CSV (BOM inicial para que Excel respete los acentos).
    const esc = (valor: string) => `"${String(valor ?? '').replace(/"/g, '""')}"`;
    const lineas = [columnas.map(esc).join(',')];
    for (const fila of filas) lineas.push(fila.map(esc).join(','));
    const content = '﻿' + lineas.join('\r\n');
    return {
      content,
      filename: 'calendario-examenes.csv',
      contentType: 'text/csv; charset=utf-8',
    };
  }
}
