<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/crearEquivalencia/crearEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/crearEquivalencia/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/crearEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > crearEquivalencia > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Creación manual de un grupo de equivalencia con un nombre y al menos dos asignaturas que no pertenezcan a otro grupo.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: crearEquivalencia()](/images/02-diseño/casos-uso/0-Administrador/crearEquivalencia/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/crearEquivalencia/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### CrearEquivalenciaView (Component)
- Valida los datos, crea el grupo y navega a su edición.
- Pide confirmación al cancelar si hay datos sin guardar.

#### FormularioEquivalencia (Component)
- Formulario común de creación y edición: nombre, asignaturas elegidas y buscador.
- Las asignaturas de otro grupo aparecen con el nombre de ese grupo y no se pueden añadir.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/asignaturas`|Asignaturas con sus titulaciones y el grupo al que pertenecen.|200|
|`POST /equivalencias`|Crea el grupo. Cuerpo: `{ nombre, asignaturaIds }`.|201, 400, 409|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **Una asignatura pertenece como mucho a un grupo.** La condición va en el propio `UPDATE`, dentro de una transacción: dos altas simultáneas no pueden quedarse con la misma asignatura.
- **Error explicable**: el `409 Conflict` indica qué asignaturas están ocupadas y en qué grupo.
- **Destino**: al crear se pasa a `EQUIVALENCIA_ABIERTA`, según el diagrama de contexto.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`CrearEquivalenciaView`|`CrearEquivalenciaView` + `FormularioEquivalencia`|
|`EquivalenciaController`|`EquivalenciasController` + `EquivalenciasService`|
|`AsignaturaRepository.buscarPorCriterio()`|`findAsignaturas()` y `coincide()` en el cliente|
|`perteneceAGrupo()` y `guardar()`|`vincular()` dentro de la transacción|

## referencias

- [Análisis: crearEquivalencia()](/RUP/01-analisis/casos-uso/0-Administrador/crearEquivalencia/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 y RP-18)
