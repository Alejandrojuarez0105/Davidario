-- Periodo de los exámenes de máster. Vacío: el mismo que el de los grados
ALTER TABLE "Convocatoria" ADD COLUMN "masterInicio" DATE,
ADD COLUMN "masterFin" DATE;
ALTER TABLE "Convocatoria" ADD CONSTRAINT "Convocatoria_master_check" CHECK (
  ("masterInicio" IS NULL AND "masterFin" IS NULL)
  OR ("masterInicio" IS NOT NULL AND "masterFin" IS NOT NULL AND "masterFin" >= "masterInicio")
);
