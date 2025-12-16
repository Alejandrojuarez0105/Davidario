# Casos de Uso - Sistema Generador de Calendarios de Exámenes

<div align=center>

**Administrador**

|![](/documentos/01-casos-de-uso/1-CasosDeUso/0-Administrador/CdUAdministrador.svg)
|:-:
|[Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/0-Administrador/CdUAdministrador.puml)

</div>

---

<div align=center>

**Profesor**

|![](/documentos/01-casos-de-uso/1-CasosDeUso/1-Profesor/CdUProfesor.svg)
|:-:
|[Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/1-Profesor/CdUProfesor.puml)

</div>

---

<div align=center>

**Alumno**

|![](/documentos/01-casos-de-uso/1-CasosDeUso/2-Alumno/CdUAlumno.svg)
|:-:
|[Código fuente](/documentos/01-casos-de-uso/1-CasosDeUso/2-Alumno/CdUAlumno.puml)

</div>

---

## Tabla de Actores y Casos de Uso

|       Actor       | Casos de Uso                                                                                                                                                                                 | Relaciones                                                             | Explicación                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :---------------: | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Administrador** | - importarProfesores()<br>- importarAulas()<br>- importarAsignaturas()<br>- generarCalendarioExamenes()<br>- listarConflictosExamenes()<br>- consultarCalendario()<br>- exportarCalendario() | No aplica                                                              | El **Administrador** es el responsable de la gestión completa del sistema. Puede **importar los datos necesarios** (profesores, aulas y asignaturas) para el correcto funcionamiento del sistema. Una vez cargada la información, puede **generar el calendario de exámenes**, **listar los conflictos detectados**, **consultar el calendario generado** y finalmente **exportar el calendario** para su publicación o distribución. |
|   **Profesor**    | - comunicarIncidenciasHorario()<br>- consultarCalendarioExamenes()<br>- descargarCalendarioExamenes()                                                                                        | descargarCalendarioExamenes() **extend** consultarCalendarioExamenes() | El **Profesor** puede **consultar el calendario de exámenes** y **comunicar incidencias de horario** que puedan afectar a la planificación. Además, tiene la opción de **descargar el calendario**, acción que se considera opcional y solo tiene sentido tras haber visualizado previamente el calendario, por lo que se modela mediante una relación `<<extend>>`.                                                                  |
|    **Alumno**     | - consultarCalendarioExamenes()<br>- descargarCalendarioExamenes()                                                                                                                           | descargarCalendarioExamenes() **extend** consultarCalendarioExamenes() | El **Alumno** puede **consultar el calendario de exámenes** para conocer sus fechas. De manera opcional, puede **descargar el calendario**, lo cual depende de haber realizado previamente la consulta, representándose correctamente mediante una relación `<<extend>>`.                                                                                                                                                             |

---
