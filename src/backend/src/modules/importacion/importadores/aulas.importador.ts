import { Prisma } from '@prisma/client';
import { normalizar } from '../../../common/texto';
import { agrupar, cambio, conValor, demasiadoLargo, Elemento, Errores, EstadoElemento, Importador } from '../importador';
import { Columna, Tabla } from '../tabla';

// Capacidad de las aulas que no tienen otra indicada (RP-05).
const CAPACIDAD_HABITUAL = 48;

interface DatosAula {
  codigo: string;
  nombre?: string;
  capacidad?: number;
  ubicacion?: string;
  virtual?: boolean;
}

export class AulasImportador implements Importador<DatosAula> {
  columnas: Columna[] = [
    { clave: 'codigo', titulo: 'CÓDIGO', alias: ['AULA', 'CODIGO AULA'], obligatoria: true, descripcion: 'Código del aula. En Excel, escriba 1.10 como texto para que no se convierta en 1.1.', ejemplo: '1.10' },
    { clave: 'capacidad', titulo: 'CAPACIDAD', alias: ['PLAZAS', 'AFORO'], obligatoria: true, descripcion: 'Plazas totales. El aforo de examen (la mitad) lo calcula Davidario.', ejemplo: '56' },
    { clave: 'nombre', titulo: 'NOMBRE', descripcion: 'Si falta, «Aula» y el código.', ejemplo: 'Aula 1.10' },
    { clave: 'ubicacion', titulo: 'UBICACIÓN', alias: ['EDIFICIO', 'PLANTA'], descripcion: 'Planta o edificio.', ejemplo: 'Planta 1' },
  ];
  columnasCalendario: Columna[] = [
    { clave: 'codigo', titulo: 'AULA', obligatoria: true, descripcion: '', ejemplo: '' },
  ];

  async analizar(tx: Prisma.TransactionClient, tabla: Tabla) {
    const errores = new Errores();
    const elementos: Elemento<DatosAula>[] = [];
    const existentes = new Map((await tx.aula.findMany()).map((a) => [normalizar(a.codigo), a]));

    const validos = tabla.registros.flatMap(({ fila, valores }) => {
      // Un Excel en español puede guardar 1.4 como 1,4.
      const codigo = valores.codigo.replace(/^(-?\d+),(\d+)$/, '$1.$2');
      const virtual = normalizar(codigo) === 'online';
      const capacidad = valores.capacidad ? Number(valores.capacidad) : undefined;
      const problema = !codigo
        ? 'Falta el código del aula.'
        : capacidad !== undefined && !(Number.isInteger(capacidad) && capacidad <= 2000 && capacidad >= (virtual ? 0 : 1))
          ? `La capacidad «${valores.capacidad}» no es válida: debe ser un número entero mayor que 0.`
          : capacidad === undefined && tabla.presentes.has('capacidad') && !virtual
            ? 'Falta la capacidad.'
            : demasiadoLargo([['CÓDIGO', codigo, 20], ['NOMBRE', valores.nombre, 100], ['UBICACIÓN', valores.ubicacion, 100]]);
      if (problema) {
        errores.anotar(codigo || 'Sin código', problema, fila);
        return [];
      }
      const { nombre, ubicacion } = valores;
      return [{ fila, datos: { codigo, ...conValor({ nombre, ubicacion, capacidad }) } as DatosAula }];
    });

    for (const [clave, filas] of agrupar(validos, (v) => normalizar(v.datos.codigo))) {
      const numeros = filas.map((f) => f.fila);
      const datos: DatosAula = Object.assign({}, ...filas.map((f) => f.datos), { codigo: filas[0].datos.codigo });
      const distinto = (['nombre', 'capacidad', 'ubicacion'] as const).find(
        (campo) => new Set(filas.map((f) => f.datos[campo]).filter((v) => v !== undefined)).size > 1,
      );
      if (distinto) {
        errores.anotar(datos.codigo, `El aula está repetida y cambia el campo ${distinto}.`, ...numeros);
        continue;
      }

      const actual = existentes.get(clave);
      const avisos: string[] = [];
      if (actual) {
        datos.codigo = actual.codigo;
      } else {
        datos.nombre ??= `Aula ${datos.codigo}`;
        datos.ubicacion ??= '';
        if (clave === 'online') {
          datos.virtual = true;
          datos.capacidad ??= 0;
          avisos.push('Aula virtual: no tiene límite de aforo.');
        } else if (datos.capacidad === undefined) {
          datos.capacidad = CAPACIDAD_HABITUAL;
          avisos.push(`El fichero no trae la capacidad: se ponen ${CAPACIDAD_HABITUAL} plazas. Revísela.`);
        }
      }
      const cambios = [
        datos.nombre && cambio('nombre', actual?.nombre, datos.nombre),
        datos.capacidad !== undefined && cambio('capacidad', actual?.capacidad, datos.capacidad),
        datos.ubicacion && cambio('ubicación', actual?.ubicacion, datos.ubicacion),
      ].filter((c): c is string => !!c);
      elementos.push({
        estado: !actual ? EstadoElemento.NUEVO : cambios.length ? EstadoElemento.ACTUALIZADO : EstadoElemento.SIN_CAMBIOS,
        titulo: datos.codigo,
        detalle: actual
          ? cambios
          : [[datos.nombre, datos.virtual ? 'virtual' : `${datos.capacidad} plazas`, datos.ubicacion].filter(Boolean).join(' · ')],
        avisos,
        filas: numeros,
        datos,
      });
    }
    return { elementos: [...errores.elementos, ...elementos], avisos: [] };
  }

  async guardar(tx: Prisma.TransactionClient, elementos: Elemento<DatosAula>[]) {
    for (const { estado, datos } of elementos) {
      const { codigo, ...campos } = datos;
      if (estado === EstadoElemento.NUEVO) {
        await tx.aula.create({
          data: { ...campos, codigo, nombre: campos.nombre, capacidad: campos.capacidad, ubicacion: campos.ubicacion },
        });
      } else {
        await tx.aula.update({ where: { codigo }, data: campos });
      }
    }
  }
}
