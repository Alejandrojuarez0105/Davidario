import { AulaPlanificable, ExamenColocado, Hueco } from './tipos';
import { coinciden } from './validador-de-reglas';

const EXAMENES_POR_AULA = 2;

interface Plaza {
  aulaId: string;
  puestos: number;
  // Ya hay otro examen en el aula
  compartida: boolean;
}

export type Reparto = { aulaId: string; numAlumnos: number }[];

// Reparte los alumnos de un examen en aulas. Cada aula ofrece dos plazas de examen
// con la mitad de su capacidad cada una (RP-05 y RP-06).
export class RepartidorDeAulas {
  private readonly aulas: AulaPlanificable[];

  constructor(aulas: AulaPlanificable[]) {
    this.aulas = [...aulas].sort((a, b) => a.codigo.localeCompare(b.codigo));
  }

  // El menor número de aulas posible (RP-07 y RP-08), o null si no caben.
  repartir(numAlumnos: number, hueco: Hueco, colocados: ExamenColocado[]): Reparto | null {
    const libres = this.plazasLibres(hueco, colocados);
    const ajustada = (alumnos: number, plazas: Plaza[]) =>
      plazas
        .filter((p) => p.puestos >= alumnos)
        .sort((a, b) => Number(b.compartida) - Number(a.compartida) || a.puestos - b.puestos)[0];

    const una = ajustada(numAlumnos, libres);
    if (una) return [{ aulaId: una.aulaId, numAlumnos }];

    const porTamano = [...libres].sort(
      (a, b) => b.puestos - a.puestos || Number(b.compartida) - Number(a.compartida),
    );
    const reparto: Reparto = [];
    let faltan = numAlumnos;
    while (faltan > 0) {
      const plaza = ajustada(faltan, porTamano) ?? porTamano[0];
      if (!plaza) return null;
      porTamano.splice(porTamano.indexOf(plaza), 1);
      const caben = Math.min(faltan, plaza.puestos);
      reparto.push({ aulaId: plaza.aulaId, numAlumnos: caben });
      faltan -= caben;
    }
    return reparto;
  }

  private plazasLibres(hueco: Hueco, colocados: ExamenColocado[]): Plaza[] {
    const ocupadas = new Map<string, number>();
    for (const c of colocados) {
      if (!coinciden(hueco, c)) continue;
      for (const { aulaId } of c.aulas) ocupadas.set(aulaId, (ocupadas.get(aulaId) ?? 0) + 1);
    }
    return this.aulas
      .map((a) => ({ aulaId: a.id, puestos: Math.floor(a.capacidad / 2), en: ocupadas.get(a.id) ?? 0 }))
      .filter((p) => p.puestos > 0 && p.en < EXAMENES_POR_AULA)
      .map(({ aulaId, puestos, en }) => ({ aulaId, puestos, compartida: en > 0 }));
  }
}
