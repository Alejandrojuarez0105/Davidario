import { ConvocatoriaPlanificable, ExamenColocado, ExamenPlanificable, Hueco, SinDiaLibre } from './tipos';

// Dos exámenes que empiezan con menos de esta diferencia coinciden. En el calendario
// real se usa la misma aula a las 11:30 y a las 13:00.
const MINUTOS_DE_EXAMEN = 90;

export interface Incumplimiento {
  regla: 'RP-09' | 'RP-10' | 'RP-14' | 'RP-24';
  con: ExamenPlanificable;
  grupo?: string;
}

const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3));
const dia = (fecha: string) => Date.parse(`${fecha}T00:00:00Z`) / 86400000;

export const coinciden = (a: Hueco, b: Hueco) =>
  a.fecha === b.fecha && Math.abs(minutos(a.hora) - minutos(b.hora)) < MINUTOS_DE_EXAMEN;

// Días de la convocatoria en los que se puede examinar: de lunes a viernes y sin
// festivos (RP-02).
export function diasHabiles({
  fechaInicio,
  fechaFin,
  festivos,
}: Pick<ConvocatoriaPlanificable, 'fechaInicio' | 'fechaFin' | 'festivos'>): string[] {
  const dias: string[] = [];
  for (let d = dia(fechaInicio); d <= dia(fechaFin); d++) {
    const fecha = new Date(d * 86400000);
    const texto = fecha.toISOString().slice(0, 10);
    if (![0, 6].includes(fecha.getUTCDay()) && !festivos.includes(texto)) dias.push(texto);
  }
  return dias;
}

// Reglas de planificación entre exámenes. Un conflicto significa lo mismo para todo
// el que lo use.
export class ValidadorDeReglas {
  private readonly sinExigirDiaLibre: Set<number>;
  private readonly deGrado: string[];
  private readonly deMaster: string[];

  constructor(private readonly convocatoria: ConvocatoriaPlanificable) {
    this.sinExigirDiaLibre = new Set(convocatoria.ventanas.filter((v) => !v.exigeDiaLibre).map((v) => v.curso));
    this.deGrado = diasHabiles(convocatoria);
    this.deMaster = diasHabiles({ ...convocatoria, ...convocatoria.master });
  }

  // Días hábiles dentro de las fechas propias de todos sus cursos (RP-04). Las del máster
  // son aparte: no le afectan las de los cursos de grado.
  diasDisponibles(examen: ExamenPlanificable): string[] {
    if (examen.master) return this.deMaster;
    if (examen.sinFechasDeCurso) return this.deGrado;
    const ventanas = this.convocatoria.ventanas.filter((v) => examen.grupos.some((g) => g.curso === v.curso));
    return this.deGrado.filter((d) => ventanas.every((v) => d >= v.fechaInicio && d <= v.fechaFin));
  }

  // En esa fecha se pueden examinar los grados.
  esDeGrado = (fecha: string) => this.deGrado.includes(fecha);

  // Primera regla dura que incumple el examen en ese hueco frente a otro ya
  // colocado, o null.
  incumplimiento(examen: ExamenPlanificable, hueco: Hueco, otro: ExamenColocado): Incumplimiento | null {
    if (hueco.fecha !== otro.fecha) return null;
    const simultaneos = coinciden(hueco, otro);
    const con = otro.examen;
    if (examen.master || con.master) return { regla: 'RP-24', con };
    if (simultaneos && examen.profesorIds.some((p) => con.profesorIds.includes(p))) return { regla: 'RP-14', con };
    const grupo = this.gruposComunes(examen, con).find((g) => !g.ambasOptativas);
    return grupo ? { regla: simultaneos ? 'RP-09' : 'RP-10', con, grupo: grupo.nombre } : null;
  }

  // Grupos que se quedan sin un día libre entre los dos exámenes (RP-12 y RP-13).
  gruposSinDiaLibre(examen: ExamenPlanificable, hueco: Hueco, otro: ExamenColocado): string[] {
    if (Math.abs(dia(hueco.fecha) - dia(otro.fecha)) !== 1) return [];
    return this.gruposComunes(examen, otro.examen)
      .filter((g) => !g.ambasOptativas && (examen.master || !this.sinExigirDiaLibre.has(g.curso)))
      .map((g) => g.nombre);
  }

  avisosDiaLibre(colocados: ExamenColocado[]): SinDiaLibre[] {
    return colocados.flatMap((a, i) =>
      colocados.slice(i + 1).flatMap((b) =>
        this.gruposSinDiaLibre(a.examen, a, b).map((grupo) => ({
          grupo,
          examenes: (a.fecha < b.fecha ? [a, b] : [b, a]) as [ExamenColocado, ExamenColocado],
        })),
      ),
    );
  }

  // Un mismo grupo puede tener dos exámenes de la misma asignatura (turnos o grupos en
  // otro idioma): son alumnos distintos, así que no chocan. Tampoco los de francés con los
  // de alemán.
  private gruposComunes(a: ExamenPlanificable, b: ExamenPlanificable) {
    if (a.asignaturaIds.some((id) => b.asignaturaIds.includes(id))) return [];
    return a.grupos.flatMap((g) => {
      const otro = b.grupos.find((x) => x.nombre === g.nombre);
      const otroIdioma = g.idioma && otro?.idioma && g.idioma !== otro.idioma;
      return otro && !otroIdioma ? [{ nombre: g.nombre, curso: g.curso, ambasOptativas: g.optativa && otro.optativa }] : [];
    });
  }
}
