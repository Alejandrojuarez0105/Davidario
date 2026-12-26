import { Prisma, RolUsuario } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { normalizar } from '../../../common/texto';
import { agrupar, cambio, demasiadoLargo, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { CORREO_VALIDO, listaDeCodigos, separarNombre } from '../personas';
import { Columna, Tabla } from '../tabla';

interface DatosAlumno {
  // Solo si el alumno ya existe
  id?: string;
  usuarioId?: string;
  matricula: string;
  nombre: string;
  apellido: string;
  email: string;
  gradoId: string;
  curso?: string;
  asignaturaIds: string[];
}

export class AlumnosImportador implements Importador<DatosAlumno> {
  columnas: Columna[] = [
    { clave: 'matricula', titulo: 'MATRÍCULA', alias: ['CODIGO', 'EXPEDIENTE'], obligatoria: true, descripcion: 'Número de matrícula. No se repite.', ejemplo: 'A2027001' },
    { clave: 'nombre', titulo: 'NOMBRE', alias: ['ALUMNO', 'NOMBRE Y APELLIDOS'], obligatoria: true, descripcion: 'Nombre, o nombre y apellidos juntos.', ejemplo: 'Marco' },
    { clave: 'apellido', titulo: 'APELLIDOS', alias: ['APELLIDO'], descripcion: 'Si falta, se toman de la columna del nombre.', ejemplo: 'Ruiz Lago' },
    { clave: 'email', titulo: 'CORREO', alias: ['EMAIL', 'E-MAIL', 'CORREO ELECTRONICO', 'MAIL'], obligatoria: true, descripcion: 'Con él inicia sesión. No se repite.', ejemplo: 'marco.ruiz@ejemplo.com' },
    { clave: 'grado', titulo: 'GRADO', alias: ['TITULACION', 'CODIGO GRADO'], obligatoria: true, descripcion: 'Código o nombre exacto de una titulación que ya exista.', ejemplo: 'GII' },
    { clave: 'curso', titulo: 'CURSO', alias: ['AÑO'], descripcion: 'De 1 a 4. Si falta, 1.', ejemplo: '1' },
    { clave: 'asignaturas', titulo: 'ASIGNATURAS', descripcion: 'Códigos en los que se matricula, separados por comas o espacios.', ejemplo: 'IYA003 IYA009' },
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const elementos: Elemento<DatosAlumno>[] = [];
    const [alumnos, usuarios, grados, asignaturas] = await Promise.all([
      tx.alumno.findMany({ include: { usuario: true, grado: true, matriculas: { select: { asignaturaId: true } } } }),
      tx.usuario.findMany({ select: { id: true, email: true } }),
      tx.grado.findMany(),
      tx.asignatura.findMany({ select: { id: true, codigo: true } }),
    ]);
    const porMatricula = new Map(alumnos.map((a) => [a.matricula.toUpperCase(), a]));
    const duenos = new Map(usuarios.map((u) => [u.email.toLowerCase(), u.id]));
    const idAsignatura = new Map(asignaturas.map((a) => [a.codigo.toUpperCase(), a.id]));
    const buscarGrado = new Map(grados.flatMap((g) => [[normalizar(g.nombre), g], [normalizar(g.codigo), g]]));

    const validos = tabla.registros.flatMap(({ fila, valores }) => {
      const matricula = valores.matricula;
      const persona = separarNombre(valores.nombre, valores.apellido);
      const email = valores.email.toLowerCase();
      const grado = buscarGrado.get(normalizar(valores.grado));
      const curso = /^([1-4])\s*[.º°ª]*$/.exec(valores.curso ?? '')?.[1];
      const codigos = listaDeCodigos(valores.asignaturas);
      const desconocidas = codigos.filter((c) => !idAsignatura.has(c));
      const vacias = this.columnas.filter((c) => c.obligatoria && !valores[c.clave]).map((c) => c.titulo);
      const problema = vacias.length
        ? `Falta ${vacias.join(', ')}.`
        : !persona
          ? 'Faltan los apellidos.'
          : !CORREO_VALIDO.test(email)
            ? `El correo «${valores.email}» no es válido.`
            : !grado
              ? `La titulación «${valores.grado}» no existe.`
              : valores.curso && !curso
                ? `El curso «${valores.curso}» no es válido: use un número del 1 al 4.`
                : desconocidas.length
                  ? `No existen estas asignaturas: ${desconocidas.join(', ')}.`
                  : demasiadoLargo([
                      ['MATRÍCULA', matricula, 20],
                      ['NOMBRE', persona.nombre, 50],
                      ['APELLIDOS', persona.apellido, 50],
                      ['CORREO', email, 100],
                    ]);
      if (problema) {
        errores.anotar(matricula || valores.nombre || 'Sin matrícula', problema, fila);
        return [];
      }
      return [{ fila, matricula, ...persona, email, grado, curso: curso && `${curso}°`, codigos }];
    });

    const correos = agrupar(validos, (v) => v.email);
    for (const [clave, filas] of agrupar(validos, (v) => v.matricula.toUpperCase())) {
      const [v] = filas;
      const numeros = filas.map((f) => f.fila);
      const identidad = (f: typeof v) => [f.nombre, f.apellido, f.email, f.grado.id, f.curso].join('|');
      if (filas.some((f) => identidad(f) !== identidad(v))) {
        errores.anotar(v.matricula, 'La matrícula está repetida con datos distintos.', ...numeros);
        continue;
      }
      const actual = porMatricula.get(clave);
      const dueno = duenos.get(v.email);
      if (dueno && dueno !== actual?.usuarioId) {
        errores.anotar(v.matricula, `El correo ${v.email} ya es de otro usuario.`, ...numeros);
        continue;
      }
      if (correos.get(v.email).some((f) => f.matricula.toUpperCase() !== clave)) {
        errores.anotar(v.matricula, `El correo ${v.email} está repetido en el fichero.`, ...numeros);
        continue;
      }

      const nuevas = [...new Set(filas.flatMap((f) => f.codigos))].filter(
        (c) => !actual?.matriculas.some((m) => m.asignaturaId === idAsignatura.get(c)),
      );
      const cambios = actual
        ? [
            cambio('nombre', `${actual.usuario.nombre} ${actual.usuario.apellido}`, `${v.nombre} ${v.apellido}`),
            cambio('correo', actual.usuario.email.toLowerCase(), v.email),
            cambio('titulación', actual.grado.codigo, v.grado.codigo),
            v.curso && cambio('curso', actual.curso, v.curso),
            nuevas.length ? `añade ${nuevas.join(', ')}` : null,
          ].filter((c): c is string => !!c)
        : [[v.email, v.grado.codigo, v.curso ?? '1°', ...nuevas].join(' · ')];
      elementos.push({
        estado: !actual ? EstadoElemento.NUEVO : cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo: `${v.matricula} · ${v.nombre} ${v.apellido}`,
        detalle: cambios,
        avisos: [],
        filas: numeros,
        datos: {
          id: actual?.id,
          usuarioId: actual?.usuarioId,
          matricula: v.matricula,
          nombre: v.nombre,
          apellido: v.apellido,
          email: v.email,
          gradoId: v.grado.id,
          curso: v.curso,
          asignaturaIds: nuevas.map((c) => idAsignatura.get(c)),
        },
      });
    }
    return { elementos: [...errores.elementos, ...elementos], avisos: [] };
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosAlumno>[]) {
    const password = await bcrypt.hash('alumno123', 10);
    const usuarios: Prisma.UsuarioCreateManyInput[] = [];
    const alumnos: Prisma.AlumnoCreateManyInput[] = [];
    const matriculas: Prisma.MatriculaCreateManyInput[] = [];

    for (const { datos } of elementos) {
      const { matricula, nombre, apellido, email, gradoId, curso } = datos;
      const id = datos.id ?? randomUUID();
      if (datos.id) {
        await tx.usuario.update({ where: { id: datos.usuarioId }, data: { nombre, apellido, email } });
        await tx.alumno.update({ where: { id }, data: { gradoId, curso } });
      } else {
        const usuarioId = randomUUID();
        usuarios.push({ id: usuarioId, nombre, apellido, email, password, rol: RolUsuario.Alumno });
        alumnos.push({ id, usuarioId, matricula, gradoId, curso });
      }
      matriculas.push(...datos.asignaturaIds.map((asignaturaId) => ({ alumnoId: id, asignaturaId })));
    }
    await tx.usuario.createMany({ data: usuarios });
    await tx.alumno.createMany({ data: alumnos });
    await tx.matricula.createMany({ data: matriculas });
  }
}
