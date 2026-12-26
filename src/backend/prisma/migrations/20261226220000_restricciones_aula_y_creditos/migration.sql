-- Las bases anteriores a las migraciones ya tenían estas restricciones, pero la
-- migración inicial no las incluye. Quedan iguales en todas, y un aula virtual
-- (sin límite de aforo) puede tener capacidad 0.
ALTER TABLE "Aula" DROP CONSTRAINT IF EXISTS "Aula_capacidad_check";
ALTER TABLE "Aula" ADD CONSTRAINT "Aula_capacidad_check" CHECK ("capacidad" > 0 OR ("virtual" AND "capacidad" = 0));

ALTER TABLE "Asignatura" DROP CONSTRAINT IF EXISTS "Asignatura_creditos_check";
ALTER TABLE "Asignatura" ADD CONSTRAINT "Asignatura_creditos_check" CHECK ("creditos" > 0);
