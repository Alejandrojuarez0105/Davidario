import { Prisma, RolUsuario } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { agrupar, cambio, demasiadoLargo, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { CORREO_VALIDO, listaDeCodigos, nombreCompleto, separarNombre } from '../personas';
import { Columna, Tabla } from '../tabla';

interface DatosProfesor {
  // Solo si el profesor ya existe
  id?: string;
  usuarioId?: string;
  codigo?: string;
  nombre: string;
  apellido: string;
  email?: string;
  departamento?: string;
  asignaturaIds: string[];
}

const DOMINIO_PROVISIONAL = 'davidario.edu';

export class ProfesoresImportador implements Importador<DatosProfesor> {
  columnas: Columna[] = [
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['CODIGO PROFESOR'], descripcion: 'Si falta, se asigna el siguiente PROF.', ejemplo: 'PROF101' },
    { clave: 'nombre', titulo: 'NOMBRE', alias: ['PROFESOR', 'NOMBRE Y APELLIDOS'], obligatoria: true, descripcion: 'Nombre, o nombre y apellidos juntos.', ejemplo: 'Lucía' },
    { clave: 'apellido', titulo: 'APELLIDOS', alias: ['APELLIDO'], descripcion: 'Si falta, se toman de la columna del nombre.', ejemplo: 'Prado Vega' },
    { clave: 'email', titulo: 'CORREO', alias: ['EMAIL', 'E-MAIL', 'CORREO ELECTRONICO', 'MAIL'], obligatoria: true, descripcion: 'Con él inicia sesión. No se repite.', ejemplo: 'lucia.prado@ejemplo.com' },
    { clave: 'departamento', titulo: 'DEPARTAMENTO', descripcion: 'Texto libre.', ejemplo: 'Informática' },
    { clave: 'asignaturas', titulo: 'ASIGNATURAS', descripcion: 'Códigos de las que imparte, separados por comas o espacios.', ejemplo: 'IYA003 IYA009' },
  ];
  columnasCalendario: Columna[] = [
    { clave: 'nombre', titulo: 'PROFESOR', obligatoria: true, descripcion: '', ejemplo: '' },
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const elementos: Elemento<DatosProfesor>[] = [];
    const [profesores, usuarios, asignaturas] = await Promise.all([
      tx.profesor.findMany({ include: { usuario: true, asignaturas: true } }),
      tx.usuario.findMany({ select: { id: true, email: true } }),
      tx.asignatura.findMany({ select: { id: true, codigo: true } }),
    ]);
    const porCodigo = new Map(profesores.map((p) => [p.codigo.toUpperCase(), p]));
    const porNombre = agrupar(profesores, (p) => nombreCompleto(p.usuario));
    const duenos = new Map(usuarios.map((u) => [u.email.toLowerCase(), u.id]));
    const idAsignatura = new Map(asignaturas.map((a) => [a.codigo.toUpperCase(), a.id]));

    const validos = tabla.registros.flatMap(({ fila, valores }) => {
      const persona = separarNombre(valores.nombre, valores.apellido);
      const codigo = (valores.codigo ?? '').toUpperCase();
      const email = (valores.email ?? '').toLowerCase();
      const codigos = listaDeCodigos(valores.asignaturas);
      const desconocidas = codigos.filter((c) => !idAsignatura.has(c));
      const problema = !valores.nombre
        ? 'Falta el nombre.'
        : !/\p{L}/u.test(valores.nombre)
          ? 'El nombre no es válido.'
          : !persona
            ? 'Faltan los apellidos.'
            : tabla.presentes.has('email') && !email
              ? 'Falta el correo.'
              : email && !CORREO_VALIDO.test(email)
                ? `El correo «${valores.email}» no es válido.`
                : codigo && !/^[A-Z0-9-]{2,20}$/.test(codigo)
                  ? `El código «${codigo}» solo puede tener letras, números y guiones (de 2 a 20).`
                  : desconocidas.length
                    ? `No existen estas asignaturas: ${desconocidas.join(', ')}.`
                    : demasiadoLargo([
                        ['NOMBRE', persona.nombre, 50],
                        ['APELLIDOS', persona.apellido, 50],
                        ['CORREO', email, 100],
                        ['DEPARTAMENTO', valores.departamento, 100],
                      ]);
      if (problema) {
        errores.anotar([valores.nombre, valores.apellido].filter(Boolean).join(' ') || 'Sin nombre', problema, fila);
        return [];
      }
      return [{ fila, ...persona, codigo, email, departamento: valores.departamento, codigos }];
    });

    // Reservas para los códigos y correos que se generan.
    let siguiente = Math.max(0, ...[...porCodigo.keys(), ...validos.map((v) => v.codigo)].map((c) => Number(/^PROF(\d+)$/.exec(c)?.[1] ?? 0)));
    const correos = new Set([...duenos.keys(), ...validos.map((v) => v.email).filter(Boolean)]);
    const vistos = new Map<string, string>();

    for (const [clave, filas] of agrupar(validos, (v) => v.email || nombreCompleto(v))) {
      const [v] = filas;
      const numeros = filas.map((f) => f.fila);
      const titulo = `${v.nombre} ${v.apellido}`;
      if (filas.some((f) => nombreCompleto(f) !== nombreCompleto(v) || f.codigo !== v.codigo || f.departamento !== v.departamento)) {
        errores.anotar(v.email, 'El correo está repetido con datos distintos.', ...numeros);
        continue;
      }
      if (v.codigo && vistos.has(v.codigo)) {
        errores.anotar(titulo, `El código ${v.codigo} está repetido en el fichero (${vistos.get(v.codigo)}).`, ...numeros);
        continue;
      }
      if (v.codigo) vistos.set(v.codigo, titulo);

      const avisos: string[] = [];
      const conEsteCorreo = duenos.get(v.email);
      let actual = porCodigo.get(v.codigo) ?? profesores.find((p) => v.email && p.usuario.id === conEsteCorreo);
      if (!actual) {
        const tocayos = porNombre.get(nombreCompleto(v)) ?? [];
        if (tocayos.length === 1 && !v.codigo) {
          [actual] = tocayos;
          if (v.email) avisos.push('Ya existe un profesor con el mismo nombre: se actualiza su correo.');
        }
      }
      if (conEsteCorreo && conEsteCorreo !== actual?.usuario.id) {
        errores.anotar(titulo, `El correo ${v.email} ya es de otro usuario.`, ...numeros);
        continue;
      }
      if (actual && v.codigo && actual.codigo.toUpperCase() !== v.codigo) {
        errores.anotar(titulo, `Ya está registrado con el código ${actual.codigo}, no ${v.codigo}.`, ...numeros);
        continue;
      }

      const nuevas = [...new Set(filas.flatMap((f) => f.codigos))].filter(
        (c) => !actual?.asignaturas.some((a) => a.asignaturaId === idAsignatura.get(c)),
      );
      const datos: DatosProfesor = {
        id: actual?.id,
        usuarioId: actual?.usuarioId,
        codigo: actual?.codigo ?? v.codigo,
        nombre: v.nombre,
        apellido: v.apellido,
        email: v.email || undefined,
        departamento: v.departamento || undefined,
        asignaturaIds: nuevas.map((c) => idAsignatura.get(c)),
      };

      if (!actual) {
        datos.codigo ||= `PROF${String(++siguiente).padStart(3, '0')}`;
        if (!datos.email) {
          datos.email = this.correoProvisional(clave, correos);
          correos.add(datos.email);
        }
        elementos.push({
          estado: EstadoElemento.NUEVO,
          titulo,
          detalle: [[datos.codigo, datos.email, datos.departamento, ...nuevas].filter(Boolean).join(' · ')],
          avisos,
          filas: numeros,
          datos,
        });
        continue;
      }

      // Mismo nombre escrito igual salvo acentos o reparto de apellidos: se conserva el que hay.
      if (nombreCompleto(v) === nombreCompleto(actual.usuario)) {
        datos.nombre = actual.usuario.nombre;
        datos.apellido = actual.usuario.apellido;
      }
      const cambios = [
        cambio('nombre', `${actual.usuario.nombre} ${actual.usuario.apellido}`, `${datos.nombre} ${datos.apellido}`),
        datos.email && cambio('correo', actual.usuario.email.toLowerCase(), datos.email),
        datos.departamento && cambio('departamento', actual.departamento, datos.departamento),
        nuevas.length ? `añade ${nuevas.join(', ')}` : null,
      ].filter((c): c is string => !!c);
      elementos.push({
        estado: cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo,
        detalle: cambios,
        avisos: cambios.length ? avisos : [],
        filas: numeros,
        datos,
      });
    }

    const sinCorreo = !tabla.presentes.has('email') && elementos.some((e) => e.estado === EstadoElemento.NUEVO);
    return {
      elementos: [...errores.elementos, ...elementos],
      avisos: sinCorreo
        ? [`El fichero no trae los correos: a los profesores nuevos se les pone uno provisional @${DOMINIO_PROVISIONAL}.`]
        : [],
    };
  }

  private correoProvisional(nombre: string, ocupados: Set<string>): string {
    const base = nombre.replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
    let correo = `${base}@${DOMINIO_PROVISIONAL}`;
    for (let i = 2; ocupados.has(correo); i++) correo = `${base}${i}@${DOMINIO_PROVISIONAL}`;
    return correo;
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosProfesor>[]) {
    const password = await bcrypt.hash('profesor123', 10);
    const usuarios: Prisma.UsuarioCreateManyInput[] = [];
    const profesores: Prisma.ProfesorCreateManyInput[] = [];
    const imparten: Prisma.ProfesorAsignaturaCreateManyInput[] = [];

    for (const { datos } of elementos) {
      const { codigo, nombre, apellido, email, departamento } = datos;
      const id = datos.id ?? randomUUID();
      if (datos.id) {
        await tx.usuario.update({ where: { id: datos.usuarioId }, data: { nombre, apellido, email } });
        if (departamento) await tx.profesor.update({ where: { id }, data: { departamento } });
      } else {
        const usuarioId = randomUUID();
        usuarios.push({ id: usuarioId, nombre, apellido, email, password, rol: RolUsuario.Profesor });
        profesores.push({ id, usuarioId, codigo, departamento });
      }
      imparten.push(...datos.asignaturaIds.map((asignaturaId) => ({ profesorId: id, asignaturaId })));
    }
    await tx.usuario.createMany({ data: usuarios });
    await tx.profesor.createMany({ data: profesores });
    await tx.profesorAsignatura.createMany({ data: imparten });
  }
}
