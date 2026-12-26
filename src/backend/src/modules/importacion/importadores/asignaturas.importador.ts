import { Prisma, TipoAsignatura } from '@prisma/client';
import { randomUUID } from 'crypto';
import { normalizar } from '../../../common/texto';
import { agrupar, cambio, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { Columna, Tabla } from '../tabla';

const CREDITOS_HABITUALES = 6;

const TIPOS: Record<string, TipoAsignatura> = {
  '': TipoAsignatura.OBLIGATORIA,
  ob: TipoAsignatura.OBLIGATORIA,
  obligatoria: TipoAsignatura.OBLIGATORIA,
  op: TipoAsignatura.OPTATIVA,
  optativa: TipoAsignatura.OPTATIVA,
};

interface FilaPlan {
  fila: number;
  codigo: string;
  nombre: string;
  grado: string;
  curso: number;
  semestre: number;
  tipo: TipoAsignatura;
  creditos?: number;
}

interface DatosPlan {
  gradoId: string;
  curso: number;
  semestre: number;
  tipo: TipoAsignatura;
  nombre: string | null;
}

interface DatosAsignatura {
  // Solo si la asignatura ya existe
  id?: string;
  codigo: string;
  nombre: string;
  creditos?: number;
  planes: DatosPlan[];
}

// El más repetido; si empatan, el primero.
function masFrecuente<T>(lista: T[], clave: (x: T) => string): T {
  return [...agrupar(lista, clave).values()].reduce((mejor, grupo) => (grupo.length > mejor.length ? grupo : mejor))[0];
}

const describir = (grado: string, p: Omit<DatosPlan, 'gradoId'>) =>
  `${grado} ${p.curso}.º · ${p.semestre}.º sem. · ${p.tipo === TipoAsignatura.OPTATIVA ? 'optativa' : 'obligatoria'}` +
  (p.nombre ? ` · «${p.nombre}»` : '');

// Importa el plan de estudios: cada asignatura se guarda una sola vez, con un
// vínculo por titulación y curso (RP-16).
export class AsignaturasImportador implements Importador<DatosAsignatura> {
  columnas: Columna[] = [
    { clave: 'grado', titulo: 'GRADO', alias: ['TITULACION', 'CODIGO GRADO', 'GRADOCODIGO'], obligatoria: true, descripcion: 'Código de una titulación que ya exista.', ejemplo: 'GII' },
    { clave: 'curso', titulo: 'CURSO', alias: ['AÑO'], obligatoria: true, descripcion: 'De 1 a 4.', ejemplo: '1' },
    { clave: 'semestre', titulo: 'SEMESTRE', alias: ['SEM'], obligatoria: true, descripcion: '1 o 2.', ejemplo: '1' },
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['CODIGO ASIGNATURA'], obligatoria: true, descripcion: 'Código de la asignatura. El mismo en todas sus titulaciones.', ejemplo: 'IYA009' },
    { clave: 'nombre', titulo: 'ASIGNATURA', alias: ['NOMBRE', 'NOMBRE ASIGNATURA'], obligatoria: true, descripcion: 'Nombre en esa titulación.', ejemplo: 'Matemáticas I' },
    { clave: 'tipo', titulo: 'TIPO', descripcion: 'OB (obligatoria) u OP (optativa). Vacío: obligatoria.', ejemplo: 'OB' },
    { clave: 'creditos', titulo: 'CRÉDITOS', alias: ['ECTS'], descripcion: `Si falta, ${CREDITOS_HABITUALES}.`, ejemplo: '6' },
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const existentes = await tx.asignatura.findMany({ include: { planes: { include: { grado: true } } } });
    const porCodigo = new Map(existentes.map((a) => [a.codigo.toUpperCase(), a]));
    const grados = new Map((await tx.grado.findMany()).map((g) => [g.codigo.toUpperCase(), g]));

    const leidas = this.leerFilas(tabla, grados, errores);
    const nombres = new Map<string, Set<string>>(); // código → nombres
    const codigos = new Map<string, Set<string>>(); // nombre → códigos
    const relacionar = (codigo: string, nombre: string) => {
      const n = normalizar(nombre);
      nombres.set(codigo, (nombres.get(codigo) ?? new Set()).add(n));
      codigos.set(n, (codigos.get(n) ?? new Set()).add(codigo));
    };
    for (const a of existentes) {
      relacionar(a.codigo.toUpperCase(), a.nombre);
      for (const p of a.planes) if (p.nombre) relacionar(a.codigo.toUpperCase(), p.nombre);
    }
    for (const f of leidas) if (f.codigo) relacionar(f.codigo, f.nombre);

    const avisosPorCodigo = new Map<string, Set<string>>();
    const avisar = (codigo: string, aviso: string) =>
      avisosPorCodigo.set(codigo, (avisosPorCodigo.get(codigo) ?? new Set()).add(aviso));

    const validas = leidas.filter((f) => {
      const conEseNombre = [...(codigos.get(normalizar(f.nombre)) ?? [])];
      if (!f.codigo) {
        if (conEseNombre.length !== 1) {
          errores.anotar(
            f.nombre,
            conEseNombre.length === 0
              ? 'Falta el código y no hay ninguna asignatura con ese nombre.'
              : `Falta el código y hay varias asignaturas con ese nombre (${conEseNombre.join(', ')}).`,
            f.fila,
          );
          return false;
        }
        f.codigo = conEseNombre[0];
        avisar(f.codigo, `Fila ${f.fila}: no trae código; se ha reconocido por el nombre.`);
        return true;
      }
      const otros = conEseNombre.filter((c) => c !== f.codigo);
      if (otros.length === 0) return true;

      // Un código puede tener varios nombres, y un nombre, varios códigos. Si pasan
      // las dos cosas a la vez, lo más probable es que el código esté mal escrito.
      const deOtra = nombres.get(f.codigo).size > 1;
      if (deOtra) {
        const actual = [...existentes, ...leidas].find(
          (x) => x.codigo.toUpperCase() === f.codigo && normalizar(x.nombre) !== normalizar(f.nombre),
        );
        errores.anotar(
          `${f.codigo} · ${f.nombre}`,
          `El código ${f.codigo} también es de «${actual?.nombre ?? 'otra asignatura'}», y «${f.nombre}» figura además con ` +
            `el código ${otros.join(', ')}. Parece un código equivocado: corríjalo en el fichero.`,
          f.fila,
        );
        return false;
      }
      avisar(f.codigo, `«${f.nombre}» figura también con el código ${otros.join(', ')}. Compruebe si son equivalentes.`);
      return true;
    });

    const elementos: Elemento<DatosAsignatura>[] = [];
    for (const [codigo, filas] of agrupar(validas, (f) => f.codigo)) {
      const actual = porCodigo.get(codigo);
      const numeros = filas.map((f) => f.fila);
      const avisos = [...(avisosPorCodigo.get(codigo) ?? [])];

      const creditos = [...new Set(filas.map((f) => f.creditos).filter((c) => c !== undefined))];
      if (creditos.length > 1) {
        errores.anotar(codigo, `Tiene créditos distintos según la fila (${creditos.join(', ')}).`, ...numeros);
        continue;
      }

      // Una fila del plan por titulación y curso; el fichero puede repetirla por cada aula.
      const planes: FilaPlan[] = [];
      let incoherente = false;
      for (const iguales of agrupar(filas, (f) => `${f.grado}|${f.curso}`).values()) {
        const [f] = iguales;
        if (iguales.some((x) => x.semestre !== f.semestre || x.tipo !== f.tipo)) {
          errores.anotar(
            codigo,
            `En ${f.grado} ${f.curso}.º aparece con semestres o tipos distintos.`,
            ...iguales.map((x) => x.fila),
          );
          incoherente = true;
          continue;
        }
        // Con varios nombres en el mismo curso (grupos en otro idioma) vale el más corto.
        const distintos = [...agrupar(iguales, (x) => normalizar(x.nombre)).values()].map(
          (grupo) => masFrecuente(grupo, (x) => x.nombre).nombre,
        );
        distintos.sort((a, b) => a.length - b.length);
        if (distintos.length > 1) {
          avisos.push(
            `En ${f.grado} ${f.curso}.º tiene varios nombres (${distintos.map((n) => `«${n}»`).join(', ')}): se usa el primero.`,
          );
        }
        planes.push({ ...f, nombre: distintos[0] });
      }
      if (incoherente) continue;

      // El nombre principal es el más usado entre sus titulaciones.
      const principal = masFrecuente(planes, (p) => normalizar(p.nombre));
      const nombre =
        actual?.nombre ??
        masFrecuente(planes.filter((p) => normalizar(p.nombre) === normalizar(principal.nombre)), (p) => p.nombre).nombre;

      const datosPlanes = planes.map((p) => ({
        grado: p.grado,
        gradoId: grados.get(p.grado).id,
        curso: p.curso,
        semestre: p.semestre,
        tipo: p.tipo,
        nombre: normalizar(p.nombre) === normalizar(nombre) ? null : p.nombre,
      }));
      const cambios: string[] = [];
      const porGuardar = datosPlanes.filter((p) => {
        const previo = actual?.planes.find((x) => x.gradoId === p.gradoId && x.curso === p.curso);
        if (!previo) {
          cambios.push(`${actual ? 'añade ' : ''}${describir(p.grado, p)}`);
          return true;
        }
        const igual =
          previo.semestre === p.semestre &&
          previo.tipo === p.tipo &&
          normalizar(previo.nombre ?? '') === normalizar(p.nombre ?? '');
        if (!igual) cambios.push(`${describir(p.grado, previo)} → ${describir(p.grado, p)}`);
        return !igual;
      });
      const cambioCreditos = actual && creditos.length ? cambio('créditos', actual.creditos, creditos[0]) : null;
      if (cambioCreditos) cambios.push(cambioCreditos);

      elementos.push({
        estado: !actual ? EstadoElemento.NUEVO : cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo: `${codigo} · ${nombre}`,
        detalle: cambios,
        avisos,
        filas: numeros,
        datos: {
          id: actual?.id,
          codigo: actual?.codigo ?? codigo,
          nombre,
          creditos: creditos[0],
          planes: porGuardar.map(({ grado: _, ...p }) => p),
        },
      });
    }

    const sinCreditos = elementos.some((e) => e.estado === EstadoElemento.NUEVO && e.datos.creditos === undefined);
    return {
      elementos: [...errores.elementos, ...elementos],
      avisos: sinCreditos
        ? [`Hay asignaturas nuevas sin créditos en el fichero: se les ponen ${CREDITOS_HABITUALES}.`]
        : [],
    };
  }

  private leerFilas(tabla: Tabla, grados: Map<string, unknown>, errores: Errores): FilaPlan[] {
    return tabla.registros.flatMap(({ fila, valores }) => {
      const codigo = valores.codigo.toUpperCase();
      const grado = valores.grado.toUpperCase();
      const curso = Number(/^([1-4])\s*[.º°ª]*$/.exec(valores.curso)?.[1]);
      const semestre = Number(/^([12])\s*[.º°ª]*$/.exec(valores.semestre)?.[1]);
      const tipo = TIPOS[normalizar(valores.tipo ?? '').replace(/\.$/, '')];
      const creditos = valores.creditos ? Number(valores.creditos) : undefined;
      const titulo = [codigo, valores.nombre].filter(Boolean).join(' · ') || 'Fila incompleta';

      const vacias = this.columnas
        .filter((c) => c.obligatoria && c.clave !== 'codigo' && !valores[c.clave])
        .map((c) => c.titulo);
      const problema = vacias.length
        ? `Falta ${vacias.join(', ')}.`
        : codigo && !/^[A-Z0-9-]{3,20}$/.test(codigo)
          ? 'El código solo puede tener letras, números y guiones (de 3 a 20).'
          : valores.nombre.length > 150
            ? 'El nombre no puede superar los 150 caracteres.'
            : !curso
              ? `El curso «${valores.curso}» no es válido: use un número del 1 al 4.`
              : !semestre
                ? `El semestre «${valores.semestre}» no es válido: use 1 o 2.`
                : !tipo
                  ? `El tipo «${valores.tipo}» no es válido: use OB u OP.`
                  : creditos !== undefined && !(Number.isInteger(creditos) && creditos >= 1 && creditos <= 30)
                    ? `Los créditos «${valores.creditos}» no son válidos: use un número entero del 1 al 30.`
                    : null;
      if (problema) {
        errores.anotar(titulo, problema, fila);
        return [];
      }
      if (!grados.has(grado)) {
        errores.anotar(`Titulación ${grado}`, 'No existe. Impórtela o créela antes que sus asignaturas.', fila);
        return [];
      }
      return [{ fila, codigo, nombre: valores.nombre, grado, curso, semestre, tipo, creditos }];
    });
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosAsignatura>[]) {
    const nuevas: Prisma.AsignaturaCreateManyInput[] = [];
    const planes: Prisma.PlanDeEstudiosCreateManyInput[] = [];

    for (const { datos } of elementos) {
      const { codigo, nombre, creditos } = datos;
      if (!datos.id) {
        const id = randomUUID();
        const principal = datos.planes.find((p) => p.tipo === TipoAsignatura.OBLIGATORIA) ?? datos.planes[0];
        nuevas.push({
          id,
          codigo,
          nombre,
          nombreNormalizado: normalizar(nombre),
          creditos: creditos ?? CREDITOS_HABITUALES,
          // Fase 1: columnas antiguas que todavía usan otros módulos
          gradoId: principal.gradoId,
          anio: principal.curso,
        });
        planes.push(...datos.planes.map((p) => ({ ...p, asignaturaId: id })));
        continue;
      }
      if (creditos !== undefined) await tx.asignatura.update({ where: { id: datos.id }, data: { creditos } });
      for (const { gradoId, curso, ...resto } of datos.planes) {
        const clave = { gradoId, asignaturaId: datos.id, curso };
        await tx.planDeEstudios.upsert({
          where: { gradoId_asignaturaId_curso: clave },
          create: { ...clave, ...resto },
          update: resto,
        });
      }
    }
    await tx.asignatura.createMany({ data: nuevas });
    await tx.planDeEstudios.createMany({ data: planes });
  }
}
