<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Casos de uso](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarConvocatoria/editarConvocatoria.md)|**Análisis**|[Diseño](/RUP/02-diseño/casos-uso/0-Administrador/editarConvocatoria/README.md)|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/editarConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|-|

</div>

# Davidario > editarConvocatoria > Análisis

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Elaboración (Entrega 2: adaptación a los datos reales)
- **Disciplina**: Análisis
- **Versión**: 1.0
- **Fecha**: 22/12/2026
- **Autor**: Alejandro Juárez

## propósito

Análisis de colaboración del caso de uso `editarConvocatoria()` mediante el patrón MVC: modificación de las fechas, franjas, festivos y ventanas por curso de una convocatoria, advirtiendo si ya tiene un calendario generado.

## diagrama de colaboración

<div align=center>

|![Análisis: editarConvocatoria()](/images/01-analisis/casos-uso/0-Administrador/editarConvocatoria/editarConvocatoria-analisis.svg)|
|-|
|**Disciplina**: Análisis RUP<br>**Enfoque**: Diagramas de colaboración MVC|

</div>

## clases de análisis identificadas

### clases de vista (boundary)

#### EditarConvocatoriaView
**Estereotipo**: Vista (Boundary)  
**Responsabilidades**:
- Mostrar los datos actuales de la convocatoria y permitir modificarlos.
- Advertir de que los cambios invalidan el calendario si ya se generó.

### clases de control

#### ConvocatoriaController
**Estereotipo**: Control  
**Responsabilidades**:
- Validar los cambios con las mismas reglas que en la creación.
- Si la convocatoria ya tiene calendario, marcarlo como pendiente de regenerar.

### clases de entidad (entity)

#### ConvocatoriaRepository
**Estereotipo**: Entidad  
**Responsabilidades**:
- Recuperar y actualizar la convocatoria.

#### Convocatoria
**Estereotipo**: Entidad  
**Responsabilidades**:
- Periodo de exámenes con su semestre y fechas (RP-01).

## flujo de colaboración

### secuencia de operaciones

1. **Inicio**: `:Convocatorias Abierto` → `EditarConvocatoriaView.editarConvocatoria(Convocatoria)`.
2. **Carga**: `ConvocatoriaController.obtener(id)` → `ConvocatoriaRepository.buscarPorId()`.
3. **Actualización**: `ConvocatoriaController.actualizar(id, datos)` valida, aplica `<<update>>` sobre `Convocatoria` y guarda.
4. **Retorno**: seguir editando en `:Convocatoria Abierta`, o finalizar (`abrirConvocatorias()`) o cancelar hacia `:Convocatorias Abierto`.

## correspondencia con requisitos

|Requisito|Clase responsable|Método/Colaboración|
|-|-|-|
|Modificar fechas, franjas, festivos y ventanas (RP-01 a RP-04)|`ConvocatoriaController`|`actualizar()`|
|Mantener la coherencia con el calendario generado|`ConvocatoriaController`|Marca de calendario pendiente de regenerar|

**Código fuente:** [colaboracion.puml](/modelosUML/01-analisis/casos-uso/0-Administrador/editarConvocatoria/colaboracion.puml)

## referencias

- [Casos de uso incorporados con los datos reales](/RUP/00-requisitos/01-casos-de-uso/1-CasosDeUso/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md)
- [Modelo del dominio adaptado](/RUP/00-requisitos/00-modelo-del-dominio/README.md)
- [Flujos de datos](/RUP/01-analisis/flujos-de-datos/README.md)
- [AGENTES.md](/AGENTES.md) - Metodología de análisis RUP
