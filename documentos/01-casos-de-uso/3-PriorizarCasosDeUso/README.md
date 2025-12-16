# Priorización de Casos de Uso

Este documento presenta la **priorización de los casos de uso** del sistema de Generación de Calendarios de Exámenes, tomando en cuenta la **importancia y complejidad** de cada funcionalidad.

---

## Administrador

| ID  | Caso de uso                 | Prioridad |
| --- | --------------------------- | --------- |
| A1  | importarProfesores()        | Alta      |
| A2  | importarAulas()             | Alta      |
| A3  | importarAsignaturas()       | Alta      |
| A4  | generarCalendarioExamenes() | Alta      |
| A5  | listarConflictosExamenes()  | Media     |
| A6  | consultarCalendario()       | Media     |
| A7  | exportarCalendario()        | Alta      |

---

## Profesor

| ID  | Caso de uso                   | Prioridad |
| --- | ----------------------------- | --------- |
| P1  | consultarCalendario()         | Alta      |
| P2  | descargarCalendarioExamenes() | Media     |
| P3  | comunicarIncidenciasHorario() | Alta      |

---

## Alumno

| ID  | Caso de uso                   | Prioridad |
| --- | ----------------------------- | --------- |
| U1  | consultarCalendario()         | Alta      |
| U2  | descargarCalendarioExamenes() | Media     |
