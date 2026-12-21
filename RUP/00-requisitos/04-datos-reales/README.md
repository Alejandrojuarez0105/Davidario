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

# Estudio de los datos reales

Este documento recoge el análisis de los ficheros facilitados por **Ordenación Académica de la Universidad Europea del Atlántico** para el curso 2026-27, con el fin de contrastar el modelo de Davidario con la realidad de la universidad (Entrega 1, fase de Inicio).

> **Confidencialidad.** Los ficheros originales son datos internos no publicados y **no forman parte de este repositorio**. Este documento solo recoge cifras agregadas, códigos de titulación y nombres de asignaturas; no incluye nombres de profesores ni de alumnos.

> **Relación con el estudio de la Sesión 81.** El [estudio previo de datos reales](/RUP/01-analisis/estudios/analisis-datos-reales-sesion81.md) analizó los listados de titulaciones, asignaturas y aulas, y propuso la evolución del modelo (relación N:M grado–asignatura, semestre, examen con varias aulas y tipo de titulación). Este documento lo **amplía** con el calendario de exámenes real y con las reglas confirmadas por el cliente. Donde ambos difieren, prevalece este documento; en particular, las **capacidades de las aulas** vigentes son las de las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (80, 56, 36 y 48 plazas, con un aforo de examen de la mitad), que sustituyen a las del listado analizado en la Sesión 81.

---

## 1. Ficheros analizados

| Fichero | Contenido | Uso en Davidario |
|---|---|---|
| Calendario de exámenes (enero 2027), versión interna | Una fila por examen, aula y profesor: facultad, grado, curso, semestre, código, tipo, asignatura, profesor, alumnos, fecha, hora, aula, fecha de publicación y fecha de revisión de notas. | **Fuente principal**: muestra cómo se planifica hoy y sirve de base de comparación (Entrega 4). |
| Calendario de exámenes (enero 2027), versión para alumnos | Grado, curso, semestre, código, asignatura, fecha y hora. Es la información que se publica en PDF en el campus virtual. | Define el contenido de la **versión pública** del calendario. |
| Horarios de aulas 2026-27 | Una hoja por aula o instalación (59) con su horario semanal de clases; la capacidad figura en el nombre de algunas hojas. | Inventario de aulas y aforos. |
| Horarios de grados 2026-27 | Una hoja por grado, curso y grupo con su horario de clases. | Relación grado–curso–asignatura. |
| Horarios del profesorado (primer semestre) | Una hoja por profesor con su horario de clases. | Relación profesor–asignatura. |

> Los horarios de clase quedan **fuera del alcance** de Davidario (que planifica exámenes, no clases); se usan únicamente como fuente de datos maestros.

---

## 2. Cifras de la convocatoria de enero de 2027

| Concepto | Valor |
|---|---|
| Filas del calendario interno | 595 (una por examen, aula y profesor) |
| Exámenes distintos (código + fecha + hora) | **194** |
| Periodo | Del 11 de enero al 5 de febrero de 2027: **17 días hábiles** (lunes a viernes) |
| Facultades | 3: FCCSS, FCCSSHH y EPS |
| Titulaciones | **18**: 16 grados, un máster (MASTERPSI) y un programa de movilidad (GERA) |
| Grupos grado + curso | 64 |
| Asignaturas | 176 códigos y 228 nombres distintos |
| Aulas usadas | 24 aulas físicas más la modalidad *Online* |
| Franjas horarias | 08:30, 11:30, 14:30 y 17:30 (191 de 194 exámenes); excepciones a las 13:00, 15:00, 18:00 y 18:30 |
| Máximo de alumnos en un examen | 333 |

### Titulaciones por facultad

| Facultad | Titulaciones |
|---|---|
| FCCSS | GCAFD, GCG, GCTA, GND, GPSI, MASTERPSI |
| FCCSSHH | GADE, GCA, GEP, GLA, GPER, GPRP, GTEL, GTI |
| EPS | GII, GIIAA, GIOI |
| (sin facultad) | GERA (movilidad) |

---

## 3. Hallazgos

### 3.1. Exámenes compartidos entre grados
**96 de los 194 exámenes** (49 %) se comparten entre varios grados o cursos. Algunos ejemplos:

| Asignatura | Grados que comparten el examen |
|---|---|
| Organización de Empresas | 9 (GADE, GCG, GCTA, GII, GIIAA, GIOI, GND, GPRP, GPSI) |
| Economía y Gestión en el Deporte – Inglés | 9 |
| Inglés III | 7 |
| Resolución de Conflictos y Mediación | 7 |

**Impacto:** una asignatura no pertenece a un único grado. El modelo actual (`Asignatura → Grado`, uno a uno) no puede representarlo.

### 3.2. Exámenes en varias aulas
**79 exámenes** (41 %) ocupan más de un aula, con un máximo de **6 aulas** para un mismo examen.

**Impacto:** el modelo actual asigna una sola aula por examen, y el generador descarta los exámenes que superan el aforo del aula más grande.

### 3.3. Varios profesores por examen
**80 exámenes** tienen entre 2 y 6 profesores, normalmente uno por aula, que actúan como vigilantes.

**Impacto:** el modelo actual admite un único profesor por examen.

### 3.4. Asignaturas optativas
122 filas están marcadas como **optativas** (`OP`); el resto son obligatorias.

**Impacto:** el modelo no distingue el tipo de asignatura, y las reglas de planificación son distintas para las optativas (ver [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)).

### 3.5. Asignaturas equivalentes y nombres inconsistentes
- **31 códigos** aparecen con más de un nombre y **6 nombres** con más de un código.
- **8 asignaturas** aparecen escritas de varias formas, que solo difieren en acentos o mayúsculas (por ejemplo, «Diseño e Innovación Alimentaria» y «Diseño e innovacion Alimentaria»).
- Varias asignaturas con distinto nombre se examinan **juntas, en la misma aula, a la misma hora y con el mismo profesor**, por ser equivalentes (por ejemplo, «Análisis de la Conducta Deportiva» y «Análisis Comportamental del Deporte»).

**Impacto:** identificar las asignaturas solo por su nombre genera exámenes duplicados. Hace falta normalizar los nombres y registrar las **equivalencias**, que conoce Ordenación Académica.

### 3.6. Dos versiones del calendario que no coinciden
La versión interna y la versión para alumnos se mantienen por separado y **difieren en 6 filas**. Por ejemplo, el examen `IYA046` (4.º de GCG, GCTA y GND) figura el 20 de enero a las 11:30 en la versión interna y el 11 de enero a las 17:30 en la de alumnos.

**Impacto:** confirma el riesgo del proceso manual. Davidario debe generar **ambas versiones a partir de los mismos datos**.

### 3.7. Formato de los datos
- El número de alumnos de los exámenes compartidos aparece como texto: `401 (160)` (total del examen y, entre paréntesis, los del grado de la fila).
- Las aulas se identifican por código (`1.1`, `-2.15`, `0.4`…), y además existe la modalidad `Online`.
- Algunas filas tienen el número de orden vacío o repetido.

**Impacto:** los importadores deben limpiar y validar estos valores antes de cargarlos.

---

## 4. Cumplimiento de las reglas en el calendario actual

Se comprobó el calendario de enero de 2027 frente a las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md):

| Comprobación | Resultado |
|---|---|
| Exámenes del mismo grado y curso **el mismo día** (sin contar optativas entre sí) | **8 pares** en 15 grupos de grado y curso (5 entre obligatorias y 3 entre obligatoria y optativa) |
| Exámenes del mismo grado y curso en **días consecutivos** (sin día libre) | **100 pares** en **40 de los 64** grupos de grado y curso |
| Misma aula o mismo profesor en dos exámenes a la vez | 9 y 9 casos, que corresponden a **asignaturas equivalentes** examinadas juntas, no a errores |
| Mismo código examinado en fechas u horas distintas | 15 casos, pendientes de aclarar con Ordenación Académica (posibles grupos distintos o errores) |

El número máximo de obligatorias de un grado y curso es **7**, por lo que, en un periodo de 17 días hábiles, el día libre entre exámenes es **viable**: el calendario actual lo incumple por la dificultad de coordinarlo a mano, no por falta de días.

---

## 5. Consecuencias para Davidario

| # | Cambio necesario | Origen |
|---|---|---|
| 1 | Relación de **muchos a muchos** entre grado y asignatura, con su **curso**, **semestre** y **tipo** (obligatoria u optativa) | 3.1, 3.4 |
| 2 | **Grupos de equivalencia** de asignaturas, que se examinan como un único examen | 3.5 |
| 3 | Examen con **una o varias aulas**, cada una con su número de alumnos | 3.2 |
| 4 | Examen con **uno o varios profesores** (vigilantes) | 3.3 |
| 5 | **Convocatoria** con fechas de inicio y fin, franjas y excepciones por curso | 2, reglas |
| 6 | Fechas de **publicación** y **revisión** de notas por examen | 1 |
| 7 | **Tipo de titulación** (grado, máster o movilidad) | 2 |
| 8 | Normalización de nombres e identificador único de asignatura en la importación | 3.5, 3.7 |
| 9 | Exportación de la **versión interna** y de la **versión para alumnos** desde los mismos datos | 3.6 |
