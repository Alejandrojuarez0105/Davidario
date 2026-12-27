import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoConvocatoria, EstadoExamen, Prisma, TipoAsignatura, TipoTitulacion } from '@prisma/client';
import { PrismaService } from '../../common/prisma.service';
import { normalizar } from '../../common/texto';
import { aTexto } from '../convocatorias/periodo';
import { MotorDeGeneracion } from '../planificacion/motor-de-generacion';
import { ConvocatoriaPlanificable, ExamenPlanificable, ResultadoGeneracion } from '../planificacion/tipos';

const INCLUDE_EXAMEN = {
  asignaturas: {
    include: { asignatura: { include: { planes: true } }, titulaciones: { include: { grado: { select: { codigo: true, tipo: true } } } } },
  },
  profesores: { include: { profesor: { include: { usuario: { select: { nombre: true, apellido: true } } } } } },
  aulas: { include: { aula: { select: { virtual: true } } } },
} satisfies Prisma.ExamenInclude;
type ExamenCompleto = Prisma.ExamenGetPayload<{ include: typeof INCLUDE_EXAMEN }>;

// Mínimos para generar, los del prototipo de generarCalendario().
const MINIMOS = { grados: 1, asignaturas: 5, profesores: 3, aulas: 2, examenes: 1 };

// En estos grados se elige francés o alemán el primer año y se mantiene hasta el final.
const GRADOS_CON_IDIOMA = ['GTI', 'GLA', 'GTEL'];

function idiomaDe(nombre: string) {
  const [frances, aleman] = ['frances', 'aleman'].map((idioma) => normalizar(nombre).includes(idioma));
  if (frances === aleman) return undefined;
  return frances ? 'francés' : 'alemán';
}

@Injectable()
export class CalendarioService {
  constructor(private prisma: PrismaService) {}

  async preparacion(convocatoriaId: string) {
    const convocatoria = await this.prisma.convocatoria.findUnique({ where: { id: convocatoriaId } });
    if (!convocatoria) throw new NotFoundException('La convocatoria no existe.');
    const examen = { convocatoriaId };
    const colocado = { convocatoriaId, fecha: { not: null } };
    const [grados, asignaturas, profesores, aulas, examenes, alumnos, programados, conProfesor, usadas] = await Promise.all([
      this.prisma.grado.count(),
      this.prisma.asignatura.count(),
      this.prisma.profesor.count(),
      this.prisma.aula.count(),
      this.prisma.examen.count({ where: examen }),
      this.prisma.examen.aggregate({ where: examen, _sum: { numAlumnos: true } }),
      this.prisma.examen.aggregate({ where: colocado, _count: true, _sum: { numAlumnos: true } }),
      this.prisma.profesor.count({ where: { vigilancias: { some: { examen: colocado } } } }),
      this.prisma.aula.count({ where: { asignaciones: { some: { examen: colocado } } } }),
    ]);
    const datos = { grados, asignaturas, profesores, aulas, examenes };
    return {
      datos: { ...datos, alumnos: alumnos._sum.numAlumnos ?? 0 },
      requisitos: Object.entries(MINIMOS).map(([nombre, minimo]) => ({ nombre, actual: datos[nombre], minimo })),
      // null: todavía no hay ninguno que reemplazar
      actual: programados._count
        ? {
            generadaEn: convocatoria.generadaEn,
            examenes: programados._count,
            profesores: conProfesor,
            aulas: usadas,
            alumnos: programados._sum.numAlumnos ?? 0,
          }
        : null,
    };
  }

  // Coloca los exámenes de la convocatoria y guarda el resultado. O se guarda todo, o nada.
  async generar(convocatoriaId: string) {
    return this.prisma.$transaction(
      async (tx) => {
        // Una sola generación a la vez, y sin editar la convocatoria mientras tanto
        await tx.$queryRaw`SELECT 1 FROM "Convocatoria" WHERE id = ${convocatoriaId}::uuid FOR UPDATE`;
        const convocatoria = await tx.convocatoria.findUnique({
          where: { id: convocatoriaId },
          include: { franjas: true, ventanas: true },
        });
        if (!convocatoria) throw new NotFoundException('La convocatoria no existe.');
        if (convocatoria.estado === EstadoConvocatoria.CONFIRMADA) {
          throw new ConflictException('La convocatoria está confirmada: su calendario ya no se puede generar.');
        }
        const [examenes, aulas, sinConvocatoria] = await Promise.all([
          tx.examen.findMany({ where: { convocatoriaId }, include: INCLUDE_EXAMEN, orderBy: { codigo: 'asc' } }),
          tx.aula.findMany(),
          tx.examen.count({ where: { convocatoriaId: null } }),
        ]);
        if (examenes.length === 0) {
          throw new BadRequestException('La convocatoria no tiene exámenes. Impórtelos antes de generar el calendario.');
        }

        const datos: ConvocatoriaPlanificable = {
          fechaInicio: aTexto(convocatoria.fechaInicio),
          fechaFin: aTexto(convocatoria.fechaFin),
          festivos: convocatoria.festivos.map(aTexto),
          master:
            convocatoria.masterInicio && convocatoria.masterFin
              ? { fechaInicio: aTexto(convocatoria.masterInicio), fechaFin: aTexto(convocatoria.masterFin) }
              : undefined,
          franjas: convocatoria.franjas.map((f) => f.hora),
          ventanas: convocatoria.ventanas.map((v) => ({
            curso: v.curso,
            fechaInicio: aTexto(v.fechaInicio),
            fechaFin: aTexto(v.fechaFin),
            exigeDiaLibre: v.exigeDiaLibre,
          })),
        };
        const motor = new MotorDeGeneracion(datos, aulas.filter((a) => !a.virtual));
        const resultado = motor.generar(examenes.map((e) => this.aPlanificable(e)));

        await this.guardar(tx, resultado);
        await tx.convocatoria.update({ where: { id: convocatoriaId }, data: { estado: EstadoConvocatoria.GENERADA, generadaEn: new Date() } });
        return this.aRespuesta(resultado, examenes, new Map(aulas.map((a) => [a.id, a.codigo])), sinConvocatoria);
      },
      { maxWait: 10000, timeout: 120000 },
    );
  }

  private aPlanificable(e: ExamenCompleto): ExamenPlanificable {
    const grupos = new Map<string, ExamenPlanificable['grupos'][number]>();
    for (const { asignatura, titulaciones } of e.asignaturas) {
      for (const { gradoId, curso, grado } of titulaciones) {
        const nombre = `${grado.codigo} ${curso}.º`;
        const plan = asignatura.planes.find((p) => p.gradoId === gradoId && p.curso === curso);
        // En un máster, tampoco dos optativas comparten día
        const optativa = plan?.tipo === TipoAsignatura.OPTATIVA && grado.tipo !== TipoTitulacion.MASTER;
        // Si alguna de sus asignaturas es obligatoria para el grupo, el examen también
        const idioma = GRADOS_CON_IDIOMA.includes(grado.codigo)
          ? idiomaDe(e.nombre ?? plan?.nombre ?? asignatura.nombre)
          : undefined;
        grupos.set(nombre, { nombre, curso, optativa: optativa && (grupos.get(nombre)?.optativa ?? true), idioma });
      }
    }
    const fijo = e.fecha && e.hora && (e.horaEspecial || e.estado === EstadoExamen.CONFIRMADO);
    const ids = e.profesores.map((p) => p.profesorId).sort();
    return {
      id: e.id,
      codigo: e.codigo,
      asignaturaIds: e.asignaturas.map((a) => a.asignaturaId),
      numAlumnos: e.numAlumnos,
      ordenadores: e.ordenadores,
      turnos: e.turnos,
      master: e.asignaturas.some((a) => a.titulaciones.some((t) => t.grado.tipo === TipoTitulacion.MASTER)),
      sinFechasDeCurso: e.asignaturas.some((a) => normalizar(a.asignatura.nombre).startsWith('ingles')),
      grupos: [...grupos.values()],
      profesorIds: [...ids.filter((id) => id === e.profesorId), ...ids.filter((id) => id !== e.profesorId)],
      aulaVirtualId: e.aulas.find((a) => a.aula.virtual)?.aulaId,
      fijo: fijo
        ? {
            fecha: aTexto(e.fecha),
            hora: e.hora,
            aulas: e.aulas.map(({ aulaId, numAlumnos, profesorId }) => ({ aulaId, numAlumnos, profesorId })),
          }
        : undefined,
    };
  }

  private async guardar(tx: Prisma.TransactionClient, { colocados, sinAsignar }: ResultadoGeneracion) {
    // Un examen fijado que ya tenía aulas se queda como está, con sus cuidadores
    const nuevos = colocados.filter((c) => !c.examen.fijo?.aulas.length);
    // A los que no caben se les quitan las aulas, salvo la virtual, que indica que es en línea
    await tx.asignacionAula.deleteMany({
      where: {
        OR: [
          { examenId: { in: nuevos.map((c) => c.examen.id) } },
          { examenId: { in: sinAsignar.map((s) => s.examen.id) }, aula: { virtual: false } },
        ],
      },
    });
    for (const { examen, fecha, hora, aulas } of nuevos) {
      await tx.examen.update({
        where: { id: examen.id },
        data: {
          fecha: new Date(`${fecha}T00:00:00Z`),
          hora,
          motivoSinAsignar: null,
          estado: EstadoExamen.ASIGNADO,
          // Fase 1: columna antigua que todavía usan otros módulos
          aulaId: aulas[0].aulaId,
        },
      });
    }
    await tx.asignacionAula.createMany({
      data: nuevos.flatMap((c) => c.aulas.map((a) => ({ examenId: c.examen.id, ...a }))),
    });
    for (const { examen, motivo } of sinAsignar) {
      await tx.examen.update({
        where: { id: examen.id },
        data: {
          ...(examen.fijo ? {} : { fecha: null, hora: null }),
          aulaId: examen.aulaVirtualId ?? null,
          estado: EstadoExamen.SIN_ASIGNAR,
          motivoSinAsignar: motivo,
        },
      });
    }
  }

  private aRespuesta(r: ResultadoGeneracion, examenes: ExamenCompleto[], aulas: Map<string, string>, sinConvocatoria: number) {
    const porId = new Map(examenes.map((e) => [e.id, e]));
    const profesores = new Map(
      examenes.flatMap((e) => e.profesores.map((p) => [p.profesorId, `${p.profesor.usuario.nombre} ${p.profesor.usuario.apellido}`])),
    );
    const cuidadores = new Map(examenes.flatMap((e) => e.aulas.map((a) => [`${e.id}|${a.aulaId}`, a.cuidador])));
    const identificar = ({ id, codigo }: ExamenPlanificable) => ({ id, codigo, asignatura: porId.get(id).nombre ?? porId.get(id).asignatura });

    // Un aula compartida queda cubierta con el profesor de cualquiera de sus exámenes
    const usadas = new Map<string, { fecha: string; hora: string; aula: string; examenes: string[]; cubiertaPor: string | null }>();
    for (const c of r.colocados) {
      for (const a of c.aulas) {
        const clave = `${c.fecha} ${c.hora} ${a.aulaId}`;
        const uso = usadas.get(clave) ?? { fecha: c.fecha, hora: c.hora, aula: aulas.get(a.aulaId), examenes: [], cubiertaPor: null };
        uso.examenes.push(c.examen.codigo);
        if (a.profesorId || (c.examen.fijo && cuidadores.get(`${c.examen.id}|${a.aulaId}`))) uso.cubiertaPor ??= c.examen.codigo;
        usadas.set(clave, uso);
      }
    }

    return {
      total: examenes.length,
      sinConvocatoria,
      colocados: r.colocados.map((c) => ({
        ...identificar(c.examen),
        fecha: c.fecha,
        hora: c.hora,
        numAlumnos: c.examen.numAlumnos,
        turnos: c.examen.turnos,
        grupos: c.examen.grupos.map((g) => g.nombre).sort(),
        aulas: c.aulas.map((a) => ({
          aula: aulas.get(a.aulaId),
          numAlumnos: a.numAlumnos,
          profesor: profesores.get(a.profesorId) ?? null,
          cubiertaPor: usadas.get(`${c.fecha} ${c.hora} ${a.aulaId}`).cubiertaPor,
        })),
      })),
      sinAsignar: r.sinAsignar.map(({ examen, motivo }) => ({ ...identificar(examen), motivo })),
      sinCuidador: [...usadas.values()].filter((u) => !u.cubiertaPor).map(({ cubiertaPor: _, ...u }) => u),
      sinDiaLibre: r.sinDiaLibre.map(({ grupo, examenes: [a, b] }) => ({
        grupo,
        examenes: [a, b].map((x) => ({ ...identificar(x.examen), fecha: x.fecha })),
      })),
    };
  }
}
