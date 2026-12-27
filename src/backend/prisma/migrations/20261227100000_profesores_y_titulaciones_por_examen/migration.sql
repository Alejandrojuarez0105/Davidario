-- Cada examen guarda sus profesores, las titulaciones que lo hacen y, por aula,
-- un cuidador sin cuenta. Fecha y hora quedan vacías hasta colocar el examen.
-- Solo añade: no elimina ninguna columna ni ningún dato.

-- AlterTable
ALTER TABLE "AsignacionAula" ADD COLUMN     "cuidador" VARCHAR(100);

-- AlterTable
ALTER TABLE "Examen" ALTER COLUMN "fecha" DROP NOT NULL,
ALTER COLUMN "hora" DROP NOT NULL;

-- CreateTable
CREATE TABLE "ExamenTitulacion" (
    "examenId" UUID NOT NULL,
    "asignaturaId" UUID NOT NULL,
    "gradoId" UUID NOT NULL,
    "curso" SMALLINT NOT NULL,

    CONSTRAINT "ExamenTitulacion_pkey" PRIMARY KEY ("examenId","asignaturaId","gradoId","curso")
);

-- CreateTable
CREATE TABLE "ExamenProfesor" (
    "examenId" UUID NOT NULL,
    "profesorId" UUID NOT NULL,

    CONSTRAINT "ExamenProfesor_pkey" PRIMARY KEY ("examenId","profesorId")
);

-- CreateIndex
CREATE INDEX "ExamenTitulacion_gradoId_curso_idx" ON "ExamenTitulacion"("gradoId", "curso");

-- CreateIndex
CREATE INDEX "ExamenProfesor_profesorId_idx" ON "ExamenProfesor"("profesorId");

-- AddForeignKey
ALTER TABLE "ExamenTitulacion" ADD CONSTRAINT "ExamenTitulacion_examenId_asignaturaId_fkey" FOREIGN KEY ("examenId", "asignaturaId") REFERENCES "ExamenAsignatura"("examenId", "asignaturaId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenTitulacion" ADD CONSTRAINT "ExamenTitulacion_gradoId_fkey" FOREIGN KEY ("gradoId") REFERENCES "Grado"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenProfesor" ADD CONSTRAINT "ExamenProfesor_examenId_fkey" FOREIGN KEY ("examenId") REFERENCES "Examen"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExamenProfesor" ADD CONSTRAINT "ExamenProfesor_profesorId_fkey" FOREIGN KEY ("profesorId") REFERENCES "Profesor"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- Restricciones que no expresa el esquema de Prisma
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_fecha_hora_check" CHECK (("fecha" IS NULL) = ("hora" IS NULL));
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_colocado_check" CHECK ("estado" = 'SIN_ASIGNAR' OR "fecha" IS NOT NULL);
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_numAlumnos_check" CHECK ("numAlumnos" >= 0);
ALTER TABLE "AsignacionAula" ADD CONSTRAINT "AsignacionAula_numAlumnos_check" CHECK ("numAlumnos" >= 0);
-- Un aula la cubre un profesor o un cuidador con nombre, no los dos
ALTER TABLE "AsignacionAula" ADD CONSTRAINT "AsignacionAula_cuidador_check" CHECK ("cuidador" IS NULL OR ("profesorId" IS NULL AND btrim("cuidador") <> ''));

-- Profesores que ya tenía cada examen, en el propio examen o en sus aulas
INSERT INTO "ExamenProfesor" ("examenId", "profesorId")
SELECT "id", "profesorId" FROM "Examen" WHERE "profesorId" IS NOT NULL
UNION
SELECT "examenId", "profesorId" FROM "AsignacionAula" WHERE "profesorId" IS NOT NULL;
