<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarConvocatoria/eliminarConvocatoria.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > eliminarConvocatoria > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `eliminarConvocatoria()` mediante el patrón MVC: eliminación de una convocatoria y de los exámenes que planifica, previa confirmación.

## diagrama de colaboración

<div align=center>

|![Análisis: eliminarConvocatoria()](/images/01-analisis/casos-uso/0-Administrador/eliminarConvocatoria/eliminarConvocatoria-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### EliminarConvocatoriaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar la convocatoria y el número de exámenes que se eliminarán con ella.
- Solicitar la confirmación del administrador.

### clases de control

#### ConvocatoriaController
**Estereotipo**: Control  
**Responsabilidades**:
- Impedir la eliminación de una convocatoria confirmada.
- Eliminar la convocatoria y sus exámenes en una única transacción.

### clases de entidad (entity)

#### ConvocatoriaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar y eliminar la convocatoria.

#### Convocatoria
**Estereotipo**: Entidad  
**Responsabilidades**:
- Periodo de exámenes que se elimina junto con sus exámenes (composición).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Convocatorias Abierto` → `EliminarConvocatoriaView.eliminarConvocatoria(Convocatoria)`.
2. **Confirmación**: la vista muestra los exámenes afectados y pide confirmación.
3. **Eliminación**: `ConvocatoriaController.eliminar(id)` comprueba que no está confirmada y elimina la convocatoria y sus exámenes.
4. **Retorno**: `<<include>>` de `abrirConvocatorias()` para mostrar el listado actualizado.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Eliminar una convocatoria no confirmada|`ConvocatoriaController`|`eliminar()`|
|Eliminar sus exámenes (composición del modelo del dominio)|`ConvocatoriaRepository`|`eliminar()` en transacción|
|Volver al listado (`<<include>>`)|`EliminarConvocatoriaView`|`abrirConvocatorias()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/eliminarConvocatoria/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
