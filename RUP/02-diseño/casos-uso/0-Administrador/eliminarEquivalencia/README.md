<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/eliminarEquivalencia/eliminarEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/eliminarEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > eliminarEquivalencia > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Eliminación de uno o varios grupos de equivalencia. Las asignaturas se conservan y vuelven a examinarse por separado.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: eliminarEquivalencia()](/images/02-diseño/casos-uso/0-Administrador/eliminarEquivalencia/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/eliminarEquivalencia/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### EliminarEquivalenciaView (Component)
- Recibe del listado los grupos seleccionados y los muestra con sus asignaturas.
- Advierte del efecto en la próxima generación del calendario y pide confirmación.
- Si algún grupo no se puede eliminar, indica cuál y el motivo.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`DELETE /equivalencias/:id`|Elimina el grupo.|204, 404|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Las asignaturas se conservan** (`onDelete: SetNull`), porque el grupo es una agregación.
- **Una sola confirmación**: no se borran asignaturas y el grupo se puede volver a crear, a diferencia de `eliminarGrado()`, que elimina en cascada.
- **Solo se eliminan grupos visibles**: un grupo seleccionado que la búsqueda oculta no se incluye.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`EliminarEquivalenciaView`|`EliminarEquivalenciaView`|
|`EquivalenciaController`|`EquivalenciasController` + `EquivalenciasService`|
|`GrupoEquivalenciaRepository.eliminar()`|`remove()`|

## referencias

- [Análisis: eliminarEquivalencia()](/RUP/01-analisis/casos-uso/0-Administrador/eliminarEquivalencia/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 y RP-18)
