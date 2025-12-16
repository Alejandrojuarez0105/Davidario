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
