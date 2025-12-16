# Casos de Uso

## Actores y casos de uso identificados

Los actores identificados son:

- **Administrador**: responsable de la gestión de datos base y de la generación, validación y exportación del calendario de exámenes.
- **Profesor**: encargado de consultar el calendario publicado, descargar el calendario y comunicar incidencias relacionadas con sus exámenes.
- **Alumno**: usuario final que consulta y descarga el calendario de exámenes disponible.

<div align=center>

|                                        **Administrador**                                        |                                     **Profesor**                                      |                                    **Alumno**                                     |
| :---------------------------------------------------------------------------------------------: | :-----------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------: |
|       ![](/documentos/01-casos-de-uso/1-CasosDeUso/0-Administrador/CdUAdministrador.svg)        |       ![](/documentos/01-casos-de-uso/1-CasosDeUso/1-Profesor/CdUProfesor.svg)        |       ![](/documentos/01-casos-de-uso/1-CasosDeUso/2-Alumno/CdUAlumno.svg)        |
| [Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/0-Administrador/CdUAdministrador.puml) | [Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/1-Profesor/CdUProfesor.puml) | [Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/2-Alumno/CdUAlumno.puml) |

</div>

---

## Diagramas de contexto

Los diagramas de contexto representan el **entorno del sistema** y la **navegación entre estados** para cada actor, modelados como máquinas de estados. Estos diagramas permiten comprender las precondiciones, estados alcanzables y transiciones válidas según el rol.

<div align=center>

|                                                   **Administrador**                                                    |                                                 **Profesor**                                                 |                                                **Alumno**                                                |
| :--------------------------------------------------------------------------------------------------------------------: | :----------------------------------------------------------------------------------------------------------: | :------------------------------------------------------------------------------------------------------: |
|       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)        |       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/1-Profesor/DiagramaDeContextoProfesor.svg)        |       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/2-Alumno/DiagramaDeContextoAlumno.svg)        |
| [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.puml) | [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/1-Profesor/DiagramaDeContextoProfesor.puml) | [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/2-Alumno/DiagramaDeContextoAlumno.puml) |

</div>

---

## Detalle de los casos de uso

En este apartado se presentan los **diagramas detallados de cada caso de uso**, modelados como **máquinas de estados**, donde se describe paso a paso la interacción entre el actor y el sistema.

### Diagramas detallados — Administrador

| Gestión de datos base                                                                                                       | Gestión del calendario                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [importarProfesores()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/importarProfesores/importarProfesores.md)    | [generarCalendarioExamenes()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/generarCalendarioExamenes/generarCalendarioExamenes.md) |
| [importarAulas()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/importarAulas/importarAulas.md)                   | [listarConflictosExamenes()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/listarConflictosExamenes/listarConflictosExamenes.md)    |
| [importarAsignaturas()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/importarAsignaturas/importarAsignaturas.md) | [consultarCalendario()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/consultarCalendario/consultarCalendario.md)                   |
|                                                                                                                             | [exportarCalendario()](/documentos/01-casos-de-uso/5-Prototipo/0-Administrador/exportarCalendario/exportarCalendario.md)                      |

---

### Diagramas detallados — Profesor

| Gestión de calendario                                                                                                                          | Gestión de incidencias                                                                                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [verCalendarioExamenes()](/documentos/01-casos-de-uso/5-Prototipo/1-Profesor/verCalendarioExamenes/verCalendarioExamenes.md)                   | [comunicarIncidenciasHorario()](/documentos/01-casos-de-uso/5-Prototipo/1-Profesor/comunicarIncidenciasHorario/comunicarIncidenciaHorario.md) |
| [descargarCalendarioExamenes()](/documentos/01-casos-de-uso/5-Prototipo/1-Profesor/descargarCalendarioExamenes/descargarCalendarioExamenes.md) |                                                                                                                                               |

---

### Diagramas detallados — Alumno

| Consulta de calendario                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------- |
| [verCalendarioExamenes()](/documentos/01-casos-de-uso/5-Prototipo/2-Alumno/verCalendarioExamenes/verCalendarioExamenes.md)                   |
| [descargarCalendarioExamenes()](/documentos/01-casos-de-uso/5-Prototipo/2-Alumno/descargarCalendarioExamenes/descargarCalendarioExamenes.md) |
