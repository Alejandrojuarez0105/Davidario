import * as assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { MotorDeGeneracion } from './motor-de-generacion';
import { RepartidorDeAulas } from './repartidor-de-aulas';
import { AulaPlanificable, ConvocatoriaPlanificable, ExamenPlanificable, ResultadoGeneracion } from './tipos';
import { diasHabiles } from './validador-de-reglas';

// Todos los datos son ficticios. El 11/01/2027 es lunes.
const convocatoria = (cambios: Partial<ConvocatoriaPlanificable> = {}): ConvocatoriaPlanificable => ({
  fechaInicio: '2027-01-11',
  fechaFin: '2027-01-22',
  festivos: [],
  franjas: ['08:30', '11:30', '14:30', '17:30'],
  ventanas: [],
  ...cambios,
});
const unDia = { fechaFin: '2027-01-11' };
const aula = (codigo: string, capacidad: number): AulaPlanificable => ({ id: codigo, codigo, capacidad });
const conOrdenadores = (codigo: string, capacidad: number) => ({ ...aula(codigo, capacidad), ordenadores: true });
const AULAS = [aula('G1', 80), aula('G2', 80), aula('M1', 56), aula('P1', 36)];
const ob = (nombre: string) => ({ nombre, curso: Number(nombre.slice(-1)), optativa: false });
const op = (nombre: string) => ({ ...ob(nombre), optativa: true });
const examen = (codigo: string, cambios: Partial<ExamenPlanificable> = {}): ExamenPlanificable => ({
  id: codigo,
  codigo,
  asignaturaIds: [codigo],
  numAlumnos: 20,
  grupos: [ob('GX 1')],
  profesorIds: [`prof-${codigo}`],
  ...cambios,
});
const generar = (examenes: ExamenPlanificable[], c = convocatoria(), aulas = AULAS) =>
  new MotorDeGeneracion(c, aulas).generar(examenes);
const de = (r: ResultadoGeneracion, codigo: string) => r.colocados.find((c) => c.examen.codigo === codigo);
const alumnos = (r: ResultadoGeneracion, codigo: string) => de(r, codigo).aulas.reduce((n, a) => n + a.numAlumnos, 0);

// Comprobación de las reglas duras escrita aparte de las del motor.
function comprobar(r: ResultadoGeneracion, aulas: AulaPlanificable[]) {
  const ocupacion = new Map<string, string[]>();
  const ordenadores = new Map<string, number>();
  for (const [i, a] of r.colocados.entries()) {
    assert.equal(alumnos(r, a.examen.codigo), a.examen.numAlumnos, `alumnos de ${a.examen.codigo}`);
    assert.equal(new Set(a.aulas.map((x) => x.aulaId)).size, a.aulas.length, 'aula repetida');
    for (const x of a.aulas) {
      const { capacidad, ordenadores: conPC } = aulas.find((y) => y.id === x.aulaId);
      const porTurno = Math.ceil(x.numAlumnos / (a.examen.turnos ?? 1));
      const lugar = `${a.fecha} ${a.hora} ${x.aulaId}`;
      ordenadores.set(lugar, (ordenadores.get(lugar) ?? 0) + porTurno);
      assert.ok(x.numAlumnos > 0 && ordenadores.get(lugar) <= capacidad && (conPC || a.examen.master || porTurno <= Math.floor((capacidad / 2) * 1.1)), 'aforo');
      assert.ok(!conPC || a.examen.ordenadores, 'aula de ordenadores ocupada sin necesitarla');
      if (x.profesorId) assert.ok(a.examen.profesorIds.includes(x.profesorId), 'profesor ajeno');
      const clave = `${a.fecha} ${a.hora} ${x.aulaId}`;
      ocupacion.set(clave, [...(ocupacion.get(clave) ?? []), a.examen.codigo]);
    }
    for (const b of r.colocados.slice(i + 1).filter((x) => x.fecha === a.fecha)) {
      if (a.hora === b.hora) {
        assert.ok(!a.examen.profesorIds.some((p) => b.examen.profesorIds.includes(p)), 'profesor en dos exámenes');
      }
      if (a.examen.asignaturaIds.some((x) => b.examen.asignaturaIds.includes(x))) continue;
      for (const g of a.examen.grupos) {
        const h = b.examen.grupos.find((x) => x.nombre === g.nombre && !(x.idioma && g.idioma && x.idioma !== g.idioma));
        assert.ok(!h || (g.optativa && h.optativa), `${g.nombre} con dos exámenes el ${a.fecha}`);
      }
    }
  }
  for (const [clave, codigos] of ocupacion) assert.ok(codigos.length <= 2, `${clave}: ${codigos}`);
  for (const c of r.colocados.filter((x) => x.examen.master)) {
    assert.equal(c.hora, '17:30');
    assert.equal(r.colocados.filter((x) => x.fecha === c.fecha).length, 1, `${c.examen.codigo} no va solo`);
  }
}

describe('Idiomas', () => {
  const grupo = (idioma?: 'francés' | 'alemán') => ({ grupos: [{ ...ob('GT 4'), idioma }] });

  it('francés y alemán del mismo grupo pueden coincidir y no cuentan como días seguidos', () => {
    const r = generar([examen('FR', grupo('francés')), examen('DE', grupo('alemán'))], convocatoria(unDia));
    comprobar(r, AULAS);
    assert.equal(r.sinAsignar.length, 0);
    const dos = generar([examen('FR', grupo('francés')), examen('DE', grupo('alemán'))], convocatoria({ fechaFin: '2027-01-12' }));
    assert.equal(dos.sinDiaLibre.length, 0);
  });

  it('dos del mismo idioma, o uno de idioma y otro común, no van el mismo día', () => {
    for (const otro of ['francés', undefined] as const) {
      const r = generar([examen('FR', grupo('francés')), examen('B', grupo(otro))], convocatoria(unDia));
      assert.equal(r.sinAsignar.length, 1);
    }
  });

  it('los de Inglés no siguen las fechas propias de un curso', () => {
    const ventanas = [{ curso: 4, fechaInicio: '2027-01-11', fechaFin: '2027-01-11', exigeDiaLibre: false }];
    const r = generar([examen('A', grupo()), examen('IN', { ...grupo(), sinFechasDeCurso: true })], convocatoria({ ventanas }));
    assert.equal(de(r, 'A').fecha, '2027-01-11');
    assert.ok(de(r, 'IN').fecha > '2027-01-11');
  });
});

describe('Exámenes de máster', () => {
  const master = (codigo: string) => examen(codigo, { numAlumnos: 64, grupos: [ob('MX 1')], master: true });

  it('van a las 17:30, solos en su día, con su profesor y al final de la convocatoria', () => {
    const r = generar([
      ...['M1', 'M2', 'M3'].map(master),
      ...Array.from({ length: 40 }, (_, i) => examen(`E${i}`, { grupos: [ob(`G${i} 1`)], numAlumnos: 40 })),
    ]);
    comprobar(r, AULAS);
    assert.equal(r.sinAsignar.length, 0);
    const colocados = ['M1', 'M2', 'M3'].map((c) => de(r, c));
    assert.deepEqual(colocados.map((c) => c.fecha).sort(), ['2027-01-18', '2027-01-20', '2027-01-22']);
    for (const c of colocados) {
      assert.deepEqual(c.aulas.map((a) => [a.numAlumnos, a.profesorId]), [[64, `prof-${c.examen.codigo}`]]);
    }
  });

  it('ningún otro examen va el mismo día, ni a otra hora ni en otra aula', () => {
    const r = generar([master('M1'), examen('A')], convocatoria(unDia));
    assert.deepEqual(r.sinAsignar.map((s) => s.examen.codigo), ['A']);
    assert.match(r.sinAsignar[0].motivo, /RP-24/);
  });

  it('con fechas propias, pueden ir después de los grados, que no salen de las suyas', () => {
    const c = convocatoria({
      fechaFin: '2027-01-15',
      master: { fechaInicio: '2027-01-14', fechaFin: '2027-01-22' },
      ventanas: [{ curso: 1, fechaInicio: '2027-01-11', fechaFin: '2027-01-12', exigeDiaLibre: false }],
    });
    const r = generar([master('M1'), master('M2'), master('M3'), ...['A', 'B'].map((x) => examen(x))], c);
    comprobar(r, AULAS);
    assert.deepEqual(['M1', 'M2', 'M3'].map((x) => de(r, x).fecha).sort(), ['2027-01-18', '2027-01-20', '2027-01-22']);
    assert.deepEqual(['A', 'B'].map((x) => de(r, x).fecha).sort(), ['2027-01-11', '2027-01-12']);
  });

  it('no quita días a los grados mientras quepan después, aunque vayan seguidos', () => {
    const c = convocatoria({ fechaFin: '2027-01-15', master: { fechaInicio: '2027-01-15', fechaFin: '2027-01-19' } });
    const r = generar([master('M1'), master('M2')], c);
    assert.deepEqual(r.colocados.map((x) => x.fecha), ['2027-01-18', '2027-01-19']);
    // El tercero ya no cabe después
    assert.equal(de(generar([master('M1'), master('M2'), master('M3')], c), 'M3').fecha, '2027-01-15');
  });

  it('sin franja de las 17:30, queda sin asignar y dice por qué', () => {
    const r = generar([master('M1')], convocatoria({ franjas: ['08:30'] }));
    assert.match(r.sinAsignar[0].motivo, /17:30/);
  });
});

describe('Días de la convocatoria', () => {
  it('excluye fines de semana y festivos', () => {
    const dias = diasHabiles(convocatoria({ festivos: ['2027-01-13'] }));
    assert.equal(dias.length, 9);
    assert.ok(!dias.includes('2027-01-16') && !dias.includes('2027-01-13'));
  });

  it('respeta las fechas propias de un curso', () => {
    const ventanas = [{ curso: 4, fechaInicio: '2027-01-18', fechaFin: '2027-01-19', exigeDiaLibre: false }];
    const r = generar([examen('A', { grupos: [ob('GX 4')] }), examen('B')], convocatoria({ ventanas }));
    assert.equal(de(r, 'A').fecha, '2027-01-18');
    assert.equal(de(r, 'B').fecha, '2027-01-11');
  });

  it('sin días disponibles, queda sin asignar con su motivo', () => {
    const r = generar([examen('A')], convocatoria({ ...unDia, festivos: ['2027-01-11'] }));
    assert.match(r.sinAsignar[0].motivo, /ningún día disponible/);
  });
});

describe('Aulas', () => {
  const lunes = { fecha: '2027-01-11', hora: '08:30' };

  it('usa la mitad de la capacidad y el aula más ajustada', () => {
    const repartidor = new RepartidorDeAulas(AULAS);
    assert.deepEqual(repartidor.repartir({ numAlumnos: 18 }, lunes, []), [{ aulaId: 'P1', numAlumnos: 18 }]);
    assert.deepEqual(repartidor.repartir({ numAlumnos: 19 }, lunes, []), [{ aulaId: 'M1', numAlumnos: 19 }]);
    assert.deepEqual(repartidor.repartir({ numAlumnos: 40 }, lunes, []), [{ aulaId: 'G1', numAlumnos: 40 }]);
  });

  it('reparte un examen grande en las menos aulas posibles y en proporción a su tamaño', () => {
    const reparto = new RepartidorDeAulas(AULAS).repartir({ numAlumnos: 95 }, lunes, []);
    assert.deepEqual(reparto, [
      { aulaId: 'G1', numAlumnos: 39 },
      { aulaId: 'G2', numAlumnos: 39 },
      { aulaId: 'P1', numAlumnos: 17 },
    ]);
  });

  it('se pasa un poco de la mitad si así ocupa un aula menos', () => {
    const repartidor = new RepartidorDeAulas(AULAS);
    assert.deepEqual(repartidor.repartir({ numAlumnos: 42 }, lunes, []), [{ aulaId: 'G1', numAlumnos: 42 }]);
    assert.equal(repartidor.repartir({ numAlumnos: 44 }, lunes, []).length, 1);
    assert.equal(repartidor.repartir({ numAlumnos: 45 }, lunes, []).length, 2);
  });

  it('dos exámenes que comparten aula nunca pasan de su capacidad', () => {
    const una = [aula('G1', 80)];
    const [a, b] = [44, 36].map((numAlumnos, i) => examen('AB'[i], { numAlumnos, grupos: [ob(`G${i} 1`)] }));
    assert.deepEqual(generar([a, b], convocatoria(unDia), una).colocados.map((c) => c.hora), ['08:30', '08:30']);
    const r = generar([a, { ...b, numAlumnos: 37 }], convocatoria(unDia), una);
    comprobar(r, una);
    assert.deepEqual(r.colocados.map((c) => c.hora), ['08:30', '11:30']);
  });

  it('dos exámenes comparten aula y el tercero va a otra hora', () => {
    const una = [aula('G1', 80)];
    const tres = ['A', 'B', 'C'].map((c, i) => examen(c, { numAlumnos: 40, grupos: [ob(`G${i} 1`)] }));
    const r = generar(tres, convocatoria(unDia), una);
    comprobar(r, una);
    assert.deepEqual(r.colocados.map((c) => c.hora), ['08:30', '08:30', '11:30']);
  });

  it('un examen que no cabe queda sin asignar por el aforo', () => {
    const r = generar([examen('A', { numAlumnos: 500 })]);
    assert.match(r.sinAsignar[0].motivo, /No hay aulas suficientes para 500 alumnos/);
  });

  it('un examen en línea no ocupa aulas físicas ni tiene límite', () => {
    const r = generar([examen('A', { numAlumnos: 5000, aulaVirtualId: 'Online' })], convocatoria(unDia), []);
    assert.deepEqual(de(r, 'A').aulas, [{ aulaId: 'Online', numAlumnos: 5000, profesorId: 'prof-A' }]);
  });

  it('sin número de alumnos no se coloca', () => {
    assert.match(generar([examen('A', { numAlumnos: 0 })]).sinAsignar[0].motivo, /número de alumnos/);
  });
});

describe('Aulas con ordenadores', () => {
  const aulas = [...AULAS, conOrdenadores('PC1', 56), conOrdenadores('PC2', 48), conOrdenadores('PC3', 48)];

  it('se llenan enteras y se reparten en proporción', () => {
    const r = generar([examen('A', { numAlumnos: 90, ordenadores: true })], convocatoria(), aulas);
    comprobar(r, aulas);
    assert.deepEqual(de(r, 'A').aulas.map((a) => [a.aulaId, a.numAlumnos]), [['PC1', 48], ['PC2', 42]]);
  });

  it('solo las usan los exámenes que necesitan ordenadores', () => {
    const solo = [conOrdenadores('PC1', 56)];
    assert.match(generar([examen('A')], convocatoria(), solo).sinAsignar[0].motivo, /No hay aulas suficientes/);
    const r = generar([examen('A', { ordenadores: true })], convocatoria(), AULAS);
    assert.match(r.sinAsignar[0].motivo, /No hay aulas con ordenadores suficientes/);
  });

  it('dos exámenes comparten aula sin pasar de los ordenadores que hay', () => {
    const una = [conOrdenadores('PC1', 48)];
    const [a, b, c] = [30, 18, 1].map((numAlumnos, i) =>
      examen('ABC'[i], { numAlumnos, ordenadores: true, grupos: [ob(`G${i} 1`)] }),
    );
    const r = generar([a, b, c], convocatoria(unDia), una);
    comprobar(r, una);
    assert.deepEqual(r.colocados.map((x) => [x.examen.codigo, x.hora]), [['A', '08:30'], ['B', '08:30'], ['C', '11:30']]);
    const lleno = generar([a, { ...b, numAlumnos: 19 }], convocatoria(unDia), una);
    assert.deepEqual(lleno.colocados.map((x) => x.hora), ['08:30', '11:30']);
  });

  it('por turnos caben más, y lo que no cabe va a un aula normal', () => {
    const dos = generar([examen('A', { numAlumnos: 300, ordenadores: true, turnos: 2 })], convocatoria(), aulas);
    comprobar(dos, aulas);
    assert.deepEqual(de(dos, 'A').aulas.map((a) => a.aulaId), ['PC1', 'PC2', 'PC3']);
    const r = generar([examen('A', { numAlumnos: 333, ordenadores: true, turnos: 2 })], convocatoria(), aulas);
    comprobar(r, aulas);
    assert.deepEqual(de(r, 'A').aulas.map((a) => [a.aulaId, a.numAlumnos]), [['PC1', 112], ['PC2', 96], ['PC3', 96], ['P1', 29]]);
  });
});

describe('Grado y curso', () => {
  it('dos obligatorias, u obligatoria y optativa, no van el mismo día', () => {
    for (const grupo of [ob('GX 1'), op('GX 1')]) {
      const r = generar([examen('A'), examen('B', { grupos: [grupo] })], convocatoria(unDia));
      assert.equal(r.colocados.length, 1);
      assert.match(r.sinAsignar[0].motivo, /RP-10|RP-09/);
    }
  });

  it('dos optativas sí pueden coincidir', () => {
    const r = generar(['A', 'B'].map((c) => examen(c, { grupos: [op('GX 1')] })), convocatoria(unDia));
    assert.deepEqual(r.colocados.map((c) => c.hora), ['08:30', '08:30']);
  });

  it('dos turnos de la misma asignatura pueden coincidir', () => {
    const r = generar(['A-1', 'A-2'].map((c) => examen(c, { asignaturaIds: ['A'] })), convocatoria(unDia));
    assert.equal(r.colocados.length, 2);
  });

  it('deja un día libre cuando se puede; el fin de semana cuenta', () => {
    const r = generar(['A', 'B', 'C', 'D'].map((c) => examen(c)));
    assert.deepEqual(r.colocados.map((c) => c.fecha), ['2027-01-11', '2027-01-13', '2027-01-15', '2027-01-18']);
    assert.equal(r.sinDiaLibre.length, 0);
  });

  it('si no se puede, los coloca seguidos y avisa', () => {
    const r = generar([examen('A'), examen('B')], convocatoria({ fechaFin: '2027-01-12' }));
    assert.equal(r.colocados.length, 2);
    assert.equal(r.sinDiaLibre[0].grupo, 'GX 1');
  });

  it('no avisa si el curso no exige el día libre', () => {
    const ventanas = [{ curso: 1, fechaInicio: '2027-01-11', fechaFin: '2027-01-12', exigeDiaLibre: false }];
    const r = generar([examen('A'), examen('B')], convocatoria({ fechaFin: '2027-01-12', ventanas }));
    assert.equal(r.colocados.length, 2);
    assert.equal(r.sinDiaLibre.length, 0);
  });
});

describe('Profesores y cuidadores', () => {
  it('un profesor no está en dos exámenes a la vez', () => {
    const r = generar(
      ['A', 'B'].map((c, i) => examen(c, { profesorIds: ['p'], grupos: [ob(`G${i} 1`)] })),
      convocatoria(unDia),
    );
    assert.deepEqual(r.colocados.map((c) => c.hora), ['08:30', '11:30']);
  });

  it('solo usa a los del examen: el aula que sobra queda sin profesor', () => {
    const r = generar([examen('A', { numAlumnos: 80 }), examen('B', { grupos: [ob('GY 1')], profesorIds: ['x', 'y', 'z'] })]);
    assert.equal(de(r, 'A').aulas.length, 2);
    assert.deepEqual(de(r, 'A').aulas.flatMap((a) => a.profesorId ?? []), ['prof-A']);
  });

  it('manda a sus profesores antes a las aulas que nadie cubre', () => {
    // Con un solo hueco, B comparte el aula grande de A y necesita además otra
    const c = convocatoria({ ...unDia, franjas: ['08:30'] });
    const aulas = [aula('G1', 80), aula('M1', 56)];
    const r = generar([examen('A', { numAlumnos: 40, grupos: [ob('GX 1'), ob('GZ 1')] }), examen('B', { numAlumnos: 60, grupos: [ob('GY 1')] })], c, aulas);
    comprobar(r, aulas);
    assert.equal(de(r, 'B').aulas.find((a) => a.aulaId === 'M1').profesorId, 'prof-B');
  });
});

describe('Generación completa', () => {
  it('respeta los exámenes fijados a mano', () => {
    const fijo = { fecha: '2027-01-12', hora: '13:00', aulas: [{ aulaId: 'G2', numAlumnos: 20, profesorId: null }] };
    const r = generar([examen('A', { fijo }), ...['B', 'C', 'D'].map((c) => examen(c))]);
    assert.deepEqual({ fecha: de(r, 'A').fecha, hora: de(r, 'A').hora, aulas: de(r, 'A').aulas }, fijo);
    assert.ok(r.colocados.every((c) => c.examen.codigo === 'A' || c.fecha !== '2027-01-12'));
  });

  it('mueve un examen ya colocado si hace falta para que quepan todos', () => {
    // A va primero y ocupa el lunes, el único día de B
    const ventanas = [{ curso: 2, fechaInicio: '2027-01-11', fechaFin: '2027-01-11', exigeDiaLibre: true }];
    const r = generar(
      [examen('A', { grupos: [ob('GX 1'), ob('GY 1'), ob('GZ 1')] }), examen('B', { grupos: [ob('GX 1'), ob('GW 2')] })],
      convocatoria({ fechaFin: '2027-01-12', ventanas }),
    );
    assert.equal(r.sinAsignar.length, 0);
    assert.equal(de(r, 'B').fecha, '2027-01-11');
    assert.equal(de(r, 'A').fecha, '2027-01-12');
  });

  it('con 150 exámenes cumple todas las reglas duras y siempre da el mismo resultado', () => {
    let semilla = 7;
    const azar = (n: number) => (semilla = (semilla * 48271) % 2147483647) % n;
    const examenes = Array.from({ length: 150 }, (_, i) => {
      const curso = 1 + azar(4);
      const nombres = new Set(Array.from({ length: 1 + azar(3) }, () => `G${azar(12)} ${curso}`));
      return examen(`E${String(i).padStart(3, '0')}`, {
        asignaturaIds: [`S${azar(130)}`],
        numAlumnos: 5 + azar(120),
        grupos: [...nombres].map((n) => ({ ...ob(n), optativa: azar(4) === 0 })),
        profesorIds: [...new Set([`p${azar(60)}`, `p${azar(60)}`])],
      });
    });
    const aulas = [...Array(6)].map((_, i) => aula(`G${i}`, 80)).concat([...Array(12)].map((_, i) => aula(`M${i}`, 48)));
    const c = convocatoria({ fechaFin: '2027-02-05' });
    const r = generar(examenes, c, aulas);
    comprobar(r, aulas);
    assert.equal(r.colocados.length + r.sinAsignar.length, 150);
    assert.equal(r.sinAsignar.length, 0);
    assert.deepEqual(generar([...examenes].reverse(), c, aulas), r);
  });
});
