# Generador de fechas de Exámenes — Diagramas de Contexto

## Información del artefacto

- **Proyecto**: Generador de fechas de Exámenes
- **Fase RUP**: Inception (Inicio)
- **Fecha**: 2025-12-15
- **Autor**: Alejandro Juárez

---

## Introducción

Este documento presenta los **diagramas de contexto del Generador de fechas de Exámenes**, modelados como **máquinas de estados**.
Los diagramas describen las **situaciones estables del sistema** desde la perspectiva de cada actor y las transiciones provocadas por sus acciones.

Se presentan diagramas individuales para:

1. **Administrador**
2. **Profesor**
3. **Alumno**

---

## Propósito

- Representar los estados estables del sistema desde cada actor.
- Mostrar las transiciones provocadas por la ejecución de casos de uso.
- Garantizar que todos los casos de uso estén reflejados en el flujo global.
- Facilitar la comprensión de la navegación, permisos y secuencias del sistema.

---

## Diagramas

### Administrador

<div align=center>

**Diagrama de contexto – Administrador**

|       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.svg)        |
| :--------------------------------------------------------------------------------------------------------------------: |
| [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministrador.puml) |

</div>

---

### Profesor

<div align=center>

**Diagrama de contexto – Profesor**

|       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/1-Profesor/DiagramaDeContextoProfesor.svg)        |
| :----------------------------------------------------------------------------------------------------------: |
| [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/1-Profesor/DiagramaDeContextoProfesor.puml) |

</div>

---

### Alumno

<div align=center>

**Diagrama de contexto – Alumno**

|       ![](/documentos/01-casos-de-uso/2-DiagramaDeContexto/2-Alumno/DiagramaDeContextoAlumno.svg)        |
| :------------------------------------------------------------------------------------------------------: |
| [Código fuente](/documentos/01-casos-de-uso/2-DiagramaDeContexto/2-Alumno/DiagramaDeContextoAlumno.puml) |

</div>

---

## Estados del sistema

### Administrador

| Estado principal           | Descripción                                           |
| -------------------------- | ----------------------------------------------------- |
| **SESION_CERRADA**         | Estado inicial del sistema, requiere autenticación    |
| **SISTEMA_DISPONIBLE**     | Menú principal con acceso a todas las funcionalidades |
| **PROFESORES_IMPORTADOS**  | Profesores cargados en el sistema                     |
| **AULAS_IMPORTADAS**       | Aulas cargadas                                        |
| **ASIGNATURAS_IMPORTADAS** | Asignaturas cargadas                                  |
| **DATOS_IMPORTADOS**       | Todos los datos base cargados                         |
| **CALENDARIO_GENERADO**    | Calendario creado                                     |
| **CONFLICTOS_DETECTADOS**  | Conflictos revisados                                  |
| **CALENDARIO_VALIDADO**    | Calendario listo para consulta/exportación            |
| **CALENDARIO_CONSULTADO**  | Calendario consultado                                 |
| **CALENDARIO_EXPORTADO**   | Calendario exportado                                  |

---

### Profesor

| Estado principal           | Descripción                                                |
| -------------------------- | ---------------------------------------------------------- |
| **SESION_CERRADA**         | Estado inicial del sistema, requiere autenticación         |
| **SISTEMA_DISPONIBLE**     | Menú principal con acceso a las funcionalidades permitidas |
| **CALENDARIO_DISPONIBLE**  | Calendario publicado / visible                             |
| **CALENDARIO_VISUALIZADO** | Calendario visto                                           |
| **CALENDARIO_DESCARGADO**  | Calendario descargado                                      |
| **INCIDENCIA_COMUNICADA**  | Incidencias reportadas                                     |

---

### Alumno

| Estado principal           | Descripción                                                |
| -------------------------- | ---------------------------------------------------------- |
| **SESION_CERRADA**         | Estado inicial del sistema, requiere autenticación         |
| **SISTEMA_DISPONIBLE**     | Menú principal con acceso a las funcionalidades permitidas |
| **CALENDARIO_DISPONIBLE**  | Calendario publicado / visible                             |
| **CALENDARIO_VISUALIZADO** | Calendario visto                                           |
| **CALENDARIO_DESCARGADO**  | Calendario descargado                                      |

---

## Transiciones principales

### Autenticación

- `iniciarSesion()`: SESION_CERRADA → SISTEMA_DISPONIBLE
- `cerrarSesion()`: SISTEMA_DISPONIBLE → SESION_CERRADA

### Flujo de datos (Administrador)

- `importarProfesores()`: SISTEMA_DISPONIBLE → PROFESORES_IMPORTADOS
- `importarAulas()`: SISTEMA_DISPONIBLE → AULAS_IMPORTADAS
- `importarAsignaturas()`: SISTEMA_DISPONIBLE → ASIGNATURAS_IMPORTADAS
- Unión de los 3 import → DATOS_IMPORTADOS

### Flujo de calendario (Administrador)

- `generarCalendarioExamenes()`: DATOS_IMPORTADOS → CALENDARIO_GENERADO
- `listarConflictosExamenes()`: CALENDARIO_GENERADO → CONFLICTOS_DETECTADOS
- `correccionesAplicadas()`: CONFLICTOS_DETECTADOS → CALENDARIO_GENERADO
- `validacionCompleta()`: CALENDARIO_GENERADO → CALENDARIO_VALIDADO
- `consultarCalendario()`: CALENDARIO_VALIDADO → CALENDARIO_CONSULTADO
- `exportarCalendario()`: CALENDARIO_VALIDADO → CALENDARIO_EXPORTADO

### Flujo Profesor

- `verCalendarioExamenes()`: CALENDARIO_DISPONIBLE → CALENDARIO_VISUALIZADO
- `descargarCalendarioExamenes()`: CALENDARIO_VISUALIZADO → CALENDARIO_DESCARGADO
- `comunicarIncidenciasHorario()`: CALENDARIO_VISUALIZADO → INCIDENCIA_COMUNICADA

### Flujo Alumno

- `verCalendarioExamenes()`: CALENDARIO_DISPONIBLE → CALENDARIO_VISUALIZADO
- `descargarCalendarioExamenes()`: CALENDARIO_VISUALIZADO → CALENDARIO_DESCARGADO
