# Detalle de Casos de Uso

## Información del artefacto

- **Proyecto**: Generador de fechas de Exámenes
- **Fase RUP**: Elaboración
- **Artefacto**: Detalle de casos de uso
- **Autor**: Alejandro Juárez
- **Fecha**: 15/12/2025

---

## Introducción

Este documento describe el **detalle de los casos de uso del sistema Generador de fechas de Exámenes**, modelados mediante **diagramas de estados UML**.

Cada caso de uso se representa como una **máquina de estados independiente**, permitiendo visualizar:

- El flujo interno de ejecución del caso de uso.
- La interacción entre el actor y el sistema.
- Los estados intermedios y finales.
- Las posibles cancelaciones y retornos.

Este nivel de detalle complementa:

- El diagrama de contexto.
- La priorización de casos de uso.

---

## Organización de los casos de uso

Los casos de uso detallados se organizan según el **actor principal** que los ejecuta.

### Administrador

Los casos de uso del Administrador están orientados a la **gestión y preparación del sistema**:

- Importación de datos base.
- Generación y validación del calendario.
- Publicación y exportación del calendario.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/0-Administrador/README.md) con el detallado de los casos de uso del actor **Administrador**

Casos de uso detallados:

- `consultarCalendario()`
- `exportarCalendario()`
- `generarCalendarioExamenes()`
- `importarAsignaturas()`
- `importarAulas()`
- `importarProfesores()`
- `listarConflictosExamenes()`

---

### Profesor

Los casos de uso del Profesor permiten la **consulta del calendario publicado** y la **comunicación de incidencias**.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/1-Profesor/README.md) con el detallado de los casos de uso del actor **Profesor**

Casos de uso detallados:

- `comunicarIncidenciasHorario()`
- `descargarCalendarioExamenes()`
- `verCalendarioExamenes()`

---

### Alumno

Los casos de uso del Alumno se centran exclusivamente en la **consulta y descarga del calendario de exámenes**, sin capacidad de modificación.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/2-Alumno/README.md) con el detallado de los casos de uso del actor **Alumno**

Casos de uso detallados:

- `verCalendarioExamenes()`
- `descargarCalendarioExamenes()`

---
