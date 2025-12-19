# Detalle de Casos de Uso

## Información del Artefacto

- **Proyecto**: Generador de Fechas de Exámenes
- **Fase RUP**: Elaboración
- **Artefacto**: Detalle de casos de uso
- **Autor**: Alejandro Juárez
- **Fecha**: 2025-12-17

---

## Introducción

Este documento describe el **detalle de los casos de uso del sistema Generador de Fechas de Exámenes**, modelados mediante **diagramas de estados UML**.

Cada caso de uso se representa como una **máquina de estados independiente**, permitiendo visualizar:

- El flujo interno de ejecución del caso de uso.
- La interacción entre el actor y el sistema.
- Los estados intermedios y finales.
- Las posibles cancelaciones y retornos.

Este nivel de detalle complementa:

- El diagrama de contexto.
- La priorización de casos de uso.

---

## Organización de los Casos de Uso

Los casos de uso detallados se organizan según el **actor principal** que los ejecuta.

### Administrador

Los casos de uso del Administrador están orientados a la **administración completa del sistema**:

- Administración CRUD de todas las entidades (grados, asignaturas, exámenes, profesores, aulas, alumnos).
- Importación masiva de datos desde archivos.
- Generación automática del calendario de exámenes.
- Administración de conflictos y asignaciones.
- Consulta y exportación del calendario final.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/0-Administrador/README.md) con el detallado de los 34 casos de uso del actor **Administrador**

**Casos de uso detallados (34):**

- `abrirAlumnos()`, `abrirAsignaturas()`, `abrirAulas()`, `abrirExamenes()`, `abrirGrados()`, `abrirProfesores()`
- `crearAlumno()`, `crearAsignatura()`, `crearAula()`, `crearExamen()`, `crearGrado()`, `crearProfesor()`
- `editarAlumno()`, `editarAsignatura()`, `editarAula()`, `editarExamen()`, `editarGrado()`, `editarProfesor()`
- `eliminarAlumno()`, `eliminarAsignatura()`, `eliminarAula()`, `eliminarExamen()`, `eliminarGrado()`, `eliminarProfesor()`
- `importarAlumnos()`, `importarAsignaturas()`, `importarAulas()`, `importarGrados()`, `importarProfesores()`
- `asignarProfesorAExamen()`, `consultarCalendario()`, `descargarCalendarioExamenes()`, `generarCalendario()`, `listarConflictosExamenes()`

---

### Profesor

Los casos de uso del Profesor permiten la **consulta del calendario publicado** y la **comunicación de incidencias** sobre su asignación.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/1-Profesor/README.md) con el detallado de los 3 casos de uso del actor **Profesor**

**Casos de uso detallados (3):**

- `consultarCalendario()`
- `comunicarIncidenciasHorario()`
- `descargarCalendarioExamenes()`

---

### Alumno

Los casos de uso del Alumno se centran exclusivamente en la **consulta y descarga del calendario de exámenes**, sin capacidad de modificación.

**Ubicación de los diagramas**:

[README](/documentos/01-casos-de-uso/4-DetallarCasosDeUso/2-Alumno/README.md) con el detallado de los 2 casos de uso del actor **Alumno**

**Casos de uso detallados (2):**

- `consultarCalendario()`
- `descargarCalendarioExamenes()`

---

## Total de Casos de Uso Detallados

| Actor             | Cantidad de Casos de Uso | Total  |
| ----------------- | ------------------------ | ------ |
| **Administrador** | 34 casos                 | 34     |
| **Profesor**      | 3 casos                  | 3      |
| **Alumno**        | 2 casos                  | 2      |
| **TOTAL**         | **39 casos de uso**      | **39** |

---

## Archivos y Estructura

```
4-DetallarCasosDeUso/
├── README.md (este documento)
├── 0-Administrador/
│   ├── README.md
│   ├── abrirAlumnos/
│   │   ├── abrirAlumnos.puml
│   │   └── abrirAlumnos.svg
│   └── ... (34 carpetas más)
├── 1-Profesor/
│   ├── README.md
│   ├── consultarCalendario/
│   │   ├── consultarCalendario.puml
│   │   └── consultarCalendario.svg
│   └── ... (2 carpetas más)
└── 2-Alumno/
    ├── README.md
    ├── consultarCalendario/
    │   ├── consultarCalendario.puml
    │   └── consultarCalendario.svg
    └── ... (1 carpeta más)
```
