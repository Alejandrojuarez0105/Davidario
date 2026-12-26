<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/abrirConvocatorias/abrirConvocatorias.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/abrirConvocatorias/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/abrirConvocatorias/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > abrirConvocatorias > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `abrirConvocatorias()` mediante el patrón MVC: listado de las convocatorias de exámenes y punto de acceso a su creación, edición y eliminación.

## diagrama de colaboración

<div align=center>

|![Análisis: abrirConvocatorias()](/images/01-analisis/casos-uso/0-Administrador/abrirConvocatorias/abrirConvocatorias-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### AbrirConvocatoriasView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar las convocatorias con su semestre, fechas de inicio y fin y estado (sin generar, generada o confirmada).
- Permitir filtrar por curso académico y semestre.
- Dar acceso a crear, editar y eliminar convocatorias.

### clases de control

#### ConvocatoriasController
**Estereotipo**: Control  
**Responsabilidades**:
- Recuperar el listado de convocatorias y aplicar los filtros.

### clases de entidad (entity)

#### ConvocatoriaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Proporcionar acceso a las convocatorias almacenadas.

#### Convocatoria
**Estereotipo**: Entidad  
**Responsabilidades**:
- Representar un periodo de exámenes de un semestre (RP-01).

## flujo de colaboración

### secuencia de operaciones

1. **Apertura**: `:Sistema Disponible` → `AbrirConvocatoriasView.abrirConvocatorias()`.
2. **Listado**: `AbrirConvocatoriasView` → `ConvocatoriasController.listarConvocatorias()` → `ConvocatoriaRepository.obtenerTodas()`.
3. **Filtrado (opcional)**: `ConvocatoriasController.filtrarConvocatorias(cursoAcademico, semestre)` → `ConvocatoriaRepository.buscarPorCriterio()`.
4. **Navegación**: hacia `CrearConvocatoria`, `EditarConvocatoria` o `EliminarConvocatoria`, o retorno a `:Sistema Disponible` con `completarGestion()`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Consultar las convocatorias existentes|`ConvocatoriasController`|`listarConvocatorias()`|
|Filtrar por curso académico y semestre (RP-01)|`ConvocatoriaRepository`|`buscarPorCriterio()`|
|Acceder a la gestión de una convocatoria|`AbrirConvocatoriasView`|Colaboraciones con crear, editar y eliminar|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/abrirConvocatorias/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
