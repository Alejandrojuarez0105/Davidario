<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarConvocatoria/eliminarConvocatoria.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/eliminarConvocatoria/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > eliminarConvocatoria > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Eliminación de una o varias convocatorias, junto con los exámenes que planifican. Una convocatoria confirmada no se puede eliminar.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: eliminarConvocatoria()](/images/02-diseño/casos-uso/0-Administrador/eliminarConvocatoria/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/eliminarConvocatoria/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### EliminarConvocatoriaView (Component)
- Muestra las convocatorias seleccionadas y cuántos exámenes se eliminarán.
- Si hay exámenes, pide una segunda confirmación.
- Si alguna está confirmada, no ofrece el botón de eliminar.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`DELETE /convocatorias/:id`|Elimina la convocatoria y sus exámenes.|204, 404, 409|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Una sola operación**: el estado se comprueba en el propio `DELETE`, por lo que no se puede eliminar una convocatoria que se confirme en ese momento.
- **Los exámenes se eliminan con ella** (`onDelete: Cascade`), porque es una composición.
- **Exámenes sin convocatoria**: los que crea la pantalla actual de exámenes todavía no se asocian a una convocatoria y no se ven afectados, hasta que se adapte `crearExamen()`.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`EliminarConvocatoriaView`|`EliminarConvocatoriaView`|
|`ConvocatoriaController`|`ConvocatoriasController` + `ConvocatoriasService`|
|`ConvocatoriaRepository.eliminar()`|`remove()`|

## referencias

- [Análisis: eliminarConvocatoria()](/RUP/01-analisis/casos-uso/0-Administrador/eliminarConvocatoria/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-01 a RP-04 y RP-13)
