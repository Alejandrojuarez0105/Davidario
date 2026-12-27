-- Aulas con ordenadores: se llenan enteras y solo las usan los exámenes que los necesitan
ALTER TABLE "Aula" ADD COLUMN "ordenadores" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_ordenadores_check" CHECK (NOT ("virtual" AND "ordenadores"));

-- Exámenes con ordenadores, por turnos o con un nombre distinto al de su asignatura
ALTER TABLE "Examen" ADD COLUMN "nombre" VARCHAR(100),
ADD COLUMN "ordenadores" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "turnos" SMALLINT NOT NULL DEFAULT 1;
ALTER TABLE "Examen" ADD CONSTRAINT "Examen_turnos_check" CHECK ("turnos" BETWEEN 1 AND 3);

-- Cuándo se generó su calendario
ALTER TABLE "Convocatoria" ADD COLUMN "generadaEn" TIMESTAMPTZ;
