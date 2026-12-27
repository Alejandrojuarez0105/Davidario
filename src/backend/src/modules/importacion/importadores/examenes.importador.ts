import { EstadoConvocatoria, EstadoExamen, Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { normalizar } from '../../../common/texto';
import { agrupar, cambio, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { nombreCompleto, separarNombre } from '../personas';
import { Columna, Tabla } from '../tabla';

interface FilaExamen {
  fila: number;
  codigo: string;
  asignaturaId: string;
  // Asignaturas que se examinan juntas: las de su grupo de equivalencia o ella sola
  clave: string;
  grado: string;
  gradoId: string;
  curso: number;
  profesorId?: string;
  alumnos: number;
  nombre: string;
  convocatoriaId: string;
  cuando: string;
  aula: string;
}

interface Titulacion {
  asignaturaId: string;
  gradoId: string;
  curso: number;
}

interface DatosExamen {
  // Solo si el examen ya existe
  id?: string;
  convocatoriaId: string;
  codigo: string;
  asignatura: string;
  // Solo si la asignatura tiene varios exámenes y este se llama de otra forma
  nombre: string | null;
  ordenadores: boolean;
  asignaturaIds: string[];
  titulaciones: Titulacion[];
  profesorIds: string[];
  numAlumnos: number;
  aulaVirtualId?: string;
}

const INCLUDE = {
  asignaturas: { include: { titulaciones: true } },
  profesores: true,
  aulas: { include: { aula: true } },
} satisfies Prisma.ExamenInclude;
type Existente = Prisma.ExamenGetPayload<{ include: typeof INCLUDE }>;

const SIN_PROFESOR = ['', '-', 'cuidador', 'cuidadora'];

// «2027-01-13T00:00:00.000Z» (Excel), «2027-01-13» o «13/01/2027».
function leerFecha(texto: string): string | null {
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(texto);
  const corta = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(texto);
  const [anio, mes, dia] = iso ? iso.slice(1) : corta ? [corta[3], corta[2], corta[1]] : [];
  if (!anio) return null;
  const fecha = `${anio}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  const real = new Date(`${fecha}T00:00:00Z`);
  return !Number.isNaN(real.getTime()) && real.toISOString().startsWith(fecha) ? fecha : null;
}

// «1899-12-31T14:30:00.000Z» (Excel), «14:30» u «8:30:00».
function leerHora(texto: string): string | null {
  const [, h, m] = /(?:^|T)(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+Z?)?)?$/.exec(texto) ?? [];
  return h && Number(h) < 24 && Number(m) < 60 ? `${h.padStart(2, '0')}:${m}` : null;
}

// «94», o «401 (160)»: el total y, entre paréntesis, los de ese turno. Vale el turno.
function leerAlumnos(texto: string): number | null {
  const [, total, turno] = /^(\d{1,5})(?:\s*\((\d{1,5})\))?$/.exec(texto) ?? [];
  return total === undefined ? null : Number(turno ?? total);
}

// Sin signos ni acentos: «Proyectos (Inglés)» y «Proyectos - inglés» son el mismo nombre.
const palabras = (texto: string) => normalizar(texto).split(/[^a-z0-9ñ]+/).filter(Boolean);
const mismoNombre = (a: string, b: string) => palabras(a).join(' ') === palabras(b).join(' ');

// El nombre que más se repite en las filas de un examen. Si ninguno llega a la mitad
// (cada titulación usa el suyo), lo que tienen en común, «Gestión de Proyectos», o el
// nombre de la asignatura.
function nombreComun(nombres: string[], deLaAsignatura: string): string | null {
  const grupos = [...agrupar(nombres.filter(Boolean), (n) => palabras(n).join(' ')).values()].sort((a, b) => b.length - a.length);
  if (grupos.length === 0) return null;
  const [[habitual]] = grupos;
  if (grupos.length === 1 || grupos[0].length * 2 > nombres.length) return habitual;
  const comunes = habitual.split(/\s+/);
  while (comunes.length && !grupos.every(([n]) => palabras(n).join(' ').startsWith(palabras(comunes.join(' ')).join(' ')))) comunes.pop();
  while (/^(de|del|la|las|el|los|en|y|e|a|para)$/i.test(comunes[comunes.length - 1] ?? '')) comunes.pop();
  if (comunes.length > 1) return comunes.join(' ');
  return grupos.some(([n]) => mismoNombre(n, deLaAsignatura)) ? deLaAsignatura : habitual;
}

const claveTitulaciones = (lista: Titulacion[]) =>
  lista.map((t) => `${t.asignaturaId}|${t.gradoId}|${t.curso}`).sort().join(' ');

const mismos = (a: string[], b: string[]) => [...a].sort().join() === [...b].sort().join();

// Carga los exámenes de una convocatoria con sus titulaciones, profesores y número
// de alumnos. No guarda la fecha, la hora ni el aula: eso lo decide el generador. Aquí
// solo sirven para separar los turnos y los exámenes propios de cada titulación.
export class ExamenesImportador implements Importador<DatosExamen> {
  columnas: Columna[] = [
    { clave: 'grado', titulo: 'GRADO', alias: ['TITULACION'], obligatoria: true, descripcion: 'Código de una titulación que ya exista.', ejemplo: 'GII' },
    { clave: 'curso', titulo: 'CURSO', alias: ['AÑO'], obligatoria: true, descripcion: 'De 1 a 4.', ejemplo: '1' },
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['CODIGO ASIGNATURA'], obligatoria: true, descripcion: 'Código de una asignatura que ya exista.', ejemplo: 'IYA009' },
    { clave: 'asignatura', titulo: 'ASIGNATURA', alias: ['NOMBRE'], descripcion: 'Da nombre al examen cuando la asignatura tiene varios.', ejemplo: 'Estadística (inglés)' },
    { clave: 'profesor', titulo: 'PROFESOR', obligatoria: true, descripcion: 'Nombre y apellidos. Para varios, una fila por profesor. Vacío: sin profesor.', ejemplo: 'Lucía Prado Vega' },
    { clave: 'alumnos', titulo: 'ALUMNOS', alias: ['Nº ALUMNOS'], obligatoria: true, descripcion: 'Alumnos de todo el examen. 0: ya contados en otra titulación.', ejemplo: '94' },
    { clave: 'fecha', titulo: 'FECHA', obligatoria: true, descripcion: 'Dentro de una convocatoria. Solo distingue los turnos: no se guarda.', ejemplo: '13/01/2027' },
    { clave: 'hora', titulo: 'HORA', alias: ['HORA ENTRADA'], obligatoria: true, descripcion: 'Solo distingue los turnos: no se guarda.', ejemplo: '08:30' },
    { clave: 'aula', titulo: 'AULA', descripcion: 'No se guarda, salvo si es virtual. Si tiene ordenadores, el examen los necesitará.', ejemplo: 'Online' },
  ];
  columnasCalendario = this.columnas;

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const [asignaturas, grados, profesores, convocatorias, aulas, todos] = await Promise.all([
      tx.asignatura.findMany({ include: { planes: true } }),
      tx.grado.findMany(),
      tx.profesor.findMany({ include: { usuario: true } }),
      tx.convocatoria.findMany(),
      tx.aula.findMany({ where: { OR: [{ virtual: true }, { ordenadores: true }] } }),
      tx.examen.findMany({ include: INCLUDE, orderBy: { codigo: 'asc' } }),
    ]);
    const porId = new Map(asignaturas.map((a) => [a.id, a]));
    const nombreProfesor = new Map(profesores.map((p) => [p.id, `${p.usuario.nombre} ${p.usuario.apellido}`]));
    const codigoGrado = new Map(grados.map((g) => [g.id, g.codigo]));
    const virtuales = new Map(aulas.filter((a) => a.virtual).map((a) => [normalizar(a.codigo), a.id]));
    const conOrdenadores = new Set(aulas.filter((a) => a.ordenadores).map((a) => normalizar(a.codigo)));

    const filas = this.leerFilas(tabla, errores, {
      asignaturas: new Map(asignaturas.map((a) => [a.codigo.toUpperCase(), a])),
      grados: new Map(grados.map((g) => [g.codigo.toUpperCase(), g.id])),
      profesores: agrupar(profesores, (p) => nombreCompleto(p.usuario)),
      convocatorias: convocatorias.map((c) => ({
        ...c,
        inicio: c.fechaInicio.toISOString().slice(0, 10),
        fin: c.fechaFin.toISOString().slice(0, 10),
      })),
    });

    // Dos códigos con el mismo profesor, a la misma hora y en la misma aula.
    const juntos = agrupar(filas.filter((f) => f.profesorId && f.aula), (f) => `${f.profesorId}|${f.cuando}|${f.aula}`);

    const numeros = new Map<string, number>();
    for (const { codigo } of todos) {
      const [, base, n] = /^(.+)-(\d+)$/.exec(codigo) ?? [];
      if (base) numeros.set(base, Math.max(numeros.get(base) ?? 0, Number(n)));
    }

    const elementos: Elemento<DatosExamen>[] = [];
    const describir = (t: Titulacion, varias: boolean) =>
      `${varias ? `${porId.get(t.asignaturaId).codigo} ` : ''}${codigoGrado.get(t.gradoId)} ${t.curso}.º`;

    for (const deLaAsignatura of agrupar(filas, (f) => `${f.convocatoriaId}|${f.clave}`).values()) {
      const examenes = [...agrupar(deLaAsignatura, (f) => f.cuando).entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .flatMap(([, simultaneas]) => this.separar(simultaneas))
        .map((suyas) => ({ filas: suyas, ...this.reunir(suyas) }));
      const [{ convocatoriaId }] = deLaAsignatura;
      const parejas = this.emparejar(
        examenes,
        todos.filter(
          (e) =>
            e.convocatoriaId === convocatoriaId &&
            e.asignaturas.some((a) => deLaAsignatura.some((f) => f.asignaturaId === a.asignaturaId)),
        ),
      );

      for (const examen of examenes) {
        const actual = parejas.get(examen);
        const principal = porId.get(examen.asignaturaIds[0]);
        const varias = examen.asignaturaIds.length > 1;
        const avisos: string[] = [];

        if (examen.cantidades.length > 1) {
          const detalle = [...agrupar(examen.filas.filter((f) => f.alumnos > 0), (f) => String(f.alumnos))]
            .map(([n, x]) => `${n} en ${[...new Set(x.map((f) => `${f.grado} ${f.curso}.º`))].join(', ')}`)
            .join('; ');
          avisos.push(`El número de alumnos cambia según la titulación (${detalle}): se usa el mayor. Compruébelo.`);
        }
        if (examen.numAlumnos === 0) avisos.push('No trae el número de alumnos: habrá que ponerlo antes de generar.');
        if (examen.profesorIds.length === 0) avisos.push('No trae ningún profesor.');
        const parecidos = new Set(
          examen.filas
            .flatMap((f) => juntos.get(`${f.profesorId}|${f.cuando}|${f.aula}`) ?? [])
            .filter((f) => f.clave !== examen.filas[0].clave)
            .map((f) => f.codigo),
        );
        if (parecidos.size > 0) {
          avisos.push(
            `Comparte profesor, hora y aula con ${[...parecidos].join(', ')}. Si son equivalentes, cree antes el grupo de ` +
              'equivalencia: si no, serán exámenes separados.',
          );
        }
        const fueraDelPlan = examen.titulaciones.filter(
          (t) => !porId.get(t.asignaturaId).planes.some((p) => p.gradoId === t.gradoId && p.curso === t.curso),
        );
        if (fueraDelPlan.length > 0) {
          avisos.push(`No figura en el plan de estudios de ${fueraDelPlan.map((t) => describir(t, varias)).join(', ')}.`);
        }

        const aulaVirtualId = examen.filas.map((f) => virtuales.get(normalizar(f.aula))).find(Boolean);
        const nombre = examenes.length > 1 ? nombreComun(examen.filas.map((f) => f.nombre), principal.nombre)?.slice(0, 100) : null;
        const datos: DatosExamen = {
          id: actual?.id,
          convocatoriaId,
          codigo: actual?.codigo,
          asignatura: principal.nombre.slice(0, 100),
          nombre: nombre && !mismoNombre(nombre, principal.nombre) ? nombre : null,
          // También se puede marcar a mano: el fichero no lo quita
          ordenadores: actual?.ordenadores || examen.filas.some((f) => conOrdenadores.has(normalizar(f.aula))),
          asignaturaIds: examen.asignaturaIds,
          titulaciones: examen.titulaciones,
          profesorIds: examen.profesorIds,
          // Sin dato en el fichero, se conserva el que hubiera
          numAlumnos: examen.numAlumnos || (actual?.numAlumnos ?? 0),
          aulaVirtualId,
        };
        const listaTitulaciones = (t: Titulacion[]) => t.map((x) => describir(x, varias)).sort().join(', ');
        const listaProfesores = (ids: string[]) => ids.map((id) => nombreProfesor.get(id)).sort().join(', ');
        const titulo = (codigo: string) => `${codigo} · ${datos.nombre ?? principal.nombre}`;
        const filasExamen = examen.filas.map((f) => f.fila);

        if (!actual) {
          const siguiente = (numeros.get(principal.codigo) ?? 0) + 1;
          numeros.set(principal.codigo, siguiente);
          datos.codigo = `${principal.codigo}-${siguiente}`;
          elementos.push({
            estado: EstadoElemento.NUEVO,
            titulo: titulo(datos.codigo),
            detalle: [
              listaTitulaciones(datos.titulaciones),
              `${datos.numAlumnos} alumnos${aulaVirtualId ? ' · en línea' : ''}${datos.ordenadores ? ' · con ordenadores' : ''}`,
              ...(datos.profesorIds.length ? [listaProfesores(datos.profesorIds)] : []),
            ],
            avisos,
            filas: filasExamen,
            datos,
          });
          continue;
        }

        const antes = actual.asignaturas.flatMap((a) => a.titulaciones);
        const cambios = [
          claveTitulaciones(antes) === claveTitulaciones(datos.titulaciones)
            ? null
            : cambio('titulaciones', listaTitulaciones(antes), listaTitulaciones(datos.titulaciones)),
          cambio('nombre', actual.nombre ?? actual.asignatura, datos.nombre ?? actual.asignatura),
          datos.ordenadores && !actual.ordenadores ? 'necesita ordenadores' : null,
          cambio('alumnos', actual.numAlumnos, datos.numAlumnos),
          mismos(actual.profesores.map((p) => p.profesorId), datos.profesorIds)
            ? null
            : cambio('profesores', listaProfesores(actual.profesores.map((p) => p.profesorId)), listaProfesores(datos.profesorIds)),
          aulaVirtualId && !actual.aulas.some((a) => a.aulaId === aulaVirtualId) ? 'pasa a ser en línea' : null,
        ].filter((c): c is string => !!c);
        if (cambios.length && actual.estado === EstadoExamen.CONFIRMADO) {
          errores.anotar(titulo(actual.codigo), 'El examen está confirmado: no se puede cambiar.', ...filasExamen);
          continue;
        }
        if (cambios.length && actual.estado === EstadoExamen.ASIGNADO) {
          avisos.push('Ya tiene fecha y aulas: revíselo o genere de nuevo el calendario.');
        }
        elementos.push({
          estado: cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
          titulo: titulo(actual.codigo),
          detalle: cambios,
          avisos: cambios.length ? avisos : [],
          filas: filasExamen,
          datos,
        });
      }
    }

    return {
      elementos: [...errores.elementos, ...elementos],
      avisos: ['La fecha, la hora y el aula del fichero no se guardan: las decide el generador del calendario.'],
    };
  }

  // Una asignatura puede tener varios exámenes a la misma hora: por titulación o por
  // idioma. Dos filas son del mismo examen si coinciden en el número de alumnos o en
  // el profesor, que no puede estar en dos a la vez.
  private separar(filas: FilaExamen[]): FilaExamen[][] {
    const grupos: FilaExamen[][] = [];
    for (const fila of filas.filter((f) => f.alumnos > 0)) {
      const suyos = grupos.filter((g) =>
        g.some((f) => f.alumnos === fila.alumnos || (f.profesorId && f.profesorId === fila.profesorId)),
      );
      for (const g of suyos) grupos.splice(grupos.indexOf(g), 1);
      grupos.push([...suyos.flat(), fila]);
    }
    const contadas = [...grupos];
    for (const fila of filas.filter((f) => f.alumnos === 0)) {
      // Ya contadas en otra titulación: van con su profesor o, si no, con el examen mayor
      const mayor = (a: FilaExamen[], b: FilaExamen[]) => (b[0].alumnos > a[0].alumnos ? b : a);
      const suyo =
        contadas.find((g) => g.some((f) => f.profesorId && f.profesorId === fila.profesorId)) ??
        (contadas.length ? contadas.reduce(mayor) : grupos[0]);
      if (suyo) suyo.push(fila);
      else grupos.push([fila]);
    }
    return grupos
      .map((g) => g.sort((a, b) => a.fila - b.fila))
      .sort(([a], [b]) => a.fila - b.fila);
  }

  // Junta las filas de un examen: una por titulación, aula y profesor.
  private reunir(filas: FilaExamen[]) {
    const cantidades = [...new Set(filas.map((f) => f.alumnos).filter((n) => n > 0))];
    const titulaciones = [...agrupar(filas, (f) => `${f.asignaturaId}|${f.gradoId}|${f.curso}`).values()].map(
      ([{ asignaturaId, gradoId, curso }]) => ({ asignaturaId, gradoId, curso }),
    );
    const porAsignatura = [...agrupar(filas, (f) => f.asignaturaId).values()];
    return {
      cantidades,
      numAlumnos: Math.max(0, ...cantidades),
      titulaciones,
      // La primera, la de más filas, da nombre y código al examen
      asignaturaIds: porAsignatura
        .sort((a, b) => b.length - a.length || a[0].codigo.localeCompare(b[0].codigo))
        .map(([f]) => f.asignaturaId),
      profesorIds: [...new Set(filas.map((f) => f.profesorId).filter(Boolean))],
    };
  }

  // Reconoce los exámenes ya cargados: primero los de las mismas titulaciones y,
  // si después queda el mismo número por los dos lados, en su orden.
  private emparejar<T extends { titulaciones: Titulacion[] }>(examenes: T[], existentes: Existente[]): Map<T, Existente> {
    const parejas = new Map<T, Existente>();
    const libres = [...existentes];
    for (const examen of examenes) {
      const i = libres.findIndex(
        (e) => claveTitulaciones(e.asignaturas.flatMap((a) => a.titulaciones)) === claveTitulaciones(examen.titulaciones),
      );
      if (i >= 0) parejas.set(examen, libres.splice(i, 1)[0]);
    }
    const pendientes = examenes.filter((e) => !parejas.has(e));
    if (pendientes.length === libres.length) pendientes.forEach((e, i) => parejas.set(e, libres[i]));
    return parejas;
  }

  private leerFilas(
    tabla: Tabla,
    errores: Errores,
    datos: {
      asignaturas: Map<string, { id: string; nombre: string; grupoEquivalenciaId: string | null }>;
      grados: Map<string, string>;
      profesores: Map<string, { id: string }[]>;
      convocatorias: { id: string; inicio: string; fin: string; estado: EstadoConvocatoria }[];
    },
  ): FilaExamen[] {
    return tabla.registros.flatMap(({ fila, valores }) => {
      const codigo = valores.codigo.toUpperCase();
      const grado = valores.grado.toUpperCase();
      const asignatura = datos.asignaturas.get(codigo);
      const gradoId = datos.grados.get(grado);
      const curso = Number(/^([1-4])\s*[.º°ª]*$/.exec(valores.curso)?.[1]);
      const fecha = leerFecha(valores.fecha);
      const hora = leerHora(valores.hora);
      const alumnos = valores.alumnos === '' ? 0 : leerAlumnos(valores.alumnos);
      const conProfesor = !SIN_PROFESOR.includes(normalizar(valores.profesor));
      const persona = conProfesor ? separarNombre(valores.profesor, '') : null;
      const tocayos = persona ? (datos.profesores.get(nombreCompleto(persona)) ?? []) : [];
      const convocatoria = datos.convocatorias.find((c) => fecha && fecha >= c.inicio && fecha <= c.fin);

      const vacias = this.columnas
        .filter((c) => ['grado', 'curso', 'codigo', 'fecha', 'hora'].includes(c.clave) && !valores[c.clave])
        .map((c) => c.titulo);
      const [titulo, problema] = vacias.length
        ? [codigo || 'Fila incompleta', `Falta ${vacias.join(', ')}.`]
        : !asignatura
          ? [codigo, 'La asignatura no existe. Impórtela o créela antes que sus exámenes.']
          : !gradoId
            ? [`Titulación ${grado}`, 'No existe. Impórtela o créela antes que sus exámenes.']
            : !curso
              ? [codigo, `El curso «${valores.curso}» no es válido: use un número del 1 al 4.`]
              : !fecha
                ? [codigo, `La fecha «${valores.fecha}» no es válida: use día/mes/año.`]
                : !hora
                  ? [codigo, `La hora «${valores.hora}» no es válida: use hora:minutos.`]
                  : alumnos === null
                    ? [codigo, `El número de alumnos «${valores.alumnos}» no es válido.`]
                    : !convocatoria
                      ? [codigo, `No hay ninguna convocatoria que incluya el día ${fecha.split('-').reverse().join('/')}.`]
                      : convocatoria.estado === EstadoConvocatoria.CONFIRMADA
                        ? [codigo, 'La convocatoria está confirmada: no admite cambios.']
                        : conProfesor && tocayos.length === 0
                          ? [`Profesor ${valores.profesor}`, 'No existe. Impórtelo o créelo antes que sus exámenes.']
                          : tocayos.length > 1
                            ? [`Profesor ${valores.profesor}`, 'Hay varios profesores con ese nombre.']
                            : [codigo, null];
      if (problema) {
        errores.anotar(titulo, problema, fila);
        return [];
      }
      return [
        {
          fila,
          codigo,
          asignaturaId: asignatura.id,
          clave: asignatura.grupoEquivalenciaId ?? asignatura.id,
          grado,
          gradoId,
          curso,
          profesorId: tocayos[0]?.id,
          alumnos,
          nombre: valores.asignatura ?? '',
          convocatoriaId: convocatoria.id,
          cuando: `${fecha} ${hora}`,
          aula: valores.aula ?? '',
        },
      ];
    });
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosExamen>[]) {
    for (const { datos } of elementos) {
      const id = datos.id ?? randomUUID();
      const comunes = {
        numAlumnos: datos.numAlumnos,
        nombre: datos.nombre,
        ordenadores: datos.ordenadores,
        // Fase 1: columnas antiguas que todavía usan otros módulos
        profesorId: datos.profesorIds[0] ?? null,
        aulaId: datos.aulaVirtualId,
      };
      if (datos.id) {
        await tx.examen.update({ where: { id }, data: comunes });
        await tx.examenAsignatura.deleteMany({ where: { examenId: id } });
        await tx.examenProfesor.deleteMany({ where: { examenId: id } });
      } else {
        const { convocatoriaId, codigo, asignatura } = datos;
        await tx.examen.create({ data: { id, convocatoriaId, codigo, asignatura, ...comunes } });
      }
      await tx.examenAsignatura.createMany({ data: datos.asignaturaIds.map((asignaturaId) => ({ examenId: id, asignaturaId })) });
      await tx.examenTitulacion.createMany({ data: datos.titulaciones.map((t) => ({ examenId: id, ...t })) });
      await tx.examenProfesor.createMany({ data: datos.profesorIds.map((profesorId) => ({ examenId: id, profesorId })) });
      if (datos.aulaVirtualId) {
        await tx.asignacionAula.deleteMany({ where: { examenId: id } });
        await tx.asignacionAula.create({
          data: { examenId: id, aulaId: datos.aulaVirtualId, numAlumnos: datos.numAlumnos, profesorId: comunes.profesorId },
        });
      }
    }
  }
}
