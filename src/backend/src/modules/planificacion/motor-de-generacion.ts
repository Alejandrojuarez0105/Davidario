import { RepartidorDeAulas } from './repartidor-de-aulas';
import {
  AulaPlanificable,
  ConvocatoriaPlanificable,
  ExamenColocado,
  ExamenPlanificable,
  Hueco,
  ResultadoGeneracion,
} from './tipos';
import { coinciden, Incumplimiento, ValidadorDeReglas } from './validador-de-reglas';

export interface Pesos {
  sinDiaLibre: number;
  diaQuitadoAGrados: number;
  aulaAdicional: number;
  porDia: number;
}

const PESOS: Pesos = { sinDiaLibre: 100, diaQuitadoAGrados: 150, aulaAdicional: 10, porDia: 1 };
const PASADAS_DE_MEJORA = 10;
const MAXIMO_A_MOVER = 2;
const HORA_DEL_MASTER = '17:30';

interface Opcion {
  colocado: ExamenColocado;
  coste: number;
}

const DESCRIPCION: Record<Incumplimiento['regla'], string> = {
  'RP-09': 'a la misma hora hay otro examen del mismo grado y curso',
  'RP-10': 'el mismo día hay otro examen del mismo grado y curso',
  'RP-14': 'algún profesor ya tiene otro examen a esa hora',
  'RP-24': 'los exámenes de máster son los únicos de su día',
};

// Coloca los exámenes de una convocatoria: primero los más difíciles, cada uno en el
// hueco válido de menor coste. Con los mismos datos da siempre el mismo calendario.
export class MotorDeGeneracion {
  private readonly validador: ValidadorDeReglas;
  private readonly repartidor: RepartidorDeAulas;
  private colocados: ExamenColocado[] = [];

  constructor(
    private readonly convocatoria: ConvocatoriaPlanificable,
    aulas: AulaPlanificable[],
    private readonly pesos: Pesos = PESOS,
  ) {
    this.validador = new ValidadorDeReglas(convocatoria);
    this.repartidor = new RepartidorDeAulas(aulas);
  }

  generar(examenes: ExamenPlanificable[]): ResultadoGeneracion {
    this.colocados = [];
    const sinAsignar: ResultadoGeneracion['sinAsignar'] = [];

    const fijos = examenes.filter((e) => e.fijo);
    for (const examen of fijos) {
      const { fecha, hora, aulas } = examen.fijo;
      const reparto = aulas.length ? aulas : this.aulasPara(examen, { fecha, hora });
      if (reparto) this.colocados.push({ examen, fecha, hora, aulas: reparto });
      else sinAsignar.push({ examen, motivo: 'No hay aulas suficientes en la fecha y hora fijadas a mano.' });
    }

    const pendientes: ExamenPlanificable[] = [];
    for (const examen of this.porDificultad(examenes.filter((e) => !e.fijo))) {
      if (examen.numAlumnos === 0 && !examen.aulaVirtualId) {
        sinAsignar.push({ examen, motivo: 'Falta el número de alumnos.' });
        continue;
      }
      const mejor = this.mejorOpcion(examen);
      if (mejor) this.colocados.push(mejor.colocado);
      else pendientes.push(examen);
    }
    for (const examen of pendientes) {
      if (!this.hacerSitio(examen)) sinAsignar.push({ examen, motivo: this.motivo(examen) });
    }
    this.mejorar();

    this.colocados.sort(
      (a, b) =>
        a.fecha.localeCompare(b.fecha) || a.hora.localeCompare(b.hora) || a.examen.codigo.localeCompare(b.examen.codigo),
    );
    this.repartirProfesores();
    return { colocados: this.colocados, sinAsignar, sinDiaLibre: this.validador.avisosDiaLibre(this.colocados) };
  }

  // Los de máster, que necesitan un día entero, y los de ordenadores, que tienen menos
  // aulas; después, más grupos, más alumnos y
  // menos días donde elegir. El código desempata.
  private porDificultad(examenes: ExamenPlanificable[]): ExamenPlanificable[] {
    const dias = new Map(examenes.map((e) => [e, this.validador.diasDisponibles(e).length]));
    return [...examenes].sort(
      (a, b) =>
        Number(!!b.master) - Number(!!a.master) ||
        Number(!!b.ordenadores) - Number(!!a.ordenadores) ||
        b.grupos.length - a.grupos.length ||
        b.numAlumnos - a.numAlumnos ||
        dias.get(a) - dias.get(b) ||
        a.codigo.localeCompare(b.codigo),
    );
  }

  private huecos(examen: ExamenPlanificable): Hueco[] {
    const franjas = this.convocatoria.franjas.filter((hora) => !examen.master || hora === HORA_DEL_MASTER);
    return this.validador
      .diasDisponibles(examen)
      .flatMap((fecha) => [...franjas].sort().map((hora) => ({ fecha, hora })));
  }

  private incumplimientos(examen: ExamenPlanificable, hueco: Hueco): Incumplimiento[] {
    return this.colocados.flatMap((c) => this.validador.incumplimiento(examen, hueco, c) ?? []);
  }

  private aulasPara(examen: ExamenPlanificable, hueco: Hueco) {
    const reparto = examen.aulaVirtualId
      ? [{ aulaId: examen.aulaVirtualId, numAlumnos: examen.numAlumnos }]
      : this.repartidor.repartir(examen, hueco, this.colocados);
    return reparto?.map((a) => ({ ...a, profesorId: null as string | null })) ?? null;
  }

  private coste(colocado: ExamenColocado): number {
    const { examen, fecha, aulas } = colocado;
    const sinDiaLibre = this.colocados.reduce(
      (n, c) => n + (c.examen === examen ? 0 : this.validador.gruposSinDiaLibre(examen, colocado, c).length),
      0,
    );
    // Los de máster reservan el día entero: mejor cuando ya no hay grados y, si no, al
    // final. Un día menos para los grados deja a varios sin día libre.
    const disponibles = this.validador.diasDisponibles(examen);
    const orden = disponibles.indexOf(fecha);
    const dias = examen.master ? disponibles.length - 1 - orden : orden;
    const quitaDia = examen.master && this.validador.esDeGrado(fecha);
    return (
      this.pesos.sinDiaLibre * sinDiaLibre +
      this.pesos.diaQuitadoAGrados * Number(!!quitaDia) +
      this.pesos.aulaAdicional * (aulas.length - 1) +
      this.pesos.porDia * dias
    );
  }

  private mejorOpcion(examen: ExamenPlanificable): Opcion | null {
    let mejor: Opcion | null = null;
    for (const hueco of this.huecos(examen)) {
      if (this.incumplimientos(examen, hueco).length > 0) continue;
      const aulas = this.aulasPara(examen, hueco);
      if (!aulas) continue;
      const colocado = { examen, ...hueco, aulas };
      const coste = this.coste(colocado);
      if (!mejor || coste < mejor.coste) mejor = { colocado, coste };
    }
    return mejor;
  }

  // El examen no cabe en ningún hueco: prueba a mover uno o dos de los que le estorban.
  private hacerSitio(examen: ExamenPlanificable): boolean {
    const directo = this.mejorOpcion(examen);
    if (directo) {
      this.colocados.push(directo.colocado);
      return true;
    }
    const antes = this.colocados;
    for (const hueco of this.huecos(examen)) {
      const estorban = [...new Set(this.incumplimientos(examen, hueco).map((i) => i.con))];
      if (estorban.length === 0 || estorban.length > MAXIMO_A_MOVER || estorban.some((e) => e.fijo)) continue;
      this.colocados = antes.filter((c) => !estorban.includes(c.examen));
      const aulas = this.aulasPara(examen, hueco);
      if (aulas) {
        this.colocados.push({ examen, ...hueco, aulas });
        const recolocados = this.porDificultad(estorban).every((e) => {
          const opcion = this.mejorOpcion(e);
          if (opcion) this.colocados.push(opcion.colocado);
          return !!opcion;
        });
        if (recolocados) return true;
      }
      this.colocados = antes;
    }
    return false;
  }

  // Vuelve a buscar sitio a cada examen, ahora que están todos, mientras baje el coste.
  private mejorar() {
    for (let pasada = 0; pasada < PASADAS_DE_MEJORA; pasada++) {
      let cambios = false;
      for (const actual of [...this.colocados]) {
        if (actual.examen.fijo) continue;
        const i = this.colocados.indexOf(actual);
        this.colocados.splice(i, 1);
        const coste = this.coste(actual);
        const mejor = this.mejorOpcion(actual.examen);
        const mejora = mejor !== null && mejor.coste < coste;
        this.colocados.splice(i, 0, mejora ? mejor.colocado : actual);
        cambios ||= mejora;
      }
      if (!cambios) return;
    }
  }

  // Cada profesor va a un aula de su propio examen, empezando por las que no cubre ya
  // otro. Las que sobran quedan pendientes de cuidador.
  private repartirProfesores() {
    const holgura = (c: ExamenColocado) => c.examen.profesorIds.length - c.aulas.length;
    const pendientes = this.colocados.filter((c) => !c.examen.fijo?.aulas.length).sort((a, b) => holgura(b) - holgura(a));
    const cubierta = (aulaId: string, colocado: ExamenColocado) =>
      this.colocados.some(
        (c) => c !== colocado && coinciden(c, colocado) && c.aulas.some((a) => a.aulaId === aulaId && a.profesorId),
      );
    for (const colocado of pendientes) {
      const orden = [...colocado.aulas].sort(
        (a, b) =>
          Number(cubierta(a.aulaId, colocado)) - Number(cubierta(b.aulaId, colocado)) || b.numAlumnos - a.numAlumnos,
      );
      colocado.examen.profesorIds.slice(0, orden.length).forEach((id, i) => (orden[i].profesorId = id));
    }
  }

  // La causa que más huecos descartó, con los exámenes con los que choca.
  private motivo(examen: ExamenPlanificable): string {
    if (examen.master && !this.convocatoria.franjas.includes(HORA_DEL_MASTER)) {
      return `Los exámenes de máster solo pueden ser a las ${HORA_DEL_MASTER} y la convocatoria no tiene esa franja.`;
    }
    const huecos = this.huecos(examen);
    if (huecos.length === 0) return 'No hay ningún día disponible: revise las fechas propias de sus cursos y los festivos.';
    const veces = new Map<Incumplimiento['regla'] | 'aforo', number>();
    const choca = new Map<string, Set<string>>();
    for (const hueco of huecos) {
      const incumplidas = this.incumplimientos(examen, hueco);
      const reglas = incumplidas.length ? [...new Set(incumplidas.map((i) => i.regla))] : (['aforo'] as const);
      for (const regla of reglas) veces.set(regla, (veces.get(regla) ?? 0) + 1);
      for (const { regla, con, grupo } of incumplidas) {
        choca.set(regla, (choca.get(regla) ?? new Set()).add(grupo ? `${con.codigo} (${grupo})` : con.codigo));
      }
    }
    const [regla] = [...veces].sort((a, b) => b[1] - a[1])[0];
    if (regla === 'aforo') {
      return `No hay aulas ${examen.ordenadores ? 'con ordenadores ' : ''}suficientes para ${examen.numAlumnos} alumnos.`;
    }
    const otros = [...choca.get(regla)];
    const lista = otros.slice(0, 5).join(', ') + (otros.length > 5 ? ` y ${otros.length - 5} más` : '');
    return `Ningún hueco cumple las reglas. Lo más frecuente (${regla}): ${DESCRIPCION[regla]}. Choca con ${lista}.`;
  }
}
