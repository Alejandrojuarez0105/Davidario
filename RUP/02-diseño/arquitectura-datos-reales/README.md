# Davidario > Diseño > Arquitectura y secuencias adaptadas a los datos reales

> |[🏠️](/RUP/README.md)|[🔍 Análisis](/RUP/01-analisis/README.md)|[📂 Diseño](/RUP/02-diseño/README.md)|[Modelo de datos](/RUP/02-diseño/modelo-de-datos-reales/README.md)|[Algoritmo de generación](/RUP/02-diseño/algoritmo-de-generacion/README.md)|**Arquitectura y secuencias**|
> |-|-|-|-|-|-|

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Mostrar cómo se reparten las responsabilidades de los [análisis adaptados](/RUP/01-analisis/README.md) entre los módulos de NestJS y las vistas de React, y detallar con diagramas de secuencia los cuatro flujos que más cambian. La arquitectura general (SPA de React, API de NestJS y PostgreSQL, descrita en el [diseño general](/RUP/02-diseño/README.md#arquitectura-del-sistema)) **no cambia**: se añaden módulos y se modifican algunos existentes.

## arquitectura de módulos

<div align=center>

|![Arquitectura de módulos adaptada](/images/02-diseño/arquitectura-datos-reales/arquitectura-datos-reales.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/arquitectura-datos-reales/arquitectura-datos-reales.puml)|

</div>

### decisiones de arquitectura

1. **Módulo `planificacion` sin acceso a la base de datos.** `MotorDeGeneracion`, `ValidadorDeReglas` y `RepartidorDeAulas` reciben los datos ya cargados y devuelven resultados. Así se pueden probar con datos ficticios, sin base de datos, y el algoritmo no depende de Prisma.
2. **Un único validador.** La generación, la creación y edición de exámenes, la asignación de profesores y la lista de conflictos usan `ValidadorDeReglas`. Un conflicto significa lo mismo en todas las pantallas, y una regla nueva se añade en un solo sitio.
3. **Módulo `calendario` separado de `examenes`.** `examenes` mantiene el CRUD de exámenes; `calendario` agrupa lo que trabaja con la convocatoria completa: generar, confirmar, listar conflictos y descargar las dos versiones. Hoy la generación vive dentro de `examenes.service.ts`.
4. **Módulo `importacion` compartido.** Lee Excel, CSV y texto, y normaliza los nombres (RP-19) para las seis importaciones: grados, asignaturas, aulas, profesores, alumnos y equivalencias. Cada una solo define sus columnas, su análisis y su guardado (`Importador`).
5. **Vista previa antes de importar.** Las importaciones se hacen en dos pasos (`previsualizar` y `confirmar`), y el segundo guarda en una única transacción. El servidor no conserva la vista previa: al confirmar se envía otra vez el fichero con la `huella` de lo revisado y, si el resultado ya no es el mismo, se responde 409.
6. **Seguridad sin cambios.** Las rutas nuevas usan `@Roles('Admin')` y `JwtRolesGuard`. Profesores y alumnos solo acceden a la consulta, filtrada por su rol.

### endpoints nuevos o modificados

|Método y ruta|Módulo|Caso de uso|
|-|-|-|
|`GET/POST /convocatorias`, `GET/PATCH/DELETE /convocatorias/:id`|`convocatorias`|abrir, crear, editar y eliminar convocatoria|
|`GET/POST /equivalencias`, `GET/PATCH/DELETE /equivalencias/:id`, `GET /equivalencias/asignaturas`|`equivalencias`|abrir, crear, editar y eliminar equivalencia|
|`GET /:tipo/importar/formato`, `POST /:tipo/importar/previsualizar`, `POST /:tipo/importar/confirmar`|`importacion`|importarGrados, importarAsignaturas, importarAulas, importarProfesores, importarAlumnos e importarEquivalencias|
|`POST /calendario/convocatorias/:id/generar`|`calendario`|generarCalendario|
|`POST /calendario/convocatorias/:id/confirmar`|`calendario`|confirmar el calendario|
|`GET /calendario/convocatorias/:id/conflictos?profesorId`|`calendario`|listarConflictosExamenes (de toda la convocatoria o de un profesor)|
|`GET /calendario/convocatorias/:id/interno.(csv\|pdf)`|`calendario`|descargarCalendarioExamenes (versión interna)|
|`GET /calendario/convocatorias/:id/alumnos.pdf`|`calendario`|descargarCalendarioAlumnos|
|`POST /examenes/:id/validar`, `PATCH /examenes/:id`|`examenes`|editarExamen (validación previa y guardado), resolver un conflicto y asignar vigilantes (asignarProfesorAExamen)|

## diagramas de secuencia

### generarCalendario()

Carga los datos de la convocatoria, delega en el motor (sin base de datos) y guarda el resultado en una transacción. El algoritmo se detalla en el [diseño del algoritmo de generación](/RUP/02-diseño/algoritmo-de-generacion/README.md).

<div align=center>

|![Secuencia de generarCalendario](/images/02-diseño/arquitectura-datos-reales/secuencia-generarCalendario.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/arquitectura-datos-reales/secuencia-generarCalendario.puml)|

</div>

### importarAsignaturas() — plan de estudios

Lee el fichero, normaliza los nombres, distingue asignaturas nuevas de vínculos nuevos y guarda todo en una transacción tras la confirmación. Las demás importaciones siguen el mismo esquema.

<div align=center>

|![Secuencia de importación del plan de estudios](/images/02-diseño/arquitectura-datos-reales/secuencia-importarPlanDeEstudios.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/arquitectura-datos-reales/secuencia-importarPlanDeEstudios.puml)|

</div>

### editarExamen()

La vista valida el cambio antes de guardarlo y muestra los conflictos y avisos. Al guardar, el servidor vuelve a validar y rechaza con `409 Conflict` un cambio que incumpla una regla dura.

<div align=center>

|![Secuencia de editarExamen](/images/02-diseño/arquitectura-datos-reales/secuencia-editarExamen.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/arquitectura-datos-reales/secuencia-editarExamen.puml)|

</div>

### descargarCalendarioAlumnos()

Proyecta los exámenes asignados a una fila por grado y curso, solo con los campos públicos, y genera el PDF.

<div align=center>

|![Secuencia de descargarCalendarioAlumnos](/images/02-diseño/arquitectura-datos-reales/secuencia-descargarCalendarioAlumnos.svg)|
|:-:|
|[Código PlantUML](/modelosUML/02-diseño/arquitectura-datos-reales/secuencia-descargarCalendarioAlumnos.puml)|

</div>

## trazabilidad con el análisis

|Clase de análisis|Clase de diseño|
|-|-|
|`*View` (vistas)|Componentes de `features/admin/...` (React)|
|`ConvocatoriasController`, `ConvocatoriaController`|`ConvocatoriasController` + `ConvocatoriasService`|
|`EquivalenciasController`, `EquivalenciaController`|`EquivalenciasController` + `EquivalenciasService`|
|`AsignaturaController`|`AsignaturasController` + `AsignaturasService` + `importacion`|
|`CalendarioController`, `ConflictosController`|`CalendarioController` + `CalendarioService`|
|`MotorDeGeneracion`|`planificacion/MotorDeGeneracion` (+ `RepartidorDeAulas`)|
|`ValidadorDeReglas`|`planificacion/ValidadorDeReglas`|
|`ExamenController`, `AsignacionesController`|`ExamenesController` + `ExamenesService`|
|`*Repository`|Acceso con `PrismaService` dentro de cada servicio|
|`GeneradorPDF`, `ExportService`|`ExportacionService`|
|`ImportResult`, `GeneracionResult`, `CalendarioAlumnos`, `CalendarioInterno`|DTO de respuesta|

## referencias

- [Diseño general](/RUP/02-diseño/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Algoritmo de generación](/RUP/02-diseño/algoritmo-de-generacion/README.md)
- [Análisis adaptados y casos nuevos](/RUP/01-analisis/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
