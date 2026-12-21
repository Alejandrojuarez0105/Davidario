<div align="right">

[![](https://img.shields.io/badge/-Inicio-0A3B64?style=for-the-badge&logo=github&logoColor=white)](/README.md)
[![](https://img.shields.io/badge/-Modelo_del_Dominio-0A3B64?style=for-the-badge&logo=drawio&logoColor=white)](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
[![](https://img.shields.io/badge/-Actores_Y_Casos_de_Uso-0A3B64?style=for-the-badge&logo=use-case&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/0-Actores/README.md)
[![](https://img.shields.io/badge/-Diagramas_de_Contexto-0A3B64?style=for-the-badge&logo=flowchart&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/README.md)
[![](https://img.shields.io/badge/-Detalle_de_Casos_de_Uso-0A3B64?style=for-the-badge&logo=notepad&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/4-DetallarCasosDeUso/README.md)
[![](https://img.shields.io/badge/-Prototipos-0A3B64?style=for-the-badge&logo=figma&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/README.md)
[![](https://img.shields.io/badge/-Priorización-0A3B64?style=for-the-badge&logo=priority&logoColor=white)](/RUP/00-requisitos/01-casos-de-uso/3-PriorizarCasosDeUso/README.md)
[![](https://img.shields.io/badge/-Sesiones-0A3B64?style=for-the-badge&logo=google-meet&logoColor=white)](/RUP/00-requisitos/03-sesiones/README.md)
[![](https://img.shields.io/badge/-IA-0A3B64?style=for-the-badge&logo=openai&logoColor=white)](/conversation-log.md)

</div>

# Glosario del Generador de Fechas de Exámenes

Breve glosario unificado de los términos y conceptos utilizados en el modelo del dominio y diagramas UML del sistema de gestión universitaria, con especial énfasis en la organización académica y la planificación de exámenes.

| Término                          | Definición                                                                               | Ejemplos / Características                                                 |
| -------------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Asignatura                       | Unidad académica evaluable que agrupa alumnos, profesores y exámenes.                    | Ingeniería de Software, Sistemas Distribuidos; identificada por un código. |
| Profesor                         | Responsable de impartir una asignatura y de supervisar los exámenes asociados.           | Puede impartir varias asignaturas y supervisar distintos exámenes.         |
| Alumno                           | Estudiante inscrito en una asignatura y habilitado para presentarse a sus exámenes.      | Grupo de alumnos inscritos; participa en exámenes concretos.               |
| Inscripción                      | Relación que vincula a un alumno con una asignatura.                                     | Condición necesaria para poder presentarse a un examen.                    |
| Examen                           | Elemento central de evaluación de una asignatura, que requiere planificación y recursos. | Examen final; asociado a una asignatura, alumnos y profesor.               |
| Tipo de Examen                   | Clasificación del examen según su finalidad evaluadora.                                  | Final, parcial.                                                            |
| Aula                             | Recurso físico donde se realiza un examen.                                               | Tiene código identificativo y capacidad máxima.                            |
| Capacidad del Aula               | Límite de alumnos que pueden realizar un examen en un aula.                              | Debe ser suficiente para los alumnos presentados.                          |
| Franja Horaria                   | Intervalo de tiempo asignado a la realización de un examen.                              | 11:30–13:30, 08:30–10:30.                                                  |
| Supervisión de Examen            | Relación que asigna un profesor responsable durante la realización del examen.           | Evita conflictos de profesores simultáneos.                                |
| Presentación a Examen            | Relación entre los alumnos y un examen específico.                                       | Define qué alumnos realizan cada examen.                                   |
| Programación de Examen           | Proceso de asignar aula, franja horaria y profesor a un examen.                          | Parte del calendario de exámenes.                                          |
| Conflicto de Examen              | Situación que impide una planificación válida.                                           | Solapamiento de horarios, aula insuficiente, profesor duplicado.           |
| Estado del Examen                | Situación en la que se encuentra un examen dentro de su ciclo de vida.                   | SinAsignar, Asignado.                                                      |
| Generador de Exámenes            | Componente encargado de crear, revisar y validar la planificación de exámenes.           | Gestiona asignaciones y detección de conflictos.                           |
| Estado del Generador de Exámenes | Fase del proceso de planificación global.                                                | PendienteDeAsignar, Asignando, PendienteDeRevisión, Finalizado.            |

## Términos incorporados con los datos reales

Términos añadidos a partir del [estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md) y de las [reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md).

| Término | Definición | Ejemplos / Características |
| --- | --- | --- |
| Titulación | Programa de estudios de la universidad, del que forman parte las asignaturas. | Grado (GII, GADE), máster (MASTERPSI) o programa de movilidad (GERA). |
| Plan de estudios | Relación entre una titulación y una asignatura, con el curso, el semestre y el tipo de la asignatura en esa titulación. | Inglés III se imparte en 10 grados: en unos es de 2.º, en otros de 3.º o 4.º, y en unos es obligatoria y en otros optativa. |
| Curso | Año académico de la titulación al que pertenece una asignatura. | 1.º a 4.º. |
| Semestre | Mitad del curso académico en la que se imparte una asignatura y se examina en su convocatoria. | 1.er semestre (convocatoria de enero), 2.º semestre (convocatoria de junio). |
| Asignatura obligatoria | Asignatura que cursan todos los alumnos de un grado y curso. | No puede coincidir el mismo día con otro examen de su grado y curso (RP-10). |
| Asignatura optativa | Asignatura que el alumno elige entre varias; solo cursa una de ellas. | Puede coincidir con otras optativas de su grado y curso (RP-11). |
| Asignatura compartida | Asignatura que se imparte en varias titulaciones y se examina en un único examen. | Organización de Empresas, compartida por 9 grados. |
| Grupo de equivalencia | Conjunto de asignaturas con distinto nombre o código que evalúan el mismo contenido y se examinan juntas. | «Análisis de la Conducta Deportiva» y «Análisis Comportamental del Deporte». Lo define Ordenación Académica. |
| Convocatoria | Periodo de exámenes de un semestre, con fechas de inicio y fin, franjas horarias y excepciones por curso. | Enero de 2027: del 11 de enero al 5 de febrero. |
| Ventana de curso | Rango de fechas propio de un curso dentro de una convocatoria. | 4.º curso del 2.º semestre: solo la primera semana. |
| Aforo de examen | Número máximo de alumnos de un mismo examen en un aula: la mitad de su capacidad, para dejar un puesto libre entre alumnos. | Aula de 80 → 40 alumnos por examen (RP-05). |
| Exámenes intercalados | Dos exámenes distintos que comparten aula a la vez, con sus alumnos alternados. | 40 de Matemáticas y 40 de Física en un aula de 80 (RP-06). |
| Asignación de aula | Parte de un examen que se realiza en un aula concreta, con su número de alumnos. | Un examen de 176 alumnos repartido en 5 aulas. |
| Vigilante | Profesor que supervisa un examen en un aula, aunque no imparta la asignatura. | Un examen en 4 aulas tiene, normalmente, 4 profesores. |
| Día libre | Día sin exámenes entre dos exámenes del mismo grado y curso. | Regla blanda (RP-12); los fines de semana cuentan como días libres. |
| Fecha de publicación | Fecha en la que se publican las notas de un examen. | Solo en la versión interna del calendario. |
| Fecha de revisión | Fecha en la que los alumnos pueden revisar su examen. | Solo en la versión interna del calendario. |
| Versión interna del calendario | Calendario completo para Ordenación Académica y profesorado. | Incluye aulas, profesores, alumnos, publicación y revisión (RP-21). |
| Versión para alumnos del calendario | Calendario reducido que se publica en PDF en el campus virtual. | Grado, curso, semestre, código, asignatura, fecha y hora (RP-22). |
