import { Prisma, TipoTitulacion } from '@prisma/client';
import { normalizar } from '../../../common/texto';
import { agrupar, cambio, conValor, demasiadoLargo, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { Columna, Tabla } from '../tabla';

const TIPOS: Record<string, TipoTitulacion> = {
  grado: TipoTitulacion.GRADO,
  master: TipoTitulacion.MASTER,
  movilidad: TipoTitulacion.MOVILIDAD,
};

const FACULTAD: Columna = {
  clave: 'facultad',
  titulo: 'FACULTAD',
  descripcion: 'Siglas o nombre de la facultad.',
  ejemplo: 'EPS',
};

interface DatosGrado {
  codigo: string;
  nombre?: string;
  descripcion?: string;
  tipo?: TipoTitulacion;
  facultad?: string;
}

export class GradosImportador implements Importador<DatosGrado> {
  columnas: Columna[] = [
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['CODIGO GRADO', 'GRADO', 'SIGLAS'], obligatoria: true, descripcion: 'Siglas de la titulación. No se repiten.', ejemplo: 'GII' },
    { clave: 'nombre', titulo: 'NOMBRE', alias: ['TITULACION', 'DENOMINACION'], obligatoria: true, descripcion: 'Nombre completo.', ejemplo: 'Grado en Ingeniería Informática' },
    { clave: 'descripcion', titulo: 'DESCRIPCIÓN', descripcion: 'Texto libre.', ejemplo: '' },
    { clave: 'tipo', titulo: 'TIPO', descripcion: 'Grado, Máster o Movilidad. Si falta, Grado.', ejemplo: 'Grado' },
    FACULTAD,
  ];
  columnasCalendario: Columna[] = [
    { clave: 'codigo', titulo: 'GRADO', obligatoria: true, descripcion: '', ejemplo: '' },
    FACULTAD,
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const elementos: Elemento<DatosGrado>[] = [];
    const existentes = new Map((await tx.grado.findMany()).map((g) => [g.codigo.toUpperCase(), g]));

    const validos = tabla.registros.flatMap(({ fila, valores }) => {
      const codigo = valores.codigo.toUpperCase();
      const tipo = TIPOS[normalizar(valores.tipo ?? '')];
      const problema = !codigo
        ? 'Falta el código de la titulación.'
        : !/^[A-Z0-9-]{2,20}$/.test(codigo)
          ? 'El código solo puede tener letras, números y guiones (de 2 a 20).'
          : valores.tipo && !tipo
            ? `El tipo «${valores.tipo}» no existe. Use Grado, Máster o Movilidad.`
            : tabla.presentes.has('nombre') && !valores.nombre && !existentes.has(codigo)
              ? 'Falta el nombre.'
              : demasiadoLargo([['NOMBRE', valores.nombre, 100], ['FACULTAD', valores.facultad, 100]]);
      if (problema) {
        errores.anotar(codigo || 'Sin código', problema, fila);
        return [];
      }
      const { nombre, descripcion, facultad } = valores;
      return [{ fila, datos: { codigo, ...conValor({ nombre, descripcion, facultad, tipo }) } as DatosGrado }];
    });

    for (const [codigo, filas] of agrupar(validos, (v) => v.datos.codigo)) {
      const numeros = filas.map((f) => f.fila);
      const datos: DatosGrado = Object.assign({}, ...filas.map((f) => f.datos));
      const distinto = (['nombre', 'descripcion', 'facultad', 'tipo'] as const).find(
        (campo) => new Set(filas.map((f) => f.datos[campo]).filter(Boolean)).size > 1,
      );
      if (distinto) {
        errores.anotar(codigo, `El código está repetido y cambia el campo ${distinto}.`, ...numeros);
        continue;
      }

      const actual = existentes.get(codigo);
      const avisos: string[] = [];
      if (!actual && !datos.nombre) {
        datos.nombre = codigo;
        avisos.push('El fichero no trae el nombre: se pone el código. Cámbielo después en Editar.');
      }
      const cambios = [
        datos.nombre && cambio('nombre', actual?.nombre, datos.nombre),
        datos.descripcion && cambio('descripción', actual?.descripcion, datos.descripcion),
        datos.tipo && cambio('tipo', actual?.tipo, datos.tipo),
        datos.facultad && cambio('facultad', actual?.facultad, datos.facultad),
      ].filter((c): c is string => !!c);
      elementos.push({
        estado: !actual ? EstadoElemento.NUEVO : cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo: codigo,
        detalle: actual ? cambios : [[datos.nombre, datos.facultad].filter(Boolean).join(' · ')],
        avisos,
        filas: numeros,
        datos,
      });
    }
    return { elementos: [...errores.elementos, ...elementos], avisos: [] };
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosGrado>[]) {
    for (const { estado, datos } of elementos) {
      const { codigo, ...campos } = datos;
      if (estado === EstadoElemento.NUEVO) await tx.grado.create({ data: { ...campos, codigo, nombre: campos.nombre } });
      else await tx.grado.update({ where: { codigo }, data: campos });
    }
  }
}
