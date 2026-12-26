<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearConvocatoria/crearConvocatoria.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/crearConvocatoria/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/crearConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > crearConvocatoria > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `crearConvocatoria()` mediante el patrón MVC: alta de una convocatoria con sus fechas, semestre, franjas, festivos y ventanas de fechas por curso, que son los parámetros que necesita la generación del calendario.

## diagrama de colaboración

<div align=center>

|![Análisis: crearConvocatoria()](/images/01-analisis/casos-uso/0-Administrador/crearConvocatoria/crearConvocatoria-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### CrearConvocatoriaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Capturar el curso académico, el semestre y las fechas de inicio y fin.
- Capturar las franjas horarias (por defecto, 08:30, 11:30, 14:30 y 17:30) y los festivos (RP-02, RP-03).
- Capturar las ventanas de fechas por curso y si exigen día libre (RP-04, RP-13).
- Mostrar los errores de validación.

### clases de control

#### ConvocatoriaController
**Estereotipo**: Control  
**Responsabilidades**:
- Validar que la fecha de fin es posterior a la de inicio y que las ventanas de curso quedan dentro de la convocatoria.
- Comprobar que no existe otra convocatoria para el mismo curso académico y semestre.
- Crear la convocatoria con sus franjas y ventanas.

### clases de entidad (entity)

#### ConvocatoriaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Comprobar la existencia de convocatorias y guardar la nueva.

#### Convocatoria
**Estereotipo**: Entidad  
**Responsabilidades**:
- Periodo de exámenes con su semestre y fechas (RP-01).

#### FranjaHoraria
**Estereotipo**: Entidad  
**Responsabilidades**:
- Hora de inicio de un turno de examen (RP-03).

#### VentanaDeCurso
**Estereotipo**: Entidad  
**Responsabilidades**:
- Rango de fechas propio de un curso y si exige día libre (RP-04, RP-13).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Convocatorias Abierto` → `CrearConvocatoriaView.crearConvocatoria()`.
2. **Envío**: `CrearConvocatoriaView` → `ConvocatoriaController.crear(...)` con los datos capturados.
3. **Validación**: `ConvocatoriaController` comprueba las fechas y las ventanas, y consulta `ConvocatoriaRepository.existe(cursoAcademico, semestre)`.
4. **Creación**: `<<create>>` de `Convocatoria`, de sus `FranjaHoraria` y de sus `VentanaDeCurso`; `ConvocatoriaRepository.guardar()`.
5. **Retorno**: finalizar hacia `:Convocatoria Abierta` o cancelar hacia `:Convocatorias Abierto`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Fechas de inicio y fin y semestre (RP-01)|`ConvocatoriaController`|`crear()`|
|Solo días hábiles, excluidos los festivos (RP-02)|`Convocatoria`|Festivos de la convocatoria|
|Franjas configurables (RP-03)|`FranjaHoraria`|`<<create>>`|
|Ventana de fechas por curso y día libre opcional (RP-04, RP-13)|`VentanaDeCurso`|`<<create>>`|
|Una convocatoria por curso académico y semestre|`ConvocatoriaRepository`|`existe()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/crearConvocatoria/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
