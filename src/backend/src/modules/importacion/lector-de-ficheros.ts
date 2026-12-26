import { BadRequestException } from '@nestjs/common';
import leerExcel from 'read-excel-file/node';
import { limpiar } from '../../common/texto';

export interface Fila {
  numero: number;
  celdas: string[];
}

export interface Hoja {
  nombre: string;
  filas: Fila[];
}

const EXCEL_MODERNO = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const EXCEL_ANTIGUO = Buffer.from([0xd0, 0xcf, 0x11, 0xe0]);

// Lee un Excel (.xlsx) o un fichero de texto (.csv o .txt). El tipo se reconoce por
// el contenido, porque la extensión puede no corresponder.
export async function leerFichero(contenido: Buffer): Promise<Hoja[]> {
  const empieza = (firma: Buffer) => contenido.subarray(0, firma.length).equals(firma);
  if (empieza(EXCEL_ANTIGUO)) {
    throw new BadRequestException('Es un Excel antiguo (.xls). Ábralo y guárdelo como «Libro de Excel (.xlsx)».');
  }
  return empieza(EXCEL_MODERNO) ? leerLibro(contenido) : [{ nombre: '', filas: leerTexto(decodificar(contenido)) }];
}

async function leerLibro(contenido: Buffer): Promise<Hoja[]> {
  try {
    const hojas = await leerExcel(contenido);
    return hojas.map(({ sheet, data }) => ({
      nombre: sheet,
      filas: data.map((celdas, i) => ({ numero: i + 1, celdas: celdas.map(aTexto) })),
    }));
  } catch {
    throw new BadRequestException('No se puede leer el Excel. Compruebe que se abre bien y guárdelo de nuevo como .xlsx.');
  }
}

const aTexto = (celda: unknown): string => {
  if (celda === null || celda === undefined) return '';
  if (celda instanceof Date) return celda.toISOString();
  return limpiar(String(celda));
};

// El Bloc de notas y Excel guardan en UTF-8, en UTF-16 o en ANSI, según la versión.
function decodificar(contenido: Buffer): string {
  let texto: string;
  if (contenido[0] === 0xff && contenido[1] === 0xfe) {
    texto = new TextDecoder('utf-16le').decode(contenido);
  } else if (contenido[0] === 0xfe && contenido[1] === 0xff) {
    texto = new TextDecoder('utf-16be').decode(contenido);
  } else {
    try {
      texto = new TextDecoder('utf-8', { fatal: true }).decode(contenido);
    } catch {
      texto = new TextDecoder('windows-1252').decode(contenido);
    }
  }
  if (texto.includes('\0') || texto.startsWith('%PDF')) {
    throw new BadRequestException('Formato no admitido. Use un Excel (.xlsx) o un fichero de texto (.csv o .txt).');
  }
  return texto;
}

const SEPARADORES = [';', '\t', '|', ','];

// El separador es el más repetido en la primera línea con datos.
function detectarSeparador(texto: string): string {
  const linea = texto.split(/\r?\n|\r/).find((l) => l.trim() !== '') ?? '';
  const sinTextos = linea.replace(/"[^"]*"/g, '');
  const veces = (separador: string) => sinTextos.split(separador).length;
  return SEPARADORES.reduce((mejor, separador) => (veces(separador) > veces(mejor) ? separador : mejor));
}

function leerTexto(original: string): Fila[] {
  // Excel puede escribir una primera línea «sep=;» que no es parte de los datos.
  const marca = /^sep=(.)\r?\n/i.exec(original);
  const texto = marca ? original.slice(marca[0].length) : original;
  const separador = marca ? marca[1] : detectarSeparador(texto);

  const filas: Fila[] = [];
  let linea = marca ? 2 : 1;
  let numero = linea;
  let celdas: string[] = [];
  let celda = '';
  let entreComillas = false;

  const cerrarFila = () => {
    filas.push({ numero, celdas: [...celdas, limpiar(celda)] });
    celdas = [];
    celda = '';
  };

  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    const saltoDeLinea = c === '\n' || (c === '\r' && texto[i + 1] !== '\n');
    if (saltoDeLinea) linea++;

    if (entreComillas) {
      if (c !== '"') celda += c;
      else if (texto[i + 1] === '"') celda += texto[++i];
      else entreComillas = false;
    } else if (c === '"' && celda.trim() === '') {
      entreComillas = true;
      celda = '';
    } else if (c === separador) {
      celdas.push(limpiar(celda));
      celda = '';
    } else if (saltoDeLinea) {
      cerrarFila();
      numero = linea;
    } else if (c !== '\r') {
      celda += c;
    }
  }
  if (entreComillas) {
    throw new BadRequestException(`Hay unas comillas sin cerrar en la fila ${numero}.`);
  }
  if (celda !== '' || celdas.length > 0) cerrarFila();
  return filas;
}
