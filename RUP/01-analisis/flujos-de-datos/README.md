<div align="right">

|[🏠️](/RUP/README.md)|[🔍 Análisis](/RUP/01-analisis/README.md)|**Flujos de datos**|
|-|-|-|

</div>

# Flujos de datos

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Describir cómo circulan los datos reales por Davidario en sus cuatro procesos principales, antes del análisis MVC de los casos de uso afectados. Cada flujo aplica las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-xx) y parte del [estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md).

| Flujo | Entrada | Salida | Casos de uso |
|---|---|---|---|
| [1. Importación](#1-importación) | Ficheros Excel o de texto de Ordenación Académica | Datos maestros normalizados | `importarGrados()`, `importarAsignaturas()`, `importarAulas()`, `importarProfesores()`, `importarAlumnos()`, `importarEquivalencias()` |
| [2. Generación](#2-generación-del-calendario) | Datos maestros y convocatoria | Calendario con exámenes asignados, avisos y exámenes sin asignar | `crearConvocatoria()`, `generarCalendario()`, `listarConflictosExamenes()`, `editarExamen()` |
| [3. Consulta y publicación](#3-consulta-y-publicación) | Calendario confirmado | Versión interna y versión para alumnos | `consultarCalendario()`, `descargarCalendarioExamenes()`, `descargarCalendarioAlumnos()` |
| [4. Incidencias](#4-incidencias-del-profesorado) | Incidencia comunicada por un profesor | Incidencia resuelta u omitida, con respuesta | `comunicarIncidenciasHorario()`, gestión de incidencias, `editarExamen()` |

---

## 1. Importación

<div align=center>

|![Flujo de importación](/images/01-analisis/flujos-de-datos/flujoImportacion.svg)|
|:-:|
|[Código fuente](/modelosUML/01-analisis/flujos-de-datos/flujoImportacion.puml)|

</div>

- **Vista previa obligatoria:** ningún dato se guarda sin que el administrador revise las altas, las actualizaciones, los duplicados y los errores detectados.
- **Normalización (RP-19):** los nombres se comparan sin acentos, sin mayúsculas y sin espacios sobrantes, para que «Matemáticas II» y «Matematicas II» no generen dos asignaturas.
- **Identificador:** se usa el código de la asignatura cuando existe; si no, el nombre normalizado. A partir de ahí, el resto del sistema trabaja con identificadores, nunca con nombres.
- **Transacción única:** una importación se guarda completa o no se guarda, para no dejar datos a medias.
- **Orden:** cada tipo de dato depende de los anteriores (por ejemplo, el plan de estudios necesita las titulaciones, y las matrículas necesitan las asignaturas).

## 2. Generación del calendario

<div align=center>

|![Flujo de generación](/images/01-analisis/flujos-de-datos/flujoGeneracion.svg)|
|:-:|
|[Código fuente](/modelosUML/01-analisis/flujos-de-datos/flujoGeneracion.puml)|

</div>

- **Por convocatoria:** solo entran las asignaturas del semestre de la convocatoria con alumnos matriculados (RP-01).
- **Construcción de exámenes:** las asignaturas compartidas y las equivalentes se agrupan en **un único examen** antes de planificar (RP-16, RP-17).
- **Reglas duras y blandas:** un examen solo se coloca en un hueco que cumpla todas las reglas duras (alumnos, aulas y profesores); si incumple una regla blanda, como el día libre (RP-12), se coloca igualmente y se registra un aviso.
- **Sin asignar:** si no hay ningún hueco válido, el examen queda sin asignar con su motivo, para que Ordenación Académica lo resuelva; el generador nunca produce un calendario que incumpla una regla dura.
- **Ajustes manuales:** tras la generación, el administrador puede editar exámenes concretos; cada cambio vuelve a validar las reglas.

> El detalle del algoritmo (criterio de orden, elección de franja y reparto en aulas) se define en el diseño del algoritmo heurístico de esta misma entrega.

## 3. Consulta y publicación

<div align=center>

|![Flujo de publicación](/images/01-analisis/flujos-de-datos/flujoPublicacion.svg)|
|:-:|
|[Código fuente](/modelosUML/01-analisis/flujos-de-datos/flujoPublicacion.puml)|

</div>

- **Una sola fuente, dos versiones (RP-20):** la versión interna y la versión para alumnos se generan siempre a partir del mismo calendario, lo que elimina las discrepancias detectadas en el proceso manual.
- **Versión interna (RP-21):** para Ordenación Académica y profesorado; el profesor solo ve sus exámenes y vigilancias.
- **Versión para alumnos (RP-22):** PDF que Ordenación Académica publica en el campus virtual; la publicación queda fuera de Davidario.

## 4. Incidencias del profesorado

<div align=center>

|![Flujo de incidencias](/images/01-analisis/flujos-de-datos/flujoIncidencias.svg)|
|:-:|
|[Código fuente](/modelosUML/01-analisis/flujos-de-datos/flujoIncidencias.puml)|

</div>

- **Estados:** `PENDIENTE` → `REVISADA` → `RESUELTA` u `OMITIDA`, como en la implementación actual.
- **Cambio con validación:** si la solución exige modificar el examen (fecha, franja, aulas o vigilantes), el cambio pasa por la misma validación de reglas que la generación.
- **Respuesta:** toda incidencia cerrada lleva un mensaje del administrador que el profesor puede consultar.

## referencias

- [Estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Estudio de la Sesión 81](/RUP/01-analisis/estudios/analisis-datos-reales-sesion81.md)
