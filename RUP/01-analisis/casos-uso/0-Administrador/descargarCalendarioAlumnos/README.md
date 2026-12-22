<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|**Análisis**|Diseño|Desarrollo|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > descargarCalendarioAlumnos > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `descargarCalendarioAlumnos()` mediante el patrón MVC: generación de la versión para alumnos del calendario en PDF, a partir de los mismos datos que la versión interna, para que Ordenación Académica la publique en el campus virtual.

## diagrama de colaboración

<div align=center>

|![Análisis: descargarCalendarioAlumnos()](/images/01-analisis/casos-uso/0-Administrador/descargarCalendarioAlumnos/descargarCalendarioAlumnos-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### DescargarCalendarioAlumnosView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Permitir elegir la convocatoria y, opcionalmente, filtrar por titulación y curso.
- Avisar si el calendario tiene exámenes sin asignar o no está confirmado.
- Entregar el PDF generado.

### clases de control

#### CalendarioController
**Estereotipo**: Control  
**Responsabilidades**:
- Obtener los exámenes asignados de la convocatoria.
- Proyectar cada examen a una fila por titulación y curso con solo los campos públicos (RP-22).
- Solicitar la generación del PDF.

### clases de entidad (entity)

#### ExamenRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar los exámenes de una convocatoria con sus asignaturas y titulaciones.

#### CalendarioAlumnos
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proyección pública del calendario: grado, curso, semestre, código, asignatura, fecha y hora.

#### GeneradorPDF
**Estereotipo**: Entidad  
**Responsabilidades**:
- Componer el documento PDF a partir de la proyección.

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Calendario Abierto` → `DescargarCalendarioAlumnosView.descargarCalendarioAlumnos()` (`<<extend>>` de `consultarCalendario()`).
2. **Datos**: `CalendarioController.generarVersionAlumnos()` → `ExamenRepository.obtenerAsignados(convocatoria)`.
3. **Proyección**: `<<create>>` de `CalendarioAlumnos`, con una fila por titulación y curso y solo los campos públicos.
4. **Documento**: `GeneradorPDF.generar()` devuelve el archivo, que la vista entrega al administrador.
5. **Retorno**: finalizar o cancelar hacia `:Calendario Abierto`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Dos versiones desde los mismos datos (RP-20)|`CalendarioController`|Usa los mismos exámenes que la versión interna|
|Solo campos públicos (RP-22)|`CalendarioAlumnos`|Proyección sin aulas, profesores ni alumnos|
|Documento en PDF para el campus virtual (RP-22)|`GeneradorPDF`|`generar()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/descargarCalendarioAlumnos/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-20 a RP-22)
- [Flujos de datos: consulta y publicación](/RUP/01-analisis/flujos-de-datos/README.md)
- [Análisis de descargarCalendarioExamenes](/RUP/01-analisis/casos-uso/0-Administrador/descargarCalendarioExamenes/README.md) (versión interna)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
