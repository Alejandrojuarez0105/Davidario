<div align="right">

[![](https://img.shields.io/badge/-Inicio-0A3B64?style=for-the-badge&logo=github&logoColor=white)](/README.md)
[![](https://img.shields.io/badge/-Modelo_del_Dominio-0A3B64?style=for-the-badge&logo=drawio&logoColor=white)](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
[![](https://img.shields.io/badge/-Actores_Y_Casos_de_Uso-0A3B64?style=for-the-badge&logo=use-case&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/0-Actores/README.md)
[![](https://img.shields.io/badge/-Priorización-0A3B64?style=for-the-badge&logo=priority&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/3-PriorizarCasosDeUso/README.md)
[![](https://img.shields.io/badge/-Sesiones-0A3B64?style=for-the-badge&logo=google-meet&logoColor=white)](/RUP/00-requisitos/03-sesiones/README.md)
[![](https://img.shields.io/badge/-Datos_reales-0A3B64?style=for-the-badge&logo=microsoftexcel&logoColor=white)](/RUP/00-requisitos/04-datos-reales/README.md)
[![](https://img.shields.io/badge/-Reglas_de_planificación-0A3B64?style=for-the-badge&logo=checklist&logoColor=white)](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
[![](https://img.shields.io/badge/-IA-0A3B64?style=for-the-badge&logo=openai&logoColor=white)](/conversation-log.md)

</div>

# Reglas de planificación de exámenes

Este documento recoge las **reglas de negocio** que debe respetar el calendario de exámenes, confirmadas con Ordenación Académica a partir del [estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md). Son requisitos suplementarios: no describen un caso de uso concreto, sino restricciones que afectan a la generación, la detección de conflictos y la consulta del calendario.

Cada regla se clasifica como:
- **Dura:** nunca puede incumplirse. Si el generador no encuentra una solución que la cumpla, el examen queda **sin asignar** y se notifica como conflicto.
- **Blanda:** se cumple siempre que sea posible. Si no lo es, el generador puede incumplirla, pero lo **señala como aviso** para que Ordenación Académica lo revise.
- **Configurable:** su valor depende de la convocatoria y lo fija Ordenación Académica.

---

## 1. Convocatoria y franjas

| ID | Regla | Tipo |
|---|---|---|
| RP-01 | Cada convocatoria tiene una **fecha de inicio y una fecha de fin** y solo incluye las asignaturas del **semestre** al que corresponde. | Configurable |
| RP-02 | Los exámenes se programan **de lunes a viernes**, excluyendo los festivos de la convocatoria. | Dura |
| RP-03 | Las franjas horarias habituales son **08:30, 11:30, 14:30 y 17:30**. Ordenación Académica puede fijar manualmente otra hora a un examen concreto (por ejemplo, 13:00). | Configurable |
| RP-04 | Un **curso** puede tener una **ventana de fechas propia** dentro de la convocatoria. Ejemplo: en el 2.º semestre, **4.º curso hace todos sus exámenes en la primera semana**, para dedicar la segunda al Trabajo de Fin de Grado. | Configurable |

## 2. Aulas y aforo

| ID | Regla | Tipo |
|---|---|---|
| RP-05 | El **aforo de examen** de un aula es la **mitad de su capacidad**, porque se deja un puesto libre entre cada alumno. | Dura |
| RP-06 | En un aula puede haber **como máximo 2 exámenes distintos a la vez**, con sus alumnos **intercalados**. En ese caso, cada examen ocupa como máximo el aforo de examen del aula, y entre los dos pueden llenar su capacidad completa. Se aplica a todas las aulas. | Dura |
| RP-07 | Si los alumnos de un examen superan el aforo de examen de un aula, el examen se **reparte en varias aulas**. | Dura |
| RP-08 | Para un mismo examen, se prefieren las combinaciones con **menos aulas**, y se aprovechan las aulas compartidas con otro examen (RP-06) antes de ocupar aulas nuevas. | Blanda |

### Capacidades de las aulas

| Aulas | Capacidad | Aforo de examen (RP-05) | Con 2 exámenes intercalados (RP-06) |
|---|---|---|---|
| 1.1, 1.2, 1.3, 1.4, -1.15, -2.15, Residencia | 80 | 40 | 40 + 40 |
| 1.5, 1.10, 0.2, 0.4, -2.6 | 56 | 28 | 28 + 28 |
| -1.13, -1.14 | 36 | 18 | 18 + 18 |
| Resto de aulas | 48 | 24 | 24 + 24 |

**Ejemplo (RP-06 y RP-07):** Matemáticas y Física tienen 80 alumnos cada una. Se usan dos aulas grandes: en la 1.1 se sientan 40 alumnos de Matemáticas y 40 de Física intercalados, y en la 1.2, los otros 40 de cada asignatura.

## 3. Grado y curso

| ID | Regla | Tipo |
|---|---|---|
| RP-09 | Un alumno **no puede tener dos exámenes a la vez**. Dos exámenes del mismo grado y curso no pueden coincidir en la misma franja, salvo que **ambos sean optativos** (RP-11). | Dura |
| RP-10 | Dos exámenes de un mismo grado y curso **no pueden caer el mismo día** si al menos uno de ellos es **obligatorio** (obligatoria con obligatoria, u obligatoria con optativa). | Dura |
| RP-11 | Dos **optativas** del mismo grado y curso **pueden ir el mismo día, a la misma hora o a horas distintas**, porque el alumno solo cursa una de ellas. | Dura (permiso) |
| RP-12 | Debe quedar **al menos un día libre** entre dos exámenes del mismo grado y curso. No se aplica entre dos optativas. Los fines de semana cuentan como días libres (un viernes y el lunes siguiente no son días consecutivos). | Blanda |
| RP-13 | Una convocatoria puede **desactivar** la regla RP-12 para un curso concreto, por ejemplo cuando su ventana de fechas (RP-04) es demasiado corta. | Configurable |

## 4. Profesorado

| ID | Regla | Tipo |
|---|---|---|
| RP-14 | Un profesor **no puede estar en dos exámenes distintos a la vez**. | Dura |
| RP-15 | Un examen puede tener **uno o varios profesores**: normalmente, el profesor de la asignatura y un vigilante por cada aula adicional. | Dura |

## 5. Asignaturas compartidas y equivalencias

| ID | Regla | Tipo |
|---|---|---|
| RP-16 | Una asignatura que se imparte en **varios grados** se examina en un **único examen** para todos ellos. | Dura |
| RP-17 | Las asignaturas **equivalentes** (con distinto nombre o código, pero el mismo contenido evaluado) forman un **grupo de equivalencia** y se examinan juntas en un único examen. | Dura |
| RP-18 | Las equivalencias las define **Ordenación Académica**: se importan desde un fichero (Excel o texto) y pueden **crearse, editarse o eliminarse a mano**, ya que cambian entre cursos (hay asignaturas que se activan un año sí y otro no). | Configurable |
| RP-19 | Al importar, los nombres de las asignaturas se **normalizan** (sin acentos, sin mayúsculas y sin espacios sobrantes) para que un mismo nombre escrito de dos formas no cree dos asignaturas. | Dura |

## 6. Publicación del calendario

| ID | Regla | Tipo |
|---|---|---|
| RP-20 | El calendario tiene **dos versiones** generadas a partir de los mismos datos: la **versión interna** (administración y profesorado) y la **versión para alumnos**. | Dura |
| RP-21 | La **versión interna** incluye, por examen: grado, curso, semestre, código, tipo, asignatura, profesores, número de alumnos, fecha, hora, aulas, fecha de publicación y fecha de revisión de notas. | Dura |
| RP-22 | La **versión para alumnos** incluye solo: grado, curso, semestre, código, asignatura, fecha y hora. Se publica en **PDF** en el campus virtual; por eso el rol de alumno no está previsto para el despliegue. | Dura |
| RP-23 | Cada examen tiene una **fecha de publicación** y una **fecha de revisión** de notas, visibles solo en la versión interna. | Configurable |

---

## Trazabilidad con el estudio de los datos reales

| Hallazgo del [estudio](/RUP/00-requisitos/04-datos-reales/README.md) | Reglas |
|---|---|
| 3.1 Exámenes compartidos entre grados | RP-16 |
| 3.2 Exámenes en varias aulas | RP-05 a RP-08 |
| 3.3 Varios profesores por examen | RP-14, RP-15 |
| 3.4 Asignaturas optativas | RP-09 a RP-12 |
| 3.5 Equivalencias y nombres inconsistentes | RP-17 a RP-19 |
| 3.6 Dos versiones que no coinciden | RP-20 a RP-22 |
| 2 Franjas y periodo de la convocatoria | RP-01 a RP-04 |
