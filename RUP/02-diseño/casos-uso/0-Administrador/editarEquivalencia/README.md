<div align="right">

|[🏠️](/RUP/README.md)|[ 📊](/images/00-requisitos/01-casos-de-uso/2-DiagramaDeContexto/0-Administrador/DiagramaDeContextoAdministradorDatosReales.svg)|[Detalle](/RUP/00-requisitos/01-casos-de-uso/5-Prototipo/0-Administrador/editarEquivalencia/editarEquivalencia.md)|[🔍 Análisis](/RUP/01-analisis/casos-uso/0-Administrador/editarEquivalencia/README.md)|**Diseño**|[Desarrollo](/RUP/03-desarrollo/casos-uso/0-Administrador/editarEquivalencia/README.md)|Pruebas|
|-|-|-|-|-|-|-|

</div>

# Davidario > editarEquivalencia > Diseño

## información del artefacto

- **Proyecto**: Davidario - Sistema de Gestión de Exámenes
- **Fase RUP**: Construcción (Entrega 3: adaptación a los datos reales)
- **Disciplina**: Diseño
- **Versión**: 1.0
- **Fecha**: 26/12/2026
- **Autor**: Alejandro Juárez

## propósito

Modificación del nombre y de las asignaturas de un grupo, por ejemplo cuando una asignatura se activa o desactiva en un curso.

## diagrama de secuencia de diseño

<div align=center>

|![Diseño de Secuencia: editarEquivalencia()](/images/02-diseño/casos-uso/0-Administrador/editarEquivalencia/secuencia-diseño.svg)|
|-|
|[Código PlantUML](/modelosUML/02-diseño/casos-uso/0-Administrador/editarEquivalencia/secuencia-diseño.puml)|

</div>

## especificación de componentes

### frontend (react)

#### EditarEquivalenciaView (Component)
- Carga el grupo y detecta si hay cambios.
- Permite guardar y salir, o guardar y seguir editando.
- Pide confirmación al cancelar si hay cambios sin guardar.

#### FormularioEquivalencia (Component)
- El mismo formulario que en `crearEquivalencia()`.

### backend (nestjs)

|Método y ruta|Función|Respuestas|
|-|-|-|
|`GET /equivalencias/:id`|Grupo con sus asignaturas.|200, 404|
|`GET /equivalencias/asignaturas`|Asignaturas que se pueden elegir.|200|
|`PATCH /equivalencias/:id`|Cambia el nombre, las asignaturas o ambos.|200, 400, 404, 409|

Todas las rutas exigen el rol `Admin` (`JwtRolesGuard`).

### decisiones de diseño

- **`asignaturaIds` es la lista completa** del grupo: las que faltan dejan de pertenecer a él.
- **Mismas reglas que al crear**: `ActualizarEquivalenciaDto` hereda de `CrearEquivalenciaDto` y solo valida los campos enviados.
- **Una transacción**: si una asignatura no se puede añadir, no se guarda ningún cambio.

## trazabilidad con análisis

|Análisis|Diseño|
|-|-|
|`EditarEquivalenciaView`|`EditarEquivalenciaView` + `FormularioEquivalencia`|
|`EquivalenciaController`|`EquivalenciasController` + `EquivalenciasService`|
|`buscarPorId()`|`obtenerGrupo()`|
|`guardar()`|`update()` + `vincular()`|

## referencias

- [Análisis: editarEquivalencia()](/RUP/01-analisis/casos-uso/0-Administrador/editarEquivalencia/README.md)
- [Arquitectura y secuencias de los datos reales](/RUP/02-diseño/arquitectura-datos-reales/README.md)
- [Modelo de datos adaptado](/RUP/02-diseño/modelo-de-datos-reales/README.md)
- [Reglas de planificación](/RUP/00-requisitos/05-reglas-de-planificacion/README.md) (RP-17 y RP-18)
