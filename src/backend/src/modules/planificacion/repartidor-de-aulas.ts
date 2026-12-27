import { AulaPlanificable, ExamenColocado, ExamenPlanificable, Hueco } from './tipos';
import { coinciden } from './validador-de-reglas';

const EXAMENES_POR_AULA = 2;
// Un examen puede pasarse un poco de la mitad del aula si así ocupa una menos. En el
// calendario real, los que se pasan por poco no superan el 8 %.
const MARGEN = 0.1;

interface Plaza {
  aulaId: string;
  // Alumnos del examen que caben, contando todos sus turnos
  puestos: number;
  // Los que caben apurando el margen
  conMargen: number;
  // Ya hay otro examen en el aula
  compartida: boolean;
}

export type Reparto = { aulaId: string; numAlumnos: number }[];
type ExamenARepartir = Pick<ExamenPlanificable, 'numAlumnos' | 'ordenadores' | 'turnos' | 'master'>;

const suma = (plazas: { puestos: number }[]) => plazas.reduce((n, p) => n + p.puestos, 0);

// Reparte los alumnos de un examen en aulas. Un aula normal ofrece dos plazas de examen
// con la mitad de su capacidad cada una (RP-05 y RP-06). Las de ordenadores son solo
// para los exámenes que los necesitan y se llenan enteras. Los de máster tienen el aula
// para ellos solos.
export class RepartidorDeAulas {
  private readonly aulas: AulaPlanificable[];

  constructor(aulas: AulaPlanificable[]) {
    this.aulas = [...aulas].sort((a, b) => a.codigo.localeCompare(b.codigo));
  }

  // El menor número de aulas posible (RP-07 y RP-08), o null si no caben.
  repartir(examen: ExamenARepartir, hueco: Hueco, colocados: ExamenColocado[]): Reparto | null {
    const { numAlumnos, ordenadores = false, turnos = 1, master = false } = examen;
    const libres = this.plazasLibres(ordenadores, turnos, master, hueco, colocados);
    // Si no caben ni con todas las de ordenadores vacías, el resto va a aulas normales
    const maximo = turnos * this.aulas.filter((a) => a.ordenadores).reduce((n, a) => n + a.capacidad, 0);
    if (!ordenadores || numAlumnos <= maximo) return this.enPlazas(numAlumnos, libres);
    if (maximo === 0 || suma(libres) < maximo) return null;
    const resto = this.enPlazas(numAlumnos - maximo, this.plazasLibres(false, turnos, master, hueco, colocados));
    return resto && [...this.enPlazas(maximo, libres), ...resto];
  }

  private enPlazas(numAlumnos: number, libres: Plaza[]): Reparto | null {
    const normales = this.elegir(numAlumnos, libres);
    const apuradas = this.elegir(numAlumnos, libres.map((p) => ({ ...p, puestos: p.conMargen })));
    const elegidas = normales && normales.length <= apuradas.length ? normales : apuradas;
    return elegidas && this.enProporcion(numAlumnos, elegidas);
  }

  private elegir(numAlumnos: number, libres: Plaza[]): Plaza[] | null {
    if (suma(libres) < numAlumnos) return null;
    const porTamano = [...libres].sort(
      (a, b) => b.puestos - a.puestos || Number(b.compartida) - Number(a.compartida),
    );
    const elegidas: Plaza[] = [];
    for (let faltan = numAlumnos; faltan > 0; faltan -= elegidas[elegidas.length - 1].puestos) {
      const ajustada = porTamano
        .filter((p) => p.puestos >= faltan)
        .sort((a, b) => Number(b.compartida) - Number(a.compartida) || a.puestos - b.puestos)[0];
      const plaza = ajustada ?? porTamano[0];
      porTamano.splice(porTamano.indexOf(plaza), 1);
      elegidas.push(plaza);
    }
    return elegidas;
  }

  // Todas las aulas quedan igual de llenas, según su tamaño.
  private enProporcion(numAlumnos: number, plazas: Plaza[]): Reparto {
    const total = suma(plazas);
    const partes = plazas.map(({ aulaId, puestos }) => {
      const exacto = (numAlumnos * puestos) / total;
      return { aulaId, numAlumnos: Math.floor(exacto), pico: exacto - Math.floor(exacto) };
    });
    const sobran = numAlumnos - partes.reduce((n, p) => n + p.numAlumnos, 0);
    [...partes].sort((a, b) => b.pico - a.pico).slice(0, sobran).forEach((p) => p.numAlumnos++);
    return partes.filter((p) => p.numAlumnos > 0).map(({ aulaId, numAlumnos: n }) => ({ aulaId, numAlumnos: n }));
  }

  private plazasLibres(
    ordenadores: boolean,
    turnos: number,
    master: boolean,
    hueco: Hueco,
    colocados: ExamenColocado[],
  ): Plaza[] {
    const uso = new Map<string, { examenes: number; alumnos: number }>();
    const reservadas = new Set<string>();
    for (const c of colocados) {
      if (!coinciden(hueco, c)) continue;
      for (const { aulaId, numAlumnos } of c.aulas) {
        if (master || c.examen.master) reservadas.add(aulaId);
        const { examenes, alumnos } = uso.get(aulaId) ?? { examenes: 0, alumnos: 0 };
        uso.set(aulaId, { examenes: examenes + 1, alumnos: alumnos + Math.ceil(numAlumnos / (c.examen.turnos ?? 1)) });
      }
    }
    return this.aulas
      .filter((a) => !!a.ordenadores === ordenadores && !reservadas.has(a.id))
      .map((a) => {
        const { examenes, alumnos } = uso.get(a.id) ?? { examenes: 0, alumnos: 0 };
        // Cada alumno ocupa un ordenador; en las normales, cada examen, media aula
        const libresAhora = a.capacidad - alumnos;
        const mitad = Math.floor(a.capacidad / 2);
        const entera = ordenadores || master;
        const puestos = turnos * (entera ? libresAhora : Math.min(mitad, libresAhora));
        const conMargen = entera ? puestos : turnos * Math.min(Math.floor(mitad * (1 + MARGEN)), libresAhora);
        return { aulaId: a.id, puestos, conMargen, compartida: examenes > 0, examenes };
      })
      .filter((p) => p.puestos > 0 && p.examenes < EXAMENES_POR_AULA)
      .map(({ examenes: _, ...plaza }) => plaza);
  }
}
