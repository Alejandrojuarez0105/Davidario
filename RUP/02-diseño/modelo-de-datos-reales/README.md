# Davidario > Diseño > Modelo de datos adaptado a los datos reales

> |[🏠️](/RUP/README.md)|[🔍 Análisis](/RUP/01-analisis/README.md)|[📂 Diseño](/RUP/02-diseño/README.md)|**Modelo de datos**|[Algoritmo de generación](/RUP/02-diseño/algoritmo-de-generacion/README.md)|
> |-|-|-|-|-|

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Definir el **modelo físico de datos** (PostgreSQL mediante Prisma) que necesita Davidario para trabajar con los datos reales de la universidad. Traduce a tablas el [modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md) y las clases de entidad de los [análisis adaptados](/RUP/01-analisis/README.md), y resuelve los problemas P1 a P6 del [estudio de la Sesión 81](/RUP/01-analisis/estudios/analisis-datos-reales-sesion81.md).

Este documento es de **diseño**: el esquema Prisma actual (`src/backend/prisma/schema.prisma`) no se modifica hasta la Entrega 3 (Construcción).

## diagrama entidad-relación

<div align=center>

|![Modelo de datos adaptado a los datos reales](/images/02-diseño/modelo-de-datos-reales/modelo-datos-reales.svg)|
|:-:|
|Verde: tabla nueva. Amarillo: tabla modificada. Gris: sin cambios.<br>Se omiten `Usuario` y `Nota`, que no cambian.|
|[Código PlantUML](/modelosUML/02-diseño/modelo-de-datos-reales/modelo-datos-reales.puml)|

</div>

## resumen de cambios

|Tabla|Cambio|Motivo|Reglas|
|-|-|-|-|
|`Aula`|Añade `virtual`|Exámenes en modalidad *Online*, sin aula física|—|
|`Grado`|Añade `tipo` (grado, máster o movilidad) y `facultad`|Hay 16 grados, un máster y un programa de movilidad; GERA no tiene facultad|—|
|`Asignatura`|Pierde `gradoId` y `anio`; añade `nombreNormalizado` y `grupoEquivalenciaId`|Una asignatura se imparte en varias titulaciones; nombres escritos de varias formas; equivalencias|RP-16, RP-17, RP-19|
|`PlanDeEstudios`|**Nueva**: vínculo titulación–asignatura con `curso`, `semestre`, `tipo` y, si es distinto, el `nombre` en esa titulación|El curso, el semestre y el tipo dependen de la titulación (p. ej., Inglés III es OB u OP según el grado)|RP-01, RP-09 a RP-12|
|`GrupoEquivalencia`|**Nueva**|Asignaturas equivalentes que se examinan juntas|RP-17, RP-18|
|`Convocatoria`|**Nueva**: curso académico, semestre, fechas, festivos y estado|Parámetros de la generación, hasta ahora sueltos|RP-01, RP-02|
|`FranjaHoraria`|**Nueva**|Franjas configurables por convocatoria|RP-03|
|`VentanaCurso`|**Nueva**: fechas propias de un curso y si exige día libre|Caso de 4.º curso en el 2.º semestre|RP-04, RP-13|
|`Examen`|Pierde `asignatura` (texto), `profesorId` y `aulaId`; añade `convocatoriaId`, `horaEspecial`, `numAlumnos`, `fechaPublicacion`, `fechaRevision`, `estado` y `motivoSinAsignar`|El examen se liga a asignaturas por identificador, se reparte en aulas y puede quedar sin asignar|RP-03, RP-15, RP-23|
|`ExamenAsignatura`|**Nueva**: asignaturas que evalúa un examen|Asignaturas compartidas y equivalentes en un único examen|RP-16, RP-17|
|`AsignacionAula`|**Nueva**: parte de un examen en un aula, con su número de alumnos y su vigilante|Exámenes en varias aulas y aulas compartidas por dos exámenes|RP-05 a RP-08, RP-15|

## decisiones de diseño

1. **Se conserva el nombre `Grado`** en lugar de renombrarlo a `Titulacion`. El campo `tipo` distingue grado, máster y movilidad. Renombrar la tabla obligaría a cambiar todos los módulos, rutas y vistas que ya la usan, sin aportar nada al modelo. En la documentación, *titulación* y *grado* (tabla) se refieren a lo mismo.
2. **`PlanDeEstudios` usa clave primaria compuesta** (`gradoId`, `asignaturaId`, `curso`). En los datos reales, 389 de los 390 pares titulación–asignatura tienen un único curso. La excepción es AYH073 en GTEL, que se ofrece en 2.º y 3.º curso, y por eso el curso forma parte de la clave. Ningún par tiene dos semestres distintos.
3. **El aforo de examen no se almacena**: se calcula como `floor(capacidad / 2)` (RP-05). Así no puede quedar desalineado con la capacidad.
4. **Los vigilantes se guardan en `AsignacionAula.profesorId`**, uno por aula (RP-15). Los profesores de un examen son los de sus asignaciones de aula. Así se evita una tercera tabla `ExamenProfesor` que repetiría la misma información. `ProfesorAsignatura` se mantiene, porque indica quién imparte cada asignatura y sirve para proponer candidatos.
5. **Un examen pertenece a una convocatoria** y se elimina con ella (`onDelete: Cascade`). Una asignatura no se elimina al eliminar un grupo de equivalencia (`onDelete: SetNull`), porque es una agregación.
6. **La hora del examen se guarda como texto `HH:mm`**, igual que hoy. `horaEspecial` indica si la fijó el administrador fuera de las franjas (RP-03), para que la generación no la mueva.
7. **`Examen.estado`** (`SIN_ASIGNAR`, `ASIGNADO`, `CONFIRMADO`) y **`motivoSinAsignar`** guardan el resultado de la generación (exámenes sin hueco y su motivo), que hoy solo vive en la respuesta de la API.
8. **`nombreNormalizado`** se calcula al guardar (sin acentos, minúsculas y espacios simples) y tiene índice, para resolver las asignaturas al importar el plan de estudios y las equivalencias (RP-19).
9. **Los festivos se guardan como `date[]`** en la convocatoria: son pocos, solo se leen con ella y no tienen atributos propios.
10. **La modalidad *Online* es un aula virtual** (confirmado por el cliente): un registro de `Aula` que el reparto excluye y que no tiene límite de aforo. Para distinguirla basta un campo `Aula.virtual Boolean @default(false)`. Es la única que puede tener capacidad 0.

## esquema Prisma propuesto

Solo se muestran los modelos y enumerados nuevos o modificados. `Usuario`, `CursoAcademico`, `Profesor`, `ProfesorAsignatura`, `Alumno`, `Matricula`, `Nota`, `Aula` e `IncidenciaHorario` no cambian, salvo las relaciones inversas que añade Prisma.

```prisma
enum TipoTitulacion {
  GRADO
  MASTER
  MOVILIDAD
}

enum TipoAsignatura {
  OBLIGATORIA
  OPTATIVA
}

enum EstadoConvocatoria {
  BORRADOR
  GENERADA
  CONFIRMADA
}

enum EstadoExamen {
  SIN_ASIGNAR
  ASIGNADO
  CONFIRMADO
}

model Grado {
  id                 String         @id @default(uuid()) @db.Uuid
  codigo             String         @unique @db.VarChar(20)
  nombre             String         @db.VarChar(100)
  descripcion        String?        @db.Text
  tipo               TipoTitulacion @default(GRADO)
  facultad           String?        @db.VarChar(100)
  fechaActualizacion DateTime       @default(now()) @updatedAt @db.Timestamptz

  planes  PlanDeEstudios[]
  alumnos Alumno[]
}

model Asignatura {
  id                  String   @id @default(uuid()) @db.Uuid
  codigo              String   @unique @db.VarChar(20)
  nombre              String   @db.VarChar(150)
  nombreNormalizado   String   @db.VarChar(150)
  creditos            Int
  fechaCreacion       DateTime @default(now()) @db.Timestamptz

  grupoEquivalenciaId String?            @db.Uuid
  grupoEquivalencia   GrupoEquivalencia? @relation(fields: [grupoEquivalenciaId], references: [id], onDelete: SetNull)

  planes     PlanDeEstudios[]
  examenes   ExamenAsignatura[]
  profesores ProfesorAsignatura[]
  matriculas Matricula[]

  @@index([nombreNormalizado])
  @@index([grupoEquivalenciaId])
}

model PlanDeEstudios {
  gradoId      String         @db.Uuid
  grado        Grado          @relation(fields: [gradoId], references: [id], onDelete: Cascade)
  asignaturaId String         @db.Uuid
  asignatura   Asignatura     @relation(fields: [asignaturaId], references: [id], onDelete: Cascade)
  curso        Int            @db.SmallInt
  semestre     Int            @db.SmallInt
  tipo         TipoAsignatura @default(OBLIGATORIA)
  nombre       String?        @db.VarChar(150) // Vacío: el de la asignatura

  @@id([gradoId, asignaturaId, curso])
  @@index([asignaturaId])
  @@index([semestre])
}

model GrupoEquivalencia {
  id          String       @id @default(uuid()) @db.Uuid
  nombre      String       @db.VarChar(150)
  asignaturas Asignatura[]
}

model Convocatoria {
  id               String             @id @default(uuid()) @db.Uuid
  cursoAcademicoId String             @db.Uuid
  cursoAcademico   CursoAcademico     @relation(fields: [cursoAcademicoId], references: [id])
  semestre         Int                @db.SmallInt
  fechaInicio      DateTime           @db.Date
  fechaFin         DateTime           @db.Date
  festivos         DateTime[]         @db.Date
  estado           EstadoConvocatoria @default(BORRADOR)

  franjas  FranjaHoraria[]
  ventanas VentanaCurso[]
  examenes Examen[]

  @@unique([cursoAcademicoId, semestre])
}

model FranjaHoraria {
  id             String       @id @default(uuid()) @db.Uuid
  convocatoriaId String       @db.Uuid
  convocatoria   Convocatoria @relation(fields: [convocatoriaId], references: [id], onDelete: Cascade)
  hora           String       @db.VarChar(5)
  orden          Int          @db.SmallInt

  @@unique([convocatoriaId, hora])
}

model VentanaCurso {
  id             String       @id @default(uuid()) @db.Uuid
  convocatoriaId String       @db.Uuid
  convocatoria   Convocatoria @relation(fields: [convocatoriaId], references: [id], onDelete: Cascade)
  curso          Int          @db.SmallInt
  fechaInicio    DateTime     @db.Date
  fechaFin       DateTime     @db.Date
  exigeDiaLibre  Boolean      @default(true)

  @@unique([convocatoriaId, curso])
}

model Examen {
  id               String       @id @default(uuid()) @db.Uuid
  convocatoriaId   String       @db.Uuid
  convocatoria     Convocatoria @relation(fields: [convocatoriaId], references: [id], onDelete: Cascade)
  codigo           String       @db.VarChar(30)
  fecha            DateTime?    @db.Date
  hora             String?      @db.VarChar(5)
  horaEspecial     Boolean      @default(false)
  numAlumnos       Int          @default(0)
  fechaPublicacion DateTime?    @db.Date
  fechaRevision    DateTime?    @db.Date
  estado           EstadoExamen @default(SIN_ASIGNAR)
  motivoSinAsignar String?      @db.Text
  fechaCreacion    DateTime     @default(now()) @db.Timestamptz

  asignaturas ExamenAsignatura[]
  aulas       AsignacionAula[]
  incidencias IncidenciaHorario[]

  @@unique([convocatoriaId, codigo])
  @@index([convocatoriaId, fecha, hora])
}

model ExamenAsignatura {
  examenId     String     @db.Uuid
  examen       Examen     @relation(fields: [examenId], references: [id], onDelete: Cascade)
  asignaturaId String     @db.Uuid
  asignatura   Asignatura @relation(fields: [asignaturaId], references: [id], onDelete: Restrict)

  @@id([examenId, asignaturaId])
  @@index([asignaturaId])
}

model AsignacionAula {
  id         String    @id @default(uuid()) @db.Uuid
  examenId   String    @db.Uuid
  examen     Examen    @relation(fields: [examenId], references: [id], onDelete: Cascade)
  aulaId     String    @db.Uuid
  aula       Aula      @relation(fields: [aulaId], references: [id], onDelete: Restrict)
  numAlumnos Int
  profesorId String?   @db.Uuid
  profesor   Profesor? @relation(fields: [profesorId], references: [id], onDelete: SetNull)

  @@unique([examenId, aulaId])
  @@index([aulaId])
  @@index([profesorId])
}
```

## restricciones que no expresa el esquema

Las comprueba `ValidadorDeReglas` en el backend, no la base de datos, porque dependen de varios registros a la vez:

|Restricción|Regla|Dónde se comprueba|
|-|-|-|
|La suma de `AsignacionAula.numAlumnos` de un examen es igual a `Examen.numAlumnos`|RP-07|Generación y edición de exámenes|
|En un aula, fecha y hora hay como mucho 2 exámenes, y cada uno ocupa como mucho el aforo de examen (si es uno solo) o la mitad del aforo (si son dos intercalados)|RP-05, RP-06|`ValidadorDeReglas`|
|Un profesor no vigila dos aulas de exámenes distintos a la misma hora|RP-14|`ValidadorDeReglas`|
|La fecha del examen cae dentro de la convocatoria y de la ventana de sus cursos, en día hábil y no festivo|RP-01, RP-02, RP-04|`ValidadorDeReglas`|
|Las asignaturas de un examen pertenecen al semestre de la convocatoria|RP-01|Construcción de exámenes|
|Las asignaturas de un mismo examen son la misma asignatura compartida o pertenecen al mismo grupo de equivalencia|RP-16, RP-17|Construcción y edición de exámenes|

## plan de migración

> **Implementación (Entrega 3):** se realiza con `prisma migrate` y en dos fases, para no interrumpir los módulos actuales. Véase la [migración a los datos reales](/RUP/03-desarrollo/migracion-datos-reales/README.md).

No hay carpeta de migraciones (el esquema se aplica con `prisma db push`), así que la migración se hará con un script que conserve los datos de ejemplo:

1. Crear los enumerados y las tablas nuevas, y añadir las columnas nuevas como opcionales.
2. **Plan de estudios**: por cada `Asignatura`, crear un `PlanDeEstudios` con su `gradoId`, `curso = anio`, `semestre = 1` y `tipo = OBLIGATORIA`.
3. **Nombres normalizados**: calcular `nombreNormalizado` de todas las asignaturas.
4. **Convocatoria por defecto**: crear una convocatoria del curso académico activo que abarque las fechas de los exámenes existentes, con las cuatro franjas habituales.
5. **Exámenes**: asignar la convocatoria por defecto; crear `ExamenAsignatura` buscando la asignatura por código o por nombre normalizado a partir del texto `Examen.asignatura`; crear una `AsignacionAula` con el `aulaId` y el `profesorId` actuales; marcar como `ASIGNADO` los que tengan fecha y hora.
6. Informar de los exámenes cuya asignatura no se haya podido resolver, para revisarlos a mano.
7. Eliminar las columnas antiguas (`Asignatura.gradoId`, `Asignatura.anio`, `Examen.asignatura`, `Examen.profesorId`, `Examen.aulaId`) y hacer obligatorias las nuevas.
8. Actualizar el *seed* con datos **ficticios** que ejerciten los casos nuevos: una asignatura en varias titulaciones, un grupo de equivalencia, optativas del mismo curso y un examen que no cabe en un aula.

## impacto en el código (Entrega 3)

|Módulo|Cambio previsto|
|-|-|
|`grados`|Campos `tipo` y `facultad` en DTO, listado y formulario|
|`asignaturas`|Importación del plan de estudios; formulario con varias titulaciones; normalización de nombres|
|`examenes`|Examen con varias asignaturas y aulas; generación reescrita según el [algoritmo de generación](/RUP/02-diseño/algoritmo-de-generacion/README.md)|
|`convocatorias`|**Nuevo módulo** (CRUD de convocatorias, franjas y ventanas)|
|`equivalencias`|**Nuevo módulo** (importación y CRUD de grupos)|
|`calendario` / exportación|Versión interna y versión para alumnos en PDF|
|`incidencias`|Sin cambios de modelo; muestra las aulas del examen afectado|

## trazabilidad

|Elemento del dominio|Tabla|
|-|-|
|Titulación|`Grado`|
|PlanDeEstudios «asociación»|`PlanDeEstudios`|
|Asignatura|`Asignatura`|
|GrupoDeEquivalencia|`GrupoEquivalencia`|
|Convocatoria|`Convocatoria`|
|FranjaHoraria|`FranjaHoraria`|
|VentanaDeCurso|`VentanaCurso`|
|Examen|`Examen` y `ExamenAsignatura`|
|AsignacionDeAula «asociación»|`AsignacionAula`|
|Aula, Profesor, Alumno|Sin cambios|

## referencias

- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md)
- [Estudio de la Sesión 81](/RUP/01-analisis/estudios/analisis-datos-reales-sesion81.md)
- [Diagrama de clases de diseño original](/RUP/02-diseño/README.md#diagrama-de-clases-de-diseño-dominio-y-datos)
- [AGENTES.md](/AGENTES.md) - Protocolos de diseño
