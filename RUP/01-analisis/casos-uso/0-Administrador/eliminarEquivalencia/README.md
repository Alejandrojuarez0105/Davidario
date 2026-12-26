<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarEquivalencia/eliminarEquivalencia.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > eliminarEquivalencia > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `eliminarEquivalencia()` mediante el patrón MVC: eliminación de un grupo de equivalencia. Las asignaturas no se eliminan: vuelven a examinarse por separado.

## diagrama de colaboración

<div align=center>

|![Análisis: eliminarEquivalencia()](/images/01-analisis/casos-uso/0-Administrador/eliminarEquivalencia/eliminarEquivalencia-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### EliminarEquivalenciaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar el grupo y sus asignaturas.
- Advertir de que las asignaturas se examinarán por separado en la próxima generación.
- Solicitar la confirmación.

### clases de control

#### EquivalenciaController
**Estereotipo**: Control  
**Responsabilidades**:
- Eliminar el grupo sin eliminar sus asignaturas (agregación).

### clases de entidad (entity)

#### GrupoEquivalenciaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar y eliminar el grupo.

#### GrupoDeEquivalencia
**Estereotipo**: Entidad  
**Responsabilidades**:
- Conjunto de asignaturas que se examinan juntas (RP-17).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Equivalencias Abierto` → `EliminarEquivalenciaView.eliminarEquivalencia(Grupo)`.
2. **Confirmación**: la vista advierte del efecto en la generación y pide confirmación.
3. **Eliminación**: `EquivalenciaController.eliminar(id)` elimina el grupo; las asignaturas se conservan.
4. **Retorno**: `<<include>>` de `abrirEquivalencias()`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Eliminar equivalencias que ya no aplican (RP-18)|`EquivalenciaController`|`eliminar()`|
|Conservar las asignaturas (agregación del modelo del dominio)|`GrupoEquivalenciaRepository`|Solo se elimina el grupo|
|Volver al listado (`<<include>>`)|`EliminarEquivalenciaView`|`abrirEquivalencias()`|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/eliminarEquivalencia/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 a RP-19)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
