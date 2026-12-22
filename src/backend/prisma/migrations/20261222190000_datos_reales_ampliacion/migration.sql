-- CreateEnum
CREATE TYPE "TipoTitulacion" AS ENUM ('GRADO', 'MASTER', 'MOVILIDAD');

-- CreateEnum
CREATE TYPE "TipoAsignatura" AS ENUM ('OBLIGATORIA', 'OPTATIVA');

-- CreateEnum
CREATE TYPE "EstadoConvocatoria" AS ENUM ('BORRADOR', 'GENERADA', 'CONFIRMADA');

-- CreateEnum
CREATE TYPE "EstadoExamen" AS ENUM ('SIN_ASIGNAR', 'ASIGNADO', 'CONFIRMADO');

-- AlterTable
ALTER TABLE "Grado" ADD COLUMN     "facultad" VARCHAR(100),
ADD COLUMN     "tipo" "TipoTitulacion" NOT NULL DEFAULT 'GRADO';

-- AlterTable
ALTER TABLE "Asignatura" ADD COLUMN     "grupoEquivalenciaId" UUID,
ADD COLUMN     "nombreNormalizado" VARCHAR(150),
ALTER COLUMN "nombre" SET DATA TYPE VARCHAR(150);

-- AlterTable
ALTER TABLE "Examen" ADD COLUMN     "convocatoriaId" UUID,
ADD COLUMN     "estado" "EstadoExamen" NOT NULL DEFAULT 'SIN_ASIGNAR',
ADD COLUMN     "fechaPublicacion" DATE,
ADD COLUMN     "fechaRevision" DATE,
ADD COLUMN     "horaEspecial" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "motivoSinAsignar" TEXT,
ADD COLUMN     "numAlumnos" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "codigo" SET DATA TYPE VARCHAR(30);

-- AlterTable
ALTER TABLE "Aula" ADD COLUMN     "virtual" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "PlanDeEstudios" (
    "gradoId" UUID NOT NULL,
    "asignaturaId" UUID NOT NULL,
    "curso" SMALLINT NOT NULL,
    "semestre" SMALLINT NOT NULL,
    "tipo" "TipoAsignatura" NOT NULL DEFAULT 'OBLIGATORIA',

    CONSTRAINT "PlanDeEstudios_pkey" PRIMARY KEY ("gradoId","asignaturaId","curso")
);

-- CreateTable
CREATE TABLE "GrupoEquivalencia" (
    "id" UUID NOT NULL,
    "nombre" VARCHAR(150) NOT NULL,

    CONSTRAINT "GrupoEquivalencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Convocatoria" (
    "id" UUID NOT NULL,
    "cursoAcademicoId" UUID NOT NULL,
    "semestre" SMALLINT NOT NULL,
    "fechaInicio" DATE NOT NULL,
    "fechaFin" DATE NOT NULL,
    "festivos" DATE[],
    "estado" "EstadoConvocatoria" NOT NULL DEFAULT 'BORRADOR',

    CONSTRAINT "Convocatoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FranjaHoraria" (
    "id" UUID NOT NULL,
    "convocatoriaId" UUID NOT NULL,
    "hora" VARCHAR(5) NOT NULL,
    "orden" SMALLINT NOT NULL,

    CONSTRAINT "FranjaHoraria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VentanaCurso" (
    "id" UUID NOT NULL,
    "convocatoriaId" UUID NOT NULL,
    "curso" SMALLINT NOT NULL,
    "fechaInicio" DATE NOT NULL,
    "fechaFin" DATE NOT NULL,
    "exigeDiaLibre" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "VentanaCurso_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExamenAsignatura" (
    "examenId" UUID NOT NULL,
    "asignaturaId" UUID NOT NULL,

    CONSTRAINT "ExamenAsignatura_pkey" PRIMARY KEY ("examenId","asignaturaId")
);

-- CreateTable
CREATE TABLE "AsignacionAula" (
    "id" UUID NOT NULL,
    "examenId" UUID NOT NULL,
    "aulaId" UUID NOT NULL,
    "numAlumnos" INTEGER NOT NULL,
    "profesorId" UUID,

    CONSTRAINT "AsignacionAula_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlanDeEstudios_asignaturaId_idx" ON "PlanDeEstudios"("asignaturaId");

-- CreateIndex
CREATE INDEX "PlanDeEstudios_semestre_idx" ON "PlanDeEstudios"("semestre");

-- CreateIndex
CREATE UNIQUE INDEX "Convocatoria_cursoAcademicoId_semestre_key" ON "Convocatoria"("cursoAcademicoId", "semestre");

-- CreateIndex
CREATE UNIQUE INDEX "FranjaHoraria_convocatoriaId_hora_key" ON "FranjaHoraria"("convocatoriaId", "hora");

-- CreateIndex
CREATE UNIQUE INDEX "VentanaCurso_convocatoriaId_curso_key" ON "VentanaCurso"("convocatoriaId", "curso");

-- CreateIndex
CREATE INDEX "ExamenAsignatura_asignaturaId_idx" ON "ExamenAsignatura"("asignaturaId");

-- CreateIndex
CREATE INDEX "AsignacionAula_aulaId_idx" ON "AsignacionAula"("aulaId");

-- CreateIndex
CREATE INDEX "AsignacionAula_profesorId_idx" ON "AsignacionAula"("profesorId");

-- CreateIndex
CREATE UNIQUE INDEX "AsignacionAula_examenId_aulaId_key" ON "AsignacionAula"("examenId", "aulaId");

-- CreateIndex
CREATE INDEX "Asignatura_nombreNormalizado_idx" ON "Asignatura"("nombreNormalizado");

-- CreateIndex
CREATE INDEX "Asignatura_grupoEquivalenciaId_idx" ON "Asignatura"("grupoEquivalenciaId");

-- CreateIndex
CREATE INDEX "Examen_convocatoriaId_fecha_hora_idx" ON "Examen"("convocatoriaId", "fecha", "hora");

-- AddForeignKey
ALTER TABLE "Asignatura" ADD CONSTRAINT "Asignatura_grupoEquivalenciaId_fkey" FOREIGN KEY ("grupoEquivalenciaId") REFERENCES "GrupoEquivalencia"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanDeEstudios" ADD CONSTRAINT "PlanDeEstudios_gradoId_fkey" FOREIGN KEY ("gradoId") REFERENCES "Grado"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanDeEstudios" ADD CONSTRAINT "PlanDeEstudios_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Convocatoria" ADD CONSTRAINT "Convocatoria_cursoAcademicoId_fkey" FOREIGN KEY ("cursoAcademicoId") REFERENCES "CursoAcademico"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FranjaHoraria" ADD CONSTRAINT "FranjaHoraria_convocatoriaId_fkey" FOREIGN KEY ("convocatoriaId") REFERENCES "Convocatoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VentanaCurso" ADD CONSTRAINT "VentanaCurso_convocatoriaId_fkey" FOREIGN KEY ("convocatoriaId") REFERENCES "Convocatoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_convocatoriaId_fkey" FOREIGN KEY ("convocatoriaId") REFERENCES "Convocatoria"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenAsignatura" ADD CONSTRAINT "ExamenAsignatura_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenAsignatura" ADD CONSTRAINT "ExamenAsignatura_asignaturaId_fkey" FOREIGN KEY ("asignaturaId") REFERENCES "Asignatura"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionAula" ADD CONSTRAINT "AsignacionAula_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionAula" ADD CONSTRAINT "AsignacionAula_aulaId_fkey" FOREIGN KEY ("aulaId") REFERENCES "Aula"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AsignacionAula" ADD CONSTRAINT "AsignacionAula_profesorId_fkey" FOREIGN KEY ("profesorId") REFERENCES "Profesor"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- ---------------------------------------------------------------------------
-- Copia de los datos existentes al modelo nuevo.
-- Las columnas antiguas se conservan: se eliminan en la fase 2, cuando los
-- módulos del backend ya no las usen.
-- ---------------------------------------------------------------------------

-- Sin acentos, en minúsculas y con espacios simples (RP-19). Función temporal:
-- desaparece al cerrar la conexión.
CREATE FUNCTION pg_temp.normalizar(texto TEXT) RETURNS TEXT AS $$
  SELECT btrim(regexp_replace(lower(translate(texto,
    'ÁÀÄÂÃÉÈËÊÍÌÏÎÓÒÖÔÕÚÙÜÛÑÇáàäâãéèëêíìïîóòöôõúùüûñç',
    'AAAAAEEEEIIIIOOOOOUUUUNCaaaaaeeeeiiiiooooouuuunc')), '\s+', ' ', 'g'))
$$ LANGUAGE SQL IMMUTABLE;

-- 1. Nombres normalizados
UPDATE "Asignatura" SET "nombreNormalizado" = pg_temp.normalizar("nombre");

-- 2. Plan de estudios a partir del grado y el curso actuales
INSERT INTO "PlanDeEstudios" ("gradoId", "asignaturaId", "curso", "semestre", "tipo")
SELECT "gradoId", "id", "anio", 1, 'OBLIGATORIA' FROM "Asignatura";

-- 3. Convocatoria por defecto, solo si hay exámenes. Usa el curso académico
--    activo; si no hay ninguno, el que corresponde a la fecha del primer examen
--    (de septiembre a agosto).
INSERT INTO "CursoAcademico" ("id", "nombre", "activo")
SELECT gen_random_uuid(), c.anio || '-' || (c.anio + 1), true
FROM (
  SELECT EXTRACT(YEAR FROM MIN("fecha") - INTERVAL '8 months')::int AS anio
  FROM "Examen" HAVING COUNT(*) > 0
) c
WHERE NOT EXISTS (SELECT 1 FROM "CursoAcademico" WHERE "activo")
ON CONFLICT ("nombre") DO UPDATE SET "activo" = true;

INSERT INTO "Convocatoria" ("id", "cursoAcademicoId", "semestre", "fechaInicio", "fechaFin", "festivos", "estado")
SELECT gen_random_uuid(),
       (SELECT "id" FROM "CursoAcademico" WHERE "activo" ORDER BY "nombre" DESC LIMIT 1),
       1, MIN("fecha"), MAX("fecha"), '{}', 'GENERADA'
FROM "Examen" HAVING COUNT(*) > 0;

INSERT INTO "FranjaHoraria" ("id", "convocatoriaId", "hora", "orden")
SELECT gen_random_uuid(), c."id", f.hora, f.orden
FROM "Convocatoria" c
CROSS JOIN (VALUES ('08:30', 1), ('11:30', 2), ('14:30', 3), ('17:30', 4)) AS f(hora, orden);

-- 4. Exámenes. Las horas que no son una franja quedan como hora especial (RP-03).
UPDATE "Examen" SET
  "convocatoriaId" = (SELECT "id" FROM "Convocatoria" LIMIT 1),
  "estado" = 'ASIGNADO',
  "horaEspecial" = "hora" NOT IN ('08:30', '11:30', '14:30', '17:30');

-- 5. Asignatura de cada examen: por código o, si no, por nombre normalizado
--    cuando el nombre identifica una sola asignatura.
INSERT INTO "ExamenAsignatura" ("examenId", "asignaturaId")
SELECT e."id", a."id"
FROM "Examen" e
JOIN "Asignatura" a ON lower(btrim(a."codigo")) = lower(btrim(e."asignatura"))
ON CONFLICT DO NOTHING;

INSERT INTO "ExamenAsignatura" ("examenId", "asignaturaId")
SELECT e."id", a."id"
FROM "Examen" e
JOIN "Asignatura" a ON a."nombreNormalizado" = pg_temp.normalizar(e."asignatura")
WHERE NOT EXISTS (SELECT 1 FROM "ExamenAsignatura" x WHERE x."examenId" = e."id")
  AND (SELECT COUNT(*) FROM "Asignatura" b
       WHERE b."nombreNormalizado" = a."nombreNormalizado") = 1;

-- 6. Alumnos matriculados y aula de cada examen
UPDATE "Examen" e SET "numAlumnos" = (
  SELECT COUNT(DISTINCT m."alumnoId")
  FROM "ExamenAsignatura" ea
  JOIN "Matricula" m ON m."asignaturaId" = ea."asignaturaId"
  WHERE ea."examenId" = e."id");

INSERT INTO "AsignacionAula" ("id", "examenId", "aulaId", "numAlumnos", "profesorId")
SELECT gen_random_uuid(), "id", "aulaId", "numAlumnos", "profesorId"
FROM "Examen" WHERE "aulaId" IS NOT NULL;
