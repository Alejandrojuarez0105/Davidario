// Comprueba la copia de datos de la migración "datos_reales_ampliacion" y lista
// lo que hay que revisar a mano. Solo lee.
// Uso, desde src/backend: node scripts/verificar-migracion-datos-reales.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const COMPROBACIONES = [
  ['Asignaturas sin nombre normalizado', `SELECT codigo, nombre FROM "Asignatura" WHERE "nombreNormalizado" IS NULL`],
  ['Asignaturas sin plan de estudios', `SELECT a.codigo, a.nombre FROM "Asignatura" a WHERE NOT EXISTS (SELECT 1 FROM "PlanDeEstudios" p WHERE p."asignaturaId" = a.id)`],
  ['Exámenes sin convocatoria', `SELECT codigo, asignatura FROM "Examen" WHERE "convocatoriaId" IS NULL`],
  ['Exámenes cuya asignatura no se pudo resolver', `SELECT e.codigo, e.asignatura FROM "Examen" e WHERE NOT EXISTS (SELECT 1 FROM "ExamenAsignatura" x WHERE x."examenId" = e.id)`],
  ['Exámenes cuya aula no se copió', `SELECT e.codigo, e.asignatura FROM "Examen" e WHERE e."aulaId" IS NOT NULL AND NOT EXISTS (SELECT 1 FROM "AsignacionAula" x WHERE x."examenId" = e.id AND x."aulaId" = e."aulaId")`],
  ['Exámenes con profesor y sin aula (el vigilante va por aula)', `SELECT codigo, asignatura FROM "Examen" WHERE "profesorId" IS NOT NULL AND "aulaId" IS NULL`],
];

(async () => {
  let pendientes = 0;
  for (const [titulo, sql] of COMPROBACIONES) {
    const filas = await prisma.$queryRawUnsafe(sql);
    pendientes += filas.length;
    console.log(`${filas.length ? 'REVISAR' : 'OK     '} ${titulo}: ${filas.length}`);
    for (const f of filas) console.log(`          - ${Object.values(f).join(' · ')}`);
  }
  process.exitCode = pendientes ? 1 : 0;
})()
  .catch((e) => { console.error(e.message); process.exitCode = 2; })
  .finally(() => prisma.$disconnect());
