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

# Modelo del dominio

## Diagramas

<div align=center>
	
|![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeClases/DiagramaDeClasesGeneradorExamenes.svg)
|:-:
|[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeClases/DiagramaDeClasesGeneradorExamenes.puml)

</div>

### Diagrama de clases adaptado a los datos reales

El [estudio de los datos reales](/RUP/00-requisitos/04-datos-reales/README.md) mostró conceptos que el modelo original no contempla. Este diagrama lo amplía sin sustituirlo; el modelo original se conserva arriba como referencia de la fase anterior.

<div align=center>

|![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeClases/DiagramaDeClasesDatosReales.svg)
|:-:
|[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeClases/DiagramaDeClasesDatosReales.puml)

</div>

| Cambio respecto al modelo original | Motivo | Reglas |
|---|---|---|
| `Grado` pasa a ser `Titulacion`, con tipo grado, máster o movilidad. | Los datos incluyen un máster (MASTERPSI) y un programa de movilidad (GERA). | — |
| La relación entre titulación y asignatura pasa a ser de **muchos a muchos**, mediante `PlanDeEstudios`, que guarda el **curso**, el **semestre** y el **tipo** (obligatoria u optativa). | El 49 % de los exámenes se comparten entre grados, y las optativas tienen reglas propias. | RP-09 a RP-12, RP-16 |
| Nuevo `GrupoDeEquivalencia`. | Asignaturas con distinto nombre o código se examinan juntas. | RP-17, RP-18 |
| Nueva `Convocatoria`, con sus franjas y sus `VentanaDeCurso`. | Cada convocatoria tiene fechas, semestre y excepciones por curso (por ejemplo, 4.º en la primera semana). | RP-01 a RP-04, RP-13 |
| Un examen puede evaluar **varias asignaturas** (las equivalentes o compartidas). | Un único examen para todos los grados que la comparten. | RP-16, RP-17 |
| Un examen se reparte en **varias aulas** mediante `AsignacionDeAula`, que indica cuántos alumnos van a cada una. | El 41 % de los exámenes ocupa más de un aula. | RP-05 a RP-08 |
| Un examen tiene **uno o varios profesores** (vigilantes). | El 41 % de los exámenes tiene entre 2 y 6 profesores. | RP-14, RP-15 |
| El examen guarda la **fecha de publicación** y la **fecha de revisión** de notas. | Figuran en la versión interna del calendario. | RP-21, RP-23 |

### Diagrama de objetos

<div align=center>

|                                                                                               Diagrama de objetos                                                                                               |                                                                                                 Diagrama de objetos expandido                                                                                                 |
| :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| ![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeObjetos/DiagramaDeObjetosGeneradorExamenes.svg)<br>[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeObjetos/DiagramaDeObjetosGeneradorExamenes.puml) | ![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeObjetos/SegundoDiagramaDeObjetosGeneradorExamenes.svg)<br>[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeObjetos/SegundoDiagramaDeObjetosGeneradorExamenes.puml) |

</div>

### Diagramas de estados

<div align=center>

|                                                                                 Diagrama de estados de un exámen                                                                                  |                                                                                        Diagrama de estados del generador                                                                                        |
| :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------: |
| ![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeEstados/DiagramaDeEstadosDeUnExamen.svg)<br>[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeEstados/DiagramaDeEstadosDeUnExamen.puml) | ![](/images/00-requisitos/00-modelo-del-dominio/DiagramaDeEstados/DiagramaDeEstadosGeneradorExamenes.svg)<br>[Código fuente](/modelosUML/00-requisitos/00-modelo-del-dominio/DiagramaDeEstados/DiagramaDeEstadosGeneradorExamenes.puml) |


</div>

---

### Glosario

README hacia el [Glosario](/RUP/00-requisitos/00-modelo-del-dominio/Glosario/README.md) del modelo del dominio

### Idea principal

El cliente desea un **generador automático de fechas de exámenes** que elabore el calendario completo siguiendo las reglas y restricciones establecidas por la universidad.

Cada examen debe contener:

- Nombre de la asignatura
- Grado al que pertenece
- Código de la asignatura
- Tipo (parcial o final)
- Profesor asignado
- Número de estudiantes
- Fecha del examen
- Hora (8:30, 11:30, 14:30 o 17:30)
- Aula asignada

El sistema deberá conectarse a la **base de datos universitaria**, desde donde obtendrá y actualizará toda la información relevante.

---

## ¿Por qué?

Actualmente, la universidad realiza la programación de exámenes **manualmente mediante hojas de Excel**, lo cual presenta varios problemas:

- Consumo elevado de tiempo.
- Riesgo de errores humanos.
- Dificultad para detectar conflictos de horarios o disponibilidad de aulas.

El cliente busca una **solución automatizada** que optimice este proceso y elimine el trabajo manual.

---

## ¿Qué?

El proyecto consiste en implementar un sistema capaz de:

- Obtener datos de asignaturas, profesores, aulas y estudiantes desde la base de datos.
- Generar automáticamente fechas, aulas y horarios disponibles.
- Permitir generar el calendario completo con un solo clic.

---

## ¿Para qué?

El objetivo es **automatizar la planificación de exámenes**, logrando:

- Ahorro significativo de tiempo.
- Menos errores en la programación.
- Información organizada y coherente para la universidad.

Aunque el sistema está dirigido a personal administrativo, **los estudiantes son beneficiarios indirectos** al recibir un calendario más fiable y mejor estructurado.

---

## ¿Cómo?

El sistema se conectará a la base de datos de la universidad y funcionará de manera completamente automática:

- Recopilará la información necesaria (asignaturas, profesores, estudiantes, aulas).
- Generará fechas y horarios siguiendo las reglas establecidas.
- Verificará conflictos entre exámenes.
- Permitirá exportar o publicar el calendario final.

En términos simples: **el usuario solo deberá presionar un botón para generar el calendario completo**.

---
