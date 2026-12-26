import { ConflictException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { randomUUID } from 'crypto';
import { normalizar } from '../../../common/texto';
import { agrupar, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { Columna, Tabla } from '../tabla';

interface DatosGrupo {
  // Solo si el grupo ya existe
  id?: string;
  nombre: string;
  asignaturaIds: string[];
}

export class EquivalenciasImportador implements Importador<DatosGrupo> {
  columnas: Columna[] = [
    { clave: 'grupo', titulo: 'GRUPO', alias: ['GRUPO DE EQUIVALENCIA', 'EQUIVALENCIA'], obligatoria: true, descripcion: 'Nombre del grupo. Se repite en cada una de sus asignaturas.', ejemplo: 'Matemáticas' },
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['CODIGO ASIGNATURA'], descripcion: 'Código de la asignatura. Si falta, se busca por el nombre.', ejemplo: 'IYA009' },
    { clave: 'nombre', titulo: 'ASIGNATURA', alias: ['NOMBRE', 'NOMBRE ASIGNATURA'], descripcion: 'Nombre de la asignatura. Obligatorio si no hay código.', ejemplo: 'Matemáticas I' },
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const elementos: Elemento<DatosGrupo>[] = [];
    const asignaturas = await tx.asignatura.findMany({
      select: {
        id: true,
        codigo: true,
        nombre: true,
        grupoEquivalencia: { select: { id: true, nombre: true } },
        planes: { select: { nombre: true } },
      },
      orderBy: { codigo: 'asc' },
    });
    type Asignatura = (typeof asignaturas)[number];
    const nombresDe = (a: Asignatura) => [
      ...new Set([a.nombre, ...a.planes.map((p) => p.nombre ?? a.nombre)].map(normalizar)),
    ];
    const porCodigo = new Map(asignaturas.map((a) => [a.codigo.toUpperCase(), a]));
    const porNombre = agrupar(
      asignaturas.flatMap((a) => nombresDe(a).map((nombre) => ({ nombre, a }))),
      (x) => x.nombre,
    );
    const grupos = agrupar(
      await tx.grupoEquivalencia.findMany({ include: { asignaturas: { select: { id: true } } } }),
      (g) => normalizar(g.nombre),
    );

    const conGrupo = tabla.registros.filter(({ fila, valores }) => {
      if (valores.grupo) return true;
      errores.anotar('Sin grupo', 'Falta el nombre del grupo.', fila);
      return false;
    });
    const usadas = new Map<string, string>();

    for (const [clave, registros] of agrupar(conGrupo, (r) => normalizar(r.valores.grupo))) {
      const nombre = registros[0].valores.grupo;
      const filas = registros.map((r) => r.fila);
      const problemas: string[] = [];
      const avisos: string[] = [];
      const miembros = new Map<string, Asignatura>();
      const mismos = grupos.get(clave) ?? [];
      const actual = mismos[0];

      if (nombre.length > 150) problemas.push('El nombre del grupo no puede superar los 150 caracteres.');
      if (mismos.length > 1) problemas.push('Hay varios grupos con este nombre. Edítelos a mano.');

      for (const { fila, valores } of registros) {
        const codigo = (valores.codigo ?? '').toUpperCase();
        const candidatas = codigo
          ? [porCodigo.get(codigo)].filter(Boolean)
          : (porNombre.get(normalizar(valores.nombre ?? '')) ?? []).map((x) => x.a);
        const descripcion = codigo || valores.nombre;

        if (!descripcion) {
          problemas.push(`Fila ${fila}: indique el código o el nombre de la asignatura.`);
        } else if (candidatas.length === 0) {
          problemas.push(`Fila ${fila}: la asignatura «${descripcion}» no existe.`);
        } else if (candidatas.length > 1) {
          const codigos = candidatas.map((a) => a.codigo).join(', ');
          problemas.push(`Fila ${fila}: hay varias asignaturas llamadas «${descripcion}» (${codigos}). Indique el código.`);
        } else {
          const [a] = candidatas;
          if (a.grupoEquivalencia && a.grupoEquivalencia.id !== actual?.id) {
            problemas.push(`Fila ${fila}: ${a.codigo} ya pertenece al grupo «${a.grupoEquivalencia.nombre}».`);
          } else if (usadas.has(a.id) && usadas.get(a.id) !== clave) {
            problemas.push(`Fila ${fila}: ${a.codigo} está en dos grupos del fichero.`);
          }
          if (codigo && valores.nombre && !nombresDe(a).includes(normalizar(valores.nombre))) {
            avisos.push(`Fila ${fila}: ${a.codigo} es «${a.nombre}», no «${valores.nombre}».`);
          }
          usadas.set(a.id, clave);
          miembros.set(a.id, a);
        }
      }

      const yaEstaban = new Set(actual?.asignaturas.map((a) => a.id));
      const nuevas = [...miembros.values()].filter((a) => !yaEstaban.has(a.id));
      if (problemas.length === 0 && yaEstaban.size + nuevas.length < 2) {
        problemas.push('Un grupo necesita al menos dos asignaturas.');
      }
      // Un grupo incompleto juntaría mal los exámenes: si algo falla, no se guarda.
      if (problemas.length > 0) {
        for (const problema of problemas) errores.anotar(nombre, problema, ...filas);
        continue;
      }
      elementos.push({
        estado: !actual ? EstadoElemento.NUEVO : nuevas.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo: actual?.nombre ?? nombre,
        detalle: nuevas.map((a) => `${actual ? 'añade ' : ''}${a.codigo} · ${a.nombre}`),
        avisos,
        filas,
        datos: { id: actual?.id, nombre, asignaturaIds: nuevas.map((a) => a.id) },
      });
    }
    return { elementos: [...errores.elementos, ...elementos], avisos: [] };
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosGrupo>[]) {
    for (const { datos } of elementos) {
      const id = datos.id ?? randomUUID();
      if (!datos.id) await tx.grupoEquivalencia.create({ data: { id, nombre: datos.nombre } });
      const { count } = await tx.asignatura.updateMany({
        where: { id: { in: datos.asignaturaIds }, grupoEquivalenciaId: null },
        data: { grupoEquivalenciaId: id },
      });
      if (count !== datos.asignaturaIds.length) {
        throw new ConflictException(`El grupo «${datos.nombre}» ha cambiado a la vez. No se ha guardado nada: vuelva a revisar.`);
      };
    }
  }
}
